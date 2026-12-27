import React from 'react';

const NAV_ITEMS = [
  { id: 'pay-runs', label: 'Pay Runs', icon: 'account_balance_wallet' },
  { id: 'employees', label: 'Employees', icon: 'group' },
  { id: 'deduction-rules', label: 'Deduction Rules', icon: 'tune' },
  { id: 'history', label: 'History', icon: 'history' },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  settings,
  onOpenCompanySettings,
}) {
  return (
    <aside className="no-print w-full lg:w-sidebar shrink-0 bg-light-surface-card border-b lg:border-b-0 lg:border-r border-light-outline-subtle flex flex-col justify-between p-gutter-lg min-h-0 lg:min-h-screen">
      <div className="flex flex-col gap-gutter-xl">
        {/* Brand Logo */}
        <div className="flex items-center gap-gutter-md px-gutter-sm pt-gutter-xs">
          <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-headline-sm"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              payments
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-sm text-light-on-surface">
              PayFlow
            </span>
            <span className="font-label text-label-md text-light-on-surface-muted">
              Payroll Suite
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main navigation" className="flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded transition-colors duration-150 active:scale-[0.98] ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-muted hover:bg-light-surface-subtle hover:text-light-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-sm"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-lg">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Compact Bottom Company Profile Card */}
      <button
        type="button"
        onClick={onOpenCompanySettings}
        title="Edit Company Profile & Backup Settings"
        className="mt-gutter-xl w-full text-left bg-light-surface border border-light-outline-subtle rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-subtle transition-colors duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
      >
        <div className="flex items-center gap-gutter-md min-w-0">
          {settings?.companyLogo ? (
            <img
              src={settings.companyLogo}
              alt={settings?.companyName || 'Company logo'}
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-light-outline-subtle"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="font-label text-label-md">
                {settings?.companyInitials || 'AC'}
              </span>
            </div>
          )}
          <div className="min-w-0">
            <p className="font-title text-title-md text-light-on-surface truncate">
              {settings?.companyName || 'Acme Tech Corp'}
            </p>
            <p className="font-label text-label-md text-light-on-surface-muted truncate">
              {settings?.companySubtitle || 'Manila HQ · Semi-monthly'}
            </p>
          </div>
        </div>
        <span
          className="material-symbols-outlined text-headline-sm text-light-on-surface-muted shrink-0"
          aria-hidden="true"
        >
          unfold_more
        </span>
      </button>
    </aside>
  );
}
