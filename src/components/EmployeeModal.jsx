import React, { useState, useEffect } from 'react';
import { getInitials } from '../utils/storage.js';
import { resizeImageFileToDataUrl } from '../utils/imageResize.js';

const EMPTY_FORM = {
  empCode: '',
  name: '',
  role: '',
  dept: 'Engineering',
  payType: 'Salary',
  monthlyBasic: 30000,
  nonTaxableAllowances: 0,
  otherDeductions: 0,
  bankName: 'BPI',
  accountNumber: '',
  avatarUrl: '',
  applySSS: true,
  applyPhilHealth: true,
  applyPagIBIG: true,
  applyTax: true,
  contractorTaxRate: 0,
};

export default function EmployeeModal({ isOpen, onClose, onSave, editingEmployee }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoError, setPhotoError] = useState('');

  useEffect(() => {
    if (editingEmployee) {
      setForm({
        empCode: editingEmployee.empCode || '',
        name: editingEmployee.name || '',
        role: editingEmployee.role || '',
        dept: editingEmployee.dept || 'Engineering',
        payType: editingEmployee.payType || 'Salary',
        monthlyBasic: editingEmployee.monthlyBasic ?? 30000,
        nonTaxableAllowances: editingEmployee.nonTaxableAllowances ?? 0,
        otherDeductions: editingEmployee.otherDeductions ?? 0,
        bankName: editingEmployee.bankName || 'BPI',
        accountNumber: editingEmployee.accountNumber || '',
        avatarUrl: editingEmployee.avatarUrl || '',
        applySSS: editingEmployee.applySSS !== false,
        applyPhilHealth: editingEmployee.applyPhilHealth !== false,
        applyPagIBIG: editingEmployee.applyPagIBIG !== false,
        applyTax: editingEmployee.applyTax !== false,
        contractorTaxRate: editingEmployee.contractorTaxRate ?? 0,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setPhotoError('');
  }, [editingEmployee, isOpen]);

  if (!isOpen) return null;

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 160, 0.8);
      setForm((prev) => ({ ...prev, avatarUrl: dataUrl }));
    } catch (err) {
      setPhotoError(err?.message || 'Unable to process image file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...editingEmployee,
      empCode: form.empCode.trim() || `EMP-${Math.floor(100 + Math.random() * 900)}`,
      name: form.name.trim(),
      initials: getInitials(form.name),
      role: form.role.trim() || 'Team Member',
      dept: form.dept,
      payType: form.payType,
      monthlyBasic: Math.max(0, Number(form.monthlyBasic) || 0),
      nonTaxableAllowances: Math.max(0, Number(form.nonTaxableAllowances) || 0),
      taxableAllowances: editingEmployee?.taxableAllowances || 0,
      otherDeductions: Math.max(0, Number(form.otherDeductions) || 0),
      bankName: form.bankName.trim() || 'N/A',
      accountNumber: form.accountNumber.trim(),
      avatarUrl: form.avatarUrl || '',
      applySSS: form.payType === 'Contractor' ? false : Boolean(form.applySSS),
      applyPhilHealth:
        form.payType === 'Contractor' ? false : Boolean(form.applyPhilHealth),
      applyPagIBIG:
        form.payType === 'Contractor' ? false : Boolean(form.applyPagIBIG),
      applyTax: Boolean(form.applyTax),
      contractorTaxRate:
        form.payType === 'Contractor'
          ? Math.min(100, Math.max(0, Number(form.contractorTaxRate) || 0))
          : 0,
      status: 'Active',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-light-primary/25 animate-fade-in"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="emp-modal-title"
        className="relative z-10 w-full max-w-lg bg-light-surface-card border border-light-outline-subtle rounded-md shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-modal-pop"
      >
        <header className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex items-center justify-between shrink-0">
          <h2 id="emp-modal-title" className="font-headline text-headline-sm text-light-on-surface">
            {editingEmployee ? 'Edit Employee' : 'Add Employee'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface-muted hover:bg-light-surface-subtle hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-gutter-xl flex flex-col gap-gutter-lg overflow-y-auto">
          {/* Employee Profile Picture Upload */}
          <div className="flex items-center gap-gutter-md pb-gutter-md border-b border-light-outline-subtle">
            {form.avatarUrl ? (
              <img
                src={form.avatarUrl}
                alt={form.name || 'Employee profile preview'}
                className="w-14 h-14 rounded-full object-cover shrink-0 border border-light-outline-subtle"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-light-surface-subtle text-light-on-surface flex items-center justify-center shrink-0 border border-light-outline-subtle">
                <span className="font-label text-label-lg">
                  {getInitials(form.name || 'Employee')}
                </span>
              </div>
            )}
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="font-label text-label-md text-light-on-surface">
                Profile Picture
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <label className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-md cursor-pointer">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    upload
                  </span>
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>
                {form.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, avatarUrl: '' }))}
                    className="px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-error hover:bg-light-error-container font-label text-label-md"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
              {photoError && (
                <p className="font-body text-body-sm text-light-error">{photoError}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="sm:col-span-2">
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Juan Dela Cruz"
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Employee ID
              </label>
              <input
                type="text"
                value={form.empCode}
                onChange={(e) => setForm({ ...form, empCode: e.target.value })}
                placeholder="EMP-006"
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Role / Title
              </label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="Software Engineer"
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Department
              </label>
              <select
                value={form.dept}
                onChange={(e) => setForm({ ...form, dept: e.target.value })}
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value="Engineering">Engineering</option>
                <option value="Product">Product</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
              </select>
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Pay Type
              </label>
              <select
                value={form.payType}
                onChange={(e) => {
                  const nextType = e.target.value;
                  if (nextType === 'Contractor') {
                    setForm({
                      ...form,
                      payType: nextType,
                      applySSS: false,
                      applyPhilHealth: false,
                      applyPagIBIG: false,
                    });
                  } else {
                    setForm({
                      ...form,
                      payType: nextType,
                      applySSS: true,
                      applyPhilHealth: true,
                      applyPagIBIG: true,
                    });
                  }
                }}
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value="Salary">Salary</option>
                <option value="Hourly">Hourly</option>
                <option value="Contractor">Contractor</option>
              </select>
            </div>

            {form.payType === 'Contractor' && (
              <div className="sm:col-span-2">
                <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                  Flat Withholding Tax % (optional, default 0%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.contractorTaxRate}
                  onChange={(e) =>
                    setForm({ ...form, contractorTaxRate: e.target.value })
                  }
                  placeholder="0"
                  className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            )}

            <div className="sm:col-span-2 pt-gutter-sm border-t border-light-outline-subtle">
              <span className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Statutory Deductions
                {form.payType === 'Contractor' ? ' (SSS/PhilHealth/Pag-IBIG bypassed for Contractor)' : ''}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                {[
                  { key: 'applySSS', label: 'SSS', lockedOff: form.payType === 'Contractor' },
                  { key: 'applyPhilHealth', label: 'PhilHealth', lockedOff: form.payType === 'Contractor' },
                  { key: 'applyPagIBIG', label: 'Pag-IBIG', lockedOff: form.payType === 'Contractor' },
                  { key: 'applyTax', label: 'Tax', lockedOff: false },
                ].map(({ key, label, lockedOff }) => (
                  <label
                    key={key}
                    className={`flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-label text-label-md ${
                      lockedOff
                        ? 'opacity-50 cursor-not-allowed text-light-on-surface-muted'
                        : 'cursor-pointer text-light-on-surface'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={lockedOff ? false : Boolean(form[key])}
                      disabled={lockedOff}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.checked })
                      }
                      className="rounded border-light-outline-subtle text-light-primary focus:ring-light-primary"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Monthly Basic Salary (₱)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.monthlyBasic}
                onChange={(e) => setForm({ ...form, monthlyBasic: e.target.value })}
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Non-Taxable Allowance (₱/cutoff)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.nonTaxableAllowances}
                onChange={(e) => setForm({ ...form, nonTaxableAllowances: e.target.value })}
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Bank Name
              </label>
              <input
                type="text"
                value={form.bankName}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                placeholder="BPI / BDO / UnionBank"
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface-muted mb-gutter-xs">
                Bank Account Number
              </label>
              <input
                type="text"
                value={form.accountNumber}
                onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                placeholder="001234567890"
                className="w-full px-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
          </div>

          <footer className="pt-gutter-md border-t border-light-outline-subtle flex items-center justify-end gap-gutter-md">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-gutter-sm rounded bg-light-surface-card text-light-on-surface border border-light-outline-subtle hover:bg-light-surface-subtle font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg"
            >
              {editingEmployee ? 'Save Changes' : 'Add Employee'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
