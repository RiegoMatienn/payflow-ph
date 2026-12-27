import React, { useState, useMemo } from 'react';
import {
  DEFAULT_STATUTORY_RULES,
  VALID_ANNUAL_WORKING_DAYS,
  calculateSemiMonthlyPayroll,
} from '../utils/phPayrollCalc.js';
import { formatPHP } from '../utils/storage.js';

const BIR_BRACKETS = [
  { range: '₱0 – ₱10,417', base: '₱0.00', rate: '0% (Tax-Exempt)' },
  { range: '₱10,418 – ₱16,666', base: '₱0.00', rate: '15% of excess over ₱10,417' },
  { range: '₱16,667 – ₱33,332', base: '₱937.50', rate: '20% of excess over ₱16,667' },
  { range: '₱33,333 – ₱83,332', base: '₱4,270.70', rate: '25% of excess over ₱33,333' },
  { range: '₱83,333 – ₱333,332', base: '₱16,770.70', rate: '30% of excess over ₱83,333' },
  { range: '₱333,333 and above', base: '₱91,770.70', rate: '35% of excess over ₱333,333' },
];

export default function DeductionRulesView({ settings, onUpdateSettings }) {
  const [editingKey, setEditingKey] = useState(null);
  const [sampleSalary, setSampleSalary] = useState(30000);

  const rules = settings?.statutoryRules || DEFAULT_STATUTORY_RULES;
  const annualWorkingDays = VALID_ANNUAL_WORKING_DAYS.includes(
    Number(rules.annualWorkingDays)
  )
    ? Number(rules.annualWorkingDays)
    : 261;
  const sss = { ...DEFAULT_STATUTORY_RULES.sss, ...(rules.sss || {}) };
  const philhealth = {
    ...DEFAULT_STATUTORY_RULES.philhealth,
    ...(rules.philhealth || {}),
  };
  const pagibig = { ...DEFAULT_STATUTORY_RULES.pagibig, ...(rules.pagibig || {}) };

  const updateRule = (section, field, value) => {
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) return;
    onUpdateSettings({
      ...settings,
      statutoryRules: {
        ...rules,
        [section]: {
          ...(rules[section] || DEFAULT_STATUTORY_RULES[section]),
          [field]: num,
        },
      },
    });
  };

  const toggleEdit = (key) => {
    setEditingKey((prev) => (prev === key ? null : key));
  };

  const testerCutoff1 = useMemo(
    () =>
      calculateSemiMonthlyPayroll({
        monthlyBasic: Number(sampleSalary) || 0,
        deductionMode: settings.deductionMode,
        cutoff: 1,
        statutoryRules: rules,
      }),
    [sampleSalary, settings.deductionMode, rules]
  );

  const testerCutoff2 = useMemo(
    () =>
      calculateSemiMonthlyPayroll({
        monthlyBasic: Number(sampleSalary) || 0,
        deductionMode: settings.deductionMode,
        cutoff: 2,
        statutoryRules: rules,
      }),
    [sampleSalary, settings.deductionMode, rules]
  );

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Cutoff Deduction Mode Card */}
      <section className="bg-light-surface-card border border-light-outline-subtle rounded-md p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Semi-Monthly Statutory Deduction Schedule
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Choose whether SSS, PhilHealth, and Pag-IBIG employee shares are split 50/50 across both cutoffs or deducted on the 2nd cutoff only.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onUpdateSettings({ ...settings, deductionMode: 'split' })}
            className={`px-gutter-lg py-gutter-sm rounded font-label text-label-lg border transition-colors ${
              settings.deductionMode === 'split'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-card text-light-on-surface border-light-outline-subtle hover:bg-light-surface-subtle'
            }`}
          >
            50/50 Split (Both Cutoffs)
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ ...settings, deductionMode: 'second-only' })}
            className={`px-gutter-lg py-gutter-sm rounded font-label text-label-lg border transition-colors ${
              settings.deductionMode === 'second-only'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-card text-light-on-surface border-light-outline-subtle hover:bg-light-surface-subtle'
            }`}
          >
            2nd Cutoff Only
          </button>
        </div>
      </section>

      {/* Statutory Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        {/* SSS Card */}
        <article className="bg-light-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              SSS (RA 11199)
            </h3>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => toggleEdit('sss')}
                className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-sm"
              >
                {editingKey === 'sss' ? 'Done' : 'Edit Rates'}
              </button>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded bg-light-emerald-container text-light-on-emerald-container font-label text-label-sm">
                2026 Active
              </span>
            </div>
          </div>
          <p className="font-label text-label-lg text-light-on-surface-subtle">
            {((sss.eeRate + sss.erRate) * 100).toFixed(1)}% Total ({(sss.eeRate * 100).toFixed(1)}% EE / {(sss.erRate * 100).toFixed(1)}% ER + EC)
          </p>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            MSC rounded to nearest ₱{sss.step.toLocaleString('en-PH')}, clamped ₱{sss.minMsc.toLocaleString('en-PH')} – ₱{sss.maxMsc.toLocaleString('en-PH')}. EC is ₱{sss.ecLow} (&lt; ₱{sss.ecThreshold.toLocaleString('en-PH')} MSC) or ₱{sss.ecHigh}.
          </p>
          {editingKey === 'sss' && (
            <div className="mt-gutter-sm pt-gutter-sm border-t border-light-outline-subtle grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                EE Rate (%)
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={Number((sss.eeRate * 100).toFixed(2))}
                  onChange={(e) => updateRule('sss', 'eeRate', Number(e.target.value) / 100)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                ER Rate (%)
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={Number((sss.erRate * 100).toFixed(2))}
                  onChange={(e) => updateRule('sss', 'erRate', Number(e.target.value) / 100)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                Min MSC (₱)
                <input
                  type="number"
                  step="500"
                  min="0"
                  value={sss.minMsc}
                  onChange={(e) => updateRule('sss', 'minMsc', e.target.value)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                Max MSC Ceiling (₱)
                <input
                  type="number"
                  step="500"
                  min="0"
                  value={sss.maxMsc}
                  onChange={(e) => updateRule('sss', 'maxMsc', e.target.value)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
            </div>
          )}
        </article>

        {/* PhilHealth Card */}
        <article className="bg-light-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              PhilHealth (RA 11223)
            </h3>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => toggleEdit('philhealth')}
                className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-sm"
              >
                {editingKey === 'philhealth' ? 'Done' : 'Edit Rates'}
              </button>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded bg-light-emerald-container text-light-on-emerald-container font-label text-label-sm">
                2026 Active
              </span>
            </div>
          </div>
          <p className="font-label text-label-lg text-light-on-surface-subtle">
            {((philhealth.eeRate + philhealth.erRate) * 100).toFixed(1)}% Total ({(philhealth.eeRate * 100).toFixed(1)}% EE / {(philhealth.erRate * 100).toFixed(1)}% ER)
          </p>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Monthly Basic clamped between ₱{philhealth.minSalary.toLocaleString('en-PH')} floor and ₱{philhealth.maxSalary.toLocaleString('en-PH')} ceiling.
          </p>
          {editingKey === 'philhealth' && (
            <div className="mt-gutter-sm pt-gutter-sm border-t border-light-outline-subtle grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                EE Rate (%)
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={Number((philhealth.eeRate * 100).toFixed(2))}
                  onChange={(e) => updateRule('philhealth', 'eeRate', Number(e.target.value) / 100)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                ER Rate (%)
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={Number((philhealth.erRate * 100).toFixed(2))}
                  onChange={(e) => updateRule('philhealth', 'erRate', Number(e.target.value) / 100)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                Salary Floor (₱)
                <input
                  type="number"
                  step="500"
                  min="0"
                  value={philhealth.minSalary}
                  onChange={(e) => updateRule('philhealth', 'minSalary', e.target.value)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                Salary Ceiling (₱)
                <input
                  type="number"
                  step="1000"
                  min="0"
                  value={philhealth.maxSalary}
                  onChange={(e) => updateRule('philhealth', 'maxSalary', e.target.value)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
            </div>
          )}
        </article>

        {/* Pag-IBIG Card */}
        <article className="bg-light-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              Pag-IBIG (HDMF Cir. 460)
            </h3>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => toggleEdit('pagibig')}
                className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-sm"
              >
                {editingKey === 'pagibig' ? 'Done' : 'Edit Rates'}
              </button>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded bg-light-emerald-container text-light-on-emerald-container font-label text-label-sm">
                2026 Active
              </span>
            </div>
          </div>
          <p className="font-label text-label-lg text-light-on-surface-subtle">
            {(pagibig.eeRate * 100).toFixed(1)}% EE / {(pagibig.erRate * 100).toFixed(1)}% ER ({(pagibig.eeRateLow * 100).toFixed(1)}% EE if ≤ ₱{pagibig.lowThreshold.toLocaleString('en-PH')})
          </p>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Monthly compensation ceiling capped at ₱{pagibig.maxSalary.toLocaleString('en-PH')} (max ₱{(pagibig.maxSalary * pagibig.eeRate).toFixed(0)} EE / ₱{(pagibig.maxSalary * pagibig.erRate).toFixed(0)} ER per month).
          </p>
          {editingKey === 'pagibig' && (
            <div className="mt-gutter-sm pt-gutter-sm border-t border-light-outline-subtle grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                EE Rate (%)
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={Number((pagibig.eeRate * 100).toFixed(2))}
                  onChange={(e) => updateRule('pagibig', 'eeRate', Number(e.target.value) / 100)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                ER Rate (%)
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={Number((pagibig.erRate * 100).toFixed(2))}
                  onChange={(e) => updateRule('pagibig', 'erRate', Number(e.target.value) / 100)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                Salary Ceiling (₱)
                <input
                  type="number"
                  step="500"
                  min="0"
                  value={pagibig.maxSalary}
                  onChange={(e) => updateRule('pagibig', 'maxSalary', e.target.value)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-muted">
                Low EE Threshold (₱)
                <input
                  type="number"
                  step="100"
                  min="0"
                  value={pagibig.lowThreshold}
                  onChange={(e) => updateRule('pagibig', 'lowThreshold', e.target.value)}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
            </div>
          )}
        </article>

        {/* DOLE Overtime Card */}
        <article className="bg-light-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              DOLE Overtime &amp; Premiums
            </h3>
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded bg-light-emerald-container text-light-on-emerald-container font-label text-label-sm">
              Statutory Read-Only
            </span>
          </div>
          <p className="font-label text-label-lg text-light-on-surface-subtle">
            {annualWorkingDays} Factor (Basic × 12 ÷ {annualWorkingDays} ÷ 8)
          </p>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Ordinary OT: 1.25x · Rest/Special Day: 1.30x (OT 1.69x) · Regular Holiday: 2.00x (OT 2.60x) · Night Diff: +10%.
          </p>
          <div className="mt-gutter-xs pt-gutter-sm border-t border-light-outline-subtle flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-muted">
              Annual Working Days Factor
            </span>
            <div className="inline-flex items-center gap-gutter-xs">
              {VALID_ANNUAL_WORKING_DAYS.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      statutoryRules: {
                        ...rules,
                        annualWorkingDays: days,
                      },
                    })
                  }
                  className={`px-gutter-sm py-gutter-xs rounded font-label text-label-sm border transition-colors ${
                    annualWorkingDays === days
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-card text-light-on-surface border-light-outline-subtle hover:bg-light-surface-subtle'
                  }`}
                >
                  {days}
                </button>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* BIR Semi-Monthly Withholding Tax Table */}
      <section className="bg-light-surface-card border border-light-outline-subtle rounded-md overflow-hidden">
        <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle">
          <h3 className="font-headline text-headline-sm text-light-on-surface">
            BIR Semi-Monthly Withholding Tax Table (TRAIN Law / RR 11-2018)
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Applied to Semi-Monthly Taxable Income = (Gross Pay − Non-Taxable Allowances) − (SSS + PhilHealth + Pag-IBIG EE shares).
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-subtle">
              <tr>
                <th className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted">
                  Taxable Income (Semi-Monthly)
                </th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted">
                  Base Tax
                </th>
                <th className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted">
                  Prescribed Withholding Rate
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-subtle">
              {BIR_BRACKETS.map((b) => (
                <tr key={b.range}>
                  <td className="px-gutter-xl py-gutter-md font-mono text-mono-sm text-light-on-surface">
                    {b.range}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface tabular-nums">
                    {b.base}
                  </td>
                  <td className="px-gutter-xl py-gutter-md font-body text-body-md text-light-on-surface-muted">
                    {b.rate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Payroll Rule Tester Card */}
      <section className="bg-light-surface-card border border-light-outline-subtle rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Quick Payroll Rule Tester
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Enter a sample Monthly Basic Salary to preview 1st and 2nd cutoff deductions live using your current rates.
            </p>
          </div>
          <label className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-muted">
              Monthly Basic (₱)
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={sampleSalary}
              onChange={(e) => setSampleSalary(e.target.value)}
              className="w-40 text-right px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {[
            { label: '1st Cutoff (1st – 15th)', data: testerCutoff1 },
            { label: '2nd Cutoff (16th – End)', data: testerCutoff2 },
          ].map(({ label, data }) => (
            <div
              key={label}
              className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-title text-title-md text-light-on-surface">{label}</h4>
                <span className="font-label text-label-md text-light-on-surface-muted">
                  Gross: {formatPHP(data.earnings.grossPay)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-gutter-xs text-body-sm font-body pt-gutter-xs border-t border-light-outline-subtle">
                <span className="text-light-on-surface-muted">SSS (EE)</span>
                <span className="text-right tabular-nums text-light-on-surface">
                  {formatPHP(data.deductions.sssEmp)}
                </span>
                <span className="text-light-on-surface-muted">PhilHealth (EE)</span>
                <span className="text-right tabular-nums text-light-on-surface">
                  {formatPHP(data.deductions.philhealthEmp)}
                </span>
                <span className="text-light-on-surface-muted">Pag-IBIG (EE)</span>
                <span className="text-right tabular-nums text-light-on-surface">
                  {formatPHP(data.deductions.pagibigEmp)}
                </span>
                <span className="text-light-on-surface-muted">Withholding Tax</span>
                <span className="text-right tabular-nums text-light-on-surface">
                  {formatPHP(data.deductions.withholdingTax)}
                </span>
              </div>
              <div className="pt-gutter-sm border-t border-light-outline-subtle flex items-center justify-between font-title text-title-md">
                <span className="text-light-on-surface">Net Pay</span>
                <span className="tabular-nums text-light-on-emerald-container">
                  {formatPHP(data.netPay)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
