import test from 'node:test';
import assert from 'node:assert/strict';
import {
  round2,
  DOLE_MULTIPLIERS,
  getRates,
  calculateSSS,
  calculatePhilHealth,
  calculatePagIbig,
  calculateDeMinimisSpillover,
  calculateWithholdingTax,
  calculateSemiMonthlyPayroll,
  calculatePayRunSummary,
} from './phPayrollCalc.js';

function assertTwoDecimals(value, label) {
  assert.equal(Number.isFinite(value), true, `${label} must be finite`);
  assert.equal(value, round2(value), `${label} (${value}) must be rounded to 2 decimal places`);
}

test('Tax-Exempt Earner (₱15,000/mo basic, 0 OT)', () => {
  const result = calculateSemiMonthlyPayroll({ monthlyBasic: 15000 });

  assert.equal(result.statutoryMonthly.sss.msc, 15000);
  assert.equal(result.statutoryMonthly.sss.employee, 750);
  assert.equal(result.statutoryMonthly.philhealth.employee, 375);
  assert.equal(result.statutoryMonthly.pagibig.employee, 200);
  assert.equal(result.deductions.withholdingTax, 0);
  assert.equal(result.netPay, round2(result.earnings.grossPay - result.deductions.totalDeductions));
});

test('Mid-Bracket Taxable Earner (₱25,000/mo basic, 4 hrs ordinary OT)', () => {
  const result = calculateSemiMonthlyPayroll({
    monthlyBasic: 25000,
    ordinaryOtHours: 4,
  });

  assert.equal(result.statutoryMonthly.sss.msc, 25000);
  assert.equal(result.statutoryMonthly.sss.employee, 1250);
  assert.equal(result.statutoryMonthly.philhealth.employee, 625);
  assert.equal(result.statutoryMonthly.pagibig.employee, 200);
  assert.equal(result.deductions.withholdingTax > 0, true, 'Withholding tax must be > 0');
  assert.equal(result.earnings.ordinaryOtPay > 0, true, 'Ordinary OT pay must be > 0');
  assert.equal(result.netPay, round2(result.earnings.grossPay - result.deductions.totalDeductions));
});

test('Ceiling-Capped Earner (₱120,000/mo basic)', () => {
  const result = calculateSemiMonthlyPayroll({ monthlyBasic: 120000 });

  assert.equal(result.statutoryMonthly.sss.msc, 35000);
  assert.equal(result.statutoryMonthly.sss.employee, 1750);
  assert.equal(result.statutoryMonthly.philhealth.employee, 2500);
  assert.equal(result.statutoryMonthly.pagibig.employee, 200);
  assert.equal(result.deductions.withholdingTax > 0, true);
  assert.equal(result.netPay, round2(result.earnings.grossPay - result.deductions.totalDeductions));
});

test('Rounding precision across all currency outputs', () => {
  const result = calculateSemiMonthlyPayroll({
    monthlyBasic: 23456.78,
    ordinaryOtHours: 3.5,
    restDayHours: 4,
    restDayOtHours: 2,
    holidayHours: 8,
    holidayOtHours: 1.5,
    nightDiffHours: 6,
    lateUndertimeMinutes: 45,
    nonTaxableAllowances: 1500.33,
    taxableAllowances: 750.55,
    otherDeductions: 320.12,
  });

  assertTwoDecimals(result.rates.dailyRate, 'dailyRate');
  assertTwoDecimals(result.rates.hourlyRate, 'hourlyRate');
  assertTwoDecimals(result.earnings.lateUndertimeDeduction, 'lateUndertimeDeduction');
  assertTwoDecimals(result.earnings.grossPay, 'grossPay');
  assertTwoDecimals(result.deductions.sssEmp, 'sssEmp');
  assertTwoDecimals(result.deductions.sssRegularEmp, 'sssRegularEmp');
  assertTwoDecimals(result.deductions.sssMpfEmp, 'sssMpfEmp');
  assertTwoDecimals(result.deductions.philhealthEmp, 'philhealthEmp');
  assertTwoDecimals(result.deductions.pagibigEmp, 'pagibigEmp');
  assertTwoDecimals(result.deductions.withholdingTax, 'withholdingTax');
  assertTwoDecimals(result.deductions.totalDeductions, 'totalDeductions');
  assertTwoDecimals(result.employerContributions.totalEmployerStatutory, 'totalEmployerStatutory');
  assertTwoDecimals(result.employerContributions.totalEmployerCost, 'totalEmployerCost');
  assertTwoDecimals(result.thirteenthMonth.accrual, 'thirteenthMonth.accrual');
  assertTwoDecimals(result.taxableIncome, 'taxableIncome');
  assertTwoDecimals(result.netPay, 'netPay');
});

test('SSS Regular vs MPF breakdown + EC + PhilHealth + Pag-IBIG helpers', () => {
  // Below ₱15,000 -> EC = 10, no MPF
  const lowSss = calculateSSS(4000);
  assert.equal(lowSss.msc, 5000);
  assert.equal(lowSss.regularMsc, 5000);
  assert.equal(lowSss.mpfMsc, 0);
  assert.equal(lowSss.regularEmployee, 250);
  assert.equal(lowSss.mpfEmployee, 0);
  assert.equal(lowSss.employee, 250);
  assert.equal(lowSss.ec, 10);
  assert.equal(lowSss.employer, 510);

  // ₱35,000 MSC -> ₱20,000 Regular + ₱15,000 MPF, EC = 30
  const maxSss = calculateSSS(50000);
  assert.equal(maxSss.msc, 35000);
  assert.equal(maxSss.regularMsc, 20000);
  assert.equal(maxSss.mpfMsc, 15000);
  assert.equal(maxSss.regularEmployee, 1000);
  assert.equal(maxSss.mpfEmployee, 750);
  assert.equal(maxSss.employee, 1750);
  assert.equal(maxSss.regularEmployer, 2000);
  assert.equal(maxSss.mpfEmployer, 1500);
  assert.equal(maxSss.ec, 30);
  assert.equal(maxSss.employer, 3530);

  assert.equal(calculatePhilHealth(8000).employee, 250);
  assert.equal(calculatePagIbig(1500).employee, 15);
  assert.equal(calculateWithholdingTax(10417), 0);
});

test('Selectable annual working-days factor (261, 313, 365) & read-only DOLE multipliers', () => {
  const r261 = getRates(26100, 261);
  const r313 = getRates(31300, 313);
  const r365 = getRates(36500, 365);

  assert.equal(r261.dailyRate, 1200);
  assert.equal(r261.hourlyRate, 150);
  assert.equal(r313.dailyRate, 1200);
  assert.equal(r313.hourlyRate, 150);
  assert.equal(r365.dailyRate, 1200);
  assert.equal(r365.hourlyRate, 150);

  // Invalid working days falls back to 261
  assert.equal(getRates(26100, 999).workingDays, 261);

  // DOLE multipliers are frozen at statutory floors
  assert.equal(Object.isFrozen(DOLE_MULTIPLIERS), true);
  assert.equal(DOLE_MULTIPLIERS.ordinaryOt, 1.25);
  assert.equal(DOLE_MULTIPLIERS.restDay, 1.3);
  assert.equal(DOLE_MULTIPLIERS.restDayOt, 1.69);
  assert.equal(DOLE_MULTIPLIERS.regularHoliday, 2.0);
  assert.equal(DOLE_MULTIPLIERS.regularHolidayOt, 2.6);
  assert.equal(DOLE_MULTIPLIERS.nightDiff, 0.1);
});

test('Late/Undertime minutes deduction and multi-type DOLE premiums', () => {
  // ₱26,100/mo @ 261 days => ₱150/hr exact
  const result = calculateSemiMonthlyPayroll({
    monthlyBasic: 26100,
    workingDays: 261,
    lateUndertimeMinutes: 60, // 1 hr => ₱150 deduction
    ordinaryOtHours: 2, // 150 * 1.25 * 2 = 375
    restDayHours: 4, // 150 * 1.30 * 4 = 780
    restDayOtHours: 2, // 150 * 1.69 * 2 = 507
    holidayHours: 8, // 150 * 2.00 * 8 = 2400
    holidayOtHours: 1, // 150 * 2.60 * 1 = 390
    nightDiffHours: 5, // 150 * 0.10 * 5 = 75
  });

  assert.equal(result.earnings.lateUndertimeDeduction, 150);
  assert.equal(result.earnings.regularPay, round2(26100 / 2 - 150));
  assert.equal(result.earnings.ordinaryOtPay, 375);
  assert.equal(result.earnings.restDayPay, 780);
  assert.equal(result.earnings.restDayOtPay, 507);
  assert.equal(result.earnings.holidayPay, 2400);
  assert.equal(result.earnings.holidayOtPay, 390);
  assert.equal(result.earnings.nightDiffPay, 75);
});

test('BIR De Minimis cap spillover & 13th-month accrual against ₱90,000 ceiling', () => {
  const spillover = calculateDeMinimisSpillover({ amount: 2525, cap: 1525 });
  assert.equal(spillover.exempt, 1525);
  assert.equal(spillover.taxableExcess, 1000);

  const payroll = calculateSemiMonthlyPayroll({
    monthlyBasic: 24000,
    nonTaxableAllowances: 2525, // ₱1,000 excess over ₱1,525 cutoff cap
    ytdThirteenthMonth: 89500, // + (12,000 / 12 = 1,000) => 90,500 => ₱500 over ₱90k ceiling
  });

  assert.equal(payroll.earnings.nonTaxableAllowances, 1525);
  assert.equal(payroll.earnings.deMinimisExcess, 1000);
  assert.equal(payroll.thirteenthMonth.basicEarned, 12000);
  assert.equal(payroll.thirteenthMonth.accrual, 1000);
  assert.equal(payroll.thirteenthMonth.ytdTotal, 90500);
  assert.equal(payroll.thirteenthMonth.exemptRemaining, 0);
  assert.equal(payroll.thirteenthMonth.taxableExcess, 500);
});

test('Configurable statutory parameters & pay-run employer remittance summary', () => {
  const customRules = {
    annualWorkingDays: 313,
    sss: { minMsc: 6000, maxMsc: 40000, eeRate: 0.06, erRate: 0.11 },
    philhealth: { rate: 0.06, minSalary: 12000, maxSalary: 120000 },
    pagibig: { maxSalary: 15000, eeRate: 0.025, erRate: 0.025 },
  };

  const empA = calculateSemiMonthlyPayroll({
    monthlyBasic: 40000,
    statutoryRules: customRules,
  });
  const empB = calculateSemiMonthlyPayroll({
    monthlyBasic: 20000,
    statutoryRules: customRules,
  });

  assert.equal(empA.rates.workingDays, 313);
  assert.equal(empA.statutoryMonthly.sss.msc, 40000);
  assert.equal(empA.statutoryMonthly.sss.employee, 2400);
  assert.equal(empA.statutoryMonthly.philhealth.employee, 1200);
  assert.equal(empA.statutoryMonthly.pagibig.employee, 375);

  const summary = calculatePayRunSummary([empA, empB]);
  assert.equal(summary.headcount, 2);
  assert.equal(
    summary.totalEmployerCost,
    round2(empA.employerContributions.totalEmployerCost + empB.employerContributions.totalEmployerCost)
  );
  assert.equal(
    summary.totalGovernmentRemittance,
    round2(
      empA.employerContributions.totalGovernmentRemittance +
        empB.employerContributions.totalGovernmentRemittance
    )
  );
});
