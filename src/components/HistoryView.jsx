import React from 'react';
import { computeEmployeePeriodRow, formatPHP } from '../utils/storage.js';
import { round2 } from '../utils/phPayrollCalc.js';

export default function HistoryView({
  periods,
  employees,
  deductionMode,
  statutoryRules,
  onOpenPeriod,
  onExportPeriodCsv,
}) {
  return (
    <section
      aria-label="Pay run history"
      className="bg-light-surface-card border border-light-outline-subtle rounded-md overflow-hidden"
    >
      <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex items-center justify-between">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Historical &amp; Active Pay Periods
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Approved pay runs are locked for audit integrity and can be exported anytime.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface border-b border-light-outline-subtle">
            <tr>
              <th className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Pay Period
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Payout Date
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Status
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Gross Pay
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Deductions
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Net Payout
              </th>
              <th className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-subtle">
            {periods.map((period) => {
              const rows = employees.map((emp) =>
                computeEmployeePeriodRow(emp, period, deductionMode, statutoryRules)
              );
              const gross = rows.reduce((s, r) => round2(s + r.calc.earnings.grossPay), 0);
              const deductions = rows.reduce(
                (s, r) => round2(s + r.calc.deductions.totalDeductions),
                0
              );
              const net = rows.reduce((s, r) => round2(s + r.calc.netPay), 0);
              const isApproved = period.status === 'Approved' || period.status === 'Paid';

              return (
                <tr
                  key={period.id}
                  className="hover:bg-light-surface transition-colors duration-state-change ease-state-change"
                >
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-title text-title-md text-light-on-surface">{period.label}</p>
                    <p className="font-body text-body-sm text-light-on-surface-muted">
                      Cutoff #{period.cutoff} · {employees.length} employees
                    </p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-light-on-surface-muted">
                    {period.payoutDate}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span
                      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                        isApproved
                          ? 'bg-light-emerald-container text-light-on-emerald-container'
                          : 'bg-light-amber-container text-light-on-amber-container'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isApproved ? 'bg-light-emerald' : 'bg-light-amber'
                        }`}
                        aria-hidden="true"
                      />
                      {period.status}
                    </span>
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right tabular-nums font-body text-body-md text-light-on-surface">
                    {formatPHP(gross)}
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right tabular-nums font-body text-body-md text-light-on-surface-muted">
                    {formatPHP(deductions)}
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right tabular-nums font-title text-title-md text-light-on-emerald-container">
                    {formatPHP(net)}
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <div className="inline-flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => onOpenPeriod(period.id)}
                        className="px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-md"
                      >
                        Open Run
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportPeriodCsv(period, rows)}
                        className="px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-md"
                      >
                        CSV
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
