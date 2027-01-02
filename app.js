'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const auCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof AuSolarDmoCalc !== 'undefined' ? AuSolarDmoCalc : null);

if (!auCalcMod) {
  throw new Error('AuSolarDmoCalc (calc.js) must be loaded before app.js');
}

const {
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
  evaluateRuntimeWithDrafts
} = auCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    zone: {
      type: 'enum',
      options: [...ZONES],
      default: DEFAULT_STATE.zone
    },
    selectedPlan: {
      type: 'enum',
      options: [...PLANS],
      default: DEFAULT_STATE.selectedPlan
    },
    importKwh: {
      type: 'int',
      min: 0,
      max: MAX_KWH,
      default: DEFAULT_STATE.importKwh,
      v2String: true
    },
    exportKwh: {
      type: 'int',
      min: 0,
      max: MAX_KWH,
      default: DEFAULT_STATE.exportKwh,
      v2String: true
    },
    solarSupplyHc: {
      type: 'int',
      min: MIN_SUPPLY_HC,
      max: MAX_SUPPLY_HC,
      default: DEFAULT_STATE.solarSupplyHc,
      v2String: true
    },
    solarUsageHc: {
      type: 'int',
      min: MIN_USAGE_HC,
      max: MAX_USAGE_HC,
      default: DEFAULT_STATE.solarUsageHc,
      v2String: true
    },
    solarFitHc: {
      type: 'int',
      min: 0,
      max: MAX_FIT_HC,
      default: DEFAULT_STATE.solarFitHc,
      v2String: true
    },
    lowSupplyHc: {
      type: 'int',
      min: MIN_SUPPLY_HC,
      max: MAX_SUPPLY_HC,
      default: DEFAULT_STATE.lowSupplyHc,
      v2String: true
    },
    lowUsageHc: {
      type: 'int',
      min: MIN_USAGE_HC,
      max: MAX_USAGE_HC,
      default: DEFAULT_STATE.lowUsageHc,
      v2String: true
    },
    lowFitHc: {
      type: 'int',
      min: 0,
      max: MAX_FIT_HC,
      default: DEFAULT_STATE.lowFitHc,
      v2String: true
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['nsw-solar', 'presetNswSolarBtn'],
    ['nsw-no-solar', 'presetNswNoSolarBtn'],
    ['qld-solar', 'presetQldSolarBtn'],
    ['vic-vdo-solar', 'presetVicSolarBtn']
  ];

  // R266 guardrail: include traceRuleVal and all dynamic hint/sub-metric IDs so error/draft states retract every derived DOM node.
  const DERIVED_OUTPUT_IDS = [
    'heroBillOut',
    'heroSubOut',
    'barSolarVal',
    'barLowVal',
    'barRefVal',
    'refPctOut',
    'refPctSub',
    'fitOut',
    'fitSub',
    'breakEvenOut',
    'breakEvenSub',
    'supplyUsageOut',
    'supplyUsageSub',
    'zoneRateHint',
    'traceRuleVal'
  ];

  function planLabel(p, t) {
    if (p === 'solar') return t.planSolar;
    if (p === 'low') return t.planLow;
    return t.planRef;
  }

  function zoneLabel(z, t) {
    const map = {
      ausgrid: t.zoneAusgrid,
      energex: t.zoneEnergex,
      sapn: t.zoneSapn,
      citipower: t.zoneCitipower,
      powercor: t.zonePowercor
    };
    return map[z] || t.zoneAusgrid;
  }

  function formatBarMoney(netPayableCents, carryoverCents, qtrCents) {
    if (carryoverCents > 0) {
      return `${fmtAudCents(0)}/yr (+${fmtAudCents(carryoverCents)} cr)`;
    }
    return `${fmtAudCents(netPayableCents)}/yr (${fmtAudCents(qtrCents)}/qtr)`;
  }

  function formatBreakEvenShort(res, t) {
    if (res.breakEvenStatus === 0) return t.kpiBreakEvenKwhFmt.replaceAll('{kwh}', fmtInt(res.breakEvenExportKwh));
    if (res.breakEvenStatus === 1) return t.kpiBreakEvenZeroVal;
    if (res.breakEvenStatus === 3) return t.kpiBreakEvenKwhFmt.replaceAll('{kwh}', fmtInt(res.breakEvenExportKwh));
    return t.kpiBreakEvenNoneVal;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'au-solar-dmo',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    derivedOutputIds: DERIVED_OUTPUT_IDS,
    inputs: [
      {
        id: 'importKwhInput',
        field: 'importKwh',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'importKwhDown',
        stepUpId: 'importKwhUp',
        stepDelta: 250,
        stepMin: 0,
        stepMax: MAX_KWH
      },
      {
        id: 'exportKwhInput',
        field: 'exportKwh',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'exportKwhDown',
        stepUpId: 'exportKwhUp',
        stepDelta: 250,
        stepMin: 0,
        stepMax: MAX_KWH
      },
      {
        id: 'solarSupplyInput',
        field: 'solarSupplyHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: MIN_SUPPLY_HC, max: MAX_SUPPLY_HC }),
        formatDisplay: val => fmtScaledInputFromHc(val),
        formatFocus: val => fmtScaledInputFromHc(val),
        stepDownId: 'solarSupplyDown',
        stepUpId: 'solarSupplyUp',
        stepDelta: 500,
        stepMin: MIN_SUPPLY_HC,
        stepMax: MAX_SUPPLY_HC
      },
      {
        id: 'solarUsageInput',
        field: 'solarUsageHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: MIN_USAGE_HC, max: MAX_USAGE_HC }),
        formatDisplay: val => fmtScaledInputFromHc(val),
        formatFocus: val => fmtScaledInputFromHc(val),
        stepDownId: 'solarUsageDown',
        stepUpId: 'solarUsageUp',
        stepDelta: 100,
        stepMin: MIN_USAGE_HC,
        stepMax: MAX_USAGE_HC
      },
      {
        id: 'solarFitInput',
        field: 'solarFitHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: 0, max: MAX_FIT_HC }),
        formatDisplay: val => fmtScaledInputFromHc(val),
        formatFocus: val => fmtScaledInputFromHc(val),
        stepDownId: 'solarFitDown',
        stepUpId: 'solarFitUp',
        stepDelta: 100,
        stepMin: 0,
        stepMax: MAX_FIT_HC
      },
      {
        id: 'lowSupplyInput',
        field: 'lowSupplyHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: MIN_SUPPLY_HC, max: MAX_SUPPLY_HC }),
        formatDisplay: val => fmtScaledInputFromHc(val),
        formatFocus: val => fmtScaledInputFromHc(val),
        stepDownId: 'lowSupplyDown',
        stepUpId: 'lowSupplyUp',
        stepDelta: 500,
        stepMin: MIN_SUPPLY_HC,
        stepMax: MAX_SUPPLY_HC
      },
      {
        id: 'lowUsageInput',
        field: 'lowUsageHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: MIN_USAGE_HC, max: MAX_USAGE_HC }),
        formatDisplay: val => fmtScaledInputFromHc(val),
        formatFocus: val => fmtScaledInputFromHc(val),
        stepDownId: 'lowUsageDown',
        stepUpId: 'lowUsageUp',
        stepDelta: 100,
        stepMin: MIN_USAGE_HC,
        stepMax: MAX_USAGE_HC
      },
      {
        id: 'lowFitInput',
        field: 'lowFitHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: 0, max: MAX_FIT_HC }),
        formatDisplay: val => fmtScaledInputFromHc(val),
        formatFocus: val => fmtScaledInputFromHc(val),
        stepDownId: 'lowFitDown',
        stepUpId: 'lowFitUp',
        stepDelta: 100,
        stepMin: 0,
        stepMax: MAX_FIT_HC
      }
    ],
    segmented: [
      {
        selector: '[data-selected-plan]',
        datasetKey: 'selectedPlan',
        field: 'selectedPlan'
      }
    ],
    renderView({ state, drafts, hasDraftError, t }) {
      const zoneSel = el('zoneSelect');
      if (zoneSel && zoneSel.value !== state.zone) {
        zoneSel.value = state.zone;
      }

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('heroBillOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errTemplate = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'dec2' ? t.invalidDec2Fmt : t.invalidIntFmt);
        const errMsg = errTemplate.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        for (const fillId of ['barSolarFill', 'barLowFill', 'barRefFill']) {
          const fNode = el(fillId);
          if (fNode) fNode.style.width = '0%';
        }
        heroOut.dataset.plan = 'paused';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const regCode = res.isVdo ? 'VDO' : 'DMO';
      const selPlanName = planLabel(state.selectedPlan, t);
      const cheapestName = res.cheapestPlan === 'tie' ? t.statusExactTie : planLabel(res.cheapestPlan, t);
      const runnerUpName = planLabel(res.runnerUpPlan, t);
      const zName = zoneLabel(state.zone, t);

      heroOut.dataset.plan = state.selectedPlan;
      heroOut.textContent = t.heroBillFmt.replaceAll('{annual}', fmtAudCents(res.selectedNetPayableCents));
      if (res.selectedCreditCarryoverCents > 0) {
        el('heroSubOut').textContent = t.heroCreditSubFmt
          .replaceAll('{credit}', fmtAudCents(res.selectedCreditCarryoverCents))
          .replaceAll('{plan}', selPlanName);
      } else {
        el('heroSubOut').textContent = t.heroSubFmt
          .replaceAll('{qtr}', fmtAudCents(res.selectedQuarterlyNetCents))
          .replaceAll('{mo}', fmtAudCents(res.selectedMonthlyNetCents))
          .replaceAll('{plan}', selPlanName)
          .replaceAll('{zone}', zName);
      }

      if (res.cheapestPlan === 'tie' && res.selectedVsCheapestCents === 0) {
        pill.dataset.status = 'tie';
        pill.textContent = t.statusExactTie;
      } else if (res.selectedVsCheapestCents === 0) {
        pill.dataset.status = 'solar';
        pill.textContent = t.statusCheapest;
      } else {
        pill.dataset.status = state.selectedPlan;
        pill.textContent = t.statusAboveCheapestFmt
          .replaceAll('{extra}', fmtAudCents(res.selectedVsCheapestCents))
          .replaceAll('{cheapest}', cheapestName);
      }

      const maxBarVal = Math.max(res.solarNetPayableCents, res.lowNetPayableCents, res.refNetPayableCents, 100);
      const pctW = v => (v > 0 ? Math.min(100, Math.max(5, (v / maxBarVal) * 100)) : 0);

      el('barSolarFill').style.width = `${pctW(res.solarNetPayableCents).toFixed(1)}%`;
      el('barLowFill').style.width = `${pctW(res.lowNetPayableCents).toFixed(1)}%`;
      el('barRefFill').style.width = `${pctW(res.refNetPayableCents).toFixed(1)}%`;

      el('barSolarVal').textContent = formatBarMoney(res.solarNetPayableCents, res.solarCreditCarryoverCents, res.solarQuarterlyNetCents);
      el('barLowVal').textContent = formatBarMoney(res.lowNetPayableCents, res.lowCreditCarryoverCents, res.lowQuarterlyNetCents);
      el('barRefVal').textContent = formatBarMoney(res.refNetPayableCents, 0, res.refQuarterlyNetCents);

      el('barRowSolar').classList.toggle('is-selected', state.selectedPlan === 'solar');
      el('barRowLow').classList.toggle('is-selected', state.selectedPlan === 'low');
      el('barRowRef').classList.toggle('is-selected', state.selectedPlan === 'ref');

      const fitNote = state.zone === 'ausgrid'
        ? t.fitNoteNsw
        : (res.isVdo ? t.fitNoteVic : t.fitNoteNem);
      el('zoneRateHint').textContent = t.zoneRateHintFmt
        .replaceAll('{reg}', regCode)
        .replaceAll('{supply}', fmtCentsRateFromTtc(res.refSupplyTtc))
        .replaceAll('{usage}', fmtCentsRateFromTtc(res.refUsageTtc))
        .replaceAll('{modelKwh}', fmtInt(res.modelKwh))
        .replaceAll('{refAmt}', fmtAudCents(res.officialRefCents))
        .replaceAll('{fitNote}', fitNote);

      const pctText = fmtPctFromBps(res.selectedVsRefBps);
      el('refPctOut').textContent = state.selectedPlan === 'ref' ? `2026–27 ${regCode}` : pctText;
      el('refPctSub').textContent = state.selectedPlan === 'ref'
        ? t.kpiRefIsBenchmarkSub.replaceAll('{reg}', regCode)
        : t.kpiRefPctSubFmt
            .replaceAll('{pct}', pctText)
            .replaceAll('{reg}', regCode)
            .replaceAll('{refAmt}', fmtAudCents(res.officialRefCents))
            .replaceAll('{modelKwh}', fmtInt(res.modelKwh));

      const activeFitHc = state.selectedPlan === 'solar'
        ? state.solarFitHc
        : (state.selectedPlan === 'low' ? state.lowFitHc : 0);
      el('fitOut').textContent = res.selectedFitCreditCents > 0
        ? `−${fmtAudCents(res.selectedFitCreditCents)}/yr`
        : `${fmtAudCents(0)}/yr`;
      el('fitSub').textContent = res.selectedCreditCarryoverCents > 0
        ? t.kpiFitCarrySubFmt
            .replaceAll('{carry}', fmtAudCents(res.selectedCreditCarryoverCents))
            .replaceAll('{gst}', fmtAudCents(res.selectedGstCents))
        : t.kpiFitSubFmt
            .replaceAll('{exportKwh}', fmtInt(state.exportKwh))
            .replaceAll('{fitRate}', fmtCentsRateFromHc(activeFitHc))
            .replaceAll('{gross}', fmtAudCents(res.selectedGrossCents))
            .replaceAll('{gst}', fmtAudCents(res.selectedGstCents));

      el('breakEvenOut').textContent = formatBreakEvenShort(res, t);
      if (res.breakEvenStatus === 0) {
        el('breakEvenSub').textContent = t.kpiBreakEvenNormalSub.replaceAll('{kwh}', fmtInt(res.breakEvenExportKwh));
      } else if (res.breakEvenStatus === 1) {
        el('breakEvenSub').textContent = t.kpiBreakEvenZeroSub;
      } else if (res.breakEvenStatus === 3) {
        el('breakEvenSub').textContent = t.kpiBreakEvenInvSub.replaceAll('{kwh}', fmtInt(res.breakEvenExportKwh));
      } else {
        el('breakEvenSub').textContent = t.kpiBreakEvenNoneSub;
      }

      el('supplyUsageOut').textContent = `${fmtAudCents(res.selectedGrossCents)}/yr`;
      el('supplyUsageSub').textContent = t.kpiSupplySubFmt
        .replaceAll('{supply}', fmtAudCents(res.selectedSupplyCents))
        .replaceAll('{usage}', fmtAudCents(res.selectedUsageCents))
        .replaceAll('{gst}', fmtAudCents(res.selectedGstCents));

      if (res.cheapestPlan === 'tie') {
        banner.dataset.tone = 'neutral';
        banner.textContent = t.insightTieFmt
          .replaceAll('{importKwh}', fmtInt(state.importKwh))
          .replaceAll('{exportKwh}', fmtInt(state.exportKwh))
          .replaceAll('{annual}', fmtAudCents(Math.max(0, res.cheapestNetRawCents)));
      } else if (state.selectedPlan === res.cheapestPlan) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightCheapestFmt
          .replaceAll('{selected}', selPlanName)
          .replaceAll('{importKwh}', fmtInt(state.importKwh))
          .replaceAll('{exportKwh}', fmtInt(state.exportKwh))
          .replaceAll('{runnerUp}', runnerUpName)
          .replaceAll('{gap}', fmtAudCents(res.savingsVsRunnerUpCents))
          .replaceAll('{reg}', regCode)
          .replaceAll('{vsRef}', fmtAudCents(res.bestSavingsVsRefCents));
      } else {
        banner.dataset.tone = state.selectedPlan === 'ref' ? 'warn' : 'low';
        banner.textContent = t.insightSelectedAboveFmt
          .replaceAll('{selected}', selPlanName)
          .replaceAll('{extra}', fmtAudCents(res.selectedVsCheapestCents))
          .replaceAll('{cheapest}', cheapestName)
          .replaceAll('{cheapestAmt}', fmtAudCents(Math.max(0, res.cheapestNetRawCents)))
          .replaceAll('{importKwh}', fmtInt(state.importKwh))
          .replaceAll('{exportKwh}', fmtInt(state.exportKwh))
          .replaceAll('{vsRef}', fmtAudCents(res.bestSavingsVsRefCents))
          .replaceAll('{reg}', regCode);
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: zero personal kWh or tariff quotes unless explicitly opted in.
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const summary = t.summaryTemplate
        .replaceAll('{zone}', zoneLabel(state.zone, t))
        .replaceAll('{importKwh}', fmtInt(state.importKwh))
        .replaceAll('{exportKwh}', fmtInt(state.exportKwh))
        .replaceAll('{plan}', planLabel(state.selectedPlan, t))
        .replaceAll('{annual}', fmtAudCents(res.selectedNetPayableCents))
        .replaceAll('{qtr}', fmtAudCents(res.selectedQuarterlyNetCents))
        .replaceAll('{solar}', fmtAudCents(res.solarNetPayableCents))
        .replaceAll('{solarPct}', fmtPctFromBps(res.solarVsRefBps))
        .replaceAll('{low}', fmtAudCents(res.lowNetPayableCents))
        .replaceAll('{lowPct}', fmtPctFromBps(res.lowVsRefBps))
        .replaceAll('{ref}', fmtAudCents(res.refNetPayableCents))
        .replaceAll('{be}', formatBreakEvenShort(res, t));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const breakEvenCsvRow = res.breakEvenStatus === 0
        ? [{ kind: 'text', value: t.csvBreakEvenKwh }, { kind: 'validated-number', minor: BigInt(res.breakEvenExportKwh), digits: 0 }, { kind: 'text', value: t.csvBreakEvenSolarUnit }]
        : (res.breakEvenStatus === 3
            ? [{ kind: 'text', value: t.csvBreakEvenKwh }, { kind: 'validated-number', minor: BigInt(res.breakEvenExportKwh), digits: 0 }, { kind: 'text', value: t.csvBreakEvenLowUnit }]
            : [{ kind: 'text', value: t.csvBreakEvenKwh }, { kind: 'text', value: 'N/A' }, { kind: 'text', value: res.breakEvenStatus === 1 ? t.csvBreakEvenAlwaysSolar : t.csvBreakEvenAlwaysLow }]);
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvZone }, { kind: 'text', value: zoneLabel(state.zone, t) }, { kind: 'text', value: 'AU-NEM 2026-27' }],
        [{ kind: 'text', value: t.csvSelectedPlan }, { kind: 'text', value: planLabel(state.selectedPlan, t) }, { kind: 'text', value: 'Plan' }],
        [{ kind: 'text', value: t.csvImportKwh }, { kind: 'validated-number', minor: BigInt(state.importKwh), digits: 0 }, { kind: 'text', value: 'kWh/yr' }],
        [{ kind: 'text', value: t.csvExportKwh }, { kind: 'validated-number', minor: BigInt(state.exportKwh), digits: 0 }, { kind: 'text', value: 'kWh/yr' }],
        [{ kind: 'text', value: t.csvOfficialRef }, { kind: 'validated-number', minor: BigInt(res.officialRefCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvRefAnnual }, { kind: 'validated-number', minor: BigInt(res.refNetPayableCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvSolarSupplyRate }, { kind: 'validated-number', minor: BigInt(state.solarSupplyHc), digits: 2 }, { kind: 'text', value: 'cents/day' }],
        [{ kind: 'text', value: t.csvSolarUsageRate }, { kind: 'validated-number', minor: BigInt(state.solarUsageHc), digits: 2 }, { kind: 'text', value: 'cents/kWh' }],
        [{ kind: 'text', value: t.csvSolarFitRate }, { kind: 'validated-number', minor: BigInt(state.solarFitHc), digits: 2 }, { kind: 'text', value: 'cents/kWh' }],
        [{ kind: 'text', value: t.csvSolarGross }, { kind: 'validated-number', minor: BigInt(res.solarGrossCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvSolarFitCredit }, { kind: 'validated-number', minor: BigInt(res.solarFitCreditCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvSolarNetPayable }, { kind: 'validated-number', minor: BigInt(res.solarNetPayableCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvSolarCarryover }, { kind: 'validated-number', minor: BigInt(res.solarCreditCarryoverCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvSolarVsRefPct }, { kind: 'validated-number', minor: BigInt(res.solarVsRefBps), digits: 2 }, { kind: 'text', value: '% vs Ref' }],
        [{ kind: 'text', value: t.csvLowSupplyRate }, { kind: 'validated-number', minor: BigInt(state.lowSupplyHc), digits: 2 }, { kind: 'text', value: 'cents/day' }],
        [{ kind: 'text', value: t.csvLowUsageRate }, { kind: 'validated-number', minor: BigInt(state.lowUsageHc), digits: 2 }, { kind: 'text', value: 'cents/kWh' }],
        [{ kind: 'text', value: t.csvLowFitRate }, { kind: 'validated-number', minor: BigInt(state.lowFitHc), digits: 2 }, { kind: 'text', value: 'cents/kWh' }],
        [{ kind: 'text', value: t.csvLowGross }, { kind: 'validated-number', minor: BigInt(res.lowGrossCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvLowFitCredit }, { kind: 'validated-number', minor: BigInt(res.lowFitCreditCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvLowNetPayable }, { kind: 'validated-number', minor: BigInt(res.lowNetPayableCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvLowCarryover }, { kind: 'validated-number', minor: BigInt(res.lowCreditCarryoverCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        [{ kind: 'text', value: t.csvLowVsRefPct }, { kind: 'validated-number', minor: BigInt(res.lowVsRefBps), digits: 2 }, { kind: 'text', value: '% vs Ref' }],
        [{ kind: 'text', value: t.csvSelectedGst }, { kind: 'validated-number', minor: BigInt(res.selectedGstCents), digits: 2 }, { kind: 'text', value: 'AUD/yr' }],
        breakEvenCsvRow
      ];
    }
  });

  const zoneSel = el('zoneSelect');
  if (zoneSel) {
    zoneSel.onchange = () => {
      const val = zoneSel.value;
      if (!ZONES.includes(val)) return;
      const cur = workbench.getState();
      workbench.applyExternalState(
        { ...cur, zone: val },
        { persist: true, pushToHistory: true, historyLabel: `zone-${val}` }
      );
    };
  }

  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = auCalcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
