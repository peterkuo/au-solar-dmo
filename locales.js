'use strict';

// (A)-class AU regional Beta dictionary [en] (R127 / R130 / R266).
const messages = {
  "en": {
    "name": "English (AU)",
    "appTitle": "AU Solar & DMO",
    "regionBadge": "AU · DMO / VDO",
    "lawReviewText": "2026–27 AER DMO / ESC VDO checkpoint (1 July 2027) reached. Verify latest 2027–28 determinations on aer.gov.au and esc.vic.gov.au.",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Settings",
    "close": "Close",
    "undo": "Undo",
    "undoBtn": "Undo",
    "undoAction": "Undo previous step",
    "redoAction": "Redo next step",
    "share": "Share app link",
    "shareCopied": "App link copied to clipboard.",
    "titleCopied": "App title copied.",
    "shareFailed": "Could not share automatically. Copy the link manually.",
    "storageRecoveryMsg": "Saved settings use a newer or unreadable format. Running on safe defaults.",
    "storageRecoverBtn": "Reset saved data",
    "storageConflictMsg": "Another tab updated the saved inputs.",
    "storageReloadBtn": "Reload saved data",
    "orphanLockConfirmMsg": "Active write lock detected. Confirm other tabs are closed to unlock.",
    "orphanLockConfirmBtn": "Other tabs closed — unlock",
    "mirrorSyncWarn": "Saved in v2 (v1 compatibility mirror sync limited).",
    "errorRecovery": "Unexpected error. Reset inputs or reload the page.",
    "dateNotApplicableHint": "The evaluation date is outside the covered 2026–27 DMO / VDO determination period.",
    "heroLabel": "Estimated Annual Net Bill (Incl. 10% GST · After GST-Free Solar FiT)",
    "statusPaused": "Check input",
    "statusCheapest": "Lowest Net Plan",
    "statusExactTie": "Exact Tie",
    "statusAboveCheapestFmt": "+{extra}/yr vs {cheapest}",
    "heroBillFmt": "{annual}/yr",
    "heroSubFmt": "{qtr}/qtr ({mo}/mo) · {plan} · {zone}",
    "heroCreditSubFmt": "A$0.00 payable · {credit}/yr excess solar credit carryover · {plan}",
    "barsHeading": "Annual Net Bill Comparison (365-Day Supply + Usage − Solar FiT)",
    "barSolarLabel": "Solar Market Offer",
    "barLowLabel": "Low-Usage Plan",
    "barRefLabel": "2026–27 DMO/VDO",
    "planSolar": "Solar Market Offer",
    "planLow": "Low-Usage Plan",
    "planRef": "DMO / VDO Reference",
    "zoneAusgrid": "Ausgrid (NSW · DMO A$1,899)",
    "zoneEnergex": "Energex (SE QLD · DMO A$1,988)",
    "zoneSapn": "SA Power Networks (SA · DMO A$2,334)",
    "zoneCitipower": "CitiPower (VIC · VDO A$1,481)",
    "zonePowercor": "Powercor (VIC · VDO A$1,633)",
    "kpiRefPctLabel": "AER / ESC Ref Price %",
    "kpiRefPctSubFmt": "{pct} than 2026–27 {reg} ({refAmt} at {modelKwh} kWh, excl. FiT)",
    "kpiRefIsBenchmarkSub": "Official 2026–27 {reg} standing-offer benchmark (0.00% diff)",
    "kpiFitLabel": "Solar FiT Credit (GST-Free)",
    "kpiFitSubFmt": "{exportKwh} kWh × {fitRate}/kWh · Gross {gross} (10% GST: {gst})",
    "kpiFitCarrySubFmt": "Floors bill at A$0.00 · +{carry} carries over/refunds per retailer terms · GST {gst}",
    "kpiBreakEvenLabel": "Solar vs Low Break-Even",
    "kpiBreakEvenKwhFmt": "~{kwh} kWh/yr",
    "kpiBreakEvenNormalSub": "Export > ~{kwh} kWh/yr (est., ±1¢ rounding at tie) for Solar Offer to beat Low-Usage",
    "kpiBreakEvenZeroVal": "No crossover",
    "kpiBreakEvenZeroSub": "Solar Offer is already cheaper or equal at 0 kWh export",
    "kpiBreakEvenNoneVal": "No crossover",
    "kpiBreakEvenNoneSub": "Low-Usage always beats Solar Offer (higher gross & no FiT edge)",
    "kpiBreakEvenInvSub": "Low-Usage beats Solar Offer above ~{kwh} kWh/yr (est., ±1¢ rounding at tie)",
    "kpiSupplyLabel": "365-Day Supply + Usage",
    "kpiSupplySubFmt": "Supply {supply} + Usage {usage} (incl. {gst} GST)",
    "insightCheapestFmt": "{selected} is the lowest-cost plan for {importKwh} kWh import & {exportKwh} kWh export, beating {runnerUp} by {gap}/yr and the 2026–27 {reg} by {vsRef}/yr.",
    "insightSelectedAboveFmt": "{selected} costs +{extra}/yr more than {cheapest} ({cheapestAmt}/yr) at {importKwh} kWh import & {exportKwh} kWh export. Best plan saves {vsRef}/yr vs 2026–27 {reg}.",
    "insightTieFmt": "At {importKwh} kWh import & {exportKwh} kWh export, the lowest plans tie at {annual}/yr. Compare FiT export caps, exit fees, and rate lock terms.",
    "presetLabel": "Quick 2026–27 Australian Household Profiles",
    "presetNswSolar": "NSW Solar · 3.9k/4.5k",
    "presetNswNoSolar": "NSW No Solar · 3.9k",
    "presetQldSolar": "QLD Solar · 4.6k/5.5k",
    "presetVicSolar": "VIC VDO · 4.0k/3.0k",
    "zoneLabel": "Distribution Zone (2026–27 DMO / VDO)",
    "planLabel": "Selected / Highlighted Plan",
    "planRefBtn": "DMO/VDO Ref",
    "planSolarBtn": "Solar Offer",
    "planLowBtn": "Low-Usage",
    "importKwhLabel": "Annual Grid Import (kWh/yr)",
    "exportKwhLabel": "Annual Solar Export (kWh/yr · 0 = none)",
    "zoneRateHintFmt": "{reg} ref: {supply}/day + {usage}/kWh (model {modelKwh} kWh = {refAmt}) · {fitNote}",
    "fitNoteNsw": "IPART NSW FiT 3.4–6.5¢/kWh",
    "fitNoteVic": "VIC min FiT deregulated since 1 Jul 2025 (≥0.00¢)",
    "fitNoteNem": "Retailer-set solar FiT (GST-free for non-GST households)",
    "solarPlanHeading": "Solar-Friendly Market Offer (High FiT · Incl. 10% GST Supply/Usage)",
    "lowPlanHeading": "Low-Usage / Value Market Plan (Low Supply/Usage · Standard FiT)",
    "supplyLabel": "Supply (¢/day)",
    "usageLabel": "Usage (¢/kWh)",
    "fitLabel": "Solar FiT (¢/kWh)",
    "invalidIntFmt": "Enter a whole number from {min} to {max} kWh (no commas or decimals).",
    "invalidDec2Fmt": "Enter a rate from {min} to {max} ¢ (up to 2 decimal places).",
    "formulaRuleBar": "Exact BigInt AUD cents (HALF_UP) · 10% GST on grid imports · GST-free solar FiT",
    "traceLabel": "Active ruleset:",
    "shareIncludeScenarioLabel": "Include my kWh usage, tariff quotes & # link when sharing",
    "shareResultBtn": "Share",
    "copySummary": "Copy",
    "exportCsvBtn": "CSV",
    "exportCsvAria": "Export Australia DMO/VDO & Solar FiT comparison as UTF-8 CSV",
    "csvExported": "Australia electricity & solar plan CSV exported.",
    "printBtn": "Print",
    "printAria": "Print A4 electricity & solar plan comparison",
    "reset": "Reset",
    "resetDone": "Reset to Ausgrid NSW 6.6 kW solar profile (3,900 kWh import · 4,500 kWh export).",
    "shareSuccess": "Summary ready to share.",
    "copied": "Electricity & solar plan summary copied.",
    "copiedSuccess": "Electricity & solar plan summary & scenario link copied.",
    "copyFallback": "Automatic copy unavailable — copy the selected text below.",
    "copyManualHint": "Select and copy the Australia electricity & solar summary:",
    "sharePublicText": "Australia Electricity & Solar FiT Comparator (2026–27 AER DMO & ESC VDO) — 100% offline comparison of DMO/VDO Reference, Solar-Friendly High-FiT, and Low-Usage plans with exact break-even export kWh.",
    "summaryTemplate": "AU Solar & DMO 2026–27 ({zone}, {importKwh} kWh import, {exportKwh} kWh export, {plan}): {annual}/yr net ({qtr}/qtr) | Solar Offer: {solar}/yr ({solarPct} vs ref) | Low-Usage: {low}/yr ({lowPct} vs ref) | DMO/VDO Ref: {ref}/yr | Break-even export: {be}.",
    "disclaimerShort": "Local informational estimate only — single-rate residential plans without controlled load (10% GST on grid supply/usage; solar FiT GST-free for standard residential households not registered for GST). Excludes TOU, demand tariffs, tiered FiT caps, and VPP bonuses.",
    "csvColItem": "Line Item",
    "csvColValue": "Value",
    "csvColUnit": "Unit",
    "csvZone": "Distribution Zone",
    "csvSelectedPlan": "Selected Plan",
    "csvImportKwh": "Annual Grid Import",
    "csvExportKwh": "Annual Solar Export",
    "csvOfficialRef": "Official 2026–27 DMO / VDO Reference Price",
    "csvRefAnnual": "DMO / VDO Reference Annual Net Bill",
    "csvSolarSupplyRate": "Solar Market Offer Supply Charge",
    "csvSolarUsageRate": "Solar Market Offer Usage Rate",
    "csvSolarFitRate": "Solar Market Offer FiT (GST-Free)",
    "csvSolarGross": "Solar Market Offer Annual Gross (Incl. 10% GST)",
    "csvSolarFitCredit": "Solar Market Offer Annual FiT Credit",
    "csvSolarNetPayable": "Solar Market Offer Annual Net Payable",
    "csvSolarCarryover": "Solar Market Offer Excess Credit Carryover",
    "csvSolarVsRefPct": "Solar Offer vs Official Reference Price",
    "csvLowSupplyRate": "Low-Usage Plan Supply Charge",
    "csvLowUsageRate": "Low-Usage Plan Usage Rate",
    "csvLowFitRate": "Low-Usage Plan FiT (GST-Free)",
    "csvLowGross": "Low-Usage Plan Annual Gross (Incl. 10% GST)",
    "csvLowFitCredit": "Low-Usage Plan Annual FiT Credit",
    "csvLowNetPayable": "Low-Usage Plan Annual Net Payable",
    "csvLowCarryover": "Low-Usage Plan Excess Credit Carryover",
    "csvLowVsRefPct": "Low-Usage Plan vs Official Reference Price",
    "csvSelectedGst": "Selected Plan Embedded 10% GST (1/11th of Gross)",
    "csvBreakEvenKwh": "Solar vs Low-Usage Break-Even Export",
    "csvBreakEvenSolarUnit": "kWh/yr (est. Solar beats Low above)",
    "csvBreakEvenLowUnit": "kWh/yr (est. Low beats Solar above)",
    "csvBreakEvenAlwaysSolar": "No crossover (Solar already cheaper or equal at 0 kWh)",
    "csvBreakEvenAlwaysLow": "No crossover (Low-Usage always cheaper)",
    "rulesHeading": "Official 2026–27 AER DMO 8 & ESC VDO Reference Prices & Solar FiT Rules",
    "rulesBody": "AER Default Market Offer 2026–27 (DMO 8 Final Determination Figure 2.1 & F2026L00643, effective 1 Jul 2026 – 30 Jun 2027, aer.gov.au): Residential flat-rate annual reference prices & 4-decimal incl. 10% GST ceilings (no controlled load) are Ausgrid NSW A$1,899 (3,900 kWh; 166.2289¢/day + 33.1372¢/kWh), Energex SE QLD A$1,988 (4,600 kWh; 192.0159¢/day + 27.9744¢/kWh), and SA Power Networks SA A$2,334 (4,000 kWh; 180.0512¢/day + 41.9103¢/kWh). ESC Victorian Default Offer 2026–27 (esc.vic.gov.au, 4,000 kWh): CitiPower A$1.2114/day + A$0.2596/kWh = A$1,480.56/yr (~A$1,481 headline); Powercor A$1.3805/day + A$0.2822/kWh = A$1,632.68/yr (~A$1,633 headline). Victoria deregulated its regulated minimum solar FiT effective 1 July 2025 (maintained for 2026–27; retailers set their own rate ≥ 0.00¢/kWh); SE QLD (Energex) and SA (ESCOSA) are similarly retailer-set. IPART NSW's 2026–27 all-day solar FiT benchmark is 3.4–6.5¢/kWh (advisory).",
    "scopeHeading": "GST Treatment, Reference Price %, Credit Carryover & Exclusions",
    "scopeBody": "Per ATO guidance, residential electricity supply and usage charges include 10% GST (exact 1/11th of gross grid charges), while solar FiT credits are GST-free for standard residential households not registered for GST and do not reduce the GST payable on grid imports. If annual FiT credits exceed gross grid charges, your net payable floors at A$0.00 and excess credit carries over or is refunded per retailer terms. Under the federal AER Electricity Retail Code (NSW/QLD/SA DMO) and Victoria's ESC VDO framework, each market offer's '% less/more than Reference Price' is computed at the zone's official model annual usage excluding solar FiT. Excludes Time-of-Use (TOU), Solar Sharer Offer (SSO), demand charges, controlled load, tiered FiT export caps, and VPP bonuses.",
    "disclaimerHeading": "Legal Disclaimer & Local Privacy",
    "disclaimerBody": "For local informational comparison only — not an official Energy Made Easy or Victorian Energy Compare Fact Sheet. Always verify live retailer Basic Plan Information Documents (BPID) on energymadeeasy.gov.au or compare.energy.vic.gov.au before switching. All calculations run 100% offline on your device; your usage and quotes are never included in shared links unless you explicitly opt in.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install app or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates automatically when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as a standalone offline HTML file. This does not update the installed app. Download the HTML again for newer versions.",
    "fixedVersion": "This offline HTML file never updates itself automatically, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "Explore more apps by TaiOne",
    "feedback": "Report issue / suggestion / wish",
    "clear": "Reset",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online."
  }
};

function matchLanguage(tag) {
  if (!tag) return null;
  const low = String(tag).toLowerCase();
  if (low === 'en' || low.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list, single) {
  const candidates = Array.isArray(list) && list.length ? list : (single ? [single] : []);
  for (const tag of candidates) {
    const matched = matchLanguage(tag);
    if (matched) return matched;
  }
  return 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
