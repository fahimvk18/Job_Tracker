import { Wallet } from 'lucide-react';
import { MonthSummary } from '../types';
import { CURRENCY_OPTIONS, formatCurrency, formatNumber } from '../utils/calendar';

interface SalaryCardProps {
  baseSalary: string;
  otRate: string;
  currency: string;
  summary: MonthSummary;
  isDefaultSynced: boolean;
  onChangeBaseSalary: (val: string) => void;
  onChangeOtRate: (val: string) => void;
  onChangeCurrency: (val: string) => void;
  onSetAsDefault: () => void;
}

export function SalaryCard({
  baseSalary,
  otRate,
  currency,
  summary,
  isDefaultSynced,
  onChangeBaseSalary,
  onChangeOtRate,
  onChangeCurrency,
  onSetAsDefault,
}: SalaryCardProps) {
  const showSetDefault =
    (baseSalary.trim() !== '' || otRate.trim() !== '') && !isDefaultSynced;

  return (
    <section
      aria-label="Salary Counter"
      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4" />
          </span>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            Salary Counter
          </h2>
        </div>

        <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
          <span className="sr-only">Currency</span>
          <select
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
          >
            {CURRENCY_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="base-salary-input"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            Base Salary
          </label>
          <input
            id="base-salary-input"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={baseSalary}
            onChange={(e) => onChangeBaseSalary(e.target.value)}
            placeholder="Monthly"
            className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 placeholder:font-normal placeholder:text-slate-400 dark:placeholder:text-slate-500 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="ot-rate-input"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            OT Rate <span className="font-normal text-slate-400">/hr</span>
          </label>
          <input
            id="ot-rate-input"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={otRate}
            onChange={(e) => onChangeOtRate(e.target.value)}
            placeholder="Per hour"
            className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 placeholder:font-normal placeholder:text-slate-400 dark:placeholder:text-slate-500 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:border-teal-500 transition-colors"
          />
        </div>
      </div>

      {/* Single clear auto-calculated total line */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between gap-2">
        <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
          Estimated Total
        </span>
        <span className="text-lg sm:text-xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400 tabular-nums truncate">
          {formatCurrency(summary.estimatedSalary, currency)}
        </span>
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums truncate">
          Base {formatCurrency(summary.baseSalary, currency)} · OT {formatNumber(summary.totalOtHours)}h ({formatCurrency(summary.otPay, currency)})
        </span>
        {showSetDefault && (
          <button
            type="button"
            onClick={onSetAsDefault}
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Use as default
          </button>
        )}
      </div>
    </section>
  );
}
