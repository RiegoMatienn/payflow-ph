# PayFlow — 2026 Philippine Payroll Suite

A React + Vite + Tailwind CSS v4 payroll management application built for Philippine semi-monthly pay runs. It runs 100% client-side in the browser using `localStorage` persistence and includes verified 2026 statutory calculation rules, printable PDF paystubs, multi-format CSV exports, and local JSON backup/restore.


## PayFlow in Action

### Pay Run Overview & Employer Remittance KPIs
![Pay Run Overview Tab](docs/screenshots/Pay%20Run%20Overview%20Tab.jpg)

### Employees Management & Per-Employee Overrides
![Employees Tab](docs/screenshots/Employees%20Tab.jpg)

### 2026 Statutory Deduction Rules
![Deduction Rules Tab](docs/screenshots/Deduction%20Rules%20tab.jpg)

### Quick Payroll Rule Tester
![Quick Payroll Rule Tester](docs/screenshots/Quick%20Payroll%20Rule%20Tester.jpg)

### Pay Run History & Audit Trail
![History Tab](docs/screenshots/History%20Tab.jpg)

### Company Profile, Branding & JSON Backup Settings
![Company Profile](docs/screenshots/Company%20Profile.jpg)


## Key Features

### 2026 Philippine Statutory & DOLE Calculation Engine
- **SSS (RA 11199):** Monthly Salary Credit (MSC) floor/ceiling brackets with automatic **Regular Social Security (SS)** vs. **Mandatory Provident Fund (MPF)** breakdown for both Employee and Employer shares, plus Employees' Compensation (EC) contribution (₱10 or ₱30).
- **PhilHealth (RA 11223):** Configurable premium rate, income floor/ceiling, and 50/50 Employee/Employer share splitting.
- **Pag-IBIG (Circular 460):** Configurable contribution cap and Employee/Employer rates.
- **BIR TRAIN Law Withholding Tax (RR 11-2018):** Semi-monthly withholding tax brackets with automatic **de minimis cap spillover** (excess allowances added to taxable compensation) and **13th-month pay accrual** (`Basic Earned ÷ 12`) tracked against the **₱90,000** tax-exempt ceiling.
- **DOLE Overtime & Premium Multipliers:** Read-only statutory multipliers covering Ordinary OT (`1.25×`), Rest Day / Special Non-Working Day (`1.30×` / `1.69×`), Regular Holiday (`2.00×` / `2.60×`), Night Shift Differential (`+10%`), and Late/Undertime minute deductions based on selectable annual working-days factors (`261`, `313`, or `365`).
- **Employer Remittance Cost:** Tracks total Employer statutory shares and combined company remittance cost per employee and per pay run.

### Pay Runs, Roster & UI Workflows
- **Per-Period Two-Way Locking:** Each pay period stores its own `Draft` or `Approved` status and statutory rules snapshot. Approved runs can be reverted back to `Draft` with a confirmation prompt to unlock hour inputs.
- **Custom Pay Periods & Expandable Adjustments:** Create custom semi-monthly cutoffs from the period selector and expand per-employee **Adjust Hours & Premiums** drawers for Rest/Special Day, Regular Holiday, Night Diff, and Late/Undertime entries.
- **Contractor Mode & Individual Deduction Toggles:** Supports `Salary`, `Hourly`, and `Contractor` pay types. Contractors skip SSS, PhilHealth, Pag-IBIG, and DOLE OT multipliers with an optional flat withholding tax `%` (default `0%`), and every employee has independent `applySSS`, `applyPhilHealth`, `applyPagIBIG`, and `applyTax` toggles.
- **Deduction Rules Customization:** Editable SSS, PhilHealth, and Pag-IBIG ceilings/rates, a `261 / 313 / 365` working-days selector, a **Reset 2026 Defaults** action, and a live **Quick Payroll Rule Tester** comparing 1st vs. 2nd cutoff deductions.
- **Compressed Company & Employee Avatars:** Upload company logos and employee profile pictures resized client-side via HTML `<canvas>` (max `160×160px`, JPEG `0.8` quality) to compact Base64 data URLs with initials fallbacks across the sidebar, tables, and paystubs.
- **Printable PDF Paystubs:** Formatted `@media print` paystub preview displaying company details/logo, employee avatar, itemized earnings/deductions, Regular SS vs. MPF split, Employer shares, and cutoff/YTD 13th-month accrual.
- **3-Format CSV Exports (UTF-8 BOM):**
  1. Bank Payroll Batch CSV (15-column bank transfer layout with `TOTAL` row)
  2. SSS / PhilHealth / Pag-IBIG Remittance Register CSV
  3. BIR 1601-C Withholding Summary CSV
- **JSON Backup & Restore:** Export and import the complete `employees`, `periods`, and `settings` state directly from the Company Profile & Settings modal.
- **Lightweight UI Feedback:** Built-in CSS transitions for modals, drawers, expandable rows, and auto-dismissing bottom-right toast notifications.

## Getting Started

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm**

> **Windows PowerShell note:** If script execution policy blocks `npm.ps1`, use `npm.cmd` instead (for example, `npm.cmd install`, `npm.cmd run dev`, `npm.cmd test`, `npm.cmd run build`).

### Installation
```bash
npm install
```

### Development Server
```bash
npm run dev
```

### Run Payroll Math Verification Tests
```bash
npm test
```

### Production Build & Preview
```bash
npm run build
npm run preview
```

## Project Structure

- `src/utils/phPayrollCalc.js` — 2026 Philippine statutory, DOLE, de minimis, 13th-month, and contractor calculation engine
- `src/utils/phPayrollCalc.test.js` — Unit tests for statutory boundary cases and rounding precision
- `src/utils/storage.js` — `localStorage` persistence, seed data, settings merging, and JSON backup helpers
- `src/utils/csvExport.js` — Bank Batch, Remittance Register, and BIR 1601-C CSV generators
- `src/utils/imageResize.js` — Client-side `<canvas>` avatar/logo resizing utility
- `src/components/` — Modular React views, modals, printable paystub drawer, and toast component
- `stitch-ui/` — Untouched visual design reference

## Roadmap & Planned Production Features

- **Cloud Backend & Multi-User Authentication (RBAC):** Migrate from browser-only storage to a secure cloud database with Role-Based Access Control (Admin, Payroll Officer, HR Viewer, Employee self-service).
- **Selfie & Biometric Scheduled Shift Timekeeping:** Scheduled shift clock-in / clock-out with selfie/biometric verification, GPS/IP validation, and National Privacy Commission (NPC) compliance controls.
- **DTR-to-Payroll Approval Workflows & Tax Forms:** Automated Daily Time Record (DTR) to payroll approval pipelines and exportable **BIR Form 2316** / **Alphalist** reports.

## Data Privacy Notice (Republic Act No. 10173)

PayFlow operates **100% locally in your web browser** using `localStorage`—no employee records, compensation figures, TINs, bank account numbers, or uploaded images are transmitted to any external server.

In accordance with the **Philippine Data Privacy Act of 2012 (Republic Act No. 10173)**, the deploying organization acts as the **Personal Information Controller (PIC)** and is responsible for:
- Obtaining necessary employee consent and issuing privacy notices where applicable.
- Securing physical and browser/device access to workstations running the app.
- Safely storing, encrypting, and retaining exported JSON backups, CSV registers, and printed/PDF paystubs according to statutory retention requirements.

## Legal & Statutory Disclaimer

All payroll formulas, contribution brackets, tax tables, and overtime/holiday multipliers in this application are implemented based on **2026 Philippine statutory schedules** as an informational and operational aid. Rates and regulations may change via subsequent agency circulars or legislation. All outputs must be reviewed and verified by a **Certified Public Accountant (CPA)** or an **authorized payroll officer** before actual disbursement, bank submission, or government filing with the SSS, PhilHealth, Pag-IBIG, or BIR.
=======
