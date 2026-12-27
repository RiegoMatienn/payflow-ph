import React from 'react';
import { formatPHP } from '../utils/storage.js';

export default function PaystubDrawer({
  isOpen,
  onClose,
  row,
  period,
  settings,
  ytdThirteenthMonth = 0,
}) {
  if (!isOpen || !row) return null;

  const { employee, regHours, otHours, calc } = row;
  const { earnings, deductions, employerContributions, thirteenthMonth, netPay } = calc;
  const holidayAndNightPay =
    earnings.restDayPay +
    earnings.restDayOtPay +
    earnings.holidayPay +
    earnings.holidayOtPay +
    earnings.nightDiffPay;
  const totalAllowances =
    earnings.nonTaxableAllowances + earnings.taxableAllowances;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="no-print fixed inset-0 bg-light-primary/25 animate-fade-in"
      />

      {/* Drawer Panel */}
      <aside
        aria-labelledby="drawer-right-title"
        className="relative z-10 w-full max-w-lg bg-light-surface-card border-l border-light-outline-subtle shadow-2xl min-h-screen flex flex-col justify-between animate-drawer-in"
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Drawer Header (Screen Only) */}
          <header className="no-print px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex items-center justify-between gap-gutter-md">
            <div>
              <h2
                id="drawer-right-title"
                className="font-headline text-headline-sm text-light-on-surface"
              >
                Paystub Preview
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Period: {period?.label}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close paystub drawer"
              className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface-muted hover:bg-light-surface-subtle hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          {/* Printable Paystub Area */}
          <div id="printable-paystub" className="flex flex-col">
            {/* 1. Paystub Header */}
            <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex items-start justify-between gap-gutter-md">
              <div className="flex items-start gap-gutter-md min-w-0">
                {settings?.companyLogo ? (
                  <img
                    src={settings.companyLogo}
                    alt={settings?.companyName || 'Company logo'}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-light-outline-subtle"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    <span className="font-label text-label-md">
                      {settings?.companyInitials || 'AC'}
                    </span>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-headline text-headline-sm text-light-on-surface">
                    {settings?.companyName || 'Acme Tech Corp'}
                    {settings?.companyBranch ? ` — ${settings.companyBranch}` : ''}
                  </p>
                  {settings?.companyAddress && (
                    <p className="font-body text-body-sm text-light-on-surface-muted">
                      {settings.companyAddress}
                    </p>
                  )}
                  {settings?.companyTin && (
                    <p className="font-mono text-mono-sm text-light-on-surface-muted">
                      TIN: {settings.companyTin}
                      {settings?.sssEmployerId ? ` · SSS: ${settings.sssEmployerId}` : ''}
                    </p>
                  )}
                  <p className="font-body text-body-sm text-light-on-surface-muted">
                    Pay Period: {period?.startDate} to {period?.endDate}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-muted">
                    Payout Date: {period?.payoutDate}
                  </p>
                </div>
              </div>
              <div className="text-right flex flex-col items-end gap-gutter-xs">
                <span
                  className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                    period?.status === 'Approved'
                      ? 'bg-light-emerald-container text-light-on-emerald-container'
                      : 'bg-light-amber-container text-light-on-amber-container'
                  }`}
                >
                  {period?.status || 'Draft'}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-muted">
                  {employee.empCode || employee.id}
                </span>
              </div>
            </div>

            {/* 2. Employee Summary Block */}
            <div className="px-gutter-xl py-gutter-lg bg-light-surface border-b border-light-outline-subtle flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                {employee.avatarUrl ? (
                  <img
                    src={employee.avatarUrl}
                    alt={employee.name}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-light-outline-subtle"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    <span className="font-label text-label-lg">{employee.initials}</span>
                  </div>
                )}
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    {employee.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-muted">
                    {employee.role} · {employee.dept}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded bg-light-surface-card border border-light-outline-subtle font-label text-label-sm text-light-on-surface-subtle">
                {employee.payType}
              </span>
            </div>

            {/* 3 & 4. Itemized Breakdown (2-col on print, stacked on narrow drawer) */}
            <div className="p-gutter-xl flex flex-col gap-gutter-xl">
              <div className="grid grid-cols-1 print:grid-cols-2 gap-gutter-xl">
                {/* Earnings Section */}
                <section aria-label="Earnings breakdown" className="flex flex-col gap-gutter-md">
                  <h3 className="font-label text-label-sm uppercase text-light-on-surface-muted">
                    Earnings
                  </h3>
                  <div className="flex flex-col gap-gutter-sm border-b border-light-outline-subtle pb-gutter-md">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        Basic Pay ({Number(regHours).toFixed(1)} hrs)
                      </span>
                      <span className="font-body text-body-md text-light-on-surface tabular-nums">
                        {formatPHP(earnings.regularPay)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        Overtime ({Number(otHours).toFixed(1)} hrs @ 1.25x)
                      </span>
                      <span className="font-body text-body-md text-light-on-surface tabular-nums">
                        {formatPHP(earnings.ordinaryOtPay)}
                      </span>
                    </div>
                    {holidayAndNightPay > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="font-body text-body-md text-light-on-surface-muted">
                          Holiday / Night Diff
                        </span>
                        <span className="font-body text-body-md text-light-on-surface tabular-nums">
                          {formatPHP(holidayAndNightPay)}
                        </span>
                      </div>
                    )}
                    {totalAllowances > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="font-body text-body-md text-light-on-surface-muted">
                          Allowances
                        </span>
                        <span className="font-body text-body-md text-light-on-surface tabular-nums">
                          {formatPHP(totalAllowances)}
                        </span>
                      </div>
                    )}
                    {earnings.lateUndertimeDeduction > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="font-body text-body-md text-light-on-surface-muted">
                          Late / Undertime
                        </span>
                        <span className="font-body text-body-md text-light-on-surface tabular-nums">
                          −{formatPHP(earnings.lateUndertimeDeduction)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface">
                      Gross Pay
                    </span>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      {formatPHP(earnings.grossPay)}
                    </span>
                  </div>
                </section>

                {/* Deductions Section */}
                <section aria-label="Deductions breakdown" className="flex flex-col gap-gutter-md">
                  <h3 className="font-label text-label-sm uppercase text-light-on-surface-muted">
                    Deductions
                  </h3>
                  <div className="flex flex-col gap-gutter-sm border-b border-light-outline-subtle pb-gutter-md">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        SSS Regular SS (EE)
                      </span>
                      <span className="font-body text-body-md text-light-on-surface tabular-nums">
                        −{formatPHP(deductions.sssRegularEmp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        SSS MPF (EE)
                      </span>
                      <span className="font-body text-body-md text-light-on-surface tabular-nums">
                        −{formatPHP(deductions.sssMpfEmp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        PhilHealth
                      </span>
                      <span className="font-body text-body-md text-light-on-surface tabular-nums">
                        −{formatPHP(deductions.philhealthEmp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        Pag-IBIG
                      </span>
                      <span className="font-body text-body-md text-light-on-surface tabular-nums">
                        −{formatPHP(deductions.pagibigEmp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        BIR Withholding Tax
                      </span>
                      <span className="font-body text-body-md text-light-on-surface tabular-nums">
                        −{formatPHP(deductions.withholdingTax)}
                      </span>
                    </div>
                    {deductions.otherDeductions > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="font-body text-body-md text-light-on-surface-muted">
                          Other Deductions
                        </span>
                        <span className="font-body text-body-md text-light-on-surface tabular-nums">
                          −{formatPHP(deductions.otherDeductions)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface">
                      Total Deductions
                    </span>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      −{formatPHP(deductions.totalDeductions)}
                    </span>
                  </div>
                </section>
              </div>

              {/* Employer Contributions & 13th-Month Accrual */}
              <div className="grid grid-cols-1 print:grid-cols-2 gap-gutter-lg bg-light-surface border border-light-outline-subtle rounded-md p-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <h4 className="font-label text-label-sm uppercase text-light-on-surface-muted">
                    Employer Remittance Shares
                  </h4>
                  <div className="flex items-center justify-between text-body-sm font-body">
                    <span className="text-light-on-surface-muted">SSS Regular / MPF (ER)</span>
                    <span className="tabular-nums text-light-on-surface">
                      {formatPHP(employerContributions.sssRegularEr)} / {formatPHP(employerContributions.sssMpfEr)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body">
                    <span className="text-light-on-surface-muted">SSS EC / PhilHealth / Pag-IBIG</span>
                    <span className="tabular-nums text-light-on-surface">
                      {formatPHP(employerContributions.sssEc)} / {formatPHP(employerContributions.philhealthEr)} / {formatPHP(employerContributions.pagibigEr)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-label-md font-label pt-gutter-xs border-t border-light-outline-subtle">
                    <span className="text-light-on-surface">Total Employer Share</span>
                    <span className="tabular-nums text-light-on-surface">
                      {formatPHP(employerContributions.totalEmployer)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <h4 className="font-label text-label-sm uppercase text-light-on-surface-muted">
                    13th-Month Pay Accrual
                  </h4>
                  <div className="flex items-center justify-between text-body-sm font-body">
                    <span className="text-light-on-surface-muted">This Cutoff Accrual</span>
                    <span className="tabular-nums text-light-on-surface">
                      {formatPHP(thirteenthMonth?.accrual || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body">
                    <span className="text-light-on-surface-muted">YTD Accrued 13th-Month</span>
                    <span className="tabular-nums text-light-on-surface">
                      {formatPHP(ytdThirteenthMonth)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-label-md font-label pt-gutter-xs border-t border-light-outline-subtle">
                    <span className="text-light-on-surface-muted">BIR Tax-Exempt Ceiling</span>
                    <span className="tabular-nums text-light-on-surface">
                      {formatPHP(thirteenthMonth?.taxExemptCap || 90000)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 5. Summary Footer: Net Take-Home Pay Highlight */}
              <div className="bg-light-emerald-container border border-light-outline-subtle rounded-md p-gutter-lg flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-label text-label-md text-light-on-emerald-container">
                    Net Take-Home Pay
                  </span>
                  <span className="font-body text-body-sm text-light-on-emerald-container">
                    Direct Deposit · {employee.bankName || 'N/A'}{' '}
                    {employee.accountNumber
                      ? `****${String(employee.accountNumber).slice(-4)}`
                      : ''}
                  </span>
                </div>
                <span className="font-headline text-headline-lg text-light-on-emerald-container tabular-nums">
                  {formatPHP(netPay)}
                </span>
              </div>

              {/* Prepared / Received Signature Lines */}
              <div className="grid grid-cols-2 gap-gutter-xl pt-gutter-lg border-t border-light-outline-subtle">
                <div>
                  <div className="border-b border-light-outline h-8" />
                  <p className="mt-gutter-xs font-label text-label-md text-light-on-surface-muted">
                    Prepared By (Payroll)
                  </p>
                </div>
                <div>
                  <div className="border-b border-light-outline h-8" />
                  <p className="mt-gutter-xs font-label text-label-md text-light-on-surface-muted">
                    Received By ({employee.name})
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <footer className="no-print px-gutter-xl py-gutter-lg border-t border-light-outline-subtle bg-light-surface flex items-center justify-between gap-gutter-md">
          <span className="font-label text-label-md text-light-on-surface-muted">
            2026 BIR &amp; DOLE Compliant
          </span>
          <button
            type="button"
            onClick={handlePrint}
            className="ml-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              print
            </span>
            <span className="font-label text-label-lg">Print / Save PDF</span>
          </button>
        </footer>
      </aside>
    </div>
  );
}
