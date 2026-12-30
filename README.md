# Australia Electricity & Solar FiT Comparator (`au-solar-dmo`)

100% offline residential electricity plan & solar feed-in tariff (FiT) comparator for **Australia 2026–27** covering **AER Default Market Offer (DMO 8 Figure 2.1)** (Ausgrid NSW, Energex SE QLD, SA Power Networks SA) and **ESC Victorian Default Offer (VDO)** (CitiPower & Powercor VIC).

- **Exact BigInt AUD cents math** (`HALF_UP` per component, 4-decimal AER Figure 2.1 ceilings & ESC VDO fixed rates, `CEIL` approximate break-even solar export kWh)
- **Federal AER Electricity Retail Code (DMO) & Victoria ESC VDO `% less/more than Reference Price`** calculated at official model usage excluding solar FiT
- **ATO-accurate GST split**: 10% GST (`1/11th`) on gross grid supply & usage; solar FiT credits are GST-free for standard residential households not registered for GST, with A$0.00 net payable floor and excess credit carryover/refund disclosure per retailer terms (Victoria minimum FiT deregulated effective 1 July 2025, maintained for 2026–27)
- **Single-file offline HTML**, UTF-8 CSV export, and clean 1-page A4 print layout
