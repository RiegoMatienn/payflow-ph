import React from 'react';
import { formatPHP } from '../utils/storage.js';

export default function KpiCards({ totals, activeHeadcount, deductionMode }) {
  return (
    <section
      aria-label="Payroll summary metrics"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-gutter-lg items-stretch"
    >
      {/* KPI 1: Total Gross Payroll */}
      <article className="h-full bg-light-surface-card text-light-on-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-lg text-light-on-surface-muted">
            Total Gross Payroll
          </h2>
        </header>
        <div className="flex flex-col items-start gap-gutter-xs">
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {formatPHP(totals.grossPay)}
          </p>
          <span
            role="status"
            className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-emerald-container text-light-on-emerald-container"
          >
            <span className="font-label text-label-sm tabular-nums">
              DOLE 2026 Compliant
            </span>
          </span>
        </div>
      </article>

      {/* KPI 2: Total Deductions */}
      <article className="h-full bg-light-surface-card text-light-on-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-lg text-light-on-surface-muted">
            Total Deductions
          </h2>
        </header>
        <div className="flex flex-col items-start gap-gutter-xs">
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {formatPHP(totals.totalDeductions)}
          </p>
          <span className="font-label text-label-md text-light-on-surface-muted">
            Tax &amp; Statutory ({deductionMode === 'second-only' ? '2nd Cutoff' : '50/50 Split'})
          </span>
        </div>
      </article>

      {/* KPI 3: Total Net Payout (Highlighted in Emerald) */}
      <article className="h-full bg-light-surface-card text-light-on-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-lg text-light-on-surface-muted">
            Total Net Payout
          </h2>
          <span className="w-2.5 h-2.5 rounded-full bg-light-emerald" aria-hidden="true" />
        </header>
        <div className="flex flex-col items-start gap-gutter-xs">
          <p className="font-headline text-headline-lg text-light-on-emerald-container tabular-nums">
            {formatPHP(totals.netPay)}
          </p>
          <span className="font-label text-label-md text-light-on-emerald-container">
            Ready for disbursement
          </span>
        </div>
      </article>

      {/* KPI 4: Total Employer Remittance */}
      <article className="h-full bg-light-surface-card text-light-on-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-lg text-light-on-surface-muted">
            Total Employer Remittance
          </h2>
        </header>
        <div className="flex flex-col items-start gap-gutter-xs">
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {formatPHP(totals.employerRemittance || 0)}
          </p>
          <span className="font-label text-label-md text-light-on-surface-muted">
            ER SSS + EC + PHIC + HDMF
          </span>
        </div>
      </article>

      {/* KPI 5: Active Headcount */}
      <article className="h-full bg-light-surface-card text-light-on-surface-card border border-light-outline-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-lg text-light-on-surface-muted">
            Active Headcount
          </h2>
        </header>
        <div className="flex flex-col items-start gap-gutter-xs">
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {activeHeadcount} {activeHeadcount === 1 ? 'Employee' : 'Employees'}
          </p>
          <span className="font-label text-label-md text-light-on-surface-muted">
            Cycle synced
          </span>
        </div>
      </article>
    </section>
  );
}
