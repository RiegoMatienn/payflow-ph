import React from 'react';

export default function Toast({ toast, onDismiss }) {
  if (!toast?.message) return null;

  const isInfo = toast.type === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-[60] animate-toast-in"
    >
      <div className="bg-light-primary text-light-on-primary border border-light-primary-hover rounded-md shadow-xl px-gutter-lg py-gutter-md flex items-center gap-gutter-sm max-w-sm">
        <span
          className={`material-symbols-outlined text-headline-sm shrink-0 ${
            isInfo ? 'text-light-amber' : 'text-light-emerald'
          }`}
          style={{ fontVariationSettings: "'FILL' 1" }}
          aria-hidden="true"
        >
          {isInfo ? 'info' : 'check_circle'}
        </span>
        <p className="font-body text-body-sm text-light-on-primary flex-1">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex items-center justify-center w-6 h-6 rounded text-light-on-primary/70 hover:text-light-on-primary hover:bg-white/10 transition-colors duration-150 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
            close
          </span>
        </button>
      </div>
    </div>
  );
}
