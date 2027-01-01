# HANDOFF — `au-solar-dmo`

- **版本**：`v003`（本機修繕完成，尚未 `git push`／未發布）
- **地區與法規分類**：`(A)` 類 `data-region="AU"`、`AU-NEM`、`Australia/Sydney`、`AUD`、UI `[en]`＋18 語 `tools/directory-names.json`
- **測試矩陣**：[tools/test-profile.json](../tools/test-profile.json)（`confirmed`，`v001`）
- **狀態**：MAINT-0101（Inbox #658）本機法規修繕完成。已依一次官方法源完成 R274 核實並將 `docs/LAW-SPEC.md` 升格為 `R0-VERIFIED`；修正維州 ESC VDO 比較分母為精確 4,000 kWh 澳分（CitiPower `148056`c = A$1,480.56、Powercor `163268`c = A$1,632.68），使與 VDO 相同費率之方案正確回報 `0.00% (equal)`，同時保留聯邦 AER DMO 獨立公告之整元基準比較價（A$1,899 / A$1,988 / A$2,334）。已新增 `AU-DMO-18-POWERCOR-VDO-PARITY`（共 18/18 Oracle）並通過全部本機硬防線。**待 Codex ThinkTank-2 / Maintenance Control / 獨立驗收中心複驗（未自簽、未推送、未發布）。**

## 官方查證依據（2026–27 生效期：2026-07-01 – 2027-06-30）
1. **AER Default Market Offer (DMO 8) 2026–27 Final Determination Figure 2.1**（`https://www.aer.gov.au/system/files/2026-05/AER%20-%20Final%20determination%20-%20Default%20market%20offer%202026%E2%80%9327.pdf`）：
   - Ausgrid (NSW)：Model 3,900 kWh → **A$1,899/yr**（含 10% GST；Figure 2.1 四位小數上限 **166.2289¢/day + 33.1372¢/kWh**）
   - Energex (SE QLD)：Model 4,600 kWh → **A$1,988/yr**（**192.0159¢/day + 27.9744¢/kWh**）
   - SA Power Networks (SA)：Model 4,000 kWh → **A$2,334/yr**（**180.0512¢/day + 41.9103¢/kWh**）
2. **ESC Victorian Default Offer (VDO) 2026–27 Final Decision & Gazette S273**（`https://www.esc.vic.gov.au/electricity-and-gas/prices-tariffs-and-benchmarks/victorian-default-offer`）：
   - CitiPower (VIC, 4,000 kWh)：**121.1400¢/day + 25.9600¢/kWh = A$1,480.56/yr**（整元標題約 A$1,481/yr）
   - Powercor (VIC, 4,000 kWh)：**138.0500¢/day + 28.2200¢/kWh = A$1,632.68/yr**（整元標題約 A$1,633/yr）
   - 依 ESC *Guideline: Advertising energy prices*，VDO 百分比比較以 4,000 kWh 精確 VDO 費用（`148056`c / `163268`c）為分母，確保同費率為 `0.00%`。
3. **太陽能上網電價（FiT）、基準價比較法規與 GST 口徑**：
   - 聯邦 **AER Electricity Retail Code** 規範 NSW/SE QLD/SA DMO 基準價百分比比較；維州另依 **ESC VDO** 框架比較。
   - 維州 ESC 已自 **2025-07-01** 起解除強制最低太陽能 FiT（2026–27 維持，僅規定不得低於 0.00¢/kWh）；SE QLD（Energex）與 SA（ESCOSA）亦由電力公司自訂（QCA 6.006¢/kWh 僅適用於區域 Ergon Energy）；新州 IPART 2026–27 全日參考區間為 **3.4–6.5¢/kWh**。
   - ATO 口徑：住宅購電含 10% GST（總額 1/11）；未登記 GST 之一般住宅太陽能 FiT 抵減免 GST，不扣減購電 GST；超額抵減將應付歸零，餘額依電力公司條款遞延抵扣或退費。

## 公開清單 1 行介紹草稿
Compare Australia 2026–27 AER DMO & ESC VDO reference prices against Solar-Friendly High-FiT and Low-Usage plans with exact break-even export kWh offline.

- **MAINT-0101 (`v003`, 2027-01-01)**: Local remediation completed (`docs/LAW-SPEC.md` `R0-VERIFIED`, VDO exact-cent denominator fix, 18/18 Oracles, 23/23 `verify.mjs`, `stability-lint --strict` 0 err / 0 warn, `stability-smoke` 8/8). **Pending independent re-verification by Codex ThinkTank-2 / Maintenance Control / Independent Verification Center** (NO push/publish performed).

