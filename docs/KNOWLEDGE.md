# KNOWLEDGE — `au-solar-dmo`

## 🎯 願景、憲法與真人原話
- 打造澳洲 2026–27 AER DMO 8（NSW Ausgrid／SE QLD Energex／SA Power Networks）與 ESC VDO（VIC CitiPower／Powercor）住宅電費與太陽能上網電價（FiT）三方案離線比較工具，完整呈現 AER 基準價百分比差、10% GST 與免稅 FiT 帳務拆解，以及高 FiT 太陽能方案打敗低用電方案的精確損益兩平出口度數（kWh）。

## 💡 給人看的技術真相與決策依據
- **AER DMO vs ESC VDO 口徑差異**：維州 ESC 直接公告精確日租與度電單價（如 CitiPower 121.14¢/day + 25.96¢/kWh），而 AER DMO 8 係針對標準年用電量設定總額上限（Ausgrid A$1,899 / 3,900 kWh），本工具以對齊該總額上限之代表性單一費率作為任意度數縮放基準，並於說明中清楚揭露。
- **ATO 住宅太陽能 GST 規則**：買電與賣電為獨立交易，住宅太陽能 FiT 抵減免 GST 且不折抵買電的 10% GST（買電總額的 1/11）；超額 FiT 抵減將帳單應付歸零並轉為帳上遞延抵用額。
- **CEIL 損益兩平出口度數**：以純 BigInt `CEIL` 計算太陽能高 FiT 方案超越低用電方案的最小整數年出口度數，確保在該度數當點太陽能方案嚴格 ≤ 低用電方案。

## ⭐ 核心決策與踩坑解法
- 全域使用 `BigInt` 澳分與百分之一分（`HALF_UP`／`CEIL`），零浮點誤差。
- `DERIVED_OUTPUT_IDS` 涵蓋 `traceRuleVal` 與全部動態子讀數／提示，錯誤草稿即刻撤回所有衍生 DOM；預設拒載個人度數與報價之分享連結（`privacy.share: "none"`）。

## 📥 近期收件區
- `v001` 首版建置完成（2026-12-30）。
- `v003` MAINT-0101 法規修繕（2027-01-01）：依 ESC *Guideline: Advertising energy prices* 將維州 VDO 比較分母由整元（A$1,481 / A$1,633）修正為 4,000 kWh 精確澳分（`148056`c = A$1,480.56、`163268`c = A$1,632.68），消除 VDO 同費率誤報 `-0.03%`／`-0.02%` 之誤差；保留聯邦 AER DMO 獨立公告整元基準價（A$1,899 / A$1,988 / A$2,334）。`docs/LAW-SPEC.md` 升格 `R0-VERIFIED`，新增 `AU-DMO-18-POWERCOR-VDO-PARITY`（共 18 筆 Oracle），全數本機驗收通過，待 Codex 獨立複驗。
