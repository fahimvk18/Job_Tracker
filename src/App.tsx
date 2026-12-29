import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { AppPrefs, MonthData, ShiftType } from './types';
import {
  buildMonthWeeks,
  computeMonthSummary,
  formatCurrency,
  getCurrentMonthKey,
  shiftMonthKey,
} from './utils/calendar';
import {
  deleteMonthData,
  downloadBackupJson,
  importBackupJson,
  listSavedMonths,
  loadMonthData,
  loadPrefs,
  saveMonthData,
  savePrefs,
} from './utils/storage';
import { Header } from './components/Header';
import { SalaryCard } from './components/SalaryCard';
import { WeekBlock } from './components/WeekBlock';
import { HistoryView } from './components/HistoryView';
import { BottomSummaryBar } from './components/BottomSummaryBar';

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

export default function App() {
  const [prefs, setPrefs] = useState<AppPrefs>(() => loadPrefs());
  const [monthKey, setMonthKey] = useState<string>(() => getCurrentMonthKey());
  const [monthData, setMonthData] = useState<MonthData>(() => {
    const initialPrefs = loadPrefs();
    return loadMonthData(getCurrentMonthKey(), initialPrefs).data;
  });
  const [savedMonths, setSavedMonths] = useState<MonthData[]>(() => listSavedMonths());
  const [showHistory, setShowHistory] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const quickImportRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Sync Tailwind dark class with preferences
  useEffect(() => {
    if (prefs.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Refresh current month view cleanly when switching months
  const openMonth = (nextKey: string) => {
    setMonthKey(nextKey);
    const { data } = loadMonthData(nextKey, prefs);
    setMonthData(data);
    setShowHistory(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const commitMonthUpdate = (updater: (prev: MonthData) => MonthData) => {
    setMonthData((prev) => {
      const updated = updater(prev);
      const saved = saveMonthData(updated);
      setSavedMonths((prevList) => {
        const exists = prevList.some((m) => m.monthKey === saved.monthKey);
        const nextList = exists
          ? prevList.map((m) => (m.monthKey === saved.monthKey ? saved : m))
          : [...prevList, saved];
        nextList.sort((a, b) => b.monthKey.localeCompare(a.monthKey));
        return nextList;
      });
      return saved;
    });
  };

  const handleTogglePresent = (dayKey: string) => {
    commitMonthUpdate((prev) => {
      const current = prev.days[dayKey] ?? { present: false, ot: '', note: '' };
      return {
        ...prev,
        days: {
          ...prev.days,
          [dayKey]: {
            ...current,
            present: !current.present,
          },
        },
      };
    });
  };

  const handleChangeOt = (dayKey: string, value: string) => {
    commitMonthUpdate((prev) => {
      const current = prev.days[dayKey] ?? { present: false, ot: '', note: '' };
      return {
        ...prev,
        days: {
          ...prev.days,
          [dayKey]: {
            ...current,
            ot: value,
          },
        },
      };
    });
  };

  const handleChangeNote = (dayKey: string, value: string) => {
    commitMonthUpdate((prev) => {
      const current = prev.days[dayKey] ?? { present: false, ot: '', note: '' };
      return {
        ...prev,
        days: {
          ...prev.days,
          [dayKey]: {
            ...current,
            note: value,
          },
        },
      };
    });
  };

  const handleToggleWeekShift = (weekId: string, nextShift: ShiftType) => {
    commitMonthUpdate((prev) => {
      const nextShifts = { ...prev.weekShifts };
      if (nextShift === '') {
        delete nextShifts[weekId];
      } else {
        nextShifts[weekId] = nextShift;
      }
      return {
        ...prev,
        weekShifts: nextShifts,
      };
    });
  };

  const handleChangeBaseSalary = (val: string) => {
    commitMonthUpdate((prev) => ({
      ...prev,
      baseSalary: val,
    }));
  };

  const handleChangeOtRate = (val: string) => {
    commitMonthUpdate((prev) => ({
      ...prev,
      otRate: val,
    }));
  };

  const handleSetDefaultSalary = () => {
    setPrefs((prev) => ({
      ...prev,
      defaultBaseSalary: monthData.baseSalary,
      defaultOtRate: monthData.otRate,
    }));
    showToast('Saved as default for new months.');
  };

  const handleChangeCurrency = (currency: string) => {
    setPrefs((prev) => ({ ...prev, currency }));
  };

  const handleToggleTheme = () => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleDeleteMonth = (targetKey: string) => {
    deleteMonthData(targetKey);
    const updatedList = listSavedMonths();
    setSavedMonths(updatedList);
    if (targetKey === monthKey) {
      setMonthData(loadMonthData(targetKey, prefs).data);
    }
    showToast('Month removed from device storage.');
  };

  const handleExportBackup = () => {
    const count = downloadBackupJson(prefs);
    if (count === 0) {
      showToast('Nothing saved to export yet.', 'error');
      return;
    }
    showToast(`Exported ${count} saved ${count === 1 ? 'month' : 'months'} as JSON.`);
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const result = importBackupJson(text);
      if (result.prefs) {
        setPrefs(result.prefs);
      }
      setSavedMonths(listSavedMonths());
      setMonthData(loadMonthData(monthKey, result.prefs ?? prefs).data);
      showToast(
        `Imported ${result.importedMonths} ${result.importedMonths === 1 ? 'month' : 'months'} successfully.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not import backup file.';
      showToast(msg, 'error');
    }
  };

  const handleQuickFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleImportBackup(file);
    }
    e.target.value = '';
  };

  const weeks = useMemo(() => buildMonthWeeks(monthKey), [monthKey]);
  const currentSummary = useMemo(() => computeMonthSummary(monthData), [monthData]);
  const savedSummaries = useMemo(
    () => savedMonths.map((m) => computeMonthSummary(m)),
    [savedMonths]
  );

  const isDefaultSynced =
    monthData.baseSalary === prefs.defaultBaseSalary &&
    monthData.otRate === prefs.defaultOtRate;

  const isCurrentMonthToday = monthKey === getCurrentMonthKey();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        monthKey={monthKey}
        theme={prefs.theme}
        showHistory={showHistory}
        savedCount={savedMonths.length}
        onPrevMonth={() => openMonth(shiftMonthKey(monthKey, -1))}
        onNextMonth={() => openMonth(shiftMonthKey(monthKey, 1))}
        onToggleTheme={handleToggleTheme}
        onToggleHistory={() => setShowHistory((prev) => !prev)}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-lg border whitespace-nowrap max-w-[92vw] truncate bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
        >
          <span
            className={
              toast.tone === 'error'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }
          >
            {toast.message}
          </span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 pb-24 sm:pb-28">
        {showHistory ? (
          <HistoryView
            summaries={savedSummaries}
            activeMonthKey={monthKey}
            currency={prefs.currency}
            onSelectMonth={openMonth}
            onDeleteMonth={handleDeleteMonth}
            onExportBackup={handleExportBackup}
            onImportBackup={(file) => void handleImportBackup(file)}
            onBack={() => setShowHistory(false)}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-4 sm:gap-6 items-start">
            {/* Sidebar (appears at top on mobile for easy Salary access, sticky right on desktop) */}
            <aside className="order-1 lg:order-2 lg:sticky lg:top-6 space-y-4">
              <SalaryCard
                baseSalary={monthData.baseSalary}
                otRate={monthData.otRate}
                currency={prefs.currency}
                summary={currentSummary}
                isDefaultSynced={isDefaultSynced}
                onChangeBaseSalary={handleChangeBaseSalary}
                onChangeOtRate={handleChangeOtRate}
                onChangeCurrency={handleChangeCurrency}
                onSetAsDefault={handleSetDefaultSalary}
              />

              {/* Compact Desktop Month Breakdown + Quick Backup Card */}
              <section
                aria-label="Backup and quick actions"
                className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm p-5 space-y-4"
              >
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Attendance</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {currentSummary.presentDays} present · {currentSummary.missedDays} missed
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Weekly Shifts</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      {currentSummary.dayShiftWeeks} Day · {currentSummary.nightShiftWeeks} Night
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Overtime Pay</span>
                    <span className="font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                      {formatCurrency(currentSummary.otPay, prefs.currency)}
                    </span>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Backup (all {savedMonths.length} saved {savedMonths.length === 1 ? 'month' : 'months'})
                  </div>
                  <input
                    ref={quickImportRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleQuickFileChange}
                    className="hidden"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      disabled={savedMonths.length === 0}
                      className="min-h-[40px] px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => quickImportRef.current?.click()}
                      className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Import JSON</span>
                    </button>
                  </div>
                </div>

                {!isCurrentMonthToday && (
                  <button
                    type="button"
                    onClick={() => openMonth(getCurrentMonthKey())}
                    className="w-full min-h-[38px] rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
                  >
                    Jump to current month
                  </button>
                )}
              </section>
            </aside>

            {/* Weekly Attendance List (Friday to Thursday cycle) */}
            <div className="order-2 lg:order-1 space-y-4">
              {weeks.map((week) => (
                <WeekBlock
                  key={`${monthKey}-${week.weekId}`}
                  week={week}
                  shift={monthData.weekShifts[week.weekId] ?? ''}
                  daysData={monthData.days}
                  onToggleShift={handleToggleWeekShift}
                  onTogglePresent={handleTogglePresent}
                  onChangeOt={handleChangeOt}
                  onChangeNote={handleChangeNote}
                />
              ))}

              {/* Subtle jump-to-current link on mobile when browsing another month */}
              {!isCurrentMonthToday && (
                <div className="lg:hidden text-center pt-1">
                  <button
                    type="button"
                    onClick={() => openMonth(getCurrentMonthKey())}
                    className="min-h-[40px] px-4 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
                  >
                    Jump to current month
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Summary Bar for selected month */}
      {!showHistory && (
        <BottomSummaryBar summary={currentSummary} currency={prefs.currency} />
      )}
    </div>
  );
}
