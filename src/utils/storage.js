import {
  calculateSemiMonthlyPayroll,
  DEFAULT_STATUTORY_RULES,
  round2,
} from './phPayrollCalc.js';

const STORAGE_KEYS = {
  EMPLOYEES: 'payflow_ph_employees_v1',
  PAY_PERIODS: 'payflow_ph_periods_v1',
  SETTINGS: 'payflow_ph_settings_v1',
};

export const DEFAULT_SETTINGS = {
  companyName: 'Acme Tech Corp',
  companyBranch: 'Manila HQ',
  companySubtitle: 'Manila HQ · Semi-monthly',
  companyInitials: 'AC',
  companyAddress: '12F Ayala Tower One, Makati City, Metro Manila',
  companyTin: '008-451-920-000',
  sssEmployerId: '03-9284712-4',
  philhealthEmployerId: '01-200491827-3',
  pagibigEmployerId: '2049-1827-0019',
  deductionMode: 'split', // 'split' | 'second-only'
  statutoryRules: DEFAULT_STATUTORY_RULES,
};

export const SEED_EMPLOYEES = [
  {
    id: 'emp-1',
    empCode: 'EMP-001',
    initials: 'ES',
    name: 'Elena Santos',
    role: 'Lead Frontend Engineer',
    dept: 'Engineering',
    payType: 'Salary',
    monthlyBasic: 92000,
    bankName: 'BPI',
    accountNumber: '001234564821',
    nonTaxableAllowances: 1500,
    taxableAllowances: 0,
    otherDeductions: 0,
    status: 'Active',
  },
  {
    id: 'emp-2',
    empCode: 'EMP-002',
    initials: 'MR',
    name: 'Marco Reyes',
    role: 'Senior Product Designer',
    dept: 'Product',
    payType: 'Salary',
    monthlyBasic: 82000,
    bankName: 'BDO',
    accountNumber: '004589123310',
    nonTaxableAllowances: 1500,
    taxableAllowances: 0,
    otherDeductions: 0,
    status: 'Active',
  },
  {
    id: 'emp-3',
    empCode: 'EMP-003',
    initials: 'JC',
    name: 'Jasmine Cruz',
    role: 'Payroll & Ops Specialist',
    dept: 'Finance',
    payType: 'Hourly',
    monthlyBasic: 36000,
    bankName: 'UnionBank',
    accountNumber: '109482710054',
    nonTaxableAllowances: 1000,
    taxableAllowances: 0,
    otherDeductions: 0,
    status: 'Active',
  },
  {
    id: 'emp-4',
    empCode: 'EMP-004',
    initials: 'AL',
    name: 'Adrian Lim',
    role: 'Backend Systems Engineer',
    dept: 'Engineering',
    payType: 'Salary',
    monthlyBasic: 98000,
    bankName: 'Metrobank',
    accountNumber: '007723419802',
    nonTaxableAllowances: 1500,
    taxableAllowances: 0,
    otherDeductions: 500,
    status: 'Active',
  },
  {
    id: 'emp-5',
    empCode: 'EMP-005',
    initials: 'KT',
    name: 'Katrina Tan',
    role: 'QA Automation Analyst',
    dept: 'Engineering',
    payType: 'Hourly',
    monthlyBasic: 28000,
    bankName: 'BPI',
    accountNumber: '003398127745',
    nonTaxableAllowances: 1000,
    taxableAllowances: 0,
    otherDeductions: 0,
    status: 'Active',
  },
];

export const SEED_PAY_PERIODS = [
  {
    id: 'dec-1-15',
    label: 'Dec 1 – Dec 15, 2026',
    startDate: '2026-12-01',
    endDate: '2026-12-15',
    payoutDate: '2026-12-15',
    cutoff: 1,
    status: 'Draft',
    entries: {
      'emp-1': { regHours: 80, otHours: 4 },
      'emp-2': { regHours: 80, otHours: 0 },
      'emp-3': { regHours: 78, otHours: 6 },
      'emp-4': { regHours: 80, otHours: 2.5 },
      'emp-5': { regHours: 80, otHours: 5 },
    },
  },
  {
    id: 'nov-16-30',
    label: 'Nov 16 – Nov 30, 2026',
    startDate: '2026-11-16',
    endDate: '2026-11-30',
    payoutDate: '2026-11-30',
    cutoff: 2,
    status: 'Approved',
    approvedAt: '2026-11-29T17:30:00+08:00',
    entries: {
      'emp-1': { regHours: 80, otHours: 2 },
      'emp-2': { regHours: 80, otHours: 1 },
      'emp-3': { regHours: 80, otHours: 4 },
      'emp-4': { regHours: 80, otHours: 0 },
      'emp-5': { regHours: 76, otHours: 3 },
    },
  },
  {
    id: 'nov-1-15',
    label: 'Nov 1 – Nov 15, 2026',
    startDate: '2026-11-01',
    endDate: '2026-11-15',
    payoutDate: '2026-11-15',
    cutoff: 1,
    status: 'Approved',
    approvedAt: '2026-11-14T16:45:00+08:00',
    entries: {
      'emp-1': { regHours: 80, otHours: 0 },
      'emp-2': { regHours: 80, otHours: 0 },
      'emp-3': { regHours: 80, otHours: 2 },
      'emp-4': { regHours: 80, otHours: 3 },
      'emp-5': { regHours: 80, otHours: 0 },
    },
  },
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadEmployees() {
  const existing = safeRead(STORAGE_KEYS.EMPLOYEES, null);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  safeWrite(STORAGE_KEYS.EMPLOYEES, SEED_EMPLOYEES);
  return SEED_EMPLOYEES;
}

export function saveEmployees(employees) {
  safeWrite(STORAGE_KEYS.EMPLOYEES, employees);
}

export function loadPayPeriods() {
  const existing = safeRead(STORAGE_KEYS.PAY_PERIODS, null);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  safeWrite(STORAGE_KEYS.PAY_PERIODS, SEED_PAY_PERIODS);
  return SEED_PAY_PERIODS;
}

export function savePayPeriods(periods) {
  safeWrite(STORAGE_KEYS.PAY_PERIODS, periods);
}

export function loadSettings() {
  const existing = safeRead(STORAGE_KEYS.SETTINGS, null);
  if (existing && typeof existing === 'object') {
    const mergedRules = {
      ...DEFAULT_STATUTORY_RULES,
      ...(existing.statutoryRules || {}),
      sss: {
        ...DEFAULT_STATUTORY_RULES.sss,
        ...(existing.statutoryRules?.sss || {}),
      },
      philhealth: {
        ...DEFAULT_STATUTORY_RULES.philhealth,
        ...(existing.statutoryRules?.philhealth || {}),
      },
      pagibig: {
        ...DEFAULT_STATUTORY_RULES.pagibig,
        ...(existing.statutoryRules?.pagibig || {}),
      },
      deMinimis: {
        ...DEFAULT_STATUTORY_RULES.deMinimis,
        ...(existing.statutoryRules?.deMinimis || {}),
      },
    };
    return {
      ...DEFAULT_SETTINGS,
      ...existing,
      statutoryRules: mergedRules,
    };
  }
  safeWrite(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings) {
  safeWrite(STORAGE_KEYS.SETTINGS, settings);
}

export function buildBackupPayload({ employees, periods, settings }) {
  return {
    app: 'PayFlow-PH',
    version: 1,
    exportedAt: new Date().toISOString(),
    employees,
    periods,
    settings,
  };
}

export function parseBackupPayload(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray(parsed.employees) ||
    !Array.isArray(parsed.periods) ||
    !parsed.settings ||
    typeof parsed.settings !== 'object'
  ) {
    throw new Error('Invalid PayFlow backup JSON structure.');
  }
  return {
    employees: parsed.employees,
    periods: parsed.periods,
    settings: {
      ...DEFAULT_SETTINGS,
      ...parsed.settings,
      statutoryRules: {
        ...DEFAULT_STATUTORY_RULES,
        ...(parsed.settings.statutoryRules || {}),
      },
    },
  };
}

export function formatPHP(val) {
  return (
    '₱' +
    Number(val || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'EM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Compute payroll row for an employee in a specific pay period.
 * For Hourly employees, regular pay uses `regHours`; for Salary employees,
 * regular pay uses semi-monthly `monthlyBasic / 2` unless regHours < 80?
 * Wait: let's check! If user edits Reg Hours in the table, they expect Gross Pay
 * to react live! Passing `regHours` when Pay Type is Hourly, OR for Salary:
 * if regHours !== 80, we can either pass `regHours` or `unpaidAbsenceHours = Math.max(0, 80 - regHours)`.
 * Wait: if we pass `regHours: entry.regHours` for Hourly, and for Salary when `regHours === 80` we use `monthlyBasic / 2` (exact semi-monthly basic), and if `regHours !== 80` we adjust by `unpaidAbsenceHours = Math.max(0, 80 - entry.regHours)` (or if > 80, extra regHours), let's see:
 * Actually, `hourlyRate = (monthlyBasic * 12) / 261 / 8`. Note that `hourlyRate * 80` is slightly less than `monthlyBasic / 2` (since 261 / 12 = 21.75 days/mo = 174 hrs/mo, 87 hrs/cutoff).
 * So for Salary employees at 80 hrs (standard cutoff), `monthlyBasic / 2` is standard PH payroll! And if `regHours < 80`, `unpaidAbsenceHours = 80 - regHours` deducts absent hours cleanly; if `regHours > 80`, `regHours` can be reflected. For Hourly employees, passing `regHours: entry.regHours` computes `hourlyRate * regHours` directly.
 */
export function computeEmployeePeriodRow(
  employee,
  period,
  deductionMode = 'split',
  statutoryRules = DEFAULT_STATUTORY_RULES
) {
  const isPeriodLocked =
    period?.status === 'Approved' || period?.status === 'Paid';
  const effectiveRules =
    isPeriodLocked && period?.rulesSnapshot
      ? period.rulesSnapshot
      : statutoryRules;
  const effectiveDeductionMode =
    isPeriodLocked && period?.deductionModeSnapshot
      ? period.deductionModeSnapshot
      : deductionMode;

  const entry = period?.entries?.[employee.id] || {};
  const regHours = Number(entry.regHours ?? 80);
  const otHours = Number(entry.otHours ?? 0);
  const restDayHours = Number(entry.restDayHours ?? 0);
  const restDayOtHours = Number(entry.restDayOtHours ?? 0);
  const holidayHours = Number(entry.holidayHours ?? 0);
  const holidayOtHours = Number(entry.holidayOtHours ?? 0);
  const nightDiffHours = Number(entry.nightDiffHours ?? 0);
  const lateMinutes = Number(entry.lateMinutes ?? 0);

  const calcInput = {
    monthlyBasic: Number(employee.monthlyBasic) || 0,
    payType: employee.payType || 'Salary',
    applySSS: employee.applySSS !== false,
    applyPhilHealth: employee.applyPhilHealth !== false,
    applyPagIBIG: employee.applyPagIBIG !== false,
    applyTax: employee.applyTax !== false,
    contractorTaxRate: Number(employee.contractorTaxRate) || 0,
    ordinaryOtHours: otHours,
    restDayHours,
    restDayOtHours,
    holidayHours,
    holidayOtHours,
    nightDiffHours,
    lateMinutes,
    nonTaxableAllowances: Number(employee.nonTaxableAllowances) || 0,
    taxableAllowances: Number(employee.taxableAllowances) || 0,
    otherDeductions: Number(employee.otherDeductions) || 0,
    deductionMode: effectiveDeductionMode,
    cutoff: period?.cutoff || 1,
    statutoryRules: effectiveRules,
  };

  if (employee.payType === 'Hourly') {
    calcInput.regHours = regHours;
  } else {
    calcInput.unpaidAbsenceHours = Math.max(0, 80 - regHours);
  }

  const calc = calculateSemiMonthlyPayroll(calcInput);
  return {
    employee,
    regHours: round2(regHours),
    otHours: round2(otHours),
    restDayHours: round2(restDayHours),
    restDayOtHours: round2(restDayOtHours),
    holidayHours: round2(holidayHours),
    holidayOtHours: round2(holidayOtHours),
    nightDiffHours: round2(nightDiffHours),
    lateMinutes: round2(lateMinutes),
    calc,
  };
}
