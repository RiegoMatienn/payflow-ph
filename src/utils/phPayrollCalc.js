/**
 * 2026 Philippine Payroll Calculation Utility
 * Covers DOLE multipliers, SSS Regular + MPF + EC (RA 11199), PhilHealth (RA 11223),
 * Pag-IBIG (HDMF Cir. 460), BIR de minimis spillover & semi-monthly withholding tax (TRAIN Law / RR 11-2018),
 * 13th-month pay accrual (PD 851), and employer remittance cost aggregation.
 */

export const VALID_ANNUAL_WORKING_DAYS = Object.freeze([261, 313, 365]);

/**
 * Statutory DOLE overtime, holiday, and night differential multipliers.
 * Read-only at statutory floors (Labor Code of the Philippines).
 */
export const DOLE_MULTIPLIERS = Object.freeze({
  ordinaryOt: 1.25,
  restDay: 1.3,
  restDayOt: 1.69,
  regularHoliday: 2.0,
  regularHolidayOt: 2.6,
  nightDiff: 0.1,
});

export const DEFAULT_DE_MINIMIS_MONTHLY_CAPS = Object.freeze({
  rice: 2000,
  clothing: 500, // ₱6,000 / year
  medicalCash: 250, // ₱1,500 / semester
  laundry: 300,
  totalDefaultMonthlyCap: 3050,
});

export const DEFAULT_STATUTORY_RULES = {
  annualWorkingDays: 261,
  sss: {
    eeRate: 0.05,
    erRate: 0.1,
    minMsc: 5000,
    maxMsc: 35000,
    mpfThreshold: 20000,
    step: 500,
    ecLow: 10,
    ecHigh: 30,
    ecThreshold: 15000,
  },
  philhealth: {
    eeRate: 0.025,
    erRate: 0.025,
    minSalary: 10000,
    maxSalary: 100000,
  },
  pagibig: {
    eeRateLow: 0.01,
    eeRate: 0.02,
    erRate: 0.02,
    lowThreshold: 1500,
    maxSalary: 10000,
  },
  deMinimis: {
    monthlyCap: 3050,
    cutoffCap: 1525,
  },
  thirteenthMonthTaxExemptCap: 90000,
};

/**
 * Round a numeric value cleanly to 2 decimal places.
 * @param {number} val
 * @returns {number}
 */
export function round2(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Resolve annual working-days factor to one of the supported DOLE factors (261, 313, or 365).
 * @param {number} [workingDays=261]
 * @returns {261|313|365}
 */
export function resolveWorkingDays(workingDays) {
  const parsed = Number(workingDays);
  if (VALID_ANNUAL_WORKING_DAYS.includes(parsed)) {
    return parsed;
  }
  return 261;
}

/**
 * Compute base daily and hourly rates from monthly basic salary.
 * Formula: dailyRate = (monthlyBasic * 12) / workingDays, hourlyRate = dailyRate / 8
 * @param {number} monthlyBasic
 * @param {number} [workingDays=261] - Annual working-days factor (261, 313, or 365).
 * @returns {{ dailyRate: number, hourlyRate: number, workingDays: number }}
 */
export function getRates(monthlyBasic, workingDays = 261) {
  const basic = Math.max(0, Number(monthlyBasic) || 0);
  const days = resolveWorkingDays(workingDays);
  const dailyRate = (basic * 12) / days;
  const hourlyRate = dailyRate / 8;
  return {
    dailyRate: round2(dailyRate),
    hourlyRate: round2(hourlyRate),
    workingDays: days,
  };
}

/**
 * Compute SSS monthly contribution (RA 11199 — Regular SS up to ₱20k MSC + MPF above ₱20k + EC).
 * @param {number} monthlyBasic
 * @param {object} [rules]
 */
export function calculateSSS(monthlyBasic, rules) {
  const r = { ...DEFAULT_STATUTORY_RULES.sss, ...(rules || {}) };
  const basic = Math.max(0, Number(monthlyBasic) || 0);
  const step = Math.max(1, Number(r.step) || 500);
  const minMsc = Math.max(0, Number(r.minMsc) || 0);
  const maxMsc = Math.max(minMsc, Number(r.maxMsc) || minMsc);
  const mpfThreshold = Math.max(minMsc, Number(r.mpfThreshold) || 20000);

  const msc = Math.min(maxMsc, Math.max(minMsc, Math.round(basic / step) * step));
  const regularMsc = Math.min(msc, mpfThreshold);
  const mpfMsc = Math.max(0, msc - mpfThreshold);

  const regularEmployee = round2(regularMsc * r.eeRate);
  const mpfEmployee = round2(mpfMsc * r.eeRate);
  const employee = round2(regularEmployee + mpfEmployee);

  const regularEmployer = round2(regularMsc * r.erRate);
  const mpfEmployer = round2(mpfMsc * r.erRate);
  const ec = msc < r.ecThreshold ? r.ecLow : r.ecHigh;
  const employer = round2(regularEmployer + mpfEmployer + ec);

  return {
    msc,
    regularMsc,
    mpfMsc,
    employee,
    regularEmployee,
    mpfEmployee,
    employer,
    regularEmployer,
    mpfEmployer,
    ec,
    total: round2(employee + employer),
  };
}

/**
 * Compute PhilHealth monthly contribution (RA 11223 — 5% total: 2.5% EE / 2.5% ER).
 * @param {number} monthlyBasic
 * @param {object} [rules]
 */
export function calculatePhilHealth(monthlyBasic, rules) {
  const r = { ...DEFAULT_STATUTORY_RULES.philhealth, ...(rules || {}) };
  const basic = Math.max(0, Number(monthlyBasic) || 0);
  const minSalary = Math.max(0, Number(r.minSalary) || 0);
  const maxSalary = Math.max(minSalary, Number(r.maxSalary) || minSalary);
  const clampedBasic = Math.min(maxSalary, Math.max(minSalary, basic));

  const hasCustomTotalRate =
    rules && rules.rate !== undefined && rules.eeRate === undefined && rules.erRate === undefined;
  const eeRate = hasCustomTotalRate ? Number(rules.rate) / 2 : Number(r.eeRate);
  const erRate = hasCustomTotalRate ? Number(rules.rate) / 2 : Number(r.erRate);

  const employee = round2(clampedBasic * eeRate);
  const employer = round2(clampedBasic * erRate);
  return {
    clampedBasic,
    employee,
    employer,
    total: round2(employee + employer),
  };
}

/**
 * Compute Pag-IBIG / HDMF monthly contribution (HDMF Cir. 460).
 * @param {number} monthlyBasic
 * @param {object} [rules]
 */
export function calculatePagIbig(monthlyBasic, rules) {
  const r = { ...DEFAULT_STATUTORY_RULES.pagibig, ...(rules || {}) };
  const basic = Math.max(0, Number(monthlyBasic) || 0);
  const maxSalary = Math.max(0, Number(r.maxSalary) || 0);
  const employee = round2(
    basic <= r.lowThreshold
      ? basic * r.eeRateLow
      : Math.min(maxSalary, basic) * r.eeRate
  );
  const employer = round2(Math.min(maxSalary, basic) * r.erRate);
  return {
    employee,
    employer,
    total: round2(employee + employer),
  };
}

/**
 * Compute monthly statutory contributions for an employee.
 * @param {number} monthlyBasic
 * @param {object} [statutoryRules]
 */
export function calculateMonthlyStatutory(monthlyBasic, statutoryRules) {
  const sss = calculateSSS(monthlyBasic, statutoryRules?.sss);
  const philhealth = calculatePhilHealth(monthlyBasic, statutoryRules?.philhealth);
  const pagibig = calculatePagIbig(monthlyBasic, statutoryRules?.pagibig);
  return { sss, philhealth, pagibig };
}

/**
 * Compute BIR de minimis tax-exempt amount and taxable spillover excess.
 * Any allowance above the statutory cap automatically spills over to taxable compensation.
 * @param {object} params
 * @param {number} [params.amount=0] - Total de minimis allowance given for the cutoff.
 * @param {number} [params.cap] - Cutoff tax-exempt cap (defaults to ₱1,525 / cutoff).
 * @param {object} [params.items] - Optional itemized de minimis benefits ({ rice, clothing, medicalCash, laundry }).
 * @returns {{ totalGiven: number, exempt: number, taxableExcess: number, capUsed: number }}
 */
export function calculateDeMinimisSpillover({ amount = 0, cap, items } = {}) {
  const defaultCutoffCap = DEFAULT_STATUTORY_RULES.deMinimis.cutoffCap;
  const activeCap =
    cap !== undefined && cap !== null ? Math.max(0, Number(cap) || 0) : defaultCutoffCap;

  if (items && typeof items === 'object') {
    const itemEntries = [
      ['rice', DEFAULT_DE_MINIMIS_MONTHLY_CAPS.rice / 2],
      ['clothing', DEFAULT_DE_MINIMIS_MONTHLY_CAPS.clothing / 2],
      ['medicalCash', DEFAULT_DE_MINIMIS_MONTHLY_CAPS.medicalCash / 2],
      ['laundry', DEFAULT_DE_MINIMIS_MONTHLY_CAPS.laundry / 2],
    ];
    let itemExempt = 0;
    let itemExcess = 0;
    let itemTotal = 0;
    for (const [key, itemCap] of itemEntries) {
      const val = Math.max(0, Number(items[key]) || 0);
      itemTotal += val;
      itemExempt += Math.min(val, itemCap);
      itemExcess += Math.max(0, val - itemCap);
    }
    const extraAmt = Math.max(0, Number(amount) || 0);
    const totalGiven = round2(itemTotal + extraAmt);
    const exempt = round2(itemExempt);
    const taxableExcess = round2(itemExcess + extraAmt);
    return {
      totalGiven,
      exempt,
      taxableExcess,
      capUsed: round2(
        itemEntries.reduce((sum, [, c]) => sum + c, 0)
      ),
    };
  }

  const totalGiven = round2(Math.max(0, Number(amount) || 0));
  const exempt = round2(Math.min(totalGiven, activeCap));
  const taxableExcess = round2(Math.max(0, totalGiven - activeCap));
  return {
    totalGiven,
    exempt,
    taxableExcess,
    capUsed: round2(activeCap),
  };
}

/**
 * Compute BIR semi-monthly withholding tax (TRAIN Law / RR 11-2018).
 * @param {number} taxableIncome
 * @returns {number}
 */
export function calculateWithholdingTax(taxableIncome) {
  const income = Math.max(0, Number(taxableIncome) || 0);
  if (income <= 10417) {
    return 0;
  }
  if (income <= 16666) {
    return round2((income - 10417) * 0.15);
  }
  if (income <= 33332) {
    return round2(937.5 + (income - 16667) * 0.2);
  }
  if (income <= 83332) {
    return round2(4270.7 + (income - 33333) * 0.25);
  }
  if (income <= 333332) {
    return round2(16770.7 + (income - 83333) * 0.3);
  }
  return round2(91770.7 + (income - 333333) * 0.35);
}

/**
 * Compute semi-monthly payroll summary for a Philippine employee.
 *
 * @param {Object} input
 * @param {number} input.monthlyBasic - Monthly basic salary in PHP.
 * @param {number} [input.regHours] - Optional explicit regular hours worked (defaults to semi-monthly salaried `monthlyBasic / 2`).
 * @param {number} [input.unpaidAbsenceHours=0] - Unpaid absence hours deducted from semi-monthly basic.
 * @param {number} [input.lateUndertimeMinutes=0] - Late/undertime minutes deducted at active hourly rate.
 * @param {number} [input.lateMinutes=0] - Alias/additional late minutes deducted at active hourly rate.
 * @param {number} [input.undertimeMinutes=0] - Alias/additional undertime minutes deducted at active hourly rate.
 * @param {number} [input.ordinaryOtHours=0] - Ordinary day overtime hours (1.25x).
 * @param {number} [input.restDayHours=0] - Rest day / special non-working day first 8 hrs (1.30x).
 * @param {number} [input.restDayOtHours=0] - Rest day / special non-working day excess of 8 hrs (1.69x).
 * @param {number} [input.holidayHours=0] - Regular holiday first 8 hrs (2.00x).
 * @param {number} [input.holidayOtHours=0] - Regular holiday excess of 8 hrs (2.60x).
 * @param {number} [input.nightDiffHours=0] - Night shift differential hours (10 PM - 6 AM, +0.10x).
 * @param {number} [input.nonTaxableAllowances=0] - De minimis / non-taxable allowances (subject to statutory cap spillover).
 * @param {number} [input.deMinimisAllowances] - Alias for de minimis allowances.
 * @param {number} [input.deMinimisCap] - Override cutoff de minimis tax-exempt cap.
 * @param {object} [input.deMinimisItems] - Optional itemized de minimis allowances.
 * @param {number} [input.taxableAllowances=0] - Explicit taxable allowances included in gross pay.
 * @param {number} [input.otherDeductions=0] - Loans, cash advances, or other post-tax deductions.
 * @param {number} [input.ytdThirteenthMonth=0] - Prior YTD accrued 13th-month pay for ₱90,000 ceiling tracking.
 * @param {261|313|365} [input.workingDays] - Annual working-days factor (261, 313, or 365).
 * @param {'split'|'second-only'} [input.deductionMode='split'] - Semi-monthly cutoff split mode.
 * @param {1|2} [input.cutoff=1] - Cutoff number (1 = 1st-15th, 2 = 16th-End).
 * @param {object} [input.statutoryRules] - Optional configurable statutory rules.
 */
export function calculateSemiMonthlyPayroll(input) {
  const {
    monthlyBasic = 0,
    regHours,
    unpaidAbsenceHours = 0,
    lateUndertimeMinutes = 0,
    lateMinutes = 0,
    undertimeMinutes = 0,
    ordinaryOtHours = 0,
    restDayHours = 0,
    restDayOtHours = 0,
    holidayHours = 0,
    holidayOtHours = 0,
    nightDiffHours = 0,
    nonTaxableAllowances = 0,
    deMinimisAllowances,
    deMinimisCap,
    deMinimisItems,
    taxableAllowances = 0,
    otherDeductions = 0,
    ytdThirteenthMonth = 0,
    workingDays,
    deductionMode = 'split',
    cutoff = 1,
    statutoryRules,
    payType = 'Salary',
    applySSS = true,
    applyPhilHealth = true,
    applyPagIBIG = true,
    applyTax = true,
    contractorTaxRate = 0,
  } = input || {};

  const isContractor = payType === 'Contractor';
  const useSSS = !isContractor && applySSS !== false;
  const usePhilHealth = !isContractor && applyPhilHealth !== false;
  const usePagIBIG = !isContractor && applyPagIBIG !== false;
  const useTax = applyTax !== false;

  const basic = Math.max(0, Number(monthlyBasic) || 0);
  const activeWorkingDays = resolveWorkingDays(
    workingDays ?? statutoryRules?.annualWorkingDays
  );
  const rawDailyRate = (basic * 12) / activeWorkingDays;
  const rawHourlyRate = rawDailyRate / 8;

  // Late / undertime deduction
  const totalLateUndertimeMinutes = Math.max(
    0,
    (Number(lateUndertimeMinutes) || 0) +
      (Number(lateMinutes) || 0) +
      (Number(undertimeMinutes) || 0)
  );
  const baseRegularPay =
    typeof regHours === 'number'
      ? rawHourlyRate * regHours
      : basic / 2 - rawHourlyRate * unpaidAbsenceHours;
  const regularPayBeforeLate = Math.max(0, baseRegularPay);
  const lateUndertimeDeduction = round2(
    Math.min(regularPayBeforeLate, (totalLateUndertimeMinutes / 60) * rawHourlyRate)
  );
  const regularPay = round2(Math.max(0, regularPayBeforeLate - lateUndertimeDeduction));

  // Read-only DOLE statutory multipliers (skipped for Contractor)
  const ordinaryOtPay = isContractor
    ? 0
    : round2(rawHourlyRate * DOLE_MULTIPLIERS.ordinaryOt * ordinaryOtHours);
  const restDayPay = isContractor
    ? 0
    : round2(rawHourlyRate * DOLE_MULTIPLIERS.restDay * restDayHours);
  const restDayOtPay = isContractor
    ? 0
    : round2(rawHourlyRate * DOLE_MULTIPLIERS.restDayOt * restDayOtHours);
  const holidayPay = isContractor
    ? 0
    : round2(rawHourlyRate * DOLE_MULTIPLIERS.regularHoliday * holidayHours);
  const holidayOtPay = isContractor
    ? 0
    : round2(rawHourlyRate * DOLE_MULTIPLIERS.regularHolidayOt * holidayOtHours);
  const nightDiffPay = isContractor
    ? 0
    : round2(rawHourlyRate * DOLE_MULTIPLIERS.nightDiff * nightDiffHours);

  // De minimis tax-exempt cap & spillover
  const configuredDeMinimisCap =
    deMinimisCap ??
    statutoryRules?.deMinimis?.cutoffCap ??
    (statutoryRules?.deMinimis?.monthlyCap !== undefined
      ? statutoryRules.deMinimis.monthlyCap / 2
      : DEFAULT_STATUTORY_RULES.deMinimis.cutoffCap);
  const deMinimis = calculateDeMinimisSpillover({
    amount: deMinimisAllowances ?? nonTaxableAllowances,
    cap: configuredDeMinimisCap,
    items: deMinimisItems,
  });

  const nonTaxable = deMinimis.exempt;
  const deMinimisExcess = deMinimis.taxableExcess;
  const taxableBonus = round2(Math.max(0, Number(taxableAllowances) || 0));

  const grossPay = round2(
    regularPay +
      ordinaryOtPay +
      restDayPay +
      restDayOtPay +
      holidayPay +
      holidayOtPay +
      nightDiffPay +
      nonTaxable +
      deMinimisExcess +
      taxableBonus
  );

  // Statutory monthly shares
  const monthlyStatutory = calculateMonthlyStatutory(basic, statutoryRules);

  // Cutoff split factor
  const splitFactor =
    deductionMode === 'second-only' ? (cutoff === 2 ? 1 : 0) : 0.5;

  // Employee statutory shares (respect per-employee bypass toggles & Contractor payType)
  const sssEmp = useSSS ? round2(monthlyStatutory.sss.employee * splitFactor) : 0;
  const sssRegularEmp = useSSS
    ? round2(monthlyStatutory.sss.regularEmployee * splitFactor)
    : 0;
  const sssMpfEmp = useSSS ? round2(sssEmp - sssRegularEmp) : 0;
  const philhealthEmp = usePhilHealth
    ? round2(monthlyStatutory.philhealth.employee * splitFactor)
    : 0;
  const pagibigEmp = usePagIBIG
    ? round2(monthlyStatutory.pagibig.employee * splitFactor)
    : 0;

  // Employer statutory shares
  const sssEr = useSSS ? round2(monthlyStatutory.sss.employer * splitFactor) : 0;
  const sssRegularEr = useSSS
    ? round2(monthlyStatutory.sss.regularEmployer * splitFactor)
    : 0;
  const sssMpfEr = useSSS
    ? round2(monthlyStatutory.sss.mpfEmployer * splitFactor)
    : 0;
  const sssEc = useSSS ? round2(monthlyStatutory.sss.ec * splitFactor) : 0;
  const philhealthEr = usePhilHealth
    ? round2(monthlyStatutory.philhealth.employer * splitFactor)
    : 0;
  const pagibigEr = usePagIBIG
    ? round2(monthlyStatutory.pagibig.employer * splitFactor)
    : 0;
  const totalEmployerStatutory = round2(sssEr + philhealthEr + pagibigEr);
  const totalEmployerCost = round2(grossPay + totalEmployerStatutory);

  // 13th-month pay accrual (Basic Earned / 12) tracked against ₱90,000 TRAIN ceiling
  const thirteenthMonthCeiling =
    Number(statutoryRules?.thirteenthMonthTaxExemptCap) ||
    DEFAULT_STATUTORY_RULES.thirteenthMonthTaxExemptCap;
  const thirteenthMonthAccrual = isContractor ? 0 : round2(regularPay / 12);
  const ytdBefore = round2(Math.max(0, Number(ytdThirteenthMonth) || 0));
  const ytdTotal = round2(ytdBefore + thirteenthMonthAccrual);
  const thirteenthMonthExemptRemaining = round2(
    Math.max(0, thirteenthMonthCeiling - ytdTotal)
  );
  const thirteenthMonthTaxableExcess = round2(
    Math.max(0, ytdTotal - thirteenthMonthCeiling)
  );

  // Taxable income & BIR withholding tax
  const taxableIncome = round2(
    Math.max(0, grossPay - nonTaxable - (sssEmp + philhealthEmp + pagibigEmp))
  );
  const flatContractorRate = Math.max(0, Number(contractorTaxRate) || 0) / 100;
  const withholdingTax = !useTax
    ? 0
    : isContractor
      ? round2(taxableIncome * flatContractorRate)
      : calculateWithholdingTax(taxableIncome);

  const otherDed = round2(Math.max(0, Number(otherDeductions) || 0));
  const totalDeductions = round2(
    sssEmp + philhealthEmp + pagibigEmp + withholdingTax + otherDed
  );
  const netPay = round2(grossPay - totalDeductions);

  const totalGovernmentRemittance = round2(
    sssEmp +
      sssEr +
      philhealthEmp +
      philhealthEr +
      pagibigEmp +
      pagibigEr +
      withholdingTax
  );

  return {
    rates: {
      dailyRate: round2(rawDailyRate),
      hourlyRate: round2(rawHourlyRate),
      workingDays: activeWorkingDays,
    },
    earnings: {
      regularPay,
      lateUndertimeMinutes: totalLateUndertimeMinutes,
      lateUndertimeDeduction,
      ordinaryOtPay,
      restDayPay,
      restDayOtPay,
      holidayPay,
      holidayOtPay,
      nightDiffPay,
      nonTaxableAllowances: nonTaxable,
      deMinimisExcess,
      taxableAllowances: taxableBonus,
      grossPay,
    },
    statutoryMonthly: monthlyStatutory,
    deductions: {
      sssEmp,
      sssRegularEmp,
      sssMpfEmp,
      philhealthEmp,
      pagibigEmp,
      withholdingTax,
      otherDeductions: otherDed,
      totalDeductions,
    },
    employerContributions: {
      sssEr,
      sssRegularEr,
      sssMpfEr,
      sssEc,
      philhealthEr,
      pagibigEr,
      totalEmployerStatutory,
      totalEmployerCost,
      totalGovernmentRemittance,
    },
    deMinimis,
    thirteenthMonth: {
      basicEarned: regularPay,
      accrual: thirteenthMonthAccrual,
      ytdBefore,
      ytdTotal,
      taxExemptCeiling: thirteenthMonthCeiling,
      exemptRemaining: thirteenthMonthExemptRemaining,
      taxableExcess: thirteenthMonthTaxableExcess,
    },
    taxableIncome,
    netPay,
  };
}

/**
 * Aggregate pay-run totals across an array of calculated employee payroll results.
 * @param {Array<ReturnType<typeof calculateSemiMonthlyPayroll>>} employeePayrolls
 */
export function calculatePayRunSummary(employeePayrolls = []) {
  const list = Array.isArray(employeePayrolls) ? employeePayrolls : [];
  const totals = {
    headcount: list.length,
    totalGrossPay: 0,
    totalDeductions: 0,
    totalNetPay: 0,
    totalWithholdingTax: 0,
    totalSssEmp: 0,
    totalSssRegularEmp: 0,
    totalSssMpfEmp: 0,
    totalSssEr: 0,
    totalSssRegularEr: 0,
    totalSssMpfEr: 0,
    totalSssEc: 0,
    totalPhilhealthEmp: 0,
    totalPhilhealthEr: 0,
    totalPagibigEmp: 0,
    totalPagibigEr: 0,
    totalEmployerStatutory: 0,
    totalEmployerCost: 0,
    totalGovernmentRemittance: 0,
    totalThirteenthMonthAccrual: 0,
  };

  for (const row of list) {
    if (!row) continue;
    totals.totalGrossPay += row.earnings?.grossPay || 0;
    totals.totalDeductions += row.deductions?.totalDeductions || 0;
    totals.totalNetPay += row.netPay || 0;
    totals.totalWithholdingTax += row.deductions?.withholdingTax || 0;
    totals.totalSssEmp += row.deductions?.sssEmp || 0;
    totals.totalSssRegularEmp += row.deductions?.sssRegularEmp || 0;
    totals.totalSssMpfEmp += row.deductions?.sssMpfEmp || 0;
    totals.totalSssEr += row.employerContributions?.sssEr || 0;
    totals.totalSssRegularEr += row.employerContributions?.sssRegularEr || 0;
    totals.totalSssMpfEr += row.employerContributions?.sssMpfEr || 0;
    totals.totalSssEc += row.employerContributions?.sssEc || 0;
    totals.totalPhilhealthEmp += row.deductions?.philhealthEmp || 0;
    totals.totalPhilhealthEr += row.employerContributions?.philhealthEr || 0;
    totals.totalPagibigEmp += row.deductions?.pagibigEmp || 0;
    totals.totalPagibigEr += row.employerContributions?.pagibigEr || 0;
    totals.totalEmployerStatutory += row.employerContributions?.totalEmployerStatutory || 0;
    totals.totalEmployerCost += row.employerContributions?.totalEmployerCost || 0;
    totals.totalGovernmentRemittance += row.employerContributions?.totalGovernmentRemittance || 0;
    totals.totalThirteenthMonthAccrual += row.thirteenthMonth?.accrual || 0;
  }

  for (const key of Object.keys(totals)) {
    if (key !== 'headcount') {
      totals[key] = round2(totals[key]);
    }
  }

  return totals;
}
