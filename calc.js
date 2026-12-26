'use strict';

// Spain SEPE Prestación contributiva por desempleo (Paro) calculation engine (2025-2026).
// Reference constants:
// - Monthly IPREM (2025-2026 prorrogado): €600.00 -> with 1/6 extra pay factor: €700.00/mo
// - Duration scale (days contributed in last 6 years): 360-2160+ days -> 120-720 days (4-24 months)
// - Rates: 70% of Base Reguladora (days 1-180) / 60% of Base Reguladora (day 181+)
// - Caps (at 100% jornada): Min 80% (0 children) / 107% (1+ children); Max 175% (0) / 200% (1) / 225% (2+)
// - Employee SS contribution: 4.70% Contingencias Comunes + 0.15% MEI = 4.85% on Base Reguladora

const IPREM_MONTHLY = 600;
const IPREM_INC_MONTHLY = 700; // 600 * (7 / 6)
const SS_CONTRIB_RATE = 0.0485; // 4.70% CC + 0.15% MEI (2025-2026)

const DURATION_BRACKETS = [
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
];

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function roundCents(val) {
  return Math.round((Number(val) || 0) * 100) / 100;
}

function normalizeConfig(input = {}) {
  const baseReguladora = roundCents(clampNumber(input.baseReguladora, 300, 6000, 1800));
  const daysWorked = Math.round(clampNumber(input.daysWorked, 0, 3600, 1080));
  const childrenRaw = String(input.children ?? '0');
  const children = ['0', '1', '2'].includes(childrenRaw) ? childrenRaw : '0';
  const jornadaPct = Math.round(clampNumber(input.jornadaPct, 10, 100, 100));
  return { baseReguladora, daysWorked, children, jornadaPct };
}

function computeDuration(daysWorked) {
  const days = Math.max(0, Math.round(Number(daysWorked) || 0));
  if (days < 360) {
    return {
      eligible: false,
      paroDays: 0,
      months: 0,
      phase1Days: 0,
      phase2Days: 0,
      phase1Months: 0,
      phase2Months: 0,
      nextBracketDays: 360,
      daysToNext: 360 - days,
      nextMonths: 4
    };
  }
  const idx = Math.min(DURATION_BRACKETS.length - 1, Math.floor((days - 360) / 180));
  const bracket = DURATION_BRACKETS[idx];
  const phase1Days = Math.min(180, bracket.paroDays);
  const phase2Days = Math.max(0, bracket.paroDays - 180);
  const next = idx < DURATION_BRACKETS.length - 1 ? DURATION_BRACKETS[idx + 1] : null;
  return {
    eligible: true,
    paroDays: bracket.paroDays,
    months: bracket.months,
    phase1Days,
    phase2Days,
    phase1Months: phase1Days / 30,
    phase2Months: phase2Days / 30,
    nextBracketDays: next ? next.minDays : null,
    daysToNext: next ? next.minDays - days : 0,
    nextMonths: next ? next.months : null
  };
}

function getCaps(childrenCount, jornadaPct = 100) {
  const kids = Number(childrenCount) || 0;
  const factor = clampNumber(jornadaPct, 10, 100, 100) / 100;
  const minPct = kids >= 1 ? 1.07 : 0.80;
  const maxPct = kids >= 2 ? 2.25 : kids === 1 ? 2.00 : 1.75;
  return {
    minCap: roundCents(IPREM_INC_MONTHLY * minPct * factor),
    maxCap: roundCents(IPREM_INC_MONTHLY * maxPct * factor),
    minPct: Math.round(minPct * 100),
    maxPct: Math.round(maxPct * 100)
  };
}

function computeParo(input = {}) {
  const cfg = normalizeConfig(input);
  const duration = computeDuration(cfg.daysWorked);
  const caps = getCaps(cfg.children, cfg.jornadaPct);

  const rawPhase1 = roundCents(cfg.baseReguladora * 0.70);
  const rawPhase2 = roundCents(cfg.baseReguladora * 0.60);

  const clampCap = v => Math.min(caps.maxCap, Math.max(caps.minCap, v));
  const phase1Monthly = duration.eligible ? roundCents(clampCap(rawPhase1)) : 0;
  const phase2Monthly = duration.eligible && duration.phase2Months > 0
    ? roundCents(clampCap(rawPhase2))
    : 0;

  let phase1CapState = 'normal';
  if (!duration.eligible) phase1CapState = 'ineligible';
  else if (rawPhase1 > caps.maxCap) phase1CapState = 'max';
  else if (rawPhase1 < caps.minCap) phase1CapState = 'min';

  let phase2CapState = 'none';
  if (duration.eligible && duration.phase2Months > 0) {
    if (rawPhase2 > caps.maxCap) phase2CapState = 'max';
    else if (rawPhase2 < caps.minCap) phase2CapState = 'min';
    else phase2CapState = 'normal';
  }

  const ssMonthly = duration.eligible ? roundCents(cfg.baseReguladora * SS_CONTRIB_RATE) : 0;
  const phase1NetMonthly = duration.eligible ? Math.max(0, roundCents(phase1Monthly - ssMonthly)) : 0;
  const phase2NetMonthly = (duration.eligible && duration.phase2Months > 0)
    ? Math.max(0, roundCents(phase2Monthly - ssMonthly))
    : 0;

  const totalGross = roundCents(
    phase1Monthly * duration.phase1Months + phase2Monthly * duration.phase2Months
  );
  const totalSS = roundCents(ssMonthly * duration.months);
  const totalNetPreIrpf = Math.max(0, roundCents(totalGross - totalSS));

  const timeline = [];
  for (let m = 1; m <= 24; m++) {
    if (!duration.eligible || m > duration.months) {
      timeline.push({ month: m, active: false, phase: 0, gross: 0, net: 0 });
    } else if (m <= 6) {
      timeline.push({ month: m, active: true, phase: 1, gross: phase1Monthly, net: phase1NetMonthly });
    } else {
      timeline.push({ month: m, active: true, phase: 2, gross: phase2Monthly, net: phase2NetMonthly });
    }
  }

  let status = 'eligible';
  if (!duration.eligible) status = 'ineligible';
  else if (phase1CapState === 'max') status = 'capped';
  else if (phase1CapState === 'min') status = 'floored';

  return {
    config: cfg,
    duration,
    caps,
    rawPhase1,
    rawPhase2,
    phase1Monthly,
    phase2Monthly,
    phase1CapState,
    phase2CapState,
    ssMonthly,
    phase1NetMonthly,
    phase2NetMonthly,
    totalGross,
    totalSS,
    totalNetPreIrpf,
    timeline,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    IPREM_MONTHLY,
    IPREM_INC_MONTHLY,
    SS_CONTRIB_RATE,
    DURATION_BRACKETS,
    normalizeConfig,
    computeDuration,
    getCaps,
    computeParo
  };
}
