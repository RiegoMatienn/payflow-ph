import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Sidebar from './components/Sidebar.jsx';
import HeaderBar from './components/HeaderBar.jsx';
import KpiCards from './components/KpiCards.jsx';
import PayrollTable from './components/PayrollTable.jsx';
import PaystubDrawer from './components/PaystubDrawer.jsx';
import EmployeeModal from './components/EmployeeModal.jsx';
import CompanySettingsModal from './components/CompanySettingsModal.jsx';
import NewPayPeriodModal from './components/NewPayPeriodModal.jsx';
import EmployeesView from './components/EmployeesView.jsx';
import DeductionRulesView from './components/DeductionRulesView.jsx';
import HistoryView from './components/HistoryView.jsx';
import Toast from './components/Toast.jsx';
import {
  loadEmployees,
  saveEmployees,
  loadPayPeriods,
  savePayPeriods,
  loadSettings,
  saveSettings,
  computeEmployeePeriodRow,
  buildBackupPayload,
  parseBackupPayload,
} from './utils/storage.js';
import {
  DEFAULT_STATUTORY_RULES,
  calculatePayRunSummary,
  round2,
} from './utils/phPayrollCalc.js';
import {
  downloadPayrollCsv,
  downloadRemittanceCsv,
  downloadBir1601cCsv,
} from './utils/csvExport.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('pay-runs');
  const [employees, setEmployees] = useState(() => loadEmployees());
  const [periods, setPeriods] = useState(() => loadPayPeriods());
  const [settings, setSettings] = useState(() => loadSettings());

  const [selectedPeriodId, setSelectedPeriodId] = useState(
    () => periods[0]?.id || 'dec-1-15'
  );
  const [paystubEmpId, setPaystubEmpId] = useState(null);
  const [isEmpModalOpen, setIsEmpModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isNewPeriodModalOpen, setIsNewPeriodModalOpen] = useState(false);

  useEffect(() => {
    saveEmployees(employees);
  }, [employees]);

  useEffect(() => {
    savePayPeriods(periods);
  }, [periods]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const currentPeriod = useMemo(
    () => periods.find((p) => p.id === selectedPeriodId) || periods[0],
    [periods, selectedPeriodId]
  );

  const isLocked =
    currentPeriod?.status === 'Approved' || currentPeriod?.status === 'Paid';

  const payrollRows = useMemo(() => {
    if (!currentPeriod) return [];
    return employees.map((emp) =>
      computeEmployeePeriodRow(
        emp,
        currentPeriod,
        settings.deductionMode,
        settings.statutoryRules
      )
    );
  }, [employees, currentPeriod, settings.deductionMode, settings.statutoryRules]);

  const kpiTotals = useMemo(() => {
    const summary = calculatePayRunSummary(payrollRows.map((r) => r.calc));
    return {
      grossPay: summary.totalGrossPay,
      totalDeductions: summary.totalDeductions,
      netPay: summary.totalNetPay,
      employerRemittance: summary.totalEmployerStatutory,
    };
  }, [payrollRows]);

  const activePaystubRow = useMemo(
    () => payrollRows.find((r) => r.employee.id === paystubEmpId) || null,
    [payrollRows, paystubEmpId]
  );

  const activeYtd13thMonth = useMemo(() => {
    if (!activePaystubRow || !currentPeriod) return 0;
    const emp = activePaystubRow.employee;
    const yearPrefix = (currentPeriod.endDate || '2026').slice(0, 4);
    return periods.reduce((sum, p) => {
      if (!(p.endDate || '').startsWith(yearPrefix)) return sum;
      if (currentPeriod.endDate && p.endDate && p.endDate > currentPeriod.endDate) {
        return sum;
      }
      const row = computeEmployeePeriodRow(
        emp,
        p,
        settings.deductionMode,
        settings.statutoryRules
      );
      return round2(sum + (row.calc.thirteenthMonth?.accrual || 0));
    }, 0);
  }, [activePaystubRow, currentPeriod, periods, settings.deductionMode, settings.statutoryRules]);

  const handleUpdateHours = (empId, field, value) => {
    if (isLocked || !currentPeriod) return;
    setPeriods((prev) =>
      prev.map((p) => {
        if (p.id !== currentPeriod.id) return p;
        const existingEntry = p.entries?.[empId] || { regHours: 80, otHours: 0 };
        return {
          ...p,
          entries: {
            ...p.entries,
            [empId]: {
              ...existingEntry,
              [field]: value,
            },
          },
        };
      })
    );
  };

  const handleApproveRun = () => {
    if (!currentPeriod) return;
    if (isLocked) {
      const confirmed = window.confirm(
        `Revert "${currentPeriod.label}" back to Draft and unlock hour inputs?`
      );
      if (!confirmed) return;
      setPeriods((prev) =>
        prev.map((p) =>
          p.id === currentPeriod.id
            ? {
                ...p,
                status: 'Draft',
                approvedAt: undefined,
                rulesSnapshot: undefined,
                deductionModeSnapshot: undefined,
              }
            : p
        )
      );
      showToast(`"${currentPeriod.label}" unlocked back to Draft.`, 'info');
      return;
    }
    setPeriods((prev) =>
      prev.map((p) =>
        p.id === currentPeriod.id
          ? {
              ...p,
              status: 'Approved',
              approvedAt: new Date().toISOString(),
              rulesSnapshot: JSON.parse(JSON.stringify(settings.statutoryRules)),
              deductionModeSnapshot: settings.deductionMode,
            }
          : p
      )
    );
    showToast(`Pay run "${currentPeriod.label}" approved and locked.`);
  };

  const handleCreatePeriod = (newPeriod) => {
    const initialEntries = {};
    employees.forEach((emp) => {
      initialEntries[emp.id] = { regHours: 80, otHours: 0 };
    });
    const periodWithEntries = { ...newPeriod, entries: initialEntries };
    setPeriods((prev) => [periodWithEntries, ...prev]);
    setSelectedPeriodId(periodWithEntries.id);
    setActiveTab('pay-runs');
    showToast(`Created pay period "${periodWithEntries.label}".`);
  };

  const handleExportBackup = () => {
    const payload = buildBackupPayload({ employees, periods, settings });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const today = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `payflow-backup_${today}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported.');
  };

  const handleImportBackup = (jsonText) => {
    const restored = parseBackupPayload(jsonText);
    setEmployees(restored.employees);
    setPeriods(restored.periods);
    setSettings(restored.settings);
    if (restored.periods[0]?.id) {
      setSelectedPeriodId(restored.periods[0].id);
    }
    showToast('Backup restored successfully.');
  };

  const handleResetRules = () => {
    const confirmed = window.confirm(
      'Reset SSS, PhilHealth, Pag-IBIG rates and cutoff schedule back to 2026 defaults?'
    );
    if (!confirmed) return;
    setSettings((prev) => ({
      ...prev,
      deductionMode: 'split',
      statutoryRules: DEFAULT_STATUTORY_RULES,
    }));
    showToast('Statutory rates reset to 2026 defaults.', 'info');
  };

  const handleSaveEmployee = (empData) => {
    if (editingEmployee) {
      setEmployees((prev) =>
        prev.map((e) => (e.id === editingEmployee.id ? { ...e, ...empData } : e))
      );
    } else {
      const newId = `emp-${Date.now()}`;
      const newEmp = { ...empData, id: newId };
      setEmployees((prev) => [...prev, newEmp]);
      setPeriods((prev) =>
        prev.map((p) =>
          p.status === 'Draft'
            ? {
                ...p,
                entries: {
                  ...p.entries,
                  [newId]: { regHours: 80, otHours: 0 },
                },
              }
            : p
        )
      );
    }
    setIsEmpModalOpen(false);
    setEditingEmployee(null);
  };

  const handleDeleteEmployee = (empId) => {
    setEmployees((prev) => prev.filter((e) => e.id !== empId));
    if (paystubEmpId === empId) {
      setPaystubEmpId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        settings={settings}
        onOpenCompanySettings={() => setIsCompanyModalOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <HeaderBar
          activeTab={activeTab}
          periods={periods}
          selectedPeriodId={currentPeriod?.id || ''}
          onSelectPeriod={setSelectedPeriodId}
          onOpenNewPeriod={() => setIsNewPeriodModalOpen(true)}
          currentPeriod={currentPeriod}
          onExportCsv={() => {
            downloadPayrollCsv(payrollRows, currentPeriod);
            showToast('Bank Payroll Batch CSV exported.');
          }}
          onExportRemittanceCsv={() => {
            downloadRemittanceCsv(payrollRows, currentPeriod, settings);
            showToast('Remittance Register CSV exported.');
          }}
          onExportBir1601cCsv={() => {
            downloadBir1601cCsv(payrollRows, currentPeriod, settings);
            showToast('BIR 1601-C Summary CSV exported.');
          }}
          onResetRules={handleResetRules}
          onApproveRun={handleApproveRun}
          onAddEmployee={() => {
            setEditingEmployee(null);
            setIsEmpModalOpen(true);
          }}
        />

        <main className="no-print flex-1 p-gutter-xl flex flex-col gap-gutter-xl">
          {activeTab === 'pay-runs' && (
            <>
              <KpiCards
                totals={kpiTotals}
                activeHeadcount={employees.length}
                deductionMode={settings.deductionMode}
              />
              <PayrollTable
                rows={payrollRows}
                isLocked={isLocked}
                onUpdateHours={handleUpdateHours}
                onViewPaystub={(empId) => setPaystubEmpId(empId)}
              />
            </>
          )}

          {activeTab === 'employees' && (
            <EmployeesView
              employees={employees}
              onEditEmployee={(emp) => {
                setEditingEmployee(emp);
                setIsEmpModalOpen(true);
              }}
              onDeleteEmployee={handleDeleteEmployee}
            />
          )}

          {activeTab === 'deduction-rules' && (
            <DeductionRulesView
              settings={settings}
              onUpdateSettings={setSettings}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              periods={periods}
              employees={employees}
              deductionMode={settings.deductionMode}
              statutoryRules={settings.statutoryRules}
              onOpenPeriod={(periodId) => {
                setSelectedPeriodId(periodId);
                setActiveTab('pay-runs');
              }}
              onExportPeriodCsv={(period, rows) =>
                downloadPayrollCsv(rows, period)
              }
            />
          )}
        </main>
      </div>

      <PaystubDrawer
        isOpen={Boolean(activePaystubRow)}
        onClose={() => setPaystubEmpId(null)}
        row={activePaystubRow}
        period={currentPeriod}
        settings={settings}
        ytdThirteenthMonth={activeYtd13thMonth}
      />

      <EmployeeModal
        isOpen={isEmpModalOpen}
        onClose={() => {
          setIsEmpModalOpen(false);
          setEditingEmployee(null);
        }}
        onSave={handleSaveEmployee}
        editingEmployee={editingEmployee}
      />

      <CompanySettingsModal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        settings={settings}
        onSaveSettings={(nextSettings) => {
          setSettings(nextSettings);
          showToast('Company profile saved.');
        }}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      <NewPayPeriodModal
        isOpen={isNewPeriodModalOpen}
        onClose={() => setIsNewPeriodModalOpen(false)}
        onCreate={handleCreatePeriod}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
