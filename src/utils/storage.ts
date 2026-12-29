import { AppPrefs, BackupPayload, DayEntry, MonthData, ShiftType } from '../types';

const MONTH_KEY_PREFIX = 'shiftlog_month_';
const PREFS_KEY = 'shiftlog_prefs_v1';
const MONTH_KEY_REGEX = /^\d{4}-\d{2}$/;

export function getDefaultPrefs(): AppPrefs {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return {
    theme: prefersDark ? 'dark' : 'light',
    currency: '$',
    defaultBaseSalary: '',
    defaultOtRate: '',
  };
}

export function loadPrefs(): AppPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return getDefaultPrefs();
    const parsed = JSON.parse(raw) as Partial<AppPrefs>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      currency: typeof parsed.currency === 'string' ? parsed.currency : '$',
      defaultBaseSalary:
        typeof parsed.defaultBaseSalary === 'string' ? parsed.defaultBaseSalary : '',
      defaultOtRate: typeof parsed.defaultOtRate === 'string' ? parsed.defaultOtRate : '',
    };
  } catch {
    return getDefaultPrefs();
  }
}

export function savePrefs(prefs: AppPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createEmptyMonthData(monthKey: string, prefs?: AppPrefs): MonthData {
  return {
    monthKey,
    days: {},
    weekShifts: {},
    baseSalary: prefs?.defaultBaseSalary ?? '',
    otRate: prefs?.defaultOtRate ?? '',
    updatedAt: '',
  };
}

function normalizeDayEntry(value: unknown): DayEntry {
  const obj = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  return {
    present: Boolean(obj.present),
    ot: typeof obj.ot === 'string' ? obj.ot : typeof obj.ot === 'number' ? String(obj.ot) : '',
    note: typeof obj.note === 'string' ? obj.note : '',
  };
}

function normalizeShiftType(value: unknown): ShiftType {
  if (value === 'day' || value === 'night') return value;
  return '';
}

function normalizeMonthData(monthKey: string, value: unknown): MonthData {
  const obj = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;

  const rawDays = (obj.days && typeof obj.days === 'object' ? obj.days : {}) as Record<
    string,
    unknown
  >;
  const days: Record<string, DayEntry> = {};
  for (const [k, v] of Object.entries(rawDays)) {
    const entry = normalizeDayEntry(v);
    if (entry.present || entry.ot.trim() !== '' || entry.note.trim() !== '') {
      days[k] = entry;
    }
  }

  const rawWeeks = (
    obj.weekShifts && typeof obj.weekShifts === 'object' ? obj.weekShifts : {}
  ) as Record<string, unknown>;
  const weekShifts: Record<string, ShiftType> = {};
  for (const [k, v] of Object.entries(rawWeeks)) {
    const shift = normalizeShiftType(v);
    if (shift) {
      weekShifts[k] = shift;
    }
  }

  return {
    monthKey,
    days,
    weekShifts,
    baseSalary:
      typeof obj.baseSalary === 'string'
        ? obj.baseSalary
        : typeof obj.baseSalary === 'number'
        ? String(obj.baseSalary)
        : '',
    otRate:
      typeof obj.otRate === 'string'
        ? obj.otRate
        : typeof obj.otRate === 'number'
        ? String(obj.otRate)
        : '',
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

export function loadMonthData(monthKey: string, prefs?: AppPrefs): {
  data: MonthData;
  exists: boolean;
} {
  try {
    const raw = localStorage.getItem(`${MONTH_KEY_PREFIX}${monthKey}`);
    if (!raw) {
      return { data: createEmptyMonthData(monthKey, prefs), exists: false };
    }
    const parsed = JSON.parse(raw);
    return { data: normalizeMonthData(monthKey, parsed), exists: true };
  } catch {
    return { data: createEmptyMonthData(monthKey, prefs), exists: false };
  }
}

export function saveMonthData(data: MonthData): MonthData {
  const stamped: MonthData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(`${MONTH_KEY_PREFIX}${data.monthKey}`, JSON.stringify(stamped));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return stamped;
}

export function deleteMonthData(monthKey: string): void {
  try {
    localStorage.removeItem(`${MONTH_KEY_PREFIX}${monthKey}`);
  } catch {
    // Ignore errors
  }
}

export function listSavedMonths(): MonthData[] {
  const results: MonthData[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (!storageKey || !storageKey.startsWith(MONTH_KEY_PREFIX)) continue;
      const monthKey = storageKey.slice(MONTH_KEY_PREFIX.length);
      if (!MONTH_KEY_REGEX.test(monthKey)) continue;
      const raw = localStorage.getItem(storageKey);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      results.push(normalizeMonthData(monthKey, parsed));
    }
  } catch {
    // Return whatever was parsed
  }

  // Sort newest month first
  results.sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  return results;
}

export function buildBackupPayload(prefs: AppPrefs): BackupPayload {
  const saved = listSavedMonths();
  const months: Record<string, MonthData> = {};
  for (const m of saved) {
    months[m.monthKey] = m;
  }

  return {
    app: 'ShiftLedger',
    version: 1,
    exportedAt: new Date().toISOString(),
    prefs,
    months,
  };
}

export function downloadBackupJson(prefs: AppPrefs): number {
  const payload = buildBackupPayload(prefs);
  const count = Object.keys(payload.months).length;
  const dateTag = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `shiftledger-backup-${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return count;
}

export function importBackupJson(jsonText: string): {
  importedMonths: number;
  prefs: AppPrefs | null;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup format.');
  }

  const obj = parsed as Record<string, unknown>;
  const monthsSource =
    obj.months && typeof obj.months === 'object'
      ? (obj.months as Record<string, unknown>)
      : null;

  if (!monthsSource) {
    throw new Error('No monthly attendance records were found in this backup file.');
  }

  let importedMonths = 0;
  for (const [monthKey, rawMonth] of Object.entries(monthsSource)) {
    if (!MONTH_KEY_REGEX.test(monthKey)) continue;
    const normalized = normalizeMonthData(monthKey, rawMonth);
    saveMonthData(normalized);
    importedMonths += 1;
  }

  if (importedMonths === 0) {
    throw new Error('No valid months (YYYY-MM) found to import.');
  }

  let importedPrefs: AppPrefs | null = null;
  if (obj.prefs && typeof obj.prefs === 'object') {
    const p = obj.prefs as Record<string, unknown>;
    const current = loadPrefs();
    importedPrefs = {
      theme: p.theme === 'dark' || p.theme === 'light' ? p.theme : current.theme,
      currency: typeof p.currency === 'string' ? p.currency : current.currency,
      defaultBaseSalary:
        typeof p.defaultBaseSalary === 'string'
          ? p.defaultBaseSalary
          : current.defaultBaseSalary,
      defaultOtRate:
        typeof p.defaultOtRate === 'string' ? p.defaultOtRate : current.defaultOtRate,
    };
    savePrefs(importedPrefs);
  }

  return { importedMonths, prefs: importedPrefs };
}
