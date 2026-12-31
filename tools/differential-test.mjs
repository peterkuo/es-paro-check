// Self-contained Three-Way Differential Test (Legacy 0ef8854 x New calculator-kit Engine x Independent BigInt Oracle)
// Plus Property, Metamorphic, Invalid-Input Retraction, ReviewDue Timezone, and Lossless Migration/Rollback Drills.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const kit = require('../calc-kit.js');
const newCalc = require('../calc.js');
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));

// Load frozen pre-migration legacy calc.js from git commit 0ef8854 (HEAD before migration).
const legacySource = execFileSync('git', ['show', '0ef8854:calc.js'], {
  encoding: 'utf8',
  windowsHide: true
});
const legacyMod = { exports: {} };
runInNewContext(legacySource, { module: legacyMod, exports: legacyMod.exports });
const legacyCalc = legacyMod.exports;

// Independent BigInt LGSS Art. 266-270 + SEPE 4.85% Oracle formula (no shared code with calc.js or descriptor).
function divHalfUp(num, den) {
  const q = num / den;
  const r = num % den;
  return r * 2n >= den ? q + 1n : q;
}

function independentOracle(cfg) {
  const baseCents = BigInt(Math.round(Number(cfg.baseReguladora.toFixed(2)) * 100));
  const days = cfg.daysWorked;
  const kids = cfg.children;
  const jornada = BigInt(cfg.jornadaPct);

  const eligible = days >= 360;
  let months = 0;
  let nextBracketDays = 360;
  let nextMonths = 4;
  if (eligible) {
    const step = Math.min(10, Math.floor((days - 360) / 180));
    months = 4 + step * 2;
    if (step === 10) {
      nextBracketDays = null;
      nextMonths = null;
    } else {
      nextBracketDays = 360 + (step + 1) * 180;
      nextMonths = months + 2;
    }
  }
  const paroDays = months * 30;
  const phase1Months = Math.min(6, months);
  const phase2Months = Math.max(0, months - 6);
  const daysToNext = nextBracketDays === null ? 0 : nextBracketDays - days;

  // IPREM €600 * 7/6 = €700.00 (70000 cents)
  const minPct = kids === '0' ? 80n : 107n;
  const maxPct = kids === '0' ? 175n : (kids === '1' ? 200n : 225n);
  const minCap100 = divHalfUp(70000n * minPct, 100n);
  const maxCap100 = divHalfUp(70000n * maxPct, 100n);
  const minCapC = divHalfUp(minCap100 * jornada, 100n);
  const maxCapC = divHalfUp(maxCap100 * jornada, 100n);

  const rawP1C = divHalfUp(baseCents * 70n, 100n);
  const rawP2C = divHalfUp(baseCents * 60n, 100n);
  const clamp = v => v < minCapC ? minCapC : (v > maxCapC ? maxCapC : v);
  const p1C = eligible ? clamp(rawP1C) : 0n;
  const p2C = eligible && phase2Months > 0 ? clamp(rawP2C) : 0n;

  const p1State = !eligible ? 'ineligible' : (rawP1C > maxCapC ? 'max' : (rawP1C < minCapC ? 'min' : 'normal'));
  const p2State = !(eligible && phase2Months > 0) ? 'none' : (rawP2C > maxCapC ? 'max' : (rawP2C < minCapC ? 'min' : 'normal'));

  const ssC = eligible ? divHalfUp(baseCents * 485n, 10000n) : 0n;
  const p1NetC = eligible ? (p1C > ssC ? p1C - ssC : 0n) : 0n;
  const p2NetC = (eligible && phase2Months > 0) ? (p2C > ssC ? p2C - ssC : 0n) : 0n;

  const totalGrossC = p1C * BigInt(phase1Months) + p2C * BigInt(phase2Months);
  const totalSsC = ssC * BigInt(months);
  const totalNetC = totalGrossC > totalSsC ? totalGrossC - totalSsC : 0n;
  const status = !eligible ? 'ineligible' : (p1State === 'max' ? 'capped' : (p1State === 'min' ? 'floored' : 'eligible'));

  return {
    paroDays,
    months,
    phase1Months,
    phase2Months,
    nextBracketDays,
    daysToNext,
    nextMonths,
    minCap: Number(minCapC) / 100,
    maxCap: Number(maxCapC) / 100,
    rawPhase1: Number(rawP1C) / 100,
    rawPhase2: Number(rawP2C) / 100,
    phase1Monthly: Number(p1C) / 100,
    phase2Monthly: Number(p2C) / 100,
    phase1CapState: p1State,
    phase2CapState: p2State,
    ssMonthly: Number(ssC) / 100,
    phase1NetMonthly: Number(p1NetC) / 100,
    phase2NetMonthly: Number(p2NetC) / 100,
    totalGross: Number(totalGrossC) / 100,
    totalSS: Number(totalSsC) / 100,
    totalNetPreIrpf: Number(totalNetC) / 100,
    status
  };
}

function project(res) {
  return {
    paroDays: res.duration.paroDays,
    months: res.duration.months,
    phase1Months: res.duration.phase1Months,
    phase2Months: res.duration.phase2Months,
    nextBracketDays: res.duration.nextBracketDays,
    daysToNext: res.duration.daysToNext,
    nextMonths: res.duration.nextMonths,
    minCap: res.caps.minCap,
    maxCap: res.caps.maxCap,
    rawPhase1: res.rawPhase1,
    rawPhase2: res.rawPhase2,
    phase1Monthly: res.phase1Monthly,
    phase2Monthly: res.phase2Monthly,
    phase1CapState: res.phase1CapState,
    phase2CapState: res.phase2CapState,
    ssMonthly: res.ssMonthly,
    phase1NetMonthly: res.phase1NetMonthly,
    phase2NetMonthly: res.phase2NetMonthly,
    totalGross: res.totalGross,
    totalSS: res.totalSS,
    totalNetPreIrpf: res.totalNetPreIrpf,
    status: res.status
  };
}

// Deterministic mulberry32 PRNG
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = makeRng(20261231);
const pick = arr => arr[Math.floor(rng() * arr.length)];
const randInt = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

const cases = [];
// 1. All official Oracle cases
for (const oc of oracleDoc.cases) {
  cases.push({
    id: oc.id,
    baseReguladora: Number(oc.input.baseReguladora),
    daysWorked: Number(oc.input.daysWorked),
    children: oc.input.children,
    jornadaPct: Number(oc.input.jornadaPct)
  });
}
// 2. Every duration threshold boundary x children x representative bases
const dayBounds = [0, 1, 359, 360, 361, 539, 540, 719, 720, 899, 900, 1079, 1080, 1259, 1260, 1439, 1440, 1619, 1620, 1799, 1800, 1979, 1980, 2159, 2160, 2161, 3600];
const baseBounds = [300, 300.15, 700, 799.99, 800, 800.01, 1000.15, 1069.99, 1070, 1248.33, 1500, 1749.99, 1750, 1750.02, 2000, 2250, 2625, 3000, 5175, 5200, 6000];
for (const d of dayBounds) {
  for (const c of ['0', '1', '2']) {
    cases.push({
      id: `bound-d${d}-c${c}`,
      baseReguladora: pick(baseBounds),
      daysWorked: d,
      children: c,
      jornadaPct: pick([10, 25, 50, 75, 100])
    });
  }
}
// 3. All jornadaPct 10..100 x children 0/1/2 (273 cases)
for (let j = 10; j <= 100; j++) {
  for (const c of ['0', '1', '2']) {
    cases.push({
      id: `jornada-j${j}-c${c}`,
      baseReguladora: pick(baseBounds),
      daysWorked: 1080,
      children: c,
      jornadaPct: j
    });
  }
}
// 4. Random valid inputs up to 2,000 total cases (including exact cents!)
while (cases.length < 2000) {
  const baseCents = randInt(30000, 600000);
  cases.push({
    id: `rng-${cases.length}`,
    baseReguladora: baseCents / 100,
    daysWorked: randInt(0, 3600),
    children: pick(['0', '1', '2']),
    jornadaPct: randInt(10, 100)
  });
}

let matched = 0;
let legacyBugsFixed = 0;
const regressions = [];
const bothWrong = [];
const unresolved = [];
const sampleFixes = [];

for (const c of cases) {
  const cfg = newCalc.normalizeConfig(c);
  const legRes = project(legacyCalc.computeParo(c));
  const newRes = project(newCalc.computeParo(c));
  const orcRes = independentOracle(cfg);
  const legStr = JSON.stringify(legRes);
  const newStr = JSON.stringify(newRes);
  const orcStr = JSON.stringify(orcRes);

  if (newStr === orcStr && legStr === orcStr) {
    matched++;
  } else if (newStr === orcStr && legStr !== orcStr) {
    legacyBugsFixed++;
    if (sampleFixes.length < 5) {
      sampleFixes.push({ id: c.id, input: cfg, legacy: legRes.rawPhase1, fixed: newRes.rawPhase1, legacyP2: legRes.rawPhase2, fixedP2: newRes.rawPhase2 });
    }
  } else if (legStr === orcStr && newStr !== orcStr) {
    regressions.push({ id: c.id, input: cfg, legRes, newRes, orcRes });
  } else if (newStr !== orcStr && legStr !== orcStr) {
    bothWrong.push({ id: c.id, input: cfg, legRes, newRes, orcRes });
  } else {
    unresolved.push({ id: c.id, input: cfg });
  }

  // Property invariants on every single case
  const full = newCalc.computeParo(c);
  assert.equal(full.duration.phase1Months + full.duration.phase2Months, full.duration.months, `${c.id}: months sum`);
  assert.equal(full.duration.paroDays, full.duration.months * 30, `${c.id}: paroDays=months*30`);
  if (full.duration.eligible) {
    assert.ok(full.phase1Monthly >= full.caps.minCap && full.phase1Monthly <= full.caps.maxCap, `${c.id}: P1 within caps`);
    if (full.duration.phase2Months > 0) {
      assert.ok(full.phase2Monthly >= full.caps.minCap && full.phase2Monthly <= full.caps.maxCap, `${c.id}: P2 within caps`);
    }
    const expGross = Math.round((full.phase1Monthly * full.duration.phase1Months + full.phase2Monthly * full.duration.phase2Months) * 100);
    assert.equal(Math.round(full.totalGross * 100), expGross, `${c.id}: totalGross conservation`);
    const expNet = Math.max(0, Math.round(full.totalGross * 100) - Math.round(full.totalSS * 100));
    assert.equal(Math.round(full.totalNetPreIrpf * 100), expNet, `${c.id}: totalNet conservation`);
  } else {
    assert.equal(full.totalGross, 0, `${c.id}: ineligible gross=0`);
    assert.equal(full.ssMonthly, 0, `${c.id}: ineligible ss=0`);
  }
  assert.equal(full.timeline.length, 24, `${c.id}: timeline len 24`);
}

assert.equal(regressions.length, 0, `Regressions: ${JSON.stringify(regressions.slice(0, 3))}`);
assert.equal(bothWrong.length, 0, `BothWrong: ${JSON.stringify(bothWrong.slice(0, 3))}`);
assert.equal(unresolved.length, 0, `Unresolved: ${JSON.stringify(unresolved.slice(0, 3))}`);

// Metamorphic checks: monotonicity across daysWorked, children maxCap, baseReguladora, jornadaPct
for (const b of [500, 1200, 2000, 3500]) {
  const m0 = newCalc.computeParo({ baseReguladora: b, daysWorked: 360, children: '0', jornadaPct: 100 });
  const m1 = newCalc.computeParo({ baseReguladora: b, daysWorked: 1080, children: '0', jornadaPct: 100 });
  const m2 = newCalc.computeParo({ baseReguladora: b, daysWorked: 2160, children: '0', jornadaPct: 100 });
  assert.ok(m0.totalGross <= m1.totalGross && m1.totalGross <= m2.totalGross, `totalGross monotone in days for base ${b}`);

  const k0 = newCalc.computeParo({ baseReguladora: b, daysWorked: 1080, children: '0', jornadaPct: 100 });
  const k1 = newCalc.computeParo({ baseReguladora: b, daysWorked: 1080, children: '1', jornadaPct: 100 });
  const k2 = newCalc.computeParo({ baseReguladora: b, daysWorked: 1080, children: '2', jornadaPct: 100 });
  assert.ok(k0.caps.maxCap < k1.caps.maxCap && k1.caps.maxCap < k2.caps.maxCap, `maxCap strictly increases with children`);
  assert.ok(k0.phase1Monthly <= k1.phase1Monthly && k1.phase1Monthly <= k2.phase1Monthly, `phase1 monotone in children`);

  const j50 = newCalc.computeParo({ baseReguladora: b, daysWorked: 1080, children: '0', jornadaPct: 50 });
  const j100 = newCalc.computeParo({ baseReguladora: b, daysWorked: 1080, children: '0', jornadaPct: 100 });
  assert.ok(j50.caps.maxCap < j100.caps.maxCap && j50.phase1Monthly <= j100.phase1Monthly, `jornada monotone`);
}

// Invalid / out-of-range retraction via raw calculator-kit engine
const invalids = [
  { baseReguladora: '', daysWorked: '1080', children: '0', jornadaPct: '100' },
  { baseReguladora: '299.99', daysWorked: '1080', children: '0', jornadaPct: '100' },
  { baseReguladora: '6000.01', daysWorked: '1080', children: '0', jornadaPct: '100' },
  { baseReguladora: '1800,50', daysWorked: '1080', children: '0', jornadaPct: '100' },
  { baseReguladora: '1800.00', daysWorked: '-1', children: '0', jornadaPct: '100' },
  { baseReguladora: '1800.00', daysWorked: '3601', children: '0', jornadaPct: '100' },
  { baseReguladora: '1800.00', daysWorked: '1080', children: '9', jornadaPct: '100' },
  { baseReguladora: '1800.00', daysWorked: '1080', children: '0', jornadaPct: '9' },
  { baseReguladora: '1800.00', daysWorked: '1080', children: '0', jornadaPct: '101' }
];
for (const bad of invalids) {
  const res = newCalc.evaluateRaw(bad);
  assert.equal(res.actionsAllowed, false, `Expected retraction for ${JSON.stringify(bad)}`);
}
// Out-of-window evaluationDate strictly returns notApplicable (never silently falls back to 2026)
const outYear = newCalc.evaluateRaw(
  { baseReguladora: '1500.00', daysWorked: '720', children: '0', jornadaPct: '100' },
  { evaluationDate: '2027-01-01' }
);
assert.equal(outYear.actionsAllowed, false);
assert.equal(outYear.status, 'notApplicable');

// reviewDue timezone boundary in Europe/Madrid (UTC+1 in Jan)
assert.equal(newCalc.checkReviewStatus(new Date('2027-01-15T22:59:59Z')).due, false);
assert.equal(newCalc.checkReviewStatus(new Date('2027-01-15T23:00:00Z')).due, true);

// Lossless storage migration & rollback drill (v1 -> v2 -> edit -> rollback v1 -> edit v1 -> re-upgrade v2)
const v1Init = { schemaVersion: 1, baseReguladora: 1850.5, daysWorked: 720, children: '1', jornadaPct: 75 };
assert.equal(newCalc.isValidStateV1(v1Init), true);
const v2Up = newCalc.transformStateV1ToV2(v1Init);
assert.deepEqual(v2Up, { schemaVersion: 2, baseReguladora: '1850.50', daysWorked: '720', children: '1', jornadaPct: '75' });
const v2Edited = { schemaVersion: 2, baseReguladora: '2150.25', daysWorked: '1440', children: '2', jornadaPct: '100' };
const rolledBack = newCalc.projectStateV2ToV1(v2Edited);
assert.equal(rolledBack.lossless, true);
assert.deepEqual(rolledBack.v1State, { schemaVersion: 1, baseReguladora: 2150.25, daysWorked: 1440, children: '2', jornadaPct: 100 });
const v1AfterRollback = { ...rolledBack.v1State, baseReguladora: 1000.15, daysWorked: 540 };
const v2Reup = newCalc.transformStateV1ToV2(v1AfterRollback);
assert.deepEqual(v2Reup, { schemaVersion: 2, baseReguladora: '1000.15', daysWorked: '540', children: '2', jornadaPct: '100' });
assert.equal(newCalc.projectStateV2ToV1({ schemaVersion: 2, baseReguladora: 'bad' }).lossless, false);
assert.equal(typeof kit.createCalculatorEngine, 'function');

console.log(JSON.stringify({
  ok: true,
  totalCases: cases.length,
  matched,
  legacyBugsFixed,
  regressions: regressions.length,
  bothWrong: bothWrong.length,
  unresolved: unresolved.length,
  invalidRetractionsVerified: invalids.length,
  rollbackDrillPassed: true,
  sampleLegacyFloatBugsFixed: sampleFixes
}, null, 2));
