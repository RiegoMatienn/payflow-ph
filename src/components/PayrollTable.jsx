import React, { useState, useMemo } from 'react';
import { formatPHP } from '../utils/storage.js';

export default function PayrollTable({
  rows,
  isLocked,
  onUpdateHours,
  onViewPaystub,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [expandedRows, setExpandedRows] = useState({});

  const toggleExpandRow = (empId) => {
    setExpandedRows((prev) => ({ ...prev, [empId]: !prev[empId] }));
  };

  const departments = useMemo(() => {
    const set = new Set(rows.map((r) => r.employee.dept).filter(Boolean));
    return Array.from(set);
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return rows.filter(({ employee }) => {
      const matchesDept = deptFilter === 'all' || employee.dept === deptFilter;
      const matchesSearch =
        !q ||
        employee.name.toLowerCase().includes(q) ||
        employee.role.toLowerCase().includes(q) ||
        (employee.empCode || '').toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [rows, searchQuery, deptFilter]);

  return (
    <section
      aria-label="Employee payroll breakdown"
      className="bg-light-surface-card border border-light-outline-subtle rounded-md flex flex-col overflow-hidden"
    >
      {/* Card Header: Search & Department Filter */}
      <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-subtle flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-md flex-1 min-w-0">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <span
              className="material-symbols-outlined text-headline-sm text-light-on-surface-muted absolute left-gutter-md top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <label htmlFor="employee-search" className="sr-only">
              Search employees
            </label>
            <input
              id="employee-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee or role..."
              className="w-full pl-section pr-gutter-md py-gutter-sm rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-muted focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>

          {/* Department Filter Pill */}
          <div className="relative">
            <label htmlFor="dept-filter" className="sr-only">
              Filter by department
            </label>
            <select
              id="dept-filter"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="appearance-none rounded-full border border-light-outline-subtle bg-light-surface-card pl-gutter-lg pr-section py-gutter-sm font-label text-label-md text-light-on-surface hover:bg-light-surface-subtle focus:outline-none focus:ring-2 focus:ring-light-primary"
            >
              <option value="all">Department: All</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <span
              className="material-symbols-outlined text-headline-sm text-light-on-surface-muted absolute right-gutter-sm top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              expand_more
            </span>
          </div>

          {isLocked && (
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-subtle text-light-on-surface-subtle font-label text-label-sm">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                lock
              </span>
              Hours locked for approved run
            </span>
          )}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface border-b border-light-outline-subtle">
            <tr>
              <th scope="col" className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Employee
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted">
                Pay Type
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Reg Hours
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                OT Hours
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Gross Pay
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Deductions
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Net Pay
              </th>
              <th scope="col" className="px-gutter-xl py-gutter-md font-label text-label-md text-light-on-surface-muted text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-subtle">
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-gutter-xl py-section text-center font-body text-body-md text-light-on-surface-muted"
                >
                  No employees match your current search or department filter.
                </td>
              </tr>
            ) : (
              filteredRows.map(
                ({
                  employee,
                  regHours,
                  otHours,
                  restDayHours,
                  restDayOtHours,
                  holidayHours,
                  holidayOtHours,
                  nightDiffHours,
                  lateMinutes,
                  calc,
                }) => {
                  const isExpanded = Boolean(expandedRows[employee.id]);
                  const badgeVariantClass =
                    employee.payType === 'Salary'
                      ? 'bg-light-surface-subtle text-light-on-surface-subtle'
                      : 'bg-light-emerald-container text-light-on-emerald-container';
                  const premiumPay =
                    calc.earnings.restDayPay +
                    calc.earnings.restDayOtPay +
                    calc.earnings.holidayPay +
                    calc.earnings.holidayOtPay +
                    calc.earnings.nightDiffPay;

                  return (
                    <React.Fragment key={employee.id}>
                      <tr className="hover:bg-light-surface transition-colors duration-150">
                    <td className="px-gutter-xl py-gutter-md">
                      <div className="flex items-center gap-gutter-md">
                        {employee.avatarUrl ? (
                          <img
                            src={employee.avatarUrl}
                            alt={employee.name}
                            className="w-9 h-9 rounded-full object-cover shrink-0 border border-light-outline-subtle"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-light-surface-subtle text-light-on-surface flex items-center justify-center shrink-0 border border-light-outline-subtle">
                            <span className="font-label text-label-md">{employee.initials}</span>
                          </div>
                        )}
                        <div>
                          <p className="font-title text-title-md text-light-on-surface">
                            {employee.name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-muted">
                            {employee.role}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        role="status"
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded ${badgeVariantClass}`}
                      >
                        <span className="font-label text-label-sm">{employee.payType}</span>
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        disabled={isLocked}
                        aria-label={`Regular hours for ${employee.name}`}
                        value={regHours}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          onUpdateHours(
                            employee.id,
                            'regHours',
                            Number.isNaN(parsed) || parsed < 0 ? 0 : parsed
                          );
                        }}
                        className={`w-20 text-right px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary ${
                          isLocked ? 'opacity-60 cursor-not-allowed' : ''
                        }`}
                      />
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        disabled={isLocked}
                        aria-label={`Overtime hours for ${employee.name}`}
                        value={otHours}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          onUpdateHours(
                            employee.id,
                            'otHours',
                            Number.isNaN(parsed) || parsed < 0 ? 0 : parsed
                          );
                        }}
                        className={`w-20 text-right px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface font-body text-body-sm text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary ${
                          isLocked ? 'opacity-60 cursor-not-allowed' : ''
                        }`}
                      />
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right tabular-nums">
                      <span className="font-body text-body-md text-light-on-surface">
                        {formatPHP(calc.earnings.grossPay)}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right tabular-nums">
                      <span className="font-body text-body-md text-light-on-surface-muted">
                        {formatPHP(calc.deductions.totalDeductions)}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right tabular-nums">
                      <span className="font-title text-title-md text-light-on-surface">
                        {formatPHP(calc.netPay)}
                      </span>
                    </td>
                    <td className="px-gutter-xl py-gutter-md text-right">
                      <div className="inline-flex items-center justify-end gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => toggleExpandRow(employee.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center justify-center gap-0.5 px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle transition-colors duration-150 active:scale-[0.98]"
                        >
                          <span className="font-label text-label-md">
                            {isExpanded ? 'Hide' : 'Adjust'}
                          </span>
                          <span
                            className="material-symbols-outlined text-label-lg"
                            aria-hidden="true"
                          >
                            {isExpanded ? 'expand_less' : 'expand_more'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewPaystub(employee.id)}
                          className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card text-light-on-surface hover:bg-light-surface-subtle transition-colors duration-150 active:scale-[0.98]"
                        >
                          <span className="font-label text-label-md">View Paystub</span>
                        </button>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-light-surface">
                      <td colSpan={8} className="px-gutter-xl py-gutter-md">
                        <div className="flex flex-col gap-gutter-md animate-expand-down">
                          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                            <span className="font-label text-label-md text-light-on-surface">
                              Adjust Hours &amp; Premiums — {employee.name}
                            </span>
                            <span className="font-mono text-mono-sm text-light-on-surface-muted">
                              Rate: {formatPHP(calc.rates.hourlyRate)}/hr ({calc.rates.workingDays}d factor)
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm">
                            {[
                              { field: 'restDayHours', label: 'Rest/Spec (1.30x hrs)', val: restDayHours, step: '0.5' },
                              { field: 'restDayOtHours', label: 'Rest/Spec OT (1.69x hrs)', val: restDayOtHours, step: '0.5' },
                              { field: 'holidayHours', label: 'Reg Holiday (2.00x hrs)', val: holidayHours, step: '0.5' },
                              { field: 'holidayOtHours', label: 'Reg Hol OT (2.60x hrs)', val: holidayOtHours, step: '0.5' },
                              { field: 'nightDiffHours', label: 'Night Diff (+10% hrs)', val: nightDiffHours, step: '0.5' },
                              { field: 'lateMinutes', label: 'Late/Undertime (mins)', val: lateMinutes, step: '1' },
                            ].map(({ field, label, val, step }) => (
                              <label
                                key={field}
                                className="flex flex-col gap-gutter-xs font-label text-label-sm text-light-on-surface-muted"
                              >
                                {label}
                                <input
                                  type="number"
                                  step={step}
                                  min="0"
                                  disabled={isLocked}
                                  value={val}
                                  onChange={(e) => {
                                    const parsed = parseFloat(e.target.value);
                                    onUpdateHours(
                                      employee.id,
                                      field,
                                      Number.isNaN(parsed) || parsed < 0 ? 0 : parsed
                                    );
                                  }}
                                  className={`w-full text-right px-gutter-sm py-gutter-xs rounded border border-light-outline-subtle bg-light-surface-card font-body text-body-sm text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary ${
                                    isLocked ? 'opacity-60 cursor-not-allowed' : ''
                                  }`}
                                />
                              </label>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-gutter-lg text-body-sm font-body text-light-on-surface-muted pt-gutter-xs border-t border-light-outline-subtle">
                            <span>
                              DOLE Premiums:{' '}
                              <strong className="text-light-on-surface tabular-nums">
                                +{formatPHP(premiumPay)}
                              </strong>
                            </span>
                            <span>
                              Late Deduction:{' '}
                              <strong className="text-light-on-surface tabular-nums">
                                −{formatPHP(calc.earnings.lateUndertimeDeduction)}
                              </strong>
                            </span>
                            <span>
                              Employer Remittance:{' '}
                              <strong className="text-light-on-surface tabular-nums">
                                {formatPHP(calc.employerContributions.totalEmployer)}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
