import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Download,
  Trash2,
  Upload,
  CalendarClock,
} from 'lucide-react';
import { MonthSummary } from '../types';
import { formatCurrency, formatNumber } from '../utils/calendar';

interface HistoryViewProps {
  summaries: MonthSummary[];
  activeMonthKey: string;
  currency: string;
  onSelectMonth: (monthKey: string) => void;
  onDeleteMonth: (monthKey: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onBack: () => void;
}

export function HistoryView({
  summaries,
  activeMonthKey,
  currency,
  onSelectMonth,
  onDeleteMonth,
  onExportBackup,
  onImportBackup,
  onBack,
}: HistoryViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
    }
    // Reset so selecting the same file again still triggers onChange
    e.target.value = '';
  };

  const totalEarnedAll = summaries.reduce((acc, s) => acc + s.estimatedSalary, 0);
  const totalPresentAll = summaries.reduce((acc, s) => acc + s.presentDays, 0);
  const totalOtAll = summaries.reduce((acc, s) => acc + s.totalOtHours, 0);

  return (
    <div className="space-y-5">
      {/* Top action row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to tracker</span>
        </button>

        {/* Backup / Restore Controls */}
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Upload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={onExportBackup}
            disabled={summaries.length === 0}
            className="min-h-[44px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Totals strip when user has saved months */}
      {summaries.length > 0 && (
        <section
          aria-label="All-time totals"
          className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Saved Months</div>
            <div className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {summaries.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Present</div>
            <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
              {totalPresentAll} <span className="text-xs font-medium text-slate-500 dark:text-slate-400">days</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total OT Hours</div>
            <div className="text-xl font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-0.5">
              {formatNumber(totalOtAll)} <span className="text-xs font-medium text-slate-500 dark:text-slate-400">hrs</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Combined Salary</div>
            <div className="text-xl font-bold text-indigo-700 dark:text-indigo-400 tabular-nums mt-0.5 truncate">
              {formatCurrency(totalEarnedAll, currency)}
            </div>
          </div>
        </section>
      )}

      {/* List of Saved Months */}
      {summaries.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm px-6 py-14 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-3">
            <CalendarClock className="w-6 h-6" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No saved months yet
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1.5">
            Mark attendance, add overtime hours, or enter a salary in any month and it will save automatically here on your device.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {summaries.map((item) => {
            const isActive = item.monthKey === activeMonthKey;
            const isConfirming = confirmDeleteKey === item.monthKey;

            return (
              <div
                key={item.monthKey}
                className={`bg-white dark:bg-slate-900 border rounded-2xl shadow-sm overflow-hidden transition-all ${
                  isActive
                    ? 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-400/30 dark:ring-indigo-500/30'
                    : 'border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-stretch">
                  <button
                    type="button"
                    onClick={() => onSelectMonth(item.monthKey)}
                    className="flex-1 text-left p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                            {item.monthLabel}
                          </h3>
                          {isActive && (
                            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 shrink-0">
                              Open
                            </span>
                          )}
                        </div>
                        {(item.dayShiftWeeks > 0 || item.nightShiftWeeks > 0) && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                            {item.dayShiftWeeks > 0 && (
                              <span className="text-amber-700 dark:text-amber-400">
                                {item.dayShiftWeeks} Day {item.dayShiftWeeks === 1 ? 'wk' : 'wks'}
                              </span>
                            )}
                            {item.dayShiftWeeks > 0 && item.nightShiftWeeks > 0 && (
                              <span className="mx-1.5 opacity-50" aria-hidden="true">
                                ·
                              </span>
                            )}
                            {item.nightShiftWeeks > 0 && (
                              <span className="text-violet-700 dark:text-violet-400">
                                {item.nightShiftWeeks} Night {item.nightShiftWeeks === 1 ? 'wk' : 'wks'}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                    </div>

                    <div className="grid grid-cols-4 gap-2 mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">Present</div>
                        <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                          {item.presentDays}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">Missed</div>
                        <div className="text-sm font-bold text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">
                          {item.missedDays}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">OT Hrs</div>
                        <div className="text-sm font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-0.5">
                          {formatNumber(item.totalOtHours)}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">Salary</div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums truncate mt-0.5">
                          {formatCurrency(item.estimatedSalary, currency)}
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Delete control with inline confirmation */}
                  <div className="border-l border-slate-100 dark:border-slate-800 flex items-center justify-center px-1.5">
                    {isConfirming ? (
                      <div className="flex flex-col gap-1 py-2 px-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteMonth(item.monthKey);
                            setConfirmDeleteKey(null);
                          }}
                          className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="min-h-[30px] px-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(item.monthKey)}
                        aria-label={`Delete ${item.monthLabel}`}
                        title={`Delete ${item.monthLabel}`}
                        className="min-w-[40px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
        Each month is stored separately on this device. Export a JSON backup anytime to keep a safe copy or move to another device.
      </p>
    </div>
  );
}
