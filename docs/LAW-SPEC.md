# LAW-SPEC: Spain 2026 Unemployment Benefit (Prestación por Desempleo / Paro — 70% / 60% & IPREM Caps) (`es-paro-check`)

## 1. Metadata & Effective Window
- **App Slug**: `es-paro-check`
- **Jurisdiction**: Spain (ES — SEPE)
- **Statute / Scheme**: LGSS Arts. 266–270 — Contributory Unemployment Benefit (*Paro*): >= 360 Contributed Days Required; Duration 4 to 24 Months; 70% of Regulatory Base (Days 1–180) & 60% (Day 181+); Monthly Floors & Ceilings Tied to IPREM (€600/mo × 7/6 = €700/mo Prorated)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Servicio Público de Empleo Estatal (SEPE.es) | Prestación contributiva por desempleo (70 % días 1–180, 60 % desde día 181, mínimo 360 días cotizados, duración 4–24 meses, topes según IPREM e hijos) | https://www.sepe.es/HomeSepe/Personas/distributiva-prestaciones/quiero-cobrar-el-paro.html |
| S2 | Boletín Oficial del Estado (BOE.es) | Ley General de la Seguridad Social (LGSS Arts. 269–270 — Cuantía y topes IPREM con 1/6 pagas extras) | https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `contributedDaysLast6Y` | integer | `>= 0` | `720` | Unemployment-contributed days in last 6 years (`< 360` -> ineligible for contributory paro). |
| `monthlyBaseReguladoraEur` | number | `> 0` | `2000` | Average monthly contribution base over last 180 contributed days. |
| `dependentChildren` | integer | `0..10` | `0` | Governs IPREM floor/ceiling (`0`, `1`, or `>= 2` children). |

### 3.2 Core Statutory Constants (LGSS Art. 270, IPREM €600 -> €700 Incl. 1/6 Extra Pay, S1, S2)
1. **Replacement Rates**: Days `1–180` (months 1–6): **`70%`**; Day `181+` (month 7+): **`60%`**.
2. **Monthly Caps (Full-Time, `IPREM_14 = €700`)**:
   - `0` children: Min `80%` = **`€560.00`**, Max `175%` = **`€1,225.00`**.
   - `1` child: Min `107%` = **`€749.00`**, Max `200%` = **`€1,400.00`**.
   - `>= 2` children: Min `107%` = **`€749.00`**, Max `225%` = **`€1,575.00`**.
3. **Eligibility & Duration**: `< 360` days = `0` months; `360–539` = `4m`; `540–719` = `6m`; `720–899` = `8m`; ... `>= 2,160` days = **`24 months`** max.

### 3.3 Exact Calculation Algorithm
```text
eligible = (contributedDaysLast6Y >= 360)
minCap = (dependentChildren == 0) ? 560.00 : 749.00
maxCap = (dependentChildren == 0) ? 1225.00 : ((dependentChildren == 1) ? 1400.00 : 1575.00)
rawFirst6m = monthlyBaseReguladoraEur * 0.70
rawAfter6m = monthlyBaseReguladoraEur * 0.60
monthlyFirst6mEur = eligible ? round2(min(maxCap, max(minCap, rawFirst6m))) : 0
monthlyAfter6mEur = eligible ? round2(min(maxCap, max(minCap, rawAfter6m))) : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Under 360 contributed days: 300 days -> ineligible, €0.00)**: `contributedDaysLast6Y=300, eligible=false, monthlyFirst6mEur=0` (S1).
2. **Case 2 (Base €1,500, 0 children, 720 days [8m] -> first 6m 70% = €1,050.00, month 7+ 60% = €900.00)**: `contributedDaysLast6Y=720, monthlyBaseReguladoraEur=1500, dependentChildren=0, monthlyFirst6mEur=1050, monthlyAfter6mEur=900` (S1).
3. **Case 3 (High earner €3,000 base, 0 children -> capped at 175% IPREM = €1,225.00/mo in both periods)**: `contributedDaysLast6Y=2160, monthlyBaseReguladoraEur=3000, dependentChildren=0, monthlyFirst6mEur=1225, monthlyAfter6mEur=1225` (S1, S2).
4. **Case 4 (High earner €3,000 base, 2 children -> capped at 225% IPREM = €1,575.00/mo)**: `contributedDaysLast6Y=2160, monthlyBaseReguladoraEur=3000, dependentChildren=2, monthlyFirst6mEur=1575` (S2).
5. **Case 5 (Low base €700, 0 children -> raw 70% €490 raised to statutory floor €560.00/mo)**: `contributedDaysLast6Y=360, monthlyBaseReguladoraEur=700, dependentChildren=0, monthlyFirst6mEur=560` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain 2026 SEPE Paro (70%/60%, >=360d eligibility, IPREM floors €560/€749 and ceilings €1,225/€1,400/€1,575) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B4 ES-FR | `verified-enacted-in-force` | MATCH (LOW): calc.js computeParo matches 2026 70%/60% rates, 360-day floor, and IPREM caps across all 5 spot checks. | S1, S2 |
