import { DayMeta, MonthData, MonthSummary, WeekGroup } from '../types';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CURRENCY_OPTIONS = [
  { label: '$ USD', value: '$' },
  { label: '৳ BDT', value: '৳' },
  { label: '₹ INR', value: '₹' },
  { label: '€ EUR', value: '€' },
  { label: '£ GBP', value: '£' },
  { label: 'SR SAR', value: 'SR ' },
  { label: 'AED', value: 'AED ' },
  { label: 'None', value: '' },
];

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function getMonthKey(year: number, monthIndex: number): string {
  return `${year}-${pad2(monthIndex + 1)}`;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return getMonthKey(now.getFullYear(), now.getMonth());
}

export function parseMonthKey(monthKey: string): { year: number; monthIndex: number } {
  const [yStr, mStr] = monthKey.split('-');
  const year = parseInt(yStr, 10) || new Date().getFullYear();
  const monthIndex = Math.min(11, Math.max(0, (parseInt(mStr, 10) || 1) - 1));
  return { year, monthIndex };
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const d = new Date(year, monthIndex + delta, 1);
  return getMonthKey(d.getFullYear(), d.getMonth());
}

export function formatMonthTitle(monthKey: string): string {
  const { year, monthIndex } = parseMonthKey(monthKey);
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function getDaysInMonth(monthKey: string): number {
  const { year, monthIndex } = parseMonthKey(monthKey);
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function buildMonthWeeks(monthKey: string): WeekGroup[] {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const totalDays = getDaysInMonth(monthKey);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const weeks: WeekGroup[] = [];
  let currentDays: DayMeta[] = [];

  for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
    const dateObj = new Date(year, monthIndex, dayNum);
    const jsDay = dateObj.getDay(); // 5 = Friday, 4 = Thursday
    const dayKey = pad2(dayNum);
    const shortName = SHORT_DAYS[jsDay];
    const isFriday = jsDay === 5;
    const cellTime = dateObj.getTime();

    const meta: DayMeta = {
      dayNum,
      dayKey,
      shortName,
      displayLabel: `${dayKey} ${shortName}`,
      isFriday,
      isToday: cellTime === todayStart,
      isFuture: cellTime > todayStart,
    };

    if (dayNum > 1 && isFriday && currentDays.length > 0) {
      weeks.push(finalizeWeek(currentDays, weeks.length + 1));
      currentDays = [];
    }

    currentDays.push(meta);
  }

  if (currentDays.length > 0) {
    weeks.push(finalizeWeek(currentDays, weeks.length + 1));
  }

  return weeks;
}

function finalizeWeek(days: DayMeta[], weekNumber: number): WeekGroup {
  const first = days[0];
  const last = days[days.length - 1];
  const rangeLabel =
    first.dayKey === last.dayKey
      ? first.displayLabel
      : `${first.displayLabel} – ${last.displayLabel}`;

  return {
    weekId: first.dayKey,
    weekNumber,
    startLabel: first.displayLabel,
    endLabel: last.displayLabel,
    rangeLabel,
    isPartialStart: !first.isFriday,
    isPartialEnd: last.shortName !== 'Thu',
    days,
  };
}

export function parseNumericInput(raw: string): number {
  if (!raw || raw.trim() === '') return 0;
  const cleaned = raw.replace(/,/g, '').trim();
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function formatNumber(n: number, maxDecimals = 2): string {
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function formatCurrency(amount: number, currencySymbol: string): string {
  const rounded = Math.round(amount * 100) / 100;
  const formatted = rounded.toLocaleString(undefined, {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${currencySymbol}${formatted}`;
}

export function computeMonthSummary(data: MonthData): MonthSummary {
  const { year, monthIndex } = parseMonthKey(data.monthKey);
  const daysInMonth = getDaysInMonth(data.monthKey);

  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const targetMonthStart = new Date(year, monthIndex, 1).getTime();

  let elapsedDays = daysInMonth;
  if (targetMonthStart > currentMonthStart) {
    elapsedDays = 0;
  } else if (targetMonthStart === currentMonthStart) {
    elapsedDays = Math.min(daysInMonth, now.getDate());
  }

  let presentDays = 0;
  let presentUpToToday = 0;
  let totalOtHours = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const key = pad2(d);
    const entry = data.days[key];
    if (!entry) continue;
    if (entry.present) {
      presentDays += 1;
      if (d <= elapsedDays) {
        presentUpToToday += 1;
      }
    }
    totalOtHours += parseNumericInput(entry.ot);
  }

  const missedDays = Math.max(0, elapsedDays - presentUpToToday);

  const baseSalary = parseNumericInput(data.baseSalary);
  const otRate = parseNumericInput(data.otRate);
  const otPay = Math.round(totalOtHours * otRate * 100) / 100;
  const estimatedSalary = Math.round((baseSalary + otPay) * 100) / 100;

  const weeks = buildMonthWeeks(data.monthKey);
  let dayShiftWeeks = 0;
  let nightShiftWeeks = 0;
  for (const w of weeks) {
    const s = data.weekShifts[w.weekId];
    if (s === 'day') dayShiftWeeks += 1;
    if (s === 'night') nightShiftWeeks += 1;
  }

  return {
    monthKey: data.monthKey,
    monthLabel: formatMonthTitle(data.monthKey),
    daysInMonth,
    presentDays,
    missedDays,
    totalOtHours: Math.round(totalOtHours * 100) / 100,
    baseSalary,
    otRate,
    otPay,
    estimatedSalary,
    dayShiftWeeks,
    nightShiftWeeks,
    updatedAt: data.updatedAt,
  };
}
