import { Check, Moon, Sun } from 'lucide-react';
import { DayEntry, ShiftType, WeekGroup } from '../types';
import { formatNumber, parseNumericInput } from '../utils/calendar';

interface WeekBlockProps {
  week: WeekGroup;
  shift: ShiftType;
  daysData: Record<string, DayEntry>;
  onToggleShift: (weekId: string, nextShift: ShiftType) => void;
  onTogglePresent: (dayKey: string) => void;
  onChangeOt: (dayKey: string, value: string) => void;
  onChangeNote: (dayKey: string, value: string) => void;
}

export function WeekBlock({
  week,
  shift,
  daysData,
  onToggleShift,
  onTogglePresent,
  onChangeOt,
  onChangeNote,
}: WeekBlockProps) {
  let weekPresent = 0;
  let weekOt = 0;
  for (const day of week.days) {
    const entry = daysData[day.dayKey];
    if (entry?.present) weekPresent += 1;
    if (entry?.ot) weekOt += parseNumericInput(entry.ot);
  }

  const headerToneClass =
    shift === 'day'
      ? 'bg-amber-50/90 dark:bg-amber-950/35 border-b border-amber-200/80 dark:border-amber-800/50'
      : shift === 'night'
      ? 'bg-violet-50/90 dark:bg-violet-950/40 border-b border-violet-200/80 dark:border-violet-800/50'
      : 'bg-slate-50/85 dark:bg-slate-800/50 border-b border-slate-200/70 dark:border-slate-800';

  const shiftRangeTextClass =
    shift === 'day'
      ? 'text-amber-900 dark:text-amber-200'
      : shift === 'night'
      ? 'text-violet-900 dark:text-violet-200'
      : 'text-slate-700 dark:text-slate-200';

  const handleShiftClick = (target: 'day' | 'night') => {
    onToggleShift(week.weekId, shift === target ? '' : target);
  };

  return (
    <section
      aria-label={`Week ${week.weekNumber}: ${week.rangeLabel}`}
      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden"
    >
      {/* Weekly Shift Header (Friday to Thursday cycle) */}
      <div
        className={`px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 transition-colors ${headerToneClass}`}
      >
        <div className="min-w-0">
          <div className={`text-xs sm:text-sm font-semibold tabular-nums ${shiftRangeTextClass}`}>
            Week {week.weekNumber}
            <span className="mx-1.5 opacity-40 font-normal" aria-hidden="true">
              ·
            </span>
            <span>{week.rangeLabel}</span>
          </div>
          <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            {weekPresent}/{week.days.length} present
            {weekOt > 0 && (
              <>
                <span className="mx-1.5 opacity-50" aria-hidden="true">
                  ·
                </span>
                <span>{formatNumber(weekOt)}h OT</span>
              </>
            )}
          </div>
        </div>

        {/* Editable Day / Night toggle (empty by default, click active to clear) */}
        <div
          role="group"
          aria-label={`Shift for week ${week.weekNumber}`}
          className="inline-flex items-center p-0.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 shrink-0"
        >
          <button
            type="button"
            onClick={() => handleShiftClick('day')}
            aria-pressed={shift === 'day'}
            className={`min-h-[36px] px-3 rounded-[10px] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              shift === 'day'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-800 dark:hover:text-amber-300'
            }`}
          >
            <Sun className="w-3.5 h-3.5 shrink-0" />
            <span>Day</span>
          </button>

          <button
            type="button"
            onClick={() => handleShiftClick('night')}
            aria-pressed={shift === 'night'}
            className={`min-h-[36px] px-3 rounded-[10px] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
              shift === 'night'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-950/40 hover:text-violet-800 dark:hover:text-violet-300'
            }`}
          >
            <Moon className="w-3.5 h-3.5 shrink-0" />
            <span>Night</span>
          </button>
        </div>
      </div>

      {/* Date Rows */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {week.days.map((day) => {
          const entry = daysData[day.dayKey] ?? { present: false, ot: '', note: '' };
          const isPresent = entry.present;

          return (
            <div
              key={day.dayKey}
              className={`flex items-center gap-2 sm:gap-3 px-1.5 sm:px-3 py-1.5 transition-colors ${
                isPresent
                  ? 'bg-emerald-50/75 dark:bg-emerald-950/28'
                  : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
              }`}
            >
              {/* Checkbox (44x44 touch target) */}
              <button
                type="button"
                role="checkbox"
                aria-checked={isPresent}
                aria-label={`Mark ${day.displayLabel} as ${isPresent ? 'absent' : 'present'}`}
                onClick={() => onTogglePresent(day.dayKey)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-95 transition-transform"
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-colors ${
                    isPresent
                      ? 'bg-emerald-500 border-emerald-500 text-white dark:bg-emerald-500 dark:border-emerald-500'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {isPresent && <Check className="w-4 h-4 stroke-[3]" />}
                </span>
              </button>

              {/* Date and Day Name (e.g., "01 Fri") */}
              <button
                type="button"
                onClick={() => onTogglePresent(day.dayKey)}
                className="w-[74px] sm:w-[88px] shrink-0 text-left py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md"
              >
                <span
                  className={`block text-sm font-semibold tabular-nums leading-tight ${
                    isPresent
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : day.isToday
                      ? 'text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {day.displayLabel}
                </span>
                {day.isToday && (
                  <span className="block text-[10px] font-medium text-indigo-600 dark:text-indigo-400 leading-tight mt-0.5">
                    Today
                  </span>
                )}
              </button>

              {/* Overtime Hours Input (empty by default, numeric keyboard on mobile) */}
              <div className="w-[66px] sm:w-[82px] shrink-0">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  aria-label={`Overtime hours for ${day.displayLabel}`}
                  value={entry.ot}
                  onChange={(e) => onChangeOt(day.dayKey, e.target.value)}
                  placeholder="OT"
                  className={`w-full h-10 px-2 rounded-xl border text-center text-sm font-medium tabular-nums placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:border-teal-500 transition-colors ${
                    entry.ot.trim() !== '' && parseNumericInput(entry.ot) > 0
                      ? 'bg-teal-50/70 dark:bg-teal-950/40 border-teal-300 dark:border-teal-700 text-teal-900 dark:text-teal-200'
                      : isPresent
                      ? 'bg-white/90 dark:bg-slate-900/75 border-emerald-200 dark:border-emerald-800/70 text-slate-900 dark:text-slate-100'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                  }`}
                />
              </div>

              {/* Short Daily Note Input (empty by default) */}
              <div className="flex-1 min-w-0 pr-1">
                <input
                  type="text"
                  aria-label={`Note for ${day.displayLabel}`}
                  value={entry.note}
                  onChange={(e) => onChangeNote(day.dayKey, e.target.value)}
                  placeholder="Note"
                  className={`w-full h-10 px-2.5 sm:px-3 rounded-xl border text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-colors ${
                    isPresent
                      ? 'bg-white/90 dark:bg-slate-900/75 border-emerald-200 dark:border-emerald-800/70 text-slate-900 dark:text-slate-100'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
