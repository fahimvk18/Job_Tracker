import { MonthSummary } from '../types';
import { formatCurrency, formatNumber } from '../utils/calendar';

interface BottomSummaryBarProps {
  summary: MonthSummary;
  currency: string;
}

export function BottomSummaryBar({ summary, currency }: BottomSummaryBarProps) {
  return (
    <footer
      aria-label="Selected month summary"
      className="fixed bottom-0 left-0 right-0 z-30 bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)] pb-safe"
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-2.5 grid grid-cols-4 gap-2 text-center sm:text-left">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
            Present
          </div>
          <div className="text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1 truncate">
            {summary.presentDays}
            <span className="hidden sm:inline text-xs font-medium text-slate-400 dark:text-slate-500">
              /{summary.daysInMonth}
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
            Missed
          </div>
          <div className="text-sm sm:text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums mt-1 truncate">
            {summary.missedDays}
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
            OT Hours
          </div>
          <div className="text-sm sm:text-base font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-1 truncate">
            {formatNumber(summary.totalOtHours)}
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
            Est. Salary
          </div>
          <div className="text-sm sm:text-base font-bold text-indigo-700 dark:text-indigo-400 tabular-nums mt-1 truncate">
            {formatCurrency(summary.estimatedSalary, currency)}
          </div>
        </div>
      </div>
    </footer>
  );
}
