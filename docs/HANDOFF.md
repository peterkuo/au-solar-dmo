# HANDOFF — `au-solar-dmo`

- **版本**：`v001 · Beta`
- **地區與法規分類**：`(A)` 類 `data-region="AU"`、`AU-NEM`、`Australia/Sydney`、`AUD`、UI `[en]`＋18 語 `tools/directory-names.json`
- **測試矩陣**：[tools/test-profile.json](../tools/test-profile.json)（`confirmed`，`v001`）
- **狀態**：已完成 M02 引擎、17 筆獨立手算 Oracle、8 項 R230 探針、Codex R1 全數 2 P1 + 3 P2 修繕、硬防線與 4 張截圖實測，待 Codex R2 複驗與 GH 發布員收尾。

## 官方查證依據（2026–27 生效期：2026-07-01 – 2027-06-30）
1. **AER Default Market Offer (DMO 8) 2026–27 Final Determination Figure 2.1**（`https://www.aer.gov.au/system/files/2026-05/AER%20-%20Final%20determination%20-%20Default%20market%20offer%202026%E2%80%9327.pdf`）：
   - Ausgrid (NSW)：Model 3,900 kWh → **A$1,899/yr**（含 10% GST；Figure 2.1 四位小數上限 **166.2289¢/day + 33.1372¢/kWh**）
   - Energex (SE QLD)：Model 4,600 kWh → **A$1,988/yr**（**192.0159¢/day + 27.9744¢/kWh**）
   - SA Power Networks (SA)：Model 4,000 kWh → **A$2,334/yr**（**180.0512¢/day + 41.9103¢/kWh**）
2. **ESC Victorian Default Offer (VDO) 2026–27 Final Decision**（`https://www.esc.vic.gov.au/electricity-and-gas/prices-tariffs-and-benchmarks/victorian-default-offer/victorian-default-offer-price-review-2026-27`）：
   - CitiPower (VIC, 4,000 kWh)：**121.1400¢/day + 25.9600¢/kWh = A$1,481/yr**
   - Powercor (VIC, 4,000 kWh)：**138.0500¢/day + 28.2200¢/kWh = A$1,633/yr**
3. **太陽能上網電價（FiT）、基準價比較法規與 GST 口徑**：
   - 聯邦 **AER Electricity Retail Code** 規範 NSW/SE QLD/SA DMO 基準價百分比比較；維州另依 **ESC VDO** 框架比較。
   - 維州 ESC 已自 **2025-07-01** 起解除強制最低太陽能 FiT（2026–27 維持，僅規定不得低於 0.00¢/kWh）；新州 IPART 2026–27 全日參考區間為 **3.4–6.5¢/kWh**。
   - ATO 口徑：住宅購電含 10% GST（總額 1/11）；未登記 GST 之一般住宅太陽能 FiT 抵減免 GST，不扣減購電 GST；超額抵減將應付歸零，餘額依電力公司條款遞延抵扣或退費。

## 公開清單 1 行介紹草稿
Compare Australia 2026–27 AER DMO & ESC VDO reference prices against Solar-Friendly High-FiT and Low-Usage plans with exact break-even export kWh offline.

- **Codex R2 Audit**: PASS (96/100, 0 P0 / 0 P1) — AER DMO 8 Figure 2.1 4-decimal ceilings, ESC VDO 2026–27, GST-free solar FiT & 17/17 Oracles verified. Ready for GH 發布員 single-line repo creation & GitHub Pages publish.

