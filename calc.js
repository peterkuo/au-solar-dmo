'use strict';

// Single-source-of-truth adapter delegating all Australia 2026-27 AER DMO (Ausgrid NSW /
// Energex SE QLD / SA Power Networks SA) & ESC VDO (CitiPower / Powercor VIC) Residential
// Electricity Plan & Solar Feed-in Tariff (FiT) comparisons to calculator-kit + descriptor
// (exact BigInt AUD cents, HALF_UP per component, CEIL break-even kWh, zero floats).
const AuSolarDmoCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const PARAMS = DESCRIPTOR.params.au202627;

// Annual statutory checkpoint (1 July 2027), not a hard lockout (R130/R196).
const LAW_META = Object.freeze({
  region: 'AU',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getSydneyIsoDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Australia/Sydney',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  return getSydneyIsoDate(now) >= LAW_META.reviewDue;
}

const ZONES = Object.freeze(['ausgrid', 'energex', 'sapn', 'citipower', 'powercor']);
const PLANS = Object.freeze(['ref', 'solar', 'low']);

const MAX_KWH = Number(PARAMS.maxKwh);
const MIN_SUPPLY_HC = Number(PARAMS.minSupplyHc);
const MAX_SUPPLY_HC = Number(PARAMS.maxSupplyHc);
const MIN_USAGE_HC = Number(PARAMS.minUsageHc);
const MAX_USAGE_HC = Number(PARAMS.maxUsageHc);
const MAX_FIT_HC = Number(PARAMS.maxFitHc);

const DEFAULT_STATE = Object.freeze({
  zone: 'ausgrid',
  selectedPlan: 'solar',
  importKwh: 3900,
  exportKwh: 4500,
  solarSupplyHc: 14500,
  solarUsageHc: 3050,
  solarFitHc: 1000,
  lowSupplyHc: 11000,
  lowUsageHc: 2650,
  lowFitHc: 350
});

const PRESET_SCENARIOS = Object.freeze({
  'nsw-solar': Object.freeze({
    zone: 'ausgrid',
    selectedPlan: 'solar',
    importKwh: 3900,
    exportKwh: 4500,
    solarSupplyHc: 14500,
    solarUsageHc: 3050,
    solarFitHc: 1000,
    lowSupplyHc: 11000,
    lowUsageHc: 2650,
    lowFitHc: 350
  }),
  'nsw-no-solar': Object.freeze({
    zone: 'ausgrid',
    selectedPlan: 'low',
    importKwh: 3900,
    exportKwh: 0,
    solarSupplyHc: 14500,
    solarUsageHc: 3050,
    solarFitHc: 1000,
    lowSupplyHc: 11000,
    lowUsageHc: 2650,
    lowFitHc: 350
  }),
  'qld-solar': Object.freeze({
    zone: 'energex',
    selectedPlan: 'solar',
    importKwh: 4600,
    exportKwh: 5500,
    solarSupplyHc: 14500,
    solarUsageHc: 3050,
    solarFitHc: 1000,
    lowSupplyHc: 11000,
    lowUsageHc: 2650,
    lowFitHc: 350
  }),
  'vic-vdo-solar': Object.freeze({
    zone: 'citipower',
    selectedPlan: 'low',
    importKwh: 4000,
    exportKwh: 3000,
    solarSupplyHc: 11500,
    solarUsageHc: 2450,
    solarFitHc: 800,
    lowSupplyHc: 9500,
    lowUsageHc: 2150,
    lowFitHc: 200
  })
});

function parseStrictQuantityInt(raw, { min = 0, max = MAX_KWH } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/,/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'grouping-disabled', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseStrictScaledDecimal(raw, { digits = 2, min = 0, max = MAX_SUPPLY_HC } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/,/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'grouping-disabled', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function fmtAudCents(cents, { signed = false } = {}) {
  return CK.formatMoneyBidi(cents, {
    symbol: 'A$',
    digits: 2,
    forceDecimals: true,
    signed,
    locale: 'en-AU',
    isRtl: false
  });
}

function fmtSignedAudCents(cents) {
  return fmtAudCents(cents, { signed: true });
}

function fmtCentsRateFromHc(hc) {
  const val = Math.round(Number(hc) || 0);
  return `${(val / 100).toFixed(2)}¢`;
}

function fmtCentsRateFromTtc(ttc) {
  const val = Math.round(Number(ttc) || 0);
  return val % 100 === 0 ? `${(val / 10000).toFixed(2)}¢` : `${(val / 10000).toFixed(4)}¢`;
}

function fmtScaledInputFromHc(hc) {
  const val = Math.round(Number(hc) || 0);
  return (val / 100).toFixed(2);
}

function fmtPctFromBps(bps) {
  const val = Math.round(Number(bps) || 0);
  const absStr = (Math.abs(val) / 100).toFixed(2);
  if (val < 0) return `${absStr}% less`;
  if (val > 0) return `${absStr}% more`;
  return '0.00% (equal)';
}

function fmtInt(n) {
  const num = Math.round(Number(n) || 0);
  const mag = Math.abs(num);
  const neg = num < 0 && mag > 0 ? '−' : '';
  return `${neg}${new Intl.NumberFormat('en-AU', { maximumFractionDigits: 0 }).format(mag)}`;
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    zone: ZONES.includes(obj.zone) ? obj.zone : DEFAULT_STATE.zone,
    selectedPlan: PLANS.includes(obj.selectedPlan) ? obj.selectedPlan : DEFAULT_STATE.selectedPlan,
    importKwh: clampInt(obj.importKwh, 0, MAX_KWH, DEFAULT_STATE.importKwh),
    exportKwh: clampInt(obj.exportKwh, 0, MAX_KWH, DEFAULT_STATE.exportKwh),
    solarSupplyHc: clampInt(obj.solarSupplyHc, MIN_SUPPLY_HC, MAX_SUPPLY_HC, DEFAULT_STATE.solarSupplyHc),
    solarUsageHc: clampInt(obj.solarUsageHc, MIN_USAGE_HC, MAX_USAGE_HC, DEFAULT_STATE.solarUsageHc),
    solarFitHc: clampInt(obj.solarFitHc, 0, MAX_FIT_HC, DEFAULT_STATE.solarFitHc),
    lowSupplyHc: clampInt(obj.lowSupplyHc, MIN_SUPPLY_HC, MAX_SUPPLY_HC, DEFAULT_STATE.lowSupplyHc),
    lowUsageHc: clampInt(obj.lowUsageHc, MIN_USAGE_HC, MAX_USAGE_HC, DEFAULT_STATE.lowUsageHc),
    lowFitHc: clampInt(obj.lowFitHc, 0, MAX_FIT_HC, DEFAULT_STATE.lowFitHc)
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.zone === p.zone &&
      st.importKwh === p.importKwh &&
      st.exportKwh === p.exportKwh &&
      st.solarSupplyHc === p.solarSupplyHc &&
      st.solarUsageHc === p.solarUsageHc &&
      st.solarFitHc === p.solarFitHc &&
      st.lowSupplyHc === p.lowSupplyHc &&
      st.lowUsageHc === p.lowUsageHc &&
      st.lowFitHc === p.lowFitHc
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    z: s.zone,
    p: s.selectedPlan,
    i: String(s.importKwh),
    e: String(s.exportKwh),
    ss: fmtScaledInputFromHc(s.solarSupplyHc),
    su: fmtScaledInputFromHc(s.solarUsageHc),
    sf: fmtScaledInputFromHc(s.solarFitHc),
    ls: fmtScaledInputFromHc(s.lowSupplyHc),
    lu: fmtScaledInputFromHc(s.lowUsageHc),
    lf: fmtScaledInputFromHc(s.lowFitHc)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('z') && !p.has('i') && !p.has('e') && !p.has('p')) return null;

    const z = p.get('z') ?? DEFAULT_STATE.zone;
    const plan = p.get('p') ?? DEFAULT_STATE.selectedPlan;
    if (!ZONES.includes(z) || !PLANS.includes(plan)) return null;

    const readInt = (key, fallback, min, max) => {
      if (!p.has(key)) return { ok: true, value: fallback };
      return parseStrictQuantityInt(p.get(key), { min, max });
    };
    const readDec = (key, fallback, min, max) => {
      if (!p.has(key)) return { ok: true, value: fallback };
      return parseStrictScaledDecimal(p.get(key), { digits: 2, min, max });
    };

    const pi = readInt('i', DEFAULT_STATE.importKwh, 0, MAX_KWH);
    const pe = readInt('e', DEFAULT_STATE.exportKwh, 0, MAX_KWH);
    const pss = readDec('ss', DEFAULT_STATE.solarSupplyHc, MIN_SUPPLY_HC, MAX_SUPPLY_HC);
    const psu = readDec('su', DEFAULT_STATE.solarUsageHc, MIN_USAGE_HC, MAX_USAGE_HC);
    const psf = readDec('sf', DEFAULT_STATE.solarFitHc, 0, MAX_FIT_HC);
    const pls = readDec('ls', DEFAULT_STATE.lowSupplyHc, MIN_SUPPLY_HC, MAX_SUPPLY_HC);
    const plu = readDec('lu', DEFAULT_STATE.lowUsageHc, MIN_USAGE_HC, MAX_USAGE_HC);
    const plf = readDec('lf', DEFAULT_STATE.lowFitHc, 0, MAX_FIT_HC);

    if (!pi.ok || !pe.ok || !pss.ok || !psu.ok || !psf.ok || !pls.ok || !plu.ok || !plf.ok) {
      return null;
    }

    return normalizeStateRuntime({
      zone: z,
      selectedPlan: plan,
      importKwh: pi.value,
      exportKwh: pe.value,
      solarSupplyHc: pss.value,
      solarUsageHc: psu.value,
      solarFitHc: psf.value,
      lowSupplyHc: pls.value,
      lowUsageHc: plu.value,
      lowFitHc: plf.value
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'importKwh', domId: 'importKwhInput', kind: 'int', min: 0, max: MAX_KWH },
  { stateKey: 'exportKwh', domId: 'exportKwhInput', kind: 'int', min: 0, max: MAX_KWH },
  { stateKey: 'solarSupplyHc', domId: 'solarSupplyInput', kind: 'dec2', min: MIN_SUPPLY_HC, max: MAX_SUPPLY_HC },
  { stateKey: 'solarUsageHc', domId: 'solarUsageInput', kind: 'dec2', min: MIN_USAGE_HC, max: MAX_USAGE_HC },
  { stateKey: 'solarFitHc', domId: 'solarFitInput', kind: 'dec2', min: 0, max: MAX_FIT_HC },
  { stateKey: 'lowSupplyHc', domId: 'lowSupplyInput', kind: 'dec2', min: MIN_SUPPLY_HC, max: MAX_SUPPLY_HC },
  { stateKey: 'lowUsageHc', domId: 'lowUsageInput', kind: 'dec2', min: MIN_USAGE_HC, max: MAX_USAGE_HC },
  { stateKey: 'lowFitHc', domId: 'lowFitInput', kind: 'dec2', min: 0, max: MAX_FIT_HC }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  const cheapestCode = intOut('cheapestCode');
  const cheapestPlan = cheapestCode === 0 ? 'solar' : (cheapestCode === 1 ? 'low' : (cheapestCode === 2 ? 'ref' : 'tie'));
  const solarNetRawCents = intOut('solarNetRawCents');
  const lowNetRawCents = intOut('lowNetRawCents');
  const refNetRawCents = intOut('refNetRawCents');
  const ranked = [
    { id: 'solar', netRawCents: solarNetRawCents },
    { id: 'low', netRawCents: lowNetRawCents },
    { id: 'ref', netRawCents: refNetRawCents }
  ].sort((a, b) => a.netRawCents - b.netRawCents);

  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    modelKwh: intOut('modelKwh'),
    officialRefCents: intOut('officialRefCents'),
    refSupplyTtc: intOut('refSupplyTtc'),
    refUsageTtc: intOut('refUsageTtc'),
    isVdo: intOut('isVdo') === 1,
    refSupplyCents: intOut('refSupplyCents'),
    refUsageCents: intOut('refUsageCents'),
    refGrossCents: intOut('refGrossCents'),
    refGstCents: intOut('refGstCents'),
    refFitCreditCents: intOut('refFitCreditCents'),
    refNetRawCents,
    refNetPayableCents: intOut('refNetPayableCents'),
    refQuarterlyNetCents: intOut('refQuarterlyNetCents'),
    refMonthlyNetCents: intOut('refMonthlyNetCents'),
    solarSupplyCents: intOut('solarSupplyCents'),
    solarUsageCents: intOut('solarUsageCents'),
    solarGrossCents: intOut('solarGrossCents'),
    solarGstCents: intOut('solarGstCents'),
    solarFitCreditCents: intOut('solarFitCreditCents'),
    solarNetRawCents,
    solarNetPayableCents: intOut('solarNetPayableCents'),
    solarCreditCarryoverCents: intOut('solarCreditCarryoverCents'),
    solarQuarterlyNetCents: intOut('solarQuarterlyNetCents'),
    solarMonthlyNetCents: intOut('solarMonthlyNetCents'),
    solarVsRefBps: intOut('solarVsRefBps'),
    lowSupplyCents: intOut('lowSupplyCents'),
    lowUsageCents: intOut('lowUsageCents'),
    lowGrossCents: intOut('lowGrossCents'),
    lowGstCents: intOut('lowGstCents'),
    lowFitCreditCents: intOut('lowFitCreditCents'),
    lowNetRawCents,
    lowNetPayableCents: intOut('lowNetPayableCents'),
    lowCreditCarryoverCents: intOut('lowCreditCarryoverCents'),
    lowQuarterlyNetCents: intOut('lowQuarterlyNetCents'),
    lowMonthlyNetCents: intOut('lowMonthlyNetCents'),
    lowVsRefBps: intOut('lowVsRefBps'),
    selectedSupplyCents: intOut('selectedSupplyCents'),
    selectedUsageCents: intOut('selectedUsageCents'),
    selectedGrossCents: intOut('selectedGrossCents'),
    selectedGstCents: intOut('selectedGstCents'),
    selectedFitCreditCents: intOut('selectedFitCreditCents'),
    selectedNetRawCents: intOut('selectedNetRawCents'),
    selectedNetPayableCents: intOut('selectedNetPayableCents'),
    selectedCreditCarryoverCents: intOut('selectedCreditCarryoverCents'),
    selectedQuarterlyNetCents: intOut('selectedQuarterlyNetCents'),
    selectedMonthlyNetCents: intOut('selectedMonthlyNetCents'),
    selectedVsRefBps: intOut('selectedVsRefBps'),
    breakEvenExportKwh: intOut('breakEvenExportKwh'),
    breakEvenStatus: intOut('breakEvenStatus'),
    cheapestNetRawCents: intOut('cheapestNetRawCents'),
    runnerUpNetRawCents: intOut('runnerUpNetRawCents'),
    savingsVsRunnerUpCents: intOut('savingsVsRunnerUpCents'),
    selectedVsCheapestCents: intOut('selectedVsCheapestCents'),
    bestSavingsVsRefCents: intOut('bestSavingsVsRefCents'),
    cheapestCode,
    cheapestPlan,
    runnerUpPlan: ranked[1].id,
    highestPlan: ranked[2].id
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const cleanRuntime = normalizeStateRuntime(state);
  const effectiveEvalDate = options.evaluationDate ?? '2026-07-01';
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, effectiveEvalDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = fSpec.kind === 'int'
        ? parseStrictQuantityInt(rawDraft, { min: fSpec.min, max: fSpec.max })
        : parseStrictScaledDecimal(rawDraft, { digits: 2, min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: fSpec.kind,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    zone: cleanRuntime.zone,
    selectedPlan: cleanRuntime.selectedPlan,
    importKwh: String(cleanRuntime.importKwh),
    exportKwh: String(cleanRuntime.exportKwh),
    solarSupplyCents: fmtScaledInputFromHc(cleanRuntime.solarSupplyHc),
    solarUsageCents: fmtScaledInputFromHc(cleanRuntime.solarUsageHc),
    solarFitCents: fmtScaledInputFromHc(cleanRuntime.solarFitHc),
    lowSupplyCents: fmtScaledInputFromHc(cleanRuntime.lowSupplyHc),
    lowUsageCents: fmtScaledInputFromHc(cleanRuntime.lowUsageHc),
    lowFitCents: fmtScaledInputFromHc(cleanRuntime.lowFitHc)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeSolarDmoPlan(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const zone = src.zone !== undefined ? src.zone : DEFAULT_STATE.zone;
  if (!ZONES.includes(zone)) {
    return { ok: false, status: 'invalid', errorField: 'zone', actionsAllowed: false, snapshot: null };
  }
  const selectedPlan = src.selectedPlan !== undefined ? src.selectedPlan : DEFAULT_STATE.selectedPlan;
  if (!PLANS.includes(selectedPlan)) {
    return { ok: false, status: 'invalid', errorField: 'selectedPlan', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = {
    ...DEFAULT_STATE,
    zone,
    selectedPlan
  };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = fSpec.kind === 'int'
        ? parseStrictQuantityInt(rawVal, { min: fSpec.min, max: fSpec.max })
        : parseStrictScaledDecimal(rawVal, { digits: 2, min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorField: fSpec.stateKey,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null
        };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate,
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  ZONES,
  PLANS,
  MAX_KWH,
  MIN_SUPPLY_HC,
  MAX_SUPPLY_HC,
  MIN_USAGE_HC,
  MAX_USAGE_HC,
  MAX_FIT_HC,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  parseStrictQuantityInt,
  parseStrictScaledDecimal,
  fmtAudCents,
  fmtSignedAudCents,
  fmtCentsRateFromHc,
  fmtCentsRateFromTtc,
  fmtScaledInputFromHc,
  fmtPctFromBps,
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeSolarDmoPlan
});
})();

if (typeof module !== 'undefined') {
  module.exports = AuSolarDmoCalc;
}
