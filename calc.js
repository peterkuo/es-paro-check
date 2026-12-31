'use strict';

// Single-engine Spain SEPE Paro compatibility adapter backed by calculator-kit.
// Source of truth: tools/calculator-kit/descriptor.json -> calc-kit.js + calc-descriptor.js.
// Preserves legacy API (IPREM_MONTHLY, DURATION_BRACKETS, normalizeConfig, computeDuration,
// getCaps, computeParo) with exact BigInt HALF_UP arithmetic (zero IEEE-754 float drift).

(function (root) {
  const CK = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('es-paro-check: calc-kit.js and calc-descriptor.js must load before calc.js');
  }

  const ENGINE = CK.createCalculatorEngine(DESC);
  const DEFAULT_EVAL_DATE = '2026-01-01';

  const LAW_META = Object.freeze({
    region: 'ES',
    jurisdiction: 'ES-National',
    taxYear: '2026',
    effectiveFrom: '2026-01-01',
    effectiveTo: '2026-12-31',
    reviewDue: '2027-01-15',
    authority: 'Servicio Público de Empleo Estatal (SEPE) / BOE (LGSS Arts. 266–270)',
    officialUrl: 'https://www.sepe.es/HomeSepe/Personas/distributiva-prestaciones/quiero-cobrar-el-paro.html',
    checkedAt: '2026-12-31',
    timeZone: 'Europe/Madrid'
  });

  const STORAGE_KEYS = Object.freeze({
    language: 'es-paro-check.language',
    stateV1: 'es-paro-check.state.v1',
    stateV2: 'es-paro-check.state.v2'
  });

  const IPREM_MONTHLY = 600;
  const IPREM_INC_MONTHLY = 700; // 600 * (7 / 6)
  const SS_CONTRIB_RATE = 0.0485; // 4.70% CC + 0.15% MEI (2025-2026)

  const DURATION_BRACKETS = Object.freeze([
    { minDays: 360, maxDays: 539, paroDays: 120, months: 4 },
    { minDays: 540, maxDays: 719, paroDays: 180, months: 6 },
    { minDays: 720, maxDays: 899, paroDays: 240, months: 8 },
    { minDays: 900, maxDays: 1079, paroDays: 300, months: 10 },
    { minDays: 1080, maxDays: 1259, paroDays: 360, months: 12 },
    { minDays: 1260, maxDays: 1439, paroDays: 420, months: 14 },
    { minDays: 1440, maxDays: 1619, paroDays: 480, months: 16 },
    { minDays: 1620, maxDays: 1799, paroDays: 540, months: 18 },
    { minDays: 1800, maxDays: 1979, paroDays: 600, months: 20 },
    { minDays: 1980, maxDays: 2159, paroDays: 660, months: 22 },
    { minDays: 2160, maxDays: Infinity, paroDays: 720, months: 24 }
  ]);

  function clampNumber(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function minorToEur(bigVal) {
    return CK.toSafeIntegerOrThrow(bigVal) / 100;
  }

  function exactRoundEur(val) {
    const minor = CK.roundMajorNumberToMinorBigInt(Number(val) || 0, 2, 'HALF_UP');
    return minorToEur(minor);
  }

  function normalizeConfig(input = {}) {
    const safe = input && typeof input === 'object' ? input : {};
    const baseReguladora = exactRoundEur(clampNumber(safe.baseReguladora, 300, 6000, 1800));
    const daysWorked = Math.round(clampNumber(safe.daysWorked, 0, 3600, 1080));
    const childrenRaw = String(safe.children ?? '0');
    const children = ['0', '1', '2'].includes(childrenRaw) ? childrenRaw : '0';
    const jornadaPct = Math.round(clampNumber(safe.jornadaPct, 10, 100, 100));
    return { baseReguladora, daysWorked, children, jornadaPct };
  }

  function isValidStateV1(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    const base = Number(raw.baseReguladora);
    const days = Number(raw.daysWorked);
    const jornada = Number(raw.jornadaPct);
    const kids = String(raw.children ?? '');
    if (!Number.isFinite(base) || base < 300 || base > 6000) return false;
    if (!Number.isInteger(days) || days < 0 || days > 3600) return false;
    if (!['0', '1', '2'].includes(kids)) return false;
    if (!Number.isInteger(jornada) || jornada < 10 || jornada > 100) return false;
    return true;
  }

  function transformStateV1ToV2(v1) {
    const cfg = normalizeConfig(v1);
    const baseMinor = CK.roundMajorNumberToMinorBigInt(cfg.baseReguladora, 2, 'HALF_UP');
    return {
      schemaVersion: 2,
      baseReguladora: CK.formatMinorToDecimalString(baseMinor, 2, '.'),
      daysWorked: String(cfg.daysWorked),
      children: cfg.children,
      jornadaPct: String(cfg.jornadaPct)
    };
  }

  function projectStateV2ToV1(v2) {
    if (!v2 || typeof v2 !== 'object' || v2.schemaVersion !== 2) {
      return { lossless: false, v1State: null };
    }
    const baseParsed = CK.parseStrictInputNumber(String(v2.baseReguladora ?? ''), {
      digits: 2, decimal: '.', group: ',', allowGrouping: true, signed: false,
      min: 30000n, max: 600000n
    });
    const daysParsed = CK.parseStrictInputNumber(String(v2.daysWorked ?? ''), {
      digits: 0, decimal: '.', group: ',', allowGrouping: true, signed: false,
      min: 0n, max: 3600n
    });
    const jornadaParsed = CK.parseStrictInputNumber(String(v2.jornadaPct ?? ''), {
      digits: 0, decimal: '.', group: ',', allowGrouping: false, signed: false,
      min: 10n, max: 100n
    });
    if (baseParsed.status !== 'ok' || daysParsed.status !== 'ok' || jornadaParsed.status !== 'ok') {
      return { lossless: false, v1State: null };
    }
    const kids = String(v2.children ?? '');
    if (!['0', '1', '2'].includes(kids)) return { lossless: false, v1State: null };
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        baseReguladora: minorToEur(baseParsed.value),
        daysWorked: CK.toSafeIntegerOrThrow(daysParsed.value),
        children: kids,
        jornadaPct: CK.toSafeIntegerOrThrow(jornadaParsed.value)
      }
    };
  }

  function checkReviewStatus(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now);
  }

  function evaluateRaw(input, options = {}) {
    const evalDate = options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;
    return ENGINE.evaluate(input, { evaluationDate: evalDate, now: options.now || new Date() });
  }

  function computeParo(input = {}, options = {}) {
    const cfg = normalizeConfig(input);
    const baseMinor = CK.roundMajorNumberToMinorBigInt(cfg.baseReguladora, 2, 'HALF_UP');
    const engineInput = {
      baseReguladora: CK.formatMinorToDecimalString(baseMinor, 2, '.'),
      daysWorked: String(cfg.daysWorked),
      children: cfg.children,
      jornadaPct: String(cfg.jornadaPct)
    };
    const res = evaluateRaw(engineInput, options);
    if (!res.actionsAllowed || !res.snapshot) {
      throw new Error('es-paro-check engine evaluation failed: ' + (res.reason || 'unknown'));
    }
    const o = res.snapshot.outputs;
    const isMaxBracket = cfg.daysWorked >= 2160;
    const months = CK.toSafeIntegerOrThrow(o.months);
    const phase1Monthly = minorToEur(o.phase1MonthlyCents);
    const phase2Monthly = minorToEur(o.phase2MonthlyCents);
    const phase1NetMonthly = minorToEur(o.phase1NetMonthlyCents);
    const phase2NetMonthly = minorToEur(o.phase2NetMonthlyCents);
    const eligible = Boolean(o.eligible);

    const duration = {
      eligible,
      paroDays: CK.toSafeIntegerOrThrow(o.paroDays),
      months,
      phase1Days: CK.toSafeIntegerOrThrow(o.phase1Days),
      phase2Days: CK.toSafeIntegerOrThrow(o.phase2Days),
      phase1Months: CK.toSafeIntegerOrThrow(o.phase1Months),
      phase2Months: CK.toSafeIntegerOrThrow(o.phase2Months),
      nextBracketDays: isMaxBracket ? null : CK.toSafeIntegerOrThrow(o.nextBracketDays),
      daysToNext: CK.toSafeIntegerOrThrow(o.daysToNext),
      nextMonths: isMaxBracket ? null : CK.toSafeIntegerOrThrow(o.nextMonths)
    };

    const caps = {
      minCap: minorToEur(o.minCapCents),
      maxCap: minorToEur(o.maxCapCents),
      minPct: CK.toSafeIntegerOrThrow(o.minPct),
      maxPct: CK.toSafeIntegerOrThrow(o.maxPct)
    };

    const timeline = [];
    for (let m = 1; m <= 24; m++) {
      if (!eligible || m > months) {
        timeline.push({ month: m, active: false, phase: 0, gross: 0, net: 0 });
      } else if (m <= 6) {
        timeline.push({ month: m, active: true, phase: 1, gross: phase1Monthly, net: phase1NetMonthly });
      } else {
        timeline.push({ month: m, active: true, phase: 2, gross: phase2Monthly, net: phase2NetMonthly });
      }
    }

    return {
      config: cfg,
      duration,
      caps,
      rawPhase1: minorToEur(o.rawPhase1Cents),
      rawPhase2: minorToEur(o.rawPhase2Cents),
      phase1Monthly,
      phase2Monthly,
      phase1CapState: String(o.phase1CapState),
      phase2CapState: String(o.phase2CapState),
      ssMonthly: minorToEur(o.ssMonthlyCents),
      phase1NetMonthly,
      phase2NetMonthly,
      totalGross: minorToEur(o.totalGrossCents),
      totalSS: minorToEur(o.totalSsCents),
      totalNetPreIrpf: minorToEur(o.totalNetPreIrpfCents),
      timeline,
      status: String(o.status),
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice
    };
  }

  function computeDuration(daysWorked) {
    return computeParo({ daysWorked }).duration;
  }

  function getCaps(childrenCount, jornadaPct = 100) {
    const kidsNum = Number(childrenCount) || 0;
    const kidsKey = kidsNum >= 2 ? '2' : (kidsNum === 1 ? '1' : '0');
    return computeParo({ children: kidsKey, jornadaPct }).caps;
  }

  const api = {
    LAW_META,
    STORAGE_KEYS,
    DEFAULT_EVAL_DATE,
    IPREM_MONTHLY,
    IPREM_INC_MONTHLY,
    SS_CONTRIB_RATE,
    DURATION_BRACKETS,
    normalizeConfig,
    isValidStateV1,
    transformStateV1ToV2,
    projectStateV2ToV1,
    checkReviewStatus,
    evaluateRaw,
    computeDuration,
    getCaps,
    computeParo
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.LAW_META = LAW_META;
    root.STORAGE_KEYS = STORAGE_KEYS;
    root.DEFAULT_EVAL_DATE = DEFAULT_EVAL_DATE;
    root.IPREM_MONTHLY = IPREM_MONTHLY;
    root.IPREM_INC_MONTHLY = IPREM_INC_MONTHLY;
    root.SS_CONTRIB_RATE = SS_CONTRIB_RATE;
    root.DURATION_BRACKETS = DURATION_BRACKETS;
    root.normalizeConfig = normalizeConfig;
    root.isValidStateV1 = isValidStateV1;
    root.transformStateV1ToV2 = transformStateV1ToV2;
    root.projectStateV2ToV1 = projectStateV2ToV1;
    root.checkReviewStatus = checkReviewStatus;
    root.evaluateRaw = evaluateRaw;
    root.computeDuration = computeDuration;
    root.getCaps = getCaps;
    root.computeParo = computeParo;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
