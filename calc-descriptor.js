'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "au-solar-dmo",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "AU",
    "jurisdiction": "AU-NEM",
    "taxYear": 2026,
    "effectiveFrom": "2026-07-01",
    "effectiveTo": "2027-06-30",
    "reviewDue": "2027-07-01",
    "authority": "Australian Energy Regulator (AER) & Essential Services Commission (ESC Victoria)",
    "officialUrl": "https://www.aer.gov.au/industry/registers/determinations/default-market-offer-prices-2026-27",
    "checkedAt": "2027-01-01",
    "timeZone": "Australia/Sydney",
    "sources": [
      "Australian Energy Regulator (AER) Default Market Offer (DMO 8) 2026–27 Final Determination Figure 2.1 & Legislative Instrument F2026L00643 (effective 1 July 2026 – 30 June 2027, aer.gov.au / legislation.gov.au): Residential flat-rate annual reference prices and 4-decimal incl. 10% GST component ceilings (without controlled load): Ausgrid (NSW) A$1,899 at 3,900 kWh/yr (166.2289¢/day + 33.1372¢/kWh); Energex (SE QLD) A$1,988 at 4,600 kWh/yr (192.0159¢/day + 27.9744¢/kWh); SA Power Networks (SA) A$2,334 at 4,000 kWh/yr (180.0512¢/day + 41.9103¢/kWh).",
      "Essential Services Commission (ESC) Victorian Default Offer (VDO) 2026–27 Final Decision & Victoria Government Gazette S273 (28 May 2026, effective 1 July 2026 – 30 June 2027, esc.vic.gov.au): Fixed domestic flat tariffs (incl. 10% GST, 4,000 kWh/yr model usage): CitiPower A$1.2114/day (121.1400¢/day) + A$0.2596/kWh (25.9600¢/kWh) = A$1,480.56/yr (~A$1,481 headline); Powercor A$1.3805/day (138.0500¢/day) + A$0.2822/kWh (28.2200¢/kWh) = A$1,632.68/yr (~A$1,633 headline). Per ESC Guideline: Advertising energy prices, VDO % comparison uses exact estimated VDO cost at 4,000 kWh (148,056c / 163,268c) so an offer matching VDO rates reports 0.00%.",
      "ESC Victoria Solar Feed-in Tariff Deregulation (effective 1 July 2025, maintained for 2026–27, esc.vic.gov.au): Following amendments to the Electricity Industry Act 2000, ESC no longer sets a regulated minimum solar FiT; retailers set their own FiT rates subject only to a 0.00¢/kWh floor (cannot be negative). SE QLD (Energex) and SA (ESCOSA) are similarly deregulated (retailer-set); QCA's 2026–27 regulated FiT (6.006¢/kWh) applies only to regional Ergon Energy QLD.",
      "IPART NSW Solar Feed-in Tariff Benchmark 2026–27 (ipart.nsw.gov.au): Non-mandatory all-day flat benchmark range of 3.4 to 6.5¢/kWh (down from 4.8–7.3¢/kWh in 2025–26). ATO GST guidance & GST Act 1999 §§9-5, 9-70, 9-75 (ato.gov.au / legislation.gov.au): Residential supply and usage tariffs include 10% GST (1/11th of gross grid charges); solar FiT credits are GST-free for standard residential households not registered for GST and do not reduce the GST payable on grid imports."
    ],
    "exclusions": [
      "Models single-rate residential electricity plans (without controlled load) across five NEM distribution zones (Ausgrid NSW, Energex SE QLD, SA Power Networks SA, CitiPower VIC, Powercor VIC) for 2026–27. Excludes Time-of-Use (TOU) tariffs, Solar Sharer Offer (SSO) structures, demand charges, controlled load circuits, tiered/stepped FiT caps (e.g. first X kWh/day at higher FiT), virtual power plant (VPP) bonuses, Endeavour/Essential Energy NSW, AusNet/Jemena/United Energy VIC, Ergon Energy regional QLD, WA (Synergy), NT, TAS, and ACT."
    ],
    "assumptions": [
      "All AUD amounts are computed in exact integer Australian cents (1 AUD = 100c, BigInt, HALF_UP per component: 365-day supply charge, annual usage charge, 1/11th embedded GST on gross grid charges, GST-free solar FiT credit for standard residential households not registered for GST, monthly ÷12, quarterly ÷4). Under the federal AER Electricity Retail Code (NSW/QLD/SA DMO), each market plan's % below/above Reference Price is calculated unconditionally at the zone's official model annual usage against AER's separately published annual comparison price (A$1,899 / A$1,988 / A$2,334), excluding solar FiT credits. Under Victoria's ESC VDO framework (Advertising energy prices guideline), % difference is computed against exact VDO cost at 4,000 kWh (CitiPower A$1,480.56 / Powercor A$1,632.68) so VDO-identical rates equal 0.00%. Reference bills use exact 4-decimal incl. GST component ceilings from AER DMO 8 Final Determination Figure 2.1 (0.0001¢ integer scale) and ESC VDO 2026–27 fixed tariffs. Net Payable floors at A$0.00; excess credit carries over or is refunded per retailer terms. Break-even solar export kWh uses CEIL rounding as an approximate crossover (±1¢ per-component rounding at exact ties)."
    ]
  },
  "ruleSets": [
    {
      "id": "au-dmo-vdo-2026-27",
      "from": "2026-07-01",
      "toExclusive": "2027-07-01",
      "paramsRef": "au202627"
    }
  ],
  "format": {
    "currency": "AUD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "zone",
      "type": "enum",
      "options": [
        "ausgrid",
        "energex",
        "sapn",
        "citipower",
        "powercor"
      ],
      "default": "ausgrid",
      "privacy": "public",
      "required": true
    },
    {
      "id": "selectedPlan",
      "type": "enum",
      "options": [
        "ref",
        "solar",
        "low"
      ],
      "default": "solar",
      "privacy": "public",
      "required": true
    },
    {
      "id": "importKwh",
      "type": "integer",
      "min": "0",
      "max": "30000",
      "default": "3900",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "exportKwh",
      "type": "integer",
      "min": "0",
      "max": "30000",
      "default": "4500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "solarSupplyCents",
      "type": "decimal",
      "scale": 2,
      "min": "5000",
      "max": "40000",
      "default": "145.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "solarUsageCents",
      "type": "decimal",
      "scale": 2,
      "min": "1000",
      "max": "8000",
      "default": "30.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "solarFitCents",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "3000",
      "default": "10.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "lowSupplyCents",
      "type": "decimal",
      "scale": 2,
      "min": "5000",
      "max": "40000",
      "default": "110.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "lowUsageCents",
      "type": "decimal",
      "scale": 2,
      "min": "1000",
      "max": "8000",
      "default": "26.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "lowFitCents",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "3000",
      "default": "3.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "nsw-solar",
      "kind": "synthetic",
      "values": {
        "zone": "ausgrid",
        "selectedPlan": "solar",
        "importKwh": "3900",
        "exportKwh": "4500",
        "solarSupplyCents": "145.00",
        "solarUsageCents": "30.50",
        "solarFitCents": "10.00",
        "lowSupplyCents": "110.00",
        "lowUsageCents": "26.50",
        "lowFitCents": "3.50"
      }
    },
    {
      "id": "nsw-no-solar",
      "kind": "synthetic",
      "values": {
        "zone": "ausgrid",
        "selectedPlan": "low",
        "importKwh": "3900",
        "exportKwh": "0",
        "solarSupplyCents": "145.00",
        "solarUsageCents": "30.50",
        "solarFitCents": "10.00",
        "lowSupplyCents": "110.00",
        "lowUsageCents": "26.50",
        "lowFitCents": "3.50"
      }
    },
    {
      "id": "qld-solar",
      "kind": "synthetic",
      "values": {
        "zone": "energex",
        "selectedPlan": "solar",
        "importKwh": "4600",
        "exportKwh": "5500",
        "solarSupplyCents": "145.00",
        "solarUsageCents": "30.50",
        "solarFitCents": "10.00",
        "lowSupplyCents": "110.00",
        "lowUsageCents": "26.50",
        "lowFitCents": "3.50"
      }
    },
    {
      "id": "vic-vdo-solar",
      "kind": "synthetic",
      "values": {
        "zone": "citipower",
        "selectedPlan": "low",
        "importKwh": "4000",
        "exportKwh": "3000",
        "solarSupplyCents": "115.00",
        "solarUsageCents": "24.50",
        "solarFitCents": "8.00",
        "lowSupplyCents": "95.00",
        "lowUsageCents": "21.50",
        "lowFitCents": "2.00"
      }
    }
  ],
  "params": {
    "au202627": {
      "maxKwh": "30000",
      "minSupplyHc": "5000",
      "maxSupplyHc": "40000",
      "minUsageHc": "1000",
      "maxUsageHc": "8000",
      "maxFitHc": "3000",
      "daysPerYear": "365",
      "monthsPerYear": "12",
      "quartersPerYear": "4",
      "rateScale": "100",
      "refRateScale": "10000",
      "gstDivisor": "11",
      "bpsScale": "10000",
      "zones": {
        "ausgrid": {
          "modelKwh": "3900",
          "officialRefCents": "189900",
          "refSupplyTtc": "1662289",
          "refUsageTtc": "331372",
          "isVdo": "0"
        },
        "energex": {
          "modelKwh": "4600",
          "officialRefCents": "198800",
          "refSupplyTtc": "1920159",
          "refUsageTtc": "279744",
          "isVdo": "0"
        },
        "sapn": {
          "modelKwh": "4000",
          "officialRefCents": "233400",
          "refSupplyTtc": "1800512",
          "refUsageTtc": "419103",
          "isVdo": "0"
        },
        "citipower": {
          "modelKwh": "4000",
          "officialRefCents": "148056",
          "refSupplyTtc": "1211400",
          "refUsageTtc": "259600",
          "isVdo": "1"
        },
        "powercor": {
          "modelKwh": "4000",
          "officialRefCents": "163268",
          "refSupplyTtc": "1380500",
          "refUsageTtc": "282200",
          "isVdo": "1"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedImportKwh",
      "op": "round.clamp",
      "args": [
        "$in.importKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxKwh",
      "errorField": "importKwh"
    },
    {
      "id": "checkedExportKwh",
      "op": "round.clamp",
      "args": [
        "$in.exportKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxKwh",
      "errorField": "exportKwh"
    },
    {
      "id": "checkedSolarSupplyHc",
      "op": "round.clamp",
      "args": [
        "$in.solarSupplyCents"
      ],
      "hardMin": "$p.minSupplyHc",
      "hardMax": "$p.maxSupplyHc",
      "errorField": "solarSupplyCents"
    },
    {
      "id": "checkedSolarUsageHc",
      "op": "round.clamp",
      "args": [
        "$in.solarUsageCents"
      ],
      "hardMin": "$p.minUsageHc",
      "hardMax": "$p.maxUsageHc",
      "errorField": "solarUsageCents"
    },
    {
      "id": "checkedSolarFitHc",
      "op": "round.clamp",
      "args": [
        "$in.solarFitCents"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxFitHc",
      "errorField": "solarFitCents"
    },
    {
      "id": "checkedLowSupplyHc",
      "op": "round.clamp",
      "args": [
        "$in.lowSupplyCents"
      ],
      "hardMin": "$p.minSupplyHc",
      "hardMax": "$p.maxSupplyHc",
      "errorField": "lowSupplyCents"
    },
    {
      "id": "checkedLowUsageHc",
      "op": "round.clamp",
      "args": [
        "$in.lowUsageCents"
      ],
      "hardMin": "$p.minUsageHc",
      "hardMax": "$p.maxUsageHc",
      "errorField": "lowUsageCents"
    },
    {
      "id": "checkedLowFitHc",
      "op": "round.clamp",
      "args": [
        "$in.lowFitCents"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxFitHc",
      "errorField": "lowFitCents"
    },
    {
      "id": "modelKwh",
      "op": "lookup.exact",
      "args": [
        "$p.zones",
        "$in.zone"
      ],
      "field": "modelKwh"
    },
    {
      "id": "officialRefCents",
      "op": "lookup.exact",
      "args": [
        "$p.zones",
        "$in.zone"
      ],
      "field": "officialRefCents"
    },
    {
      "id": "refSupplyTtc",
      "op": "lookup.exact",
      "args": [
        "$p.zones",
        "$in.zone"
      ],
      "field": "refSupplyTtc"
    },
    {
      "id": "refUsageTtc",
      "op": "lookup.exact",
      "args": [
        "$p.zones",
        "$in.zone"
      ],
      "field": "refUsageTtc"
    },
    {
      "id": "isVdo",
      "op": "lookup.exact",
      "args": [
        "$p.zones",
        "$in.zone"
      ],
      "field": "isVdo"
    },
    {
      "id": "refSupplyCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.daysPerYear",
        "$n.refSupplyTtc",
        "$p.refRateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refUsageCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedImportKwh",
        "$n.refUsageTtc",
        "$p.refRateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refGrossCents",
      "op": "math.add",
      "args": [
        "$n.refSupplyCents",
        "$n.refUsageCents"
      ]
    },
    {
      "id": "refGstCents",
      "op": "math.divRound",
      "args": [
        "$n.refGrossCents",
        "$p.gstDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refFitCreditCents",
      "op": "math.add",
      "args": [
        {
          "int": "0"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "refNetRawCents",
      "op": "math.sub",
      "args": [
        "$n.refGrossCents",
        "$n.refFitCreditCents"
      ]
    },
    {
      "id": "refNetPayableCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.refNetRawCents"
      ]
    },
    {
      "id": "refCreditCarryoverCents",
      "op": "math.add",
      "args": [
        {
          "int": "0"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "refQuarterlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.refNetPayableCents",
        "$p.quartersPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refMonthlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.refNetPayableCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarSupplyCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.daysPerYear",
        "$n.checkedSolarSupplyHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarUsageCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedImportKwh",
        "$n.checkedSolarUsageHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarGrossCents",
      "op": "math.add",
      "args": [
        "$n.solarSupplyCents",
        "$n.solarUsageCents"
      ]
    },
    {
      "id": "solarGstCents",
      "op": "math.divRound",
      "args": [
        "$n.solarGrossCents",
        "$p.gstDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarFitCreditCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedExportKwh",
        "$n.checkedSolarFitHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarNetRawCents",
      "op": "math.sub",
      "args": [
        "$n.solarGrossCents",
        "$n.solarFitCreditCents"
      ]
    },
    {
      "id": "solarNetPayableCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.solarNetRawCents"
      ]
    },
    {
      "id": "solarRawCarryover",
      "op": "math.sub",
      "args": [
        "$n.solarFitCreditCents",
        "$n.solarGrossCents"
      ]
    },
    {
      "id": "solarCreditCarryoverCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.solarRawCarryover"
      ]
    },
    {
      "id": "solarQuarterlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.solarNetPayableCents",
        "$p.quartersPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarMonthlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.solarNetPayableCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarModelUsageCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.modelKwh",
        "$n.checkedSolarUsageHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solarAtModelCents",
      "op": "math.add",
      "args": [
        "$n.solarSupplyCents",
        "$n.solarModelUsageCents"
      ]
    },
    {
      "id": "solarDiffFromRefCents",
      "op": "math.sub",
      "args": [
        "$n.solarAtModelCents",
        "$n.officialRefCents"
      ]
    },
    {
      "id": "solarVsRefBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.solarDiffFromRefCents",
        "$p.bpsScale",
        "$n.officialRefCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowSupplyCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.daysPerYear",
        "$n.checkedLowSupplyHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowUsageCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedImportKwh",
        "$n.checkedLowUsageHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowGrossCents",
      "op": "math.add",
      "args": [
        "$n.lowSupplyCents",
        "$n.lowUsageCents"
      ]
    },
    {
      "id": "lowGstCents",
      "op": "math.divRound",
      "args": [
        "$n.lowGrossCents",
        "$p.gstDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowFitCreditCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedExportKwh",
        "$n.checkedLowFitHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowNetRawCents",
      "op": "math.sub",
      "args": [
        "$n.lowGrossCents",
        "$n.lowFitCreditCents"
      ]
    },
    {
      "id": "lowNetPayableCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.lowNetRawCents"
      ]
    },
    {
      "id": "lowRawCarryover",
      "op": "math.sub",
      "args": [
        "$n.lowFitCreditCents",
        "$n.lowGrossCents"
      ]
    },
    {
      "id": "lowCreditCarryoverCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.lowRawCarryover"
      ]
    },
    {
      "id": "lowQuarterlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.lowNetPayableCents",
        "$p.quartersPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowMonthlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.lowNetPayableCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowModelUsageCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.modelKwh",
        "$n.checkedLowUsageHc",
        "$p.rateScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowAtModelCents",
      "op": "math.add",
      "args": [
        "$n.lowSupplyCents",
        "$n.lowModelUsageCents"
      ]
    },
    {
      "id": "lowDiffFromRefCents",
      "op": "math.sub",
      "args": [
        "$n.lowAtModelCents",
        "$n.officialRefCents"
      ]
    },
    {
      "id": "lowVsRefBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.lowDiffFromRefCents",
        "$p.bpsScale",
        "$n.officialRefCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isSelRef",
      "op": "logic.eq",
      "args": [
        "$in.selectedPlan",
        {
          "literal": "ref"
        }
      ]
    },
    {
      "id": "isSelSolar",
      "op": "logic.eq",
      "args": [
        "$in.selectedPlan",
        {
          "literal": "solar"
        }
      ]
    },
    {
      "id": "selSolarOrLowSupply",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarSupplyCents",
        "$n.lowSupplyCents"
      ]
    },
    {
      "id": "selectedSupplyCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refSupplyCents",
        "$n.selSolarOrLowSupply"
      ]
    },
    {
      "id": "selSolarOrLowUsage",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarUsageCents",
        "$n.lowUsageCents"
      ]
    },
    {
      "id": "selectedUsageCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refUsageCents",
        "$n.selSolarOrLowUsage"
      ]
    },
    {
      "id": "selSolarOrLowGross",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarGrossCents",
        "$n.lowGrossCents"
      ]
    },
    {
      "id": "selectedGrossCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refGrossCents",
        "$n.selSolarOrLowGross"
      ]
    },
    {
      "id": "selSolarOrLowGst",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarGstCents",
        "$n.lowGstCents"
      ]
    },
    {
      "id": "selectedGstCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refGstCents",
        "$n.selSolarOrLowGst"
      ]
    },
    {
      "id": "selSolarOrLowFit",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarFitCreditCents",
        "$n.lowFitCreditCents"
      ]
    },
    {
      "id": "selectedFitCreditCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refFitCreditCents",
        "$n.selSolarOrLowFit"
      ]
    },
    {
      "id": "selSolarOrLowNetRaw",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarNetRawCents",
        "$n.lowNetRawCents"
      ]
    },
    {
      "id": "selectedNetRawCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refNetRawCents",
        "$n.selSolarOrLowNetRaw"
      ]
    },
    {
      "id": "selSolarOrLowNetPay",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarNetPayableCents",
        "$n.lowNetPayableCents"
      ]
    },
    {
      "id": "selectedNetPayableCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refNetPayableCents",
        "$n.selSolarOrLowNetPay"
      ]
    },
    {
      "id": "selSolarOrLowCarry",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarCreditCarryoverCents",
        "$n.lowCreditCarryoverCents"
      ]
    },
    {
      "id": "selectedCreditCarryoverCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refCreditCarryoverCents",
        "$n.selSolarOrLowCarry"
      ]
    },
    {
      "id": "selSolarOrLowQtr",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarQuarterlyNetCents",
        "$n.lowQuarterlyNetCents"
      ]
    },
    {
      "id": "selectedQuarterlyNetCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refQuarterlyNetCents",
        "$n.selSolarOrLowQtr"
      ]
    },
    {
      "id": "selSolarOrLowMo",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarMonthlyNetCents",
        "$n.lowMonthlyNetCents"
      ]
    },
    {
      "id": "selectedMonthlyNetCents",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        "$n.refMonthlyNetCents",
        "$n.selSolarOrLowMo"
      ]
    },
    {
      "id": "selSolarOrLowBps",
      "op": "logic.if",
      "args": [
        "$n.isSelSolar",
        "$n.solarVsRefBps",
        "$n.lowVsRefBps"
      ]
    },
    {
      "id": "selectedVsRefBps",
      "op": "logic.if",
      "args": [
        "$n.isSelRef",
        {
          "int": "0"
        },
        "$n.selSolarOrLowBps"
      ]
    },
    {
      "id": "grossGapCents",
      "op": "math.sub",
      "args": [
        "$n.solarGrossCents",
        "$n.lowGrossCents"
      ]
    },
    {
      "id": "fitDiffHc",
      "op": "math.sub",
      "args": [
        "$n.checkedSolarFitHc",
        "$n.checkedLowFitHc"
      ]
    },
    {
      "id": "isGrossGapPos",
      "op": "logic.gt",
      "args": [
        "$n.grossGapCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isFitDiffPos",
      "op": "logic.gt",
      "args": [
        "$n.fitDiffHc",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isFitDiffNeg",
      "op": "logic.lt",
      "args": [
        "$n.fitDiffHc",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isNormalBreakEven",
      "op": "logic.and",
      "args": [
        "$n.isGrossGapPos",
        "$n.isFitDiffPos"
      ]
    },
    {
      "id": "notGrossGapPos",
      "op": "logic.not",
      "args": [
        "$n.isGrossGapPos"
      ]
    },
    {
      "id": "isInvertedBreakEven",
      "op": "logic.and",
      "args": [
        "$n.notGrossGapPos",
        "$n.isFitDiffNeg"
      ]
    },
    {
      "id": "negGrossGapCents",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.grossGapCents"
      ]
    },
    {
      "id": "negFitDiffHc",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.fitDiffHc"
      ]
    },
    {
      "id": "safeBeNum",
      "op": "logic.if",
      "args": [
        "$n.isNormalBreakEven",
        "$n.grossGapCents",
        "$n.negGrossGapCents"
      ]
    },
    {
      "id": "safeBeDenRaw",
      "op": "logic.if",
      "args": [
        "$n.isNormalBreakEven",
        "$n.fitDiffHc",
        "$n.negFitDiffHc"
      ]
    },
    {
      "id": "hasFiniteBe",
      "op": "logic.or",
      "args": [
        "$n.isNormalBreakEven",
        "$n.isInvertedBreakEven"
      ]
    },
    {
      "id": "safeBeDen",
      "op": "logic.if",
      "args": [
        "$n.hasFiniteBe",
        "$n.safeBeDenRaw",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawBreakEvenKwh",
      "op": "math.mulDivRound",
      "args": [
        "$n.safeBeNum",
        "$p.rateScale",
        "$n.safeBeDen"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "breakEvenExportKwh",
      "op": "logic.if",
      "args": [
        "$n.hasFiniteBe",
        "$n.rawBreakEvenKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nonNormalStatus",
      "op": "logic.if",
      "args": [
        "$n.isInvertedBreakEven",
        {
          "int": "3"
        },
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "nonNormalOrAlreadyStatus",
      "op": "logic.if",
      "args": [
        "$n.isGrossGapPos",
        {
          "int": "2"
        },
        "$n.nonNormalStatus"
      ]
    },
    {
      "id": "notFitDiffNeg",
      "op": "logic.not",
      "args": [
        "$n.isFitDiffNeg"
      ]
    },
    {
      "id": "solarAlreadyCheaperAtZero",
      "op": "logic.and",
      "args": [
        "$n.notGrossGapPos",
        "$n.notFitDiffNeg"
      ]
    },
    {
      "id": "beStatusAfterNormal",
      "op": "logic.if",
      "args": [
        "$n.solarAlreadyCheaperAtZero",
        {
          "int": "1"
        },
        "$n.nonNormalOrAlreadyStatus"
      ]
    },
    {
      "id": "breakEvenStatus",
      "op": "logic.if",
      "args": [
        "$n.isNormalBreakEven",
        {
          "int": "0"
        },
        "$n.beStatusAfterNormal"
      ]
    },
    {
      "id": "minSolarLowNetRaw",
      "op": "math.min",
      "args": [
        "$n.solarNetRawCents",
        "$n.lowNetRawCents"
      ]
    },
    {
      "id": "cheapestNetRawCents",
      "op": "math.min",
      "args": [
        "$n.minSolarLowNetRaw",
        "$n.refNetRawCents"
      ]
    },
    {
      "id": "maxSolarLowNetRaw",
      "op": "math.max",
      "args": [
        "$n.solarNetRawCents",
        "$n.lowNetRawCents"
      ]
    },
    {
      "id": "highestNetRawCents",
      "op": "math.max",
      "args": [
        "$n.maxSolarLowNetRaw",
        "$n.refNetRawCents"
      ]
    },
    {
      "id": "sumSolarLowNetRaw",
      "op": "math.add",
      "args": [
        "$n.solarNetRawCents",
        "$n.lowNetRawCents"
      ]
    },
    {
      "id": "sumAllNetRaw",
      "op": "math.add",
      "args": [
        "$n.sumSolarLowNetRaw",
        "$n.refNetRawCents"
      ]
    },
    {
      "id": "sumMinusCheapest",
      "op": "math.sub",
      "args": [
        "$n.sumAllNetRaw",
        "$n.cheapestNetRawCents"
      ]
    },
    {
      "id": "runnerUpNetRawCents",
      "op": "math.sub",
      "args": [
        "$n.sumMinusCheapest",
        "$n.highestNetRawCents"
      ]
    },
    {
      "id": "savingsVsRunnerUpCents",
      "op": "math.sub",
      "args": [
        "$n.runnerUpNetRawCents",
        "$n.cheapestNetRawCents"
      ]
    },
    {
      "id": "selectedVsCheapestCents",
      "op": "math.sub",
      "args": [
        "$n.selectedNetRawCents",
        "$n.cheapestNetRawCents"
      ]
    },
    {
      "id": "bestSavingsVsRefCents",
      "op": "math.sub",
      "args": [
        "$n.refNetRawCents",
        "$n.cheapestNetRawCents"
      ]
    },
    {
      "id": "isExactCheapestTie",
      "op": "logic.eq",
      "args": [
        "$n.runnerUpNetRawCents",
        "$n.cheapestNetRawCents"
      ]
    },
    {
      "id": "isSolarCheapest",
      "op": "logic.eq",
      "args": [
        "$n.solarNetRawCents",
        "$n.cheapestNetRawCents"
      ]
    },
    {
      "id": "isLowCheapest",
      "op": "logic.eq",
      "args": [
        "$n.lowNetRawCents",
        "$n.cheapestNetRawCents"
      ]
    },
    {
      "id": "lowOrRefWinner",
      "op": "logic.if",
      "args": [
        "$n.isLowCheapest",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "nonTieWinner",
      "op": "logic.if",
      "args": [
        "$n.isSolarCheapest",
        {
          "int": "0"
        },
        "$n.lowOrRefWinner"
      ]
    },
    {
      "id": "cheapestCode",
      "op": "logic.if",
      "args": [
        "$n.isExactCheapestTie",
        {
          "int": "3"
        },
        "$n.nonTieWinner"
      ]
    }
  ],
  "outputs": [
    {
      "id": "modelKwh",
      "ref": "$n.modelKwh",
      "type": "integer"
    },
    {
      "id": "officialRefCents",
      "ref": "$n.officialRefCents",
      "type": "money"
    },
    {
      "id": "refSupplyTtc",
      "ref": "$n.refSupplyTtc",
      "type": "integer"
    },
    {
      "id": "refUsageTtc",
      "ref": "$n.refUsageTtc",
      "type": "integer"
    },
    {
      "id": "isVdo",
      "ref": "$n.isVdo",
      "type": "integer"
    },
    {
      "id": "refSupplyCents",
      "ref": "$n.refSupplyCents",
      "type": "money"
    },
    {
      "id": "refUsageCents",
      "ref": "$n.refUsageCents",
      "type": "money"
    },
    {
      "id": "refGrossCents",
      "ref": "$n.refGrossCents",
      "type": "money"
    },
    {
      "id": "refGstCents",
      "ref": "$n.refGstCents",
      "type": "money"
    },
    {
      "id": "refFitCreditCents",
      "ref": "$n.refFitCreditCents",
      "type": "money"
    },
    {
      "id": "refNetRawCents",
      "ref": "$n.refNetRawCents",
      "type": "money"
    },
    {
      "id": "refNetPayableCents",
      "ref": "$n.refNetPayableCents",
      "type": "money"
    },
    {
      "id": "refQuarterlyNetCents",
      "ref": "$n.refQuarterlyNetCents",
      "type": "money"
    },
    {
      "id": "refMonthlyNetCents",
      "ref": "$n.refMonthlyNetCents",
      "type": "money"
    },
    {
      "id": "solarSupplyCents",
      "ref": "$n.solarSupplyCents",
      "type": "money"
    },
    {
      "id": "solarUsageCents",
      "ref": "$n.solarUsageCents",
      "type": "money"
    },
    {
      "id": "solarGrossCents",
      "ref": "$n.solarGrossCents",
      "type": "money"
    },
    {
      "id": "solarGstCents",
      "ref": "$n.solarGstCents",
      "type": "money"
    },
    {
      "id": "solarFitCreditCents",
      "ref": "$n.solarFitCreditCents",
      "type": "money"
    },
    {
      "id": "solarNetRawCents",
      "ref": "$n.solarNetRawCents",
      "type": "money"
    },
    {
      "id": "solarNetPayableCents",
      "ref": "$n.solarNetPayableCents",
      "type": "money"
    },
    {
      "id": "solarCreditCarryoverCents",
      "ref": "$n.solarCreditCarryoverCents",
      "type": "money"
    },
    {
      "id": "solarQuarterlyNetCents",
      "ref": "$n.solarQuarterlyNetCents",
      "type": "money"
    },
    {
      "id": "solarMonthlyNetCents",
      "ref": "$n.solarMonthlyNetCents",
      "type": "money"
    },
    {
      "id": "solarVsRefBps",
      "ref": "$n.solarVsRefBps",
      "type": "integer"
    },
    {
      "id": "lowSupplyCents",
      "ref": "$n.lowSupplyCents",
      "type": "money"
    },
    {
      "id": "lowUsageCents",
      "ref": "$n.lowUsageCents",
      "type": "money"
    },
    {
      "id": "lowGrossCents",
      "ref": "$n.lowGrossCents",
      "type": "money"
    },
    {
      "id": "lowGstCents",
      "ref": "$n.lowGstCents",
      "type": "money"
    },
    {
      "id": "lowFitCreditCents",
      "ref": "$n.lowFitCreditCents",
      "type": "money"
    },
    {
      "id": "lowNetRawCents",
      "ref": "$n.lowNetRawCents",
      "type": "money"
    },
    {
      "id": "lowNetPayableCents",
      "ref": "$n.lowNetPayableCents",
      "type": "money"
    },
    {
      "id": "lowCreditCarryoverCents",
      "ref": "$n.lowCreditCarryoverCents",
      "type": "money"
    },
    {
      "id": "lowQuarterlyNetCents",
      "ref": "$n.lowQuarterlyNetCents",
      "type": "money"
    },
    {
      "id": "lowMonthlyNetCents",
      "ref": "$n.lowMonthlyNetCents",
      "type": "money"
    },
    {
      "id": "lowVsRefBps",
      "ref": "$n.lowVsRefBps",
      "type": "integer"
    },
    {
      "id": "selectedSupplyCents",
      "ref": "$n.selectedSupplyCents",
      "type": "money"
    },
    {
      "id": "selectedUsageCents",
      "ref": "$n.selectedUsageCents",
      "type": "money"
    },
    {
      "id": "selectedGrossCents",
      "ref": "$n.selectedGrossCents",
      "type": "money"
    },
    {
      "id": "selectedGstCents",
      "ref": "$n.selectedGstCents",
      "type": "money"
    },
    {
      "id": "selectedFitCreditCents",
      "ref": "$n.selectedFitCreditCents",
      "type": "money"
    },
    {
      "id": "selectedNetRawCents",
      "ref": "$n.selectedNetRawCents",
      "type": "money"
    },
    {
      "id": "selectedNetPayableCents",
      "ref": "$n.selectedNetPayableCents",
      "type": "money"
    },
    {
      "id": "selectedCreditCarryoverCents",
      "ref": "$n.selectedCreditCarryoverCents",
      "type": "money"
    },
    {
      "id": "selectedQuarterlyNetCents",
      "ref": "$n.selectedQuarterlyNetCents",
      "type": "money"
    },
    {
      "id": "selectedMonthlyNetCents",
      "ref": "$n.selectedMonthlyNetCents",
      "type": "money"
    },
    {
      "id": "selectedVsRefBps",
      "ref": "$n.selectedVsRefBps",
      "type": "integer"
    },
    {
      "id": "breakEvenExportKwh",
      "ref": "$n.breakEvenExportKwh",
      "type": "integer"
    },
    {
      "id": "breakEvenStatus",
      "ref": "$n.breakEvenStatus",
      "type": "integer"
    },
    {
      "id": "cheapestNetRawCents",
      "ref": "$n.cheapestNetRawCents",
      "type": "money"
    },
    {
      "id": "runnerUpNetRawCents",
      "ref": "$n.runnerUpNetRawCents",
      "type": "money"
    },
    {
      "id": "savingsVsRunnerUpCents",
      "ref": "$n.savingsVsRunnerUpCents",
      "type": "money"
    },
    {
      "id": "selectedVsCheapestCents",
      "ref": "$n.selectedVsCheapestCents",
      "type": "money"
    },
    {
      "id": "bestSavingsVsRefCents",
      "ref": "$n.bestSavingsVsRefCents",
      "type": "money"
    },
    {
      "id": "cheapestCode",
      "ref": "$n.cheapestCode",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "selectedNetPayableCents",
          "selectedFitCreditCents",
          "breakEvenExportKwh",
          "selectedGstCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "AU-DMO-01-AUSGRID-SOLAR-DEFAULT",
      "AU-DMO-02-AUSGRID-NO-SOLAR",
      "AU-DMO-03-AUSGRID-REF-SELECTED",
      "AU-DMO-04-ENERGEX-QLD-4600",
      "AU-DMO-05-SAPN-SA-4000",
      "AU-DMO-06-VIC-CITIPOWER-VDO",
      "AU-DMO-07-VIC-POWERCOR-VDO",
      "AU-DMO-08-BREAKEVEN-BELOW-4365",
      "AU-DMO-09-BREAKEVEN-AT-4366",
      "AU-DMO-10-HIGH-SOLAR-CREDIT-CARRYOVER",
      "AU-DMO-11-ZERO-IMPORT-ZERO-EXPORT",
      "AU-DMO-12-EXACT-TIE-ALL-PLANS",
      "AU-DMO-13-SOLAR-ALREADY-CHEAPER-AT-ZERO",
      "AU-DMO-14-NO-BREAKEVEN-LOWER-FIT",
      "AU-DMO-15-REF-WINS-EXPENSIVE-MARKET",
      "AU-DMO-16-MAX-BOUNDARY-30000-KWH",
      "AU-DMO-17-SAPN-4DECIMAL-BEATS-MARKET",
      "AU-DMO-18-POWERCOR-VDO-PARITY"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
