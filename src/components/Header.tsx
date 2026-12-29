import { ChevronLeft, ChevronRight, History, Moon, Sun, CalendarDays } from 'lucide-react';
import { formatMonthTitle } from '../utils/calendar';
import { ThemeMode } from '../types';

interface HeaderProps {
  monthKey: string;
  theme: ThemeMode;
  showHistory: boolean;
  savedCount: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToggleTheme: () => void;
  onToggleHistory: () => void;
}

export function Header({
  monthKey,
  theme,
  showHistory,
  savedCount,
  onPrevMonth,
  onNextMonth,
  onToggleTheme,
  onToggleHistory,
}: HeaderProps) {
  const monthLabel = formatMonthTitle(monthKey);

  return (
    <header className="w-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-500 dark:from-indigo-950 dark:via-indigo-900 dark:to-teal-900 text-white shadow-sm border-b border-indigo-400/20 dark:border-white/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Month Switcher */}
        <div className="flex items-center gap-1 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-xl bg-white/12 hover:bg-white/22 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h1 className="text-base sm:text-xl font-bold tracking-tight whitespace-nowrap truncate px-1 sm:px-2 tabular-nums">
            {showHistory ? 'Saved Months' : monthLabel}
          </h1>

          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-xl bg-white/12 hover:bg-white/22 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 shrink-0"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Actions: Saved Months + Theme Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleHistory}
            aria-pressed={showHistory}
            className={`min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
              showHistory
                ? 'bg-white text-indigo-700 dark:bg-slate-100 dark:text-indigo-900 shadow-sm'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            {showHistory ? (
              <>
                <CalendarDays className="w-4 h-4 shrink-0" />
                <span>Tracker</span>
              </>
            ) : (
              <>
                <History className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Saved Months</span>
                <span className="sm:hidden">Saved</span>
                {savedCount > 0 && (
                  <span className="opacity-85 tabular-nums">({savedCount})</span>
                )}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] text-amber-200" />
            ) : (
              <Moon className="w-[18px] h-[18px] text-indigo-50" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
