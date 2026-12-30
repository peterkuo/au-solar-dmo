# LAW-SPEC — `au-solar-dmo` (`Australia` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `au-solar-dmo`
- **Primary Model / Region**: `M02` · `AU` (`timeZone`: `Australia/Sydney`)
- **Active Law Window**: `2026-07-01` to `2027-06-30` (`reviewDue`: `2027-07-01`)
- **R0 Status**: `DRAFT`（獨立雙核通過後改為 `R0-VERIFIED` · Checked At: `2026-12-31`）
- **Rule pin**: AU.DMO_VDO_FLAT.2026.v1 / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Require matching LAW_META, service, dates and primary evidence before use. Offline parameter snapshot SHA-256 (UTF-8, no newline) `be81905a654657f2592314b4e6446f84dbd96b182602cc3782b1a6b88f02d171` over `AU.DMO_VDO_FLAT.2026.v1|AU20260701|c/day,c/kWh,kWh,AUD|Ausgrid:166.2289,33.1372,3900,1899|Energex:192.0159,27.9744,4600,1988|SAPN:180.0512,41.9103,4000,2334|CitiPower:121.14,25.96,4000,1480.561|Powercor:138.05,28.22,4000,1632.6825|GST=10%|VICminFiT=0`.
- **Review**: Residential flat, no controlled load. Use local supply dates. Refresh on any amending instrument or new 1 July determination. Do not extend to other distribution zones or tariff structures.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | AER F2026L00643 model usage, comparison prices and tariff caps determination §§2, 8–9 and annual usage table | `2026-07-01` – `2027-06-30` | `in-force` | `https://www.legislation.gov.au/F2026L00643/asmade/2026-05-29/text/original/pdf` |
| S2 | AER DMO 8 information kit p.4 residential flat and time-of-use tables | `2026-07-01` – `2027-06-30` | `in-force` | `https://www.aer.gov.au/system/files/2026-05/Information%20Kit%20-%20Default%20Market%20Offer%20-%202026-27_0.pdf` |
| S3 | ESC Victoria final VDO domestic flat tariff table (25 May 2026) | `2026-07-01` – `2027-06-30` | `in-force` | `https://www.esc.vic.gov.au/electricity-and-gas/prices-tariffs-and-benchmarks/victorian-default-offer` |
| S4 | Victoria Government Gazette S273, 28 May 2026, VDO determination notice | `2026-07-01` – `2027-06-30` | `in-force` | `https://www.gazette.vic.gov.au/gazette/Gazettes2026/GG2026S273.pdf` |
| S5 | ESC Advertising energy prices guideline, unconditional price example, annual consumption and rounding | `2026-07-01` – `2027-06-30` | `in-force` | `https://www.esc.vic.gov.au/sites/default/files/documents/Guideline%20updates%20-%20Advertising%20energy%20prices%20-%2020250918.pdf` |
| S6 | GST Act 1999, §§9-5, 9-70, 9-75, compilation 1 Jan 2026 | `2026-07-01` – `2027-06-30` | `in-force` | `https://www.legislation.gov.au/C2004A00446/2026-01-01/2026-01-01/text/original/epub/OEBPS/document_1/document_1.html` |
| S7 | ESC Annual Report 2024–25, Feed-in tariff determination (effective 1 July 2025) | `2025-07-01` – `2027-06-30` | `in-force` | `https://www.esc.vic.gov.au/sites/default/files/documents/Essential%20Services%20Commission%20Annual%20Report%202024-25%20Accessible.pdf` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

S1–S5. Single anytime band for every imported kWh. AUD cents including GST. The AER annual comparison amounts are published separately from component caps. Victorian annual values here are derived before rounding, using 365 days and 4,000 kWh. No consumption block or seasonal step within these tariffs.

| Network | c/day | c/kWh | Annual reference kWh | Annual reference AUD |
|---|---:|---:|---:|---:|
| Ausgrid NSW | 166.2289 | 33.1372 | 3900 | 1899 |
| Energex SE Qld | 192.0159 | 27.9744 | 4600 | 1988 |
| SA Power Networks | 180.0512 | 41.9103 | 4000 | 2334 |
| CitiPower Vic | 121.14 | 25.96 | 4000 | 1480.561 |
| Powercor Vic | 138.05 | 28.22 | 4000 | 1632.6825 |

S6–S7. GST 10% on taxable grid sales. Treat private non-enterprise exports by an unregistered household not required to register as outside taxable supply. Victoria retailers set their export rate subject to a zero floor from 1 July 2025. No universal positive FiT is assumed.

### 3.2 Formula, Calculation Order & Statutory Rounding

- **Statutory rules**. Compute import cost in AUD as (days × daily cents + imported kWh × usage cents) / 100. Embedded GST = taxable inclusive cost / 11 before the private export credit. Compare unconditional annual price at model usage to the network reference, excluding PV credits (S5, Victoria). Signed difference = 100 × (annual price / reference − 1). ESC advertising guidance uses nearest whole percentage or dollar. This is distinct from a private precision estimate.
- **Product assumptions**. Use 365 days and fixed user offers with no add-ons. Round components half up to cents for the estimates below. Separate excess credit from payable = max(0, gross − exports × FiT / 100). For a positive FiT advantage, unrounded first whole kWh for parity or better = ceil(extra gross cents / extra export cents per kWh), floored at zero. Check adjacent integers if credits are rounded. A tie does not prove a strict win. A nonpositive advantage cannot close a positive gross gap. No statutory invoice rounding, refund entitlement or fixed national FiT is inferred.

### 3.3 Eligibility, Exceptions & Exclusions

Only the five zones above. AER standing tariff caps and ESC default rates are distinct from negotiated offers. Exclude controlled load, time-of-use, Solar Sharer, demand, business, complex export bands, rebates and network-specific export fees. Metered import and export are separate. A crossing of 1 July needs applicable rates for each period.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (Ausgrid, first day 1 July 2026)**. 365 days at cap and 3,900 kWh → 606.735485 + 1292.3508 → **A$1,899.09**, versus A$1,899 published comparator. Zero exports.
2. **Case 2 (Energex)**. 4,600 kWh at cap → 700.858035 + 1286.8224 → **A$1,987.68** gross. 1,000 kWh exported at a hypothetical 5 c lowers payable to **A$1,937.68**. Model reference A$1,988.
3. **Case 3 (SA Power Networks)**. 4,000 kWh at cap → 657.18688 + 1676.412 → **A$2,333.60**. Model reference A$2,334. With a hypothetical flat offer at 100 c/day and 30 c/kWh gross = A$1,565, about 32.95% below reference.
4. **Case 4 (CitiPower)**. 4,000 kWh → 365 × 1.2114 + 4000 × 0.2596 = 442.161 + 1038.40 → **A$1,480.56**. Export 2,000 kWh at 0 c → same payable.
5. **Case 5 (Powercor)**. 4,000 kWh → 365 × 1.3805 + 4000 × 0.2822 = 503.8825 + 1128.80 → **A$1,632.68**. At hypothetical 10 c × 17,000 exported kWh, A$1,700 credit leaves **A$0 due, A$67.32 excess**. GST on gross = 1632.68 / 11 → **A$148.43**.

---

## 5. Uncertainties & Open Questions

- Check retail contracts for credit carry-forward, invoice rounding, variable FiT and export charges. These scenarios do not certify an advertised offer.

- **MISMATCH — VDO comparison only**. After the initial DRAFT check, compared calc.js and tools/calculator-kit/descriptor.json. The two private rates identical to S3 in cases 4–5 yield exactly the same cost as VDO. S5 ¶¶20–23 requires the difference against the estimated VDO cost at reference use. Expected 0%. The descriptor uses A$1,481 and A$1,633 as denominators while retaining cents in the offer. computeSolarDmoPlan + fmtPctFromBps returns “0.03% less” and “0.02% less” respectively, even without any actual saving. This is an arithmetic comparison discrepancy. No finding about retailer compliance is implied.
- Confirmed S1–S4 flat rate pairs, all five model kWh, AER published comparisons, gross outputs 189909 / 198768 / 233360 / 148056 / 163268 cents, case 3 offer and cases 4–5 payable, credit and GST. In case 2 only the regulated gross and A$50 export component can be checked separately. Market rate fields allow two decimals in cents, so the four-decimal Energex caps cannot be entered there exactly. The reference plan assumes no FiT.
- Dates match LAW_META. 2026-07-01 and 2027-06-30 accepted, adjacent outside dates blocked. Endeavour and negative FiT rejected. No code or Oracle edits.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | 2026 residential tariffs | `verified-enacted-in-force` | S1–S7 | Recorded official rates for independent review. |
| `2026-12-31` | VDO parity misreported by 2–3 basis points | `implementation-bug` | S3, S5 ¶¶20–23 | Recorded two equality counterexamples. Preserve separate AER comparator amounts. |
| `2026-12-31` | AER annual comparator differs from the sum of tariff components | `misread-or-false-alarm` | S1–S2 | Separate published comparison values confirmed. |
