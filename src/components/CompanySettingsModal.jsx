import React, { useState, useEffect, useRef } from 'react';
import { getInitials } from '../utils/storage.js';
import { resizeImageFileToDataUrl } from '../utils/imageResize.js';

export default function CompanySettingsModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onExportBackup,
  onImportBackup,
}) {
  const [form, setForm] = useState({
    companyName: '',
    companyBranch: '',
    companyAddress: '',
    companyTin: '',
    sssEmployerId: '',
    philhealthEmployerId: '',
    pagibigEmployerId: '',
    companyLogo: '',
  });
  const [importError, setImportError] = useState('');
  const [logoError, setLogoError] = useState('');
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && settings) {
      setForm({
        companyName: settings.companyName || 'Acme Tech Corp',
        companyBranch: settings.companyBranch || 'Manila HQ',
        companyAddress: settings.companyAddress || '',
        companyTin: settings.companyTin || '',
        sssEmployerId: settings.sssEmployerId || '',
        philhealthEmployerId: settings.philhealthEmployerId || '',
        pagibigEmployerId: settings.pagibigEmployerId || '',
        companyLogo: settings.companyLogo || '',
      });
      setImportError('');
      setLogoError('');
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = form.companyName.trim() || 'Acme Tech Corp';
    const branch = form.companyBranch.trim() || 'Manila HQ';
    onSaveSettings({
      ...settings,
      companyName: name,
      companyBranch: branch,
      companySubtitle: `${branch} · Semi-monthly`,
      companyInitials: getInitials(name),
      companyAddress: form.companyAddress.trim(),
      companyTin: form.companyTin.trim(),
      sssEmployerId: form.sssEmployerId.trim(),
      philhealthEmployerId: form.philhealthEmployerId.trim(),
      pagibigEmployerId: form.pagibigEmployerId.trim(),
      companyLogo: form.companyLogo || '',
    });
    onClose();
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoError('');
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 160, 0.8);
      setForm((f) => ({ ...f, companyLogo: dataUrl }));
    } catch (err) {
      setLogoError(err?.message || 'Unable to process image file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      onImportBackup(text);
      onClose();
    } catch (err) {
      setImportError(err?.message || 'Unable to parse backup JSON file.');
    } finally {
      e.target.value = '';
    }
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
        aria-labelledby="company-modal-title"
        className="relative z-10 w-full max-w-lg bg-light-surface-card border border-light-outline-subtle rounded-md shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-modal-pop"
      >
        <header className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex items-center justify-between shrink-0">
          <div>
            <h2
              id="company-modal-title"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              Company Profile &amp; Settings
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Synced to paystub headers, CSV registers, and local backup.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close company settings modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface-muted hover:bg-light-surface-subtle hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-gutter-xl flex flex-col gap-gutter-md overflow-y-auto">
          {/* Company Logo Upload */}
          <div className="flex items-center gap-gutter-md pb-gutter-md border-b border-light-outline-subtle">
            {form.companyLogo ? (
              <img
                src={form.companyLogo}
                alt={form.companyName || 'Company logo preview'}
                className="w-14 h-14 rounded-full object-cover shrink-0 border border-light-outline-subtle"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span className="font-label text-label-lg">
                  {getInitials(form.companyName || 'Acme Tech Corp')}
                </span>
              </div>
            )}
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="font-label text-label-md text-light-on-surface">
                Company Logo / Profile Pic
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <label className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-md cursor-pointer">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    upload
                  </span>
                  Upload Logo
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="sr-only"
                  />
                </label>
                {form.companyLogo && (
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, companyLogo: '' }))}
                    className="px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-error hover:bg-light-error-container font-label text-label-md"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
              {logoError && (
                <p className="font-body text-body-sm text-light-error">{logoError}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                Company Name
              </span>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
                placeholder="Acme Tech Corp"
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                Branch / Office
              </span>
              <input
                type="text"
                value={form.companyBranch}
                onChange={(e) => setForm((f) => ({ ...f, companyBranch: e.target.value }))}
                placeholder="Manila HQ"
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-muted">
              Registered Business Address
            </span>
            <input
              type="text"
              value={form.companyAddress}
              onChange={(e) => setForm((f) => ({ ...f, companyAddress: e.target.value }))}
              placeholder="12F Ayala Tower One, Makati City, Metro Manila"
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                Company TIN
              </span>
              <input
                type="text"
                value={form.companyTin}
                onChange={(e) => setForm((f) => ({ ...f, companyTin: e.target.value }))}
                placeholder="008-451-920-000"
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                SSS Employer ID
              </span>
              <input
                type="text"
                value={form.sssEmployerId}
                onChange={(e) => setForm((f) => ({ ...f, sssEmployerId: e.target.value }))}
                placeholder="03-9284712-4"
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                PhilHealth Employer ID
              </span>
              <input
                type="text"
                value={form.philhealthEmployerId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, philhealthEmployerId: e.target.value }))
                }
                placeholder="01-200491827-3"
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-muted">
                Pag-IBIG Employer ID
              </span>
              <input
                type="text"
                value={form.pagibigEmployerId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, pagibigEmployerId: e.target.value }))
                }
                placeholder="2049-1827-0019"
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
          </div>

          {/* Backup & Restore Section */}
          <div className="mt-gutter-xs pt-gutter-md border-t border-light-outline-subtle flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-muted">
              Data Backup &amp; Restore
            </span>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-md"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  download
                </span>
                Export Backup JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-md"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  upload
                </span>
                Import Backup JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {importError && (
              <p className="font-body text-body-sm text-red-600">{importError}</p>
            )}
          </div>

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
              Save Company Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
