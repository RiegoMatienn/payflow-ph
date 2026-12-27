---
name: ph-payroll-rules
description: Complete 2026 Philippine payroll calculation rules including SSS ₱500 MSC bracket rounding, PhilHealth, Pag-IBIG, BIR semi-monthly withholding tax brackets, and DOLE overtime/holiday multipliers. Use when writing or debugging payroll math.
---

# 2026 Philippine Payroll Calculation Rules

Apply these formulas in order when calculating payroll for Philippine employees.

## 1. Gross Earnings & DOLE Multipliers
Base hourly rate = `monthlyBasic / 261 * 12 / 8` (or `dailyRate / 8`).

- **Regular Pay:** `hourlyRate * regHours` (or `monthlyBasic / 2` for semi-monthly salaried staff minus unpaid absences).
- **Ordinary Day Overtime (OT):** `hourlyRate * 1.25 * otHours`
- **Rest Day / Special Non-Working Day:**
  - First 8 hrs: `hourlyRate * 1.30 * hours`
  - Excess of 8 hrs (OT): `hourlyRate * 1.69 * otHours` (`1.30 * 1.30`)
- **Regular Holiday:**
  - First 8 hrs: `hourlyRate * 2.00 * hours`
  - Excess of 8 hrs (OT): `hourlyRate * 2.60 * otHours` (`2.00 * 1.30`)
- **Night Shift Differential (10 PM – 6 AM):** Add `hourlyRate * 0.10 * nightHours` on top of the applicable day's rate.

## 2. Monthly Statutory Deductions (RA 11199, RA 11223, HDMF Cir. 460)
Compute monthly shares from `monthlyBasic` (exclude OT, bonuses, and non-taxable allowances):

1. **SSS (15% total — 5% Employee / 10% Employer):**
   - Clamp `monthlyBasic` between `5000` and `35000`.
   - Compute Monthly Salary Credit (MSC) in ₱500 steps:
     `MSC = Math.min(35000, Math.max(5000, Math.round(monthlyBasic / 500) * 500))`
     *(Note: Bracket thresholds sit at `MSC - 250` to `MSC + 249.99`, which `Math.round(x / 500) * 500` maps accurately).*
   - **Employee Share:** `MSC * 0.05` (min `₱250`, max `₱1,750`).
   - **Employer Share:** `(MSC * 0.10) + (MSC < 15000 ? 10 : 30)` (includes EC).

2. **PhilHealth (5% total — 2.5% Employee / 2.5% Employer):**
   - Clamp `monthlyBasic` between `10000` and `100000`.
   - **Employee Share:** `clampedBasic * 0.025` (min `₱250`, max `₱2,500`).
   - **Employer Share:** `clampedBasic * 0.025`.

3. **Pag-IBIG / HDMF (2% Employee / 2% Employer):**
   - Salary ceiling: `10000`.
   - **Employee Share:** `monthlyBasic <= 1500 ? monthlyBasic * 0.01 : Math.min(10000, monthlyBasic) * 0.02` (max `₱200`).
   - **Employer Share:** `Math.min(10000, monthlyBasic) * 0.02` (max `₱200`).

4. **Semi-Monthly Cutoff Split:**
   - Default: Divide monthly employee shares by `2` per cutoff (`1st–15th` and `16th–End`).
   - Optional setting: Deduct `0` on 1st cutoff and `100%` on 2nd cutoff.

## 3. BIR Semi-Monthly Withholding Tax (TRAIN Law / RR 11-2018)
Calculate **Taxable Income** for the cutoff first:
`taxableIncome = (grossPay - nonTaxableAllowances) - (sssEmp + philhealthEmp + pagibigEmp)`

Apply the semi-monthly progressive tax table to `taxableIncome`:
- **₱10,417 and below:** `₱0.00`
- **₱10,417.01 – ₱16,666:** `0 + 15% of excess over ₱10,417`
- **₱16,666.01 – ₱33,332:** `₱937.50 + 20% of excess over ₱16,667`
- **₱33,332.01 – ₱83,332:** `₱4,270.70 + 25% of excess over ₱33,333`
- **₱83,332.01 – ₱333,332:** `₱16,770.70 + 30% of excess over ₱83,333`
- **Over ₱333,332:** `₱91,770.70 + 35% of excess over ₱333,333`

## 4. Net Pay Summary
- `totalDeductions = sssEmp + philhealthEmp + pagibigEmp + withholdingTax + otherDeductions`
- `netPay = grossPay - totalDeductions`