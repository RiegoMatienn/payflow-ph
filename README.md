<<<<<<< HEAD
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
# PayFlow — Offline Philippine-based Payroll Suite

**PayFlow** is a lightweight, browser-based Philippine payroll management web application built for micro-businesses, SMEs, and freelance teams. It automates **2026 Philippine statutory compliance** (SSS, PhilHealth, Pag-IBIG, TRAIN Law withholding tax, and DOLE Labor Code overtime/holiday rules) while operating 100% offline via local browser storage (`localStorage`).

---

## Key Features

### 1. 2026 Philippine Statutory Compliance Engine
* **SSS (RA 11199):** Automatic Monthly Salary Credit (MSC) rounding to the nearest ₱500 (`₱5,000` floor to `₱35,000` ceiling), 15% total contribution rate (5% Employee / 10% Employer), Regular SS vs. Mandatory Provident Fund (MPF) breakdown above ₱20,000 MSC, plus Employees' Compensation (`₱10` or `₱30` EC).
* **PhilHealth (RA 11223):** 5% total contribution (2.5% Employee / 2.5% Employer) clamped between the `₱10,000` floor and `₱100,000` ceiling.
* **Pag-IBIG / HDMF (Cir. 460):** 2% Employee / 2% Employer contributions capped at the `₱10,000` monthly compensation ceiling (`₱200` max monthly share each).
* **BIR Withholding Tax (TRAIN Law / RR 11-2018):** Semi-monthly progressive tax table applied after deducting non-taxable *de minimis* allowances (with automatic spillover for amounts exceeding tax-exempt caps) and employee statutory shares.
* **DOLE Overtime & Holiday Premiums:** Configurable annual working-days factor (`261`, `313`, or `365` days) with statutory multipliers:
  * Ordinary Overtime (`1.25x`)
  * Rest Day / Special Non-Working Day (`1.30x` / `1.69x` OT)
  * Regular Holiday (`2.00x` / `2.60x` OT)
  * Night Shift Differential (`+10%`)
  * Late / Undertime minute deductions
* **13th-Month Pay Accrual:** Tracks `1/12` basic salary earned per cutoff against the `₱90,000` TRAIN Law tax-exempt ceiling.

### 2. Flexible Pay Modes & Deduction Controls
* **Semi-Monthly Deduction Schedule:** Switch globally between **50/50 Split (Both Cutoffs)** and **2nd Cutoff Only** for statutory contributions.
* **Per-Employee Overrides & Contractor Mode:** Supports `Salary`, `Hourly`, and `Contractor / Freelancer` pay types alongside individual toggles for SSS, PhilHealth, Pag-IBIG, and Withholding Tax—allowing micro-businesses to manage regular staff and external contractors in one place.
* **Live Rule Tester:** Built-in sandbox on the Deduction Rules tab to preview 1st vs. 2nd cutoff deductions for any sample monthly salary.

### 3. Pay Run Management, Payslips & Exports
* **Per-Period Locking:** Manage multiple semi-monthly cutoffs independently (`Draft` vs. `Approved & Locked`) with rule snapshots preserved on finalized runs.
* **Company & Employee Profiles:** Customizable company profile (name, branch, address, TIN, SSS/PhilHealth/Pag-IBIG employer numbers) and compressed profile avatars for both the company and individual employees.
* **Printable PDF Paystubs:** Clean, itemized paystubs displaying company branding, employee avatar, earnings breakdown, Regular SS vs. MPF split, employer shares, and year-to-date 13th-month accrual.
* **Multi-Format CSV Exports:**
  * **Bank Payroll Batch CSV** (Employee Name, Account Details, Net Payout)
  * **Government Remittance Register CSV** (SSS, EC, PhilHealth, Pag-IBIG EE/ER shares)
  * **BIR 1601-C Withholding Summary CSV**
* **Offline Data Portability:** One-click **Export Backup JSON** and **Import Backup JSON** to safeguard records across devices.

---

## Getting Started

### Option 1: Zero-Install (Vanilla HTML / JS)
If you are running the standalone build:
1. Clone or download this repository.
2. Double-click `index.html` to open it directly in Google Chrome, Microsoft Edge, or any modern browser.

### Option 2: Vite / Node.js Development Server
If you are running the Vite build:
```bash
# Install dependencies
npm install

# Start local development server
npm run dev
>>>>>>> b8e815bfa29f3f2f6d33d8883ffd77ad7c9cb696
