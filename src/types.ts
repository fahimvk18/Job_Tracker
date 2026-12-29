export type ShiftType = 'day' | 'night' | '';

export type ThemeMode = 'light' | 'dark';

export interface DayEntry {
  present: boolean;
  ot: string;
  note: string;
}

export interface MonthData {
  monthKey: string; // YYYY-MM
  days: Record<string, DayEntry>; // key: "01" .. "31"
  weekShifts: Record<string, ShiftType>; // key: weekId (first day number padded, e.g. "01", "04")
  baseSalary: string;
  otRate: string;
  updatedAt: string;
}

export interface AppPrefs {
  theme: ThemeMode;
  currency: string;
  defaultBaseSalary: string;
  defaultOtRate: string;
}

export interface DayMeta {
  dayNum: number;
  dayKey: string; // "01"
  shortName: string; // "Fri"
  displayLabel: string; // "01 Fri"
  isFriday: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export interface WeekGroup {
  weekId: string; // e.g. "04"
  weekNumber: number; // 1-based index within the month
  startLabel: string; // "04 Fri"
  endLabel: string; // "10 Thu"
  rangeLabel: string; // "04 Fri – 10 Thu" or "01 Tue"
  isPartialStart: boolean;
  isPartialEnd: boolean;
  days: DayMeta[];
}

export interface MonthSummary {
  monthKey: string;
  monthLabel: string; // "December 2026"
  daysInMonth: number;
  presentDays: number;
  missedDays: number;
  totalOtHours: number;
  baseSalary: number;
  otRate: number;
  otPay: number;
  estimatedSalary: number;
  dayShiftWeeks: number;
  nightShiftWeeks: number;
  updatedAt: string;
}

export interface BackupPayload {
  app: 'ShiftLedger';
  version: number;
  exportedAt: string;
  prefs: AppPrefs;
  months: Record<string, MonthData>;
}
