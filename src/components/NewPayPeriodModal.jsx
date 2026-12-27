import React, { useState, useEffect } from 'react';

function formatPeriodLabel(startDate, endDate) {
  if (!startDate || !endDate) return '';
  const s = new Date(`${startDate}T00:00:00`);
  const e = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return `${startDate} – ${endDate}`;
  }
  const opts = { month: 'short', day: 'numeric' };
  const sStr = s.toLocaleDateString('en-US', opts);
  const eStr = e.toLocaleDateString('en-US', { ...opts, year: 'numeric' });
  return `${sStr} – ${eStr}`;
}

export default function NewPayPeriodModal({ isOpen, onClose, onCreate }) {
  const [startDate, setStartDate] = useState('2026-12-16');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [payoutDate, setPayoutDate] = useState('2026-12-31');
  const [cutoff, setCutoff] = useState(2);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStartDate('2026-12-16');
      setEndDate('2026-12-31');
      setPayoutDate('2026-12-31');
      setCutoff(2);
      setLabel('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const computedLabel = label.trim() || formatPeriodLabel(startDate, endDate);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate || !endDate || !payoutDate) return;
    onCreate({
      id: `period-${startDate}-${endDate}-${Date.now().toString(36)}`,
      label: computedLabel,
      startDate,
      endDate,
      payoutDate,
      cutoff: Number(cutoff) === 2 ? 2 : 1,
      status: 'Draft',
    });
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-gutter-lg">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-light-primary/25 animate-fade-in"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-period-modal-title"
        className="relative z-10 w-full max-w-md bg-light-surface-card border border-light-outline-subtle rounded-md shadow-2xl overflow-hidden animate-modal-pop"
      >
        <header className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex items-center justify-between">
          <h2
            id="new-period-modal-title"
            className="font-headline text-headline-sm text-light-on-surface"
          >
            New Pay Period
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new pay period modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface-muted hover:bg-light-surface-subtle hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-gutter-xl flex flex-col gap-gutter-md">
          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                Start Date
              </span>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                End Date
              </span>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                Payout Date
              </span>
              <input
                type="date"
                required
                value={payoutDate}
                onChange={(e) => setPayoutDate(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                Semi-Monthly Cutoff
              </span>
              <select
                value={cutoff}
                onChange={(e) => setCutoff(Number(e.target.value))}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value={1}>1st Cutoff (1st – 15th)</option>
                <option value={2}>2nd Cutoff (16th – End)</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-muted">
              Display Label (Optional)
            </span>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={formatPeriodLabel(startDate, endDate)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <div className="pt-gutter-md border-t border-light-outline-subtle flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg"
            >
              Create Draft Period
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
