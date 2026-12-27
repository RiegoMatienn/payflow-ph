import React, { useState, useRef, useEffect } from 'react';

const TAB_TITLES = {
  'pay-runs': 'Pay Run Overview',
  employees: 'Employees Directory',
  'deduction-rules': '2026 Deduction Rules',
  history: 'Pay Run History',
};

export default function HeaderBar({
  activeTab,
  periods,
  selectedPeriodId,
  onSelectPeriod,
  onOpenNewPeriod,
  currentPeriod,
  onExportCsv,
  onExportRemittanceCsv,
  onExportBir1601cCsv,
  onResetRules,
  onApproveRun,
  onAddEmployee,
}) {
  const [isCsvMenuOpen, setIsCsvMenuOpen] = useState(false);
  const csvMenuRef = useRef(null);

  useEffect(() => {
    if (!isCsvMenuOpen) return;
    const handleClickOutside = (e) => {
      if (csvMenuRef.current && !csvMenuRef.current.contains(e.target)) {
        setIsCsvMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCsvMenuOpen]);

  const isApproved = currentPeriod?.status === 'Approved' || currentPeriod?.status === 'Paid';

  return (
    <header className="no-print bg-light-surface-card border-b border-light-outline-subtle px-gutter-xl py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-lg">
      <div className="flex flex-wrap items-center gap-gutter-md">
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          {TAB_TITLES[activeTab] || 'Pay Run Overview'}
        </h1>

        {activeTab === 'pay-runs' && currentPeriod && (
          <>
            {/* Pay Period Selector */}
            <div className="relative">
              <label htmlFor="pay-period-select" className="sr-only">
                Pay Period
              </label>
              <select
                id="pay-period-select"
                value={selectedPeriodId}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    onOpenNewPeriod?.();
                  } else {
                    onSelectPeriod(e.target.value);
                  }
                }}
                className="appearance-none bg-light-surface border border-light-outline-subtle rounded pl-gutter-md pr-section py-gutter-xs font-label text-label-lg text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                {periods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
                <option value="__new__">+ New Pay Period</option>
              </select>
              <span
                className="material-symbols-outlined text-headline-sm text-light-on-surface-muted absolute right-gutter-sm top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                expand_more
              </span>
            </div>

            {/* Status Badge */}
            {isApproved ? (
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-emerald-container text-light-on-emerald-container"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-light-emerald" aria-hidden="true" />
                <span className="font-label text-label-sm">
                  {currentPeriod.status} · Read-Only
                </span>
              </span>
            ) : (
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-amber-container text-light-on-amber-container"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-light-amber" aria-hidden="true" />
                <span className="font-label text-label-sm">Draft</span>
              </span>
            )}
          </>
        )}
      </div>

      {/* Header Action Buttons */}
      <div className="flex items-center gap-gutter-md">
        {activeTab === 'employees' ? (
          <button
            type="button"
            onClick={onAddEmployee}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Add Employee</span>
          </button>
        ) : activeTab === 'deduction-rules' ? (
          <button
            type="button"
            onClick={onResetRules}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-surface-card text-light-on-surface border border-light-outline-subtle hover:bg-light-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              restart_alt
            </span>
            <span className="font-label text-label-lg">Reset 2026 Defaults</span>
          </button>
        ) : activeTab === 'pay-runs' ? (
          <>
            <div className="relative" ref={csvMenuRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={isCsvMenuOpen}
                onClick={() => setIsCsvMenuOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-surface-card text-light-on-surface border border-light-outline-subtle hover:bg-light-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  download
                </span>
                <span className="font-label text-label-lg">Export CSV</span>
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  expand_more
                </span>
              </button>

              {isCsvMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-gutter-xs w-72 bg-light-surface-card border border-light-outline-subtle rounded-md shadow-xl py-gutter-xs z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsCsvMenuOpen(false);
                      onExportCsv();
                    }}
                    className="w-full text-left px-gutter-md py-gutter-sm hover:bg-light-surface-subtle flex flex-col gap-0.5"
                  >
                    <span className="font-label text-label-md text-light-on-surface">
                      Bank Payroll Batch CSV
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-muted">
                      15-column disbursement &amp; net pay file
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsCsvMenuOpen(false);
                      onExportRemittanceCsv?.();
                    }}
                    className="w-full text-left px-gutter-md py-gutter-sm hover:bg-light-surface-subtle flex flex-col gap-0.5"
                  >
                    <span className="font-label text-label-md text-light-on-surface">
                      SSS / PhilHealth / Pag-IBIG Remittance
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-muted">
                      Regular SS, MPF, EC &amp; ER/EE shares
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsCsvMenuOpen(false);
                      onExportBir1601cCsv?.();
                    }}
                    className="w-full text-left px-gutter-md py-gutter-sm hover:bg-light-surface-subtle flex flex-col gap-0.5"
                  >
                    <span className="font-label text-label-md text-light-on-surface">
                      BIR 1601-C Withholding Summary
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-muted">
                      Taxable income, spillover &amp; 13th-month
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onApproveRun}
              title={isApproved ? 'Click to revert back to Draft' : 'Approve and lock this pay period'}
              className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change ${
                isApproved
                  ? 'bg-light-emerald-container text-light-on-emerald-container border border-light-outline-subtle hover:opacity-90'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-hover'
              }`}
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                {isApproved ? 'lock' : 'check_circle'}
              </span>
              <span className="font-label text-label-lg">
                {isApproved ? 'Approved & Locked' : 'Approve & Finalize'}
              </span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-surface-card text-light-on-surface border border-light-outline-subtle hover:bg-light-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              download
            </span>
            <span className="font-label text-label-lg">Export CSV</span>
          </button>
        )}
      </div>
    </header>
  );
}
