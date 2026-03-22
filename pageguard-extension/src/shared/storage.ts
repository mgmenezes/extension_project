import { STORAGE_KEYS, HISTORY_LIMIT } from './constants';
import type { ScanResult, UserSettings } from './types';
import { ALL_CATEGORIES } from './types';

const DEFAULT_SETTINGS: UserSettings = {
  enabledCategories: [...ALL_CATEGORIES],
};

export async function getSettings(): Promise<UserSettings> {
  const data = await chrome.storage.local.get(STORAGE_KEYS.settings);
  const raw = data[STORAGE_KEYS.settings] as UserSettings | undefined;
  if (!raw || !Array.isArray(raw.enabledCategories)) {
    return { ...DEFAULT_SETTINGS };
  }
  const enabled = raw.enabledCategories.filter((c) => ALL_CATEGORIES.includes(c));
  return {
    enabledCategories: enabled.length ? enabled : [...ALL_CATEGORIES],
  };
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.settings]: settings });
}

export async function getHistory(): Promise<ScanResult[]> {
  const data = await chrome.storage.local.get(STORAGE_KEYS.history);
  const list = data[STORAGE_KEYS.history] as ScanResult[] | undefined;
  return Array.isArray(list) ? list : [];
}

/** Persiste scan sem valores brutos (já deve vir sanitizado do CS) */
export async function appendHistory(result: ScanResult): Promise<void> {
  const prev = await getHistory();
  const next = [result, ...prev].slice(0, HISTORY_LIMIT);
  await chrome.storage.local.set({ [STORAGE_KEYS.history]: next });
}

export async function getLastScanResult(): Promise<ScanResult | null> {
  const h = await getHistory();
  return h[0] ?? null;
}

/** Para badge / estado inicial */
export function totalFindings(result: ScanResult | null): number {
  if (!result) return 0;
  return Object.values(result.counts).reduce((a, b) => a + b, 0);
}

