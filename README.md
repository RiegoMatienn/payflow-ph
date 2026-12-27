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
