import React from 'react';
import { getRates } from '../utils/phPayrollCalc.js';
import { formatPHP } from '../utils/storage.js';

export default function EmployeesView({ employees, onEditEmployee, onDeleteEmployee }) {
  return (
    <section
      aria-label="Employees directory"
      className="bg-light-surface-card border border-light-outline-subtle rounded-md overflow-hidden"
    >
      <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex items-center justify-between">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Active Roster ({employees.length})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Manage employee compensation, bank accounts, and pay types.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface border-b border-light-outline-subtle">
            <tr>
              <th className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Employee
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted">
                ID / Dept
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Pay Type
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Monthly Basic
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Hourly Rate
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Bank Account
              </th>
              <th className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-subtle">
            {employees.map((emp) => {
              const { hourlyRate } = getRates(emp.monthlyBasic);
              return (
                <tr
                  key={emp.id}
                  className="hover:bg-light-surface transition-colors duration-150"
                >
                  <td className="px-gutter-xl py-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                      {emp.avatarUrl ? (
                        <img
                          src={emp.avatarUrl}
                          alt={emp.name}
                          className="w-9 h-9 rounded-full object-cover shrink-0 border border-light-outline-subtle"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-light-surface-subtle text-light-on-surface flex items-center justify-center shrink-0 border border-light-outline-subtle">
                          <span className="font-label text-label-md">{emp.initials}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-title text-title-md text-light-on-surface">
                          {emp.name}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-muted">
                          {emp.role}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-mono text-mono-sm text-light-on-surface">{emp.empCode}</p>
                    <p className="font-body text-body-sm text-light-on-surface-muted">{emp.dept}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded font-label text-label-sm ${
                        emp.payType === 'Salary'
                          ? 'bg-light-surface-subtle text-light-on-surface-subtle'
                          : 'bg-light-emerald-container text-light-on-emerald-container'
                      }`}
                    >
                      {emp.payType}
                    </span>
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right tabular-nums font-title text-title-md text-light-on-surface">
                    {formatPHP(emp.monthlyBasic)}
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right tabular-nums font-body text-body-md text-light-on-surface-muted">
                    {formatPHP(hourlyRate)}/hr
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-body text-body-sm text-light-on-surface">
                      {emp.bankName || 'N/A'}
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-muted">
                      {emp.accountNumber ? `****${emp.accountNumber.slice(-4)}` : '—'}
                    </p>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <div className="inline-flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => onEditEmployee(emp)}
                        className="px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle font-label text-label-md transition-colors duration-150 active:scale-[0.98]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEmployee(emp.id)}
                        className="px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-error hover:bg-light-error-container font-label text-label-md transition-colors duration-150 active:scale-[0.98]"
                      >
                        Remove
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
