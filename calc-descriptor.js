'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-paro-check",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "ES-National",
    "taxYear": "2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Servicio Público de Empleo Estatal (SEPE) / BOE (LGSS Arts. 266–270)",
    "officialUrl": "https://www.sepe.es/HomeSepe/Personas/distributiva-prestaciones/quiero-cobrar-el-paro.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Madrid",
    "sources": [
      "SEPE — Prestación contributiva por desempleo (70% days 1–180, 60% day 181+, minimum 360 contributed days, duration 4–24 months, IPREM caps by dependent children)",
      "BOE — Ley General de la Seguridad Social (LGSS Arts. 266–270, BOE-A-2015-11724): monthly IPREM €600 × 7/6 = €700 incl. 1/6 extra pay factor",
      "Worker Social Security contribution on Base Reguladora: 4.70% Contingencias Comunes + 0.15% MEI = 4.85% (personal IRPF withholding excluded)"
    ],
    "exclusions": [
      "Personal IRPF income tax withholding is not deducted because it varies by family status and autonomous community.",
      "Does not model non-contributory subsidies (subsidio por desempleo) or lump-sum capitalization."
    ],
    "assumptions": [
      "Monthly Base Reguladora equals the average contribution base of the last 180 contributed days including prorated extra pay.",
      "Part-time contracts (coeficiente de parcialidad) scale IPREM minimum and maximum caps proportionally to contracted hours."
    ]
  },
  "ruleSets": [
    {
      "id": "es-paro-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "baseReguladora",
      "type": "money",
      "min": "30000",
      "max": "600000",
      "default": "1800.00",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysWorked",
      "type": "integer",
      "min": "0",
      "max": "3600",
      "default": "1080",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "children",
      "type": "enum",
      "options": [
        "0",
        "1",
        "2"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "jornadaPct",
      "type": "integer",
      "min": "10",
      "max": "100",
      "default": "100",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-1800-1080d-0k",
      "kind": "synthetic",
      "values": {
        "baseReguladora": "1800.00",
        "daysWorked": "1080",
        "children": "0",
        "jornadaPct": "100"
      }
    },
    {
      "id": "law-spec-case-2-1500-720d",
      "kind": "synthetic",
      "values": {
        "baseReguladora": "1500.00",
        "daysWorked": "720",
        "children": "0",
        "jornadaPct": "100"
      }
    }
  ],
  "params": {
    "es2026": {
      "ipremMonthlyCents": "60000",
      "ipremIncMonthlyCents": "70000",
      "phase1RatePct": "70",
      "phase2RatePct": "60",
      "ssContribBps": "485",
      "minQualifyingDays": "360",
      "phase1MaxDays": "180",
      "maxBracketDays": "2160",
      "capsByChildren": {
        "0": {
          "minPct": "80",
          "maxPct": "175"
        },
        "1": {
          "minPct": "107",
          "maxPct": "200"
        },
        "2": {
          "minPct": "107",
          "maxPct": "225"
        }
      },
      "durationTable": [
        {
          "min": "0",
          "max": "359",
          "paroDays": "0",
          "months": "0",
          "nextBracketDays": "360",
          "nextMonths": "4"
        },
        {
          "min": "360",
          "max": "539",
          "paroDays": "120",
          "months": "4",
          "nextBracketDays": "540",
          "nextMonths": "6"
        },
        {
          "min": "540",
          "max": "719",
          "paroDays": "180",
          "months": "6",
          "nextBracketDays": "720",
          "nextMonths": "8"
        },
        {
          "min": "720",
          "max": "899",
          "paroDays": "240",
          "months": "8",
          "nextBracketDays": "900",
          "nextMonths": "10"
        },
        {
          "min": "900",
          "max": "1079",
          "paroDays": "300",
          "months": "10",
          "nextBracketDays": "1080",
          "nextMonths": "12"
        },
        {
          "min": "1080",
          "max": "1259",
          "paroDays": "360",
          "months": "12",
          "nextBracketDays": "1260",
          "nextMonths": "14"
        },
        {
          "min": "1260",
          "max": "1439",
          "paroDays": "420",
          "months": "14",
          "nextBracketDays": "1440",
          "nextMonths": "16"
        },
        {
          "min": "1440",
          "max": "1619",
          "paroDays": "480",
          "months": "16",
          "nextBracketDays": "1620",
          "nextMonths": "18"
        },
        {
          "min": "1620",
          "max": "1799",
          "paroDays": "540",
          "months": "18",
          "nextBracketDays": "1800",
          "nextMonths": "20"
        },
        {
          "min": "1800",
          "max": "1979",
          "paroDays": "600",
          "months": "20",
          "nextBracketDays": "1980",
          "nextMonths": "22"
        },
        {
          "min": "1980",
          "max": "2159",
          "paroDays": "660",
          "months": "22",
          "nextBracketDays": "2160",
          "nextMonths": "24"
        },
        {
          "min": "2160",
          "max": null,
          "paroDays": "720",
          "months": "24",
          "nextBracketDays": "0",
          "nextMonths": "0"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "eligible",
      "op": "logic.gte",
      "args": [
        "$in.daysWorked",
        "$p.minQualifyingDays"
      ]
    },
    {
      "id": "paroDaysRaw",
      "op": "lookup.range",
      "args": [
        "$p.durationTable",
        "$in.daysWorked"
      ],
      "field": "paroDays"
    },
    {
      "id": "paroDays",
      "op": "math.add",
      "args": [
        "$n.paroDaysRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "monthsRaw",
      "op": "lookup.range",
      "args": [
        "$p.durationTable",
        "$in.daysWorked"
      ],
      "field": "months"
    },
    {
      "id": "months",
      "op": "math.add",
      "args": [
        "$n.monthsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextBracketDaysRaw",
      "op": "lookup.range",
      "args": [
        "$p.durationTable",
        "$in.daysWorked"
      ],
      "field": "nextBracketDays"
    },
    {
      "id": "nextBracketDays",
      "op": "math.add",
      "args": [
        "$n.nextBracketDaysRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextMonthsRaw",
      "op": "lookup.range",
      "args": [
        "$p.durationTable",
        "$in.daysWorked"
      ],
      "field": "nextMonths"
    },
    {
      "id": "nextMonths",
      "op": "math.add",
      "args": [
        "$n.nextMonthsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isMaxBracket",
      "op": "logic.gte",
      "args": [
        "$in.daysWorked",
        "$p.maxBracketDays"
      ]
    },
    {
      "id": "rawDaysToNext",
      "op": "math.sub",
      "args": [
        "$n.nextBracketDays",
        "$in.daysWorked"
      ]
    },
    {
      "id": "daysToNext",
      "op": "logic.if",
      "args": [
        "$n.isMaxBracket",
        {
          "int": "0"
        },
        "$n.rawDaysToNext"
      ]
    },
    {
      "id": "phase1Days",
      "op": "math.min",
      "args": [
        "$p.phase1MaxDays",
        "$n.paroDays"
      ]
    },
    {
      "id": "rawPhase2Days",
      "op": "math.sub",
      "args": [
        "$n.paroDays",
        "$p.phase1MaxDays"
      ]
    },
    {
      "id": "phase2Days",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawPhase2Days"
      ]
    },
    {
      "id": "phase1Months",
      "op": "math.divRound",
      "args": [
        "$n.phase1Days",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "phase2Months",
      "op": "math.divRound",
      "args": [
        "$n.phase2Days",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasPhase2",
      "op": "logic.gt",
      "args": [
        "$n.phase2Months",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "eligibleWithPhase2",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.hasPhase2"
      ]
    },
    {
      "id": "minPctRaw",
      "op": "lookup.exact",
      "args": [
        "$p.capsByChildren",
        "$in.children"
      ],
      "field": "minPct"
    },
    {
      "id": "minPct",
      "op": "math.add",
      "args": [
        "$n.minPctRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "maxPctRaw",
      "op": "lookup.exact",
      "args": [
        "$p.capsByChildren",
        "$in.children"
      ],
      "field": "maxPct"
    },
    {
      "id": "maxPct",
      "op": "math.add",
      "args": [
        "$n.maxPctRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "minCapFullCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.ipremIncMonthlyCents",
        "$n.minPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCapFullCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.ipremIncMonthlyCents",
        "$n.maxPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "minCapCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.minCapFullCents",
        "$in.jornadaPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxCapCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxCapFullCents",
        "$in.jornadaPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawPhase1Cents",
      "op": "math.mulDivRound",
      "args": [
        "$in.baseReguladora",
        "$p.phase1RatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawPhase2Cents",
      "op": "math.mulDivRound",
      "args": [
        "$in.baseReguladora",
        "$p.phase2RatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "clampedP1Floor",
      "op": "math.max",
      "args": [
        "$n.minCapCents",
        "$n.rawPhase1Cents"
      ]
    },
    {
      "id": "clampedP1",
      "op": "math.min",
      "args": [
        "$n.maxCapCents",
        "$n.clampedP1Floor"
      ]
    },
    {
      "id": "phase1MonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.clampedP1",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "clampedP2Floor",
      "op": "math.max",
      "args": [
        "$n.minCapCents",
        "$n.rawPhase2Cents"
      ]
    },
    {
      "id": "clampedP2",
      "op": "math.min",
      "args": [
        "$n.maxCapCents",
        "$n.clampedP2Floor"
      ]
    },
    {
      "id": "phase2MonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligibleWithPhase2",
        "$n.clampedP2",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "p1AboveMax",
      "op": "logic.gt",
      "args": [
        "$n.rawPhase1Cents",
        "$n.maxCapCents"
      ]
    },
    {
      "id": "p1BelowMin",
      "op": "logic.lt",
      "args": [
        "$n.rawPhase1Cents",
        "$n.minCapCents"
      ]
    },
    {
      "id": "p1CapIfLow",
      "op": "logic.if",
      "args": [
        "$n.p1BelowMin",
        {
          "literal": "min"
        },
        {
          "literal": "normal"
        }
      ]
    },
    {
      "id": "p1CapIfElig",
      "op": "logic.if",
      "args": [
        "$n.p1AboveMax",
        {
          "literal": "max"
        },
        "$n.p1CapIfLow"
      ]
    },
    {
      "id": "phase1CapState",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.p1CapIfElig",
        {
          "literal": "ineligible"
        }
      ]
    },
    {
      "id": "p2AboveMax",
      "op": "logic.gt",
      "args": [
        "$n.rawPhase2Cents",
        "$n.maxCapCents"
      ]
    },
    {
      "id": "p2BelowMin",
      "op": "logic.lt",
      "args": [
        "$n.rawPhase2Cents",
        "$n.minCapCents"
      ]
    },
    {
      "id": "p2CapIfLow",
      "op": "logic.if",
      "args": [
        "$n.p2BelowMin",
        {
          "literal": "min"
        },
        {
          "literal": "normal"
        }
      ]
    },
    {
      "id": "p2CapIfActive",
      "op": "logic.if",
      "args": [
        "$n.p2AboveMax",
        {
          "literal": "max"
        },
        "$n.p2CapIfLow"
      ]
    },
    {
      "id": "phase2CapState",
      "op": "logic.if",
      "args": [
        "$n.eligibleWithPhase2",
        "$n.p2CapIfActive",
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "rawSsCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.baseReguladora",
        "$p.ssContribBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ssMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.rawSsCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "p1NetRaw",
      "op": "math.sub",
      "args": [
        "$n.phase1MonthlyCents",
        "$n.ssMonthlyCents"
      ]
    },
    {
      "id": "p1NetClamped",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.p1NetRaw"
      ]
    },
    {
      "id": "phase1NetMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.p1NetClamped",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "p2NetRaw",
      "op": "math.sub",
      "args": [
        "$n.phase2MonthlyCents",
        "$n.ssMonthlyCents"
      ]
    },
    {
      "id": "p2NetClamped",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.p2NetRaw"
      ]
    },
    {
      "id": "phase2NetMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligibleWithPhase2",
        "$n.p2NetClamped",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "totalGrossP1",
      "op": "math.mul",
      "args": [
        "$n.phase1MonthlyCents",
        "$n.phase1Months"
      ]
    },
    {
      "id": "totalGrossP2",
      "op": "math.mul",
      "args": [
        "$n.phase2MonthlyCents",
        "$n.phase2Months"
      ]
    },
    {
      "id": "totalGrossCents",
      "op": "math.add",
      "args": [
        "$n.totalGrossP1",
        "$n.totalGrossP2"
      ]
    },
    {
      "id": "totalSsCents",
      "op": "math.mul",
      "args": [
        "$n.ssMonthlyCents",
        "$n.months"
      ]
    },
    {
      "id": "totalNetRaw",
      "op": "math.sub",
      "args": [
        "$n.totalGrossCents",
        "$n.totalSsCents"
      ]
    },
    {
      "id": "totalNetPreIrpfCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.totalNetRaw"
      ]
    },
    {
      "id": "statusIfFloored",
      "op": "logic.if",
      "args": [
        "$n.p1BelowMin",
        {
          "literal": "floored"
        },
        {
          "literal": "eligible"
        }
      ]
    },
    {
      "id": "statusIfElig",
      "op": "logic.if",
      "args": [
        "$n.p1AboveMax",
        {
          "literal": "capped"
        },
        "$n.statusIfFloored"
      ]
    },
    {
      "id": "status",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.statusIfElig",
        {
          "literal": "ineligible"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean"
    },
    {
      "id": "paroDays",
      "ref": "$n.paroDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "months",
      "ref": "$n.months",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "phase1Days",
      "ref": "$n.phase1Days",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "phase2Days",
      "ref": "$n.phase2Days",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "phase1Months",
      "ref": "$n.phase1Months",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "phase2Months",
      "ref": "$n.phase2Months",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "nextBracketDays",
      "ref": "$n.nextBracketDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "daysToNext",
      "ref": "$n.daysToNext",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "nextMonths",
      "ref": "$n.nextMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "minPct",
      "ref": "$n.minPct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "maxPct",
      "ref": "$n.maxPct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "minCapCents",
      "ref": "$n.minCapCents",
      "type": "money"
    },
    {
      "id": "maxCapCents",
      "ref": "$n.maxCapCents",
      "type": "money"
    },
    {
      "id": "rawPhase1Cents",
      "ref": "$n.rawPhase1Cents",
      "type": "money"
    },
    {
      "id": "rawPhase2Cents",
      "ref": "$n.rawPhase2Cents",
      "type": "money"
    },
    {
      "id": "phase1MonthlyCents",
      "ref": "$n.phase1MonthlyCents",
      "type": "money"
    },
    {
      "id": "phase2MonthlyCents",
      "ref": "$n.phase2MonthlyCents",
      "type": "money"
    },
    {
      "id": "phase1CapState",
      "ref": "$n.phase1CapState",
      "type": "string"
    },
    {
      "id": "phase2CapState",
      "ref": "$n.phase2CapState",
      "type": "string"
    },
    {
      "id": "ssMonthlyCents",
      "ref": "$n.ssMonthlyCents",
      "type": "money"
    },
    {
      "id": "phase1NetMonthlyCents",
      "ref": "$n.phase1NetMonthlyCents",
      "type": "money"
    },
    {
      "id": "phase2NetMonthlyCents",
      "ref": "$n.phase2NetMonthlyCents",
      "type": "money"
    },
    {
      "id": "totalGrossCents",
      "ref": "$n.totalGrossCents",
      "type": "money"
    },
    {
      "id": "totalSsCents",
      "ref": "$n.totalSsCents",
      "type": "money"
    },
    {
      "id": "totalNetPreIrpfCents",
      "ref": "$n.totalNetPreIrpfCents",
      "type": "money"
    },
    {
      "id": "status",
      "ref": "$n.status",
      "type": "string"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "phase1MonthlyCents",
          "months",
          "phase2MonthlyCents",
          "totalGrossCents"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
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
      "ES-PARO-LAW1-300D-INELIGIBLE",
      "ES-PARO-LAW2-1500-0K-720D",
      "ES-PARO-LAW3-3000-0K-2160D",
      "ES-PARO-LAW4-3000-2K-2160D",
      "ES-PARO-LAW5-700-0K-360D",
      "ES-PARO-BOUNDARY-359D-INELIGIBLE",
      "ES-PARO-BOUNDARY-540D-6M",
      "ES-PARO-MIXED-2000-0K-1080D",
      "ES-PARO-1KID-FLOOR-700-1080D",
      "ES-PARO-1KID-CAP-3000-1080D",
      "ES-PARO-PARTTIME-50PCT-1500-1080D",
      "ES-PARO-HALF-CENT-1000P15-1080D"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
