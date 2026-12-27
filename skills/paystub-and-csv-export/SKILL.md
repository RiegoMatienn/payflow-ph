---
name: paystub-and-csv-export
description: Standards for generating printable PDF employee paystubs (@media print CSS) and downloading bank-batch or accounting CSV exports from payroll runs. Use when building or debugging paystub modals, print layouts, or CSV export utilities.
---

# Paystub Print & CSV Batch Export Standards

Apply these rules when implementing paystub previews, PDF printing, or CSV downloads.

## 1. Printable PDF Paystub (`@media print` CSS)
Use native `window.print()` paired with scoped print styles so no heavy external PDF libraries are required.

- **Isolate the Paystub:** Hide sidebars, headers, buttons, and modal backdrops during print (`@media print { body * { visibility: hidden; } #printable-paystub, #printable-paystub * { visibility: visible; } }`).
- **Positioning:** Anchor `#printable-paystub` to `position: absolute; left: 0; top: 0; width: 100%;` with white background (`#FFFFFF`), black/dark-slate text, and no box-shadows.
- **Required Paystub Sections:**
  1. **Header:** Company name, Pay Period (`startDate` – `endDate`), Payout Date, and Pay Run Status.
  2. **Employee Info:** Full Name, Employee ID, Role/Department, and Pay Type (`Hourly` / `Salary`).
  3. **Earnings Table (Left Column):** Basic Pay, Regular Hours/Days, Overtime Pay, Holiday/Night Diff, and Allowances (with tabular-nums alignment).
  4. **Deductions Table (Right Column):** SSS (Employee Share), PhilHealth, Pag-IBIG, BIR Withholding Tax, and Other Deductions.
  5. **Summary Footer:** Gross Pay, Total Deductions, **Net Take-Home Pay** (highlighted), and Prepared/Received signature lines.

## 2. CSV Export Formatting
Generate UTF-8 CSV files with BOM (`\uFEFF`) so Excel displays the Philippine Peso symbol (`₱`) and special characters properly without garbling.

- **Filename Convention:** `payroll-batch_[YYYY-MM-DD]_to_[YYYY-MM-DD].csv`
- **Number Formatting:** Export raw numeric values rounded to 2 decimal places (`12500.50`, no currency symbols or commas inside numeric cells) so spreadsheet formulas and bank uploaders parse them cleanly.
- **Escaping:** Wrap text fields containing commas or quotes in double quotes (`"Last, First"`).

### Standard Bank Batch / Accounting Columns
Include these exact headers in order:
1. `Employee_ID`
2. `Employee_Name`
3. `Bank_Name` (default `"N/A"` if unset)
4. `Account_Number` (format as `="001234567890"` or string so leading zeros are preserved in Excel)
5. `Pay_Type` (`Hourly` | `Salary`)
6. `Reg_Hours`
7. `OT_Hours`
8. `Gross_Pay`
9. `SSS_Emp`
10. `PhilHealth_Emp`
11. `PagIBIG_Emp`
12. `Withholding_Tax`
13. `Other_Deductions`
14. `Total_Deductions`
15. `Net_Pay`

- **Summary Row:** Append a `TOTAL` row at the bottom summing columns `Gross_Pay` through `Net_Pay`.