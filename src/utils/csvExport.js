import { round2 } from './phPayrollCalc.js';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatNum2(value) {
  return round2(value).toFixed(2);
}

/**
 * Build bank-batch / accounting CSV content following paystub-and-csv-export standards.
 * Includes UTF-8 BOM, exact 15 columns, Excel-safe account numbers, and TOTAL summary row.
 *
 * @param {Array} rows - Array of `{ employee, regHours, otHours, calc }`
 * @returns {string}
 */
export function buildPayrollCsv(rows) {
  const headers = [
    'Employee_ID',
    'Employee_Name',
    'Bank_Name',
    'Account_Number',
    'Pay_Type',
    'Reg_Hours',
    'OT_Hours',
    'Gross_Pay',
    'SSS_Emp',
    'PhilHealth_Emp',
    'PagIBIG_Emp',
    'Withholding_Tax',
    'Other_Deductions',
    'Total_Deductions',
    'Net_Pay',
  ];

  const totals = {
    grossPay: 0,
    sssEmp: 0,
    philhealthEmp: 0,
    pagibigEmp: 0,
    withholdingTax: 0,
    otherDeductions: 0,
    totalDeductions: 0,
    netPay: 0,
  };

  const dataLines = rows.map(({ employee, regHours, otHours, calc }) => {
    const { earnings, deductions, netPay } = calc;

    totals.grossPay = round2(totals.grossPay + earnings.grossPay);
    totals.sssEmp = round2(totals.sssEmp + deductions.sssEmp);
    totals.philhealthEmp = round2(totals.philhealthEmp + deductions.philhealthEmp);
    totals.pagibigEmp = round2(totals.pagibigEmp + deductions.pagibigEmp);
    totals.withholdingTax = round2(totals.withholdingTax + deductions.withholdingTax);
    totals.otherDeductions = round2(totals.otherDeductions + deductions.otherDeductions);
    totals.totalDeductions = round2(totals.totalDeductions + deductions.totalDeductions);
    totals.netPay = round2(totals.netPay + netPay);

    const acct = employee.accountNumber
      ? `="${String(employee.accountNumber).trim()}"`
      : 'N/A';

    const cells = [
      employee.empCode || employee.id,
      employee.name,
      employee.bankName || 'N/A',
      acct,
      employee.payType,
      formatNum2(regHours),
      formatNum2(otHours),
      formatNum2(earnings.grossPay),
      formatNum2(deductions.sssEmp),
      formatNum2(deductions.philhealthEmp),
      formatNum2(deductions.pagibigEmp),
      formatNum2(deductions.withholdingTax),
      formatNum2(deductions.otherDeductions),
      formatNum2(deductions.totalDeductions),
      formatNum2(netPay),
    ];

    return cells.map(escapeCsvCell).join(',');
  });

  const totalRow = [
    'TOTAL',
    '',
    '',
    '',
    '',
    '',
    '',
    formatNum2(totals.grossPay),
    formatNum2(totals.sssEmp),
    formatNum2(totals.philhealthEmp),
    formatNum2(totals.pagibigEmp),
    formatNum2(totals.withholdingTax),
    formatNum2(totals.otherDeductions),
    formatNum2(totals.totalDeductions),
    formatNum2(totals.netPay),
  ]
    .map(escapeCsvCell)
    .join(',');

  return '\uFEFF' + [headers.join(','), ...dataLines, totalRow].join('\r\n');
}

function triggerCsvDownload(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Trigger browser download of the bank-batch CSV file.
 * Filename: `payroll-batch_[YYYY-MM-DD]_to_[YYYY-MM-DD].csv`
 */
export function downloadPayrollCsv(rows, period) {
  const csvContent = buildPayrollCsv(rows);
  const start = period?.startDate || 'YYYY-MM-DD';
  const end = period?.endDate || 'YYYY-MM-DD';
  triggerCsvDownload(csvContent, `payroll-batch_${start}_to_${end}.csv`);
}

/**
 * Build SSS / PhilHealth / Pag-IBIG Remittance Register CSV with Company Profile headers
 * and Regular SS vs. MPF + EC + Employer Share breakdown.
 */
export function buildRemittanceCsv(rows, period, settings = {}) {
  const metaHeaders = [
    'Company_Name',
    'Branch',
    'Address',
    'TIN',
    'SSS_Employer_ID',
    'PhilHealth_Employer_ID',
    'PagIBIG_Employer_ID',
    'Pay_Period',
  ];
  const metaValues = [
    settings.companyName || 'Acme Tech Corp',
    settings.companyBranch || 'Manila HQ',
    settings.companyAddress || '',
    settings.companyTin || '',
    settings.sssEmployerId || '',
    settings.philhealthEmployerId || '',
    settings.pagibigEmployerId || '',
    period?.label || `${period?.startDate || ''} to ${period?.endDate || ''}`,
  ];

  const headers = [
    'Employee_ID',
    'Employee_Name',
    'SSS_MSC',
    'SSS_Regular_EE',
    'SSS_MPF_EE',
    'SSS_Total_EE',
    'SSS_Regular_ER',
    'SSS_MPF_ER',
    'SSS_EC_ER',
    'SSS_Total_ER',
    'PhilHealth_EE',
    'PhilHealth_ER',
    'PagIBIG_EE',
    'PagIBIG_ER',
    'Total_Employee_Share',
    'Total_Employer_Share',
    'Total_Remittance',
  ];

  const totals = {
    sssRegEe: 0,
    sssMpfEe: 0,
    sssTotEe: 0,
    sssRegEr: 0,
    sssMpfEr: 0,
    sssEcEr: 0,
    sssTotEr: 0,
    phEe: 0,
    phEr: 0,
    piEe: 0,
    piEr: 0,
    totEe: 0,
    totEr: 0,
    totRemit: 0,
  };

  const dataLines = rows.map(({ employee, calc }) => {
    const { deductions, employerContributions, statutoryMonthly } = calc;
    const eeShare = round2(
      deductions.sssEmp + deductions.philhealthEmp + deductions.pagibigEmp
    );
    const erShare = employerContributions.totalEmployer;
    const remit = round2(eeShare + erShare);

    totals.sssRegEe = round2(totals.sssRegEe + deductions.sssRegularEmp);
    totals.sssMpfEe = round2(totals.sssMpfEe + deductions.sssMpfEmp);
    totals.sssTotEe = round2(totals.sssTotEe + deductions.sssEmp);
    totals.sssRegEr = round2(totals.sssRegEr + employerContributions.sssRegularEr);
    totals.sssMpfEr = round2(totals.sssMpfEr + employerContributions.sssMpfEr);
    totals.sssEcEr = round2(totals.sssEcEr + employerContributions.sssEc);
    totals.sssTotEr = round2(totals.sssTotEr + employerContributions.sssEr);
    totals.phEe = round2(totals.phEe + deductions.philhealthEmp);
    totals.phEr = round2(totals.phEr + employerContributions.philhealthEr);
    totals.piEe = round2(totals.piEe + deductions.pagibigEmp);
    totals.piEr = round2(totals.piEr + employerContributions.pagibigEr);
    totals.totEe = round2(totals.totEe + eeShare);
    totals.totEr = round2(totals.totEr + erShare);
    totals.totRemit = round2(totals.totRemit + remit);

    return [
      employee.empCode || employee.id,
      employee.name,
      formatNum2(statutoryMonthly.sss.msc),
      formatNum2(deductions.sssRegularEmp),
      formatNum2(deductions.sssMpfEmp),
      formatNum2(deductions.sssEmp),
      formatNum2(employerContributions.sssRegularEr),
      formatNum2(employerContributions.sssMpfEr),
      formatNum2(employerContributions.sssEc),
      formatNum2(employerContributions.sssEr),
      formatNum2(deductions.philhealthEmp),
      formatNum2(employerContributions.philhealthEr),
      formatNum2(deductions.pagibigEmp),
      formatNum2(employerContributions.pagibigEr),
      formatNum2(eeShare),
      formatNum2(erShare),
      formatNum2(remit),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const totalRow = [
    'TOTAL',
    '',
    '',
    formatNum2(totals.sssRegEe),
    formatNum2(totals.sssMpfEe),
    formatNum2(totals.sssTotEe),
    formatNum2(totals.sssRegEr),
    formatNum2(totals.sssMpfEr),
    formatNum2(totals.sssEcEr),
    formatNum2(totals.sssTotEr),
    formatNum2(totals.phEe),
    formatNum2(totals.phEr),
    formatNum2(totals.piEe),
    formatNum2(totals.piEr),
    formatNum2(totals.totEe),
    formatNum2(totals.totEr),
    formatNum2(totals.totRemit),
  ]
    .map(escapeCsvCell)
    .join(',');

  return (
    '\uFEFF' +
    [
      metaHeaders.map(escapeCsvCell).join(','),
      metaValues.map(escapeCsvCell).join(','),
      '',
      headers.join(','),
      ...dataLines,
      totalRow,
    ].join('\r\n')
  );
}

export function downloadRemittanceCsv(rows, period, settings) {
  const csvContent = buildRemittanceCsv(rows, period, settings);
  const start = period?.startDate || 'YYYY-MM-DD';
  const end = period?.endDate || 'YYYY-MM-DD';
  triggerCsvDownload(csvContent, `remittance-register_${start}_to_${end}.csv`);
}

/**
 * Build BIR 1601-C Withholding Tax Summary CSV with Company TIN & Period Headers.
 */
export function buildBir1601cCsv(rows, period, settings = {}) {
  const metaHeaders = [
    'Company_Name',
    'Branch',
    'Address',
    'TIN',
    'Pay_Period',
    'Payout_Date',
  ];
  const metaValues = [
    settings.companyName || 'Acme Tech Corp',
    settings.companyBranch || 'Manila HQ',
    settings.companyAddress || '',
    settings.companyTin || '',
    period?.label || `${period?.startDate || ''} to ${period?.endDate || ''}`,
    period?.payoutDate || '',
  ];

  const headers = [
    'Employee_ID',
    'Employee_Name',
    'Gross_Compensation',
    'Non_Taxable_Allowances',
    'Taxable_DeMinimis_Excess',
    'Statutory_EE_Contributions',
    'Taxable_Income',
    'Withholding_Tax_1601C',
    'Accrued_13th_Month',
  ];

  const totals = {
    gross: 0,
    nonTaxAllow: 0,
    spillover: 0,
    statEe: 0,
    taxable: 0,
    wtax: 0,
    accrual13th: 0,
  };

  const dataLines = rows.map(({ employee, calc }) => {
    const { earnings, deductions, deMinimis, thirteenthMonth, taxableIncome } = calc;
    const statEe = round2(
      deductions.sssEmp + deductions.philhealthEmp + deductions.pagibigEmp
    );
    const exemptAllow = deMinimis?.exempt ?? earnings.nonTaxableAllowances;
    const excessAllow = deMinimis?.taxableExcess ?? 0;
    const accrual = thirteenthMonth?.accrual ?? 0;

    totals.gross = round2(totals.gross + earnings.grossPay);
    totals.nonTaxAllow = round2(totals.nonTaxAllow + exemptAllow);
    totals.spillover = round2(totals.spillover + excessAllow);
    totals.statEe = round2(totals.statEe + statEe);
    totals.taxable = round2(totals.taxable + taxableIncome);
    totals.wtax = round2(totals.wtax + deductions.withholdingTax);
    totals.accrual13th = round2(totals.accrual13th + accrual);

    return [
      employee.empCode || employee.id,
      employee.name,
      formatNum2(earnings.grossPay),
      formatNum2(exemptAllow),
      formatNum2(excessAllow),
      formatNum2(statEe),
      formatNum2(taxableIncome),
      formatNum2(deductions.withholdingTax),
      formatNum2(accrual),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const totalRow = [
    'TOTAL',
    '',
    formatNum2(totals.gross),
    formatNum2(totals.nonTaxAllow),
    formatNum2(totals.spillover),
    formatNum2(totals.statEe),
    formatNum2(totals.taxable),
    formatNum2(totals.wtax),
    formatNum2(totals.accrual13th),
  ]
    .map(escapeCsvCell)
    .join(',');

  return (
    '\uFEFF' +
    [
      metaHeaders.map(escapeCsvCell).join(','),
      metaValues.map(escapeCsvCell).join(','),
      '',
      headers.join(','),
      ...dataLines,
      totalRow,
    ].join('\r\n')
  );
}

export function downloadBir1601cCsv(rows, period, settings) {
  const csvContent = buildBir1601cCsv(rows, period, settings);
  const start = period?.startDate || 'YYYY-MM-DD';
  const end = period?.endDate || 'YYYY-MM-DD';
  triggerCsvDownload(csvContent, `bir-1601c-summary_${start}_to_${end}.csv`);
}
