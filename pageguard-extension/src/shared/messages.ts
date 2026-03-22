import type { PIICategory, ScanConfig, ScanResult } from './types';

export type RuntimeMessage =
  | { type: 'START_SCAN'; config: ScanConfig }
  | { type: 'RUN_SCAN'; config: ScanConfig }
  | { type: 'SCAN_COMPLETE'; result: ScanResult }
  | { type: 'SCAN_ERROR'; error: string; code?: string }
  | { type: 'TOGGLE_HIGHLIGHTS'; visible: boolean }
  | { type: 'GET_LAST_RESULT' }
  | { type: 'LAST_RESULT'; result: ScanResult | null }
  | { type: 'PING' };

export type StartScanResponse =
  | { ok: true; result: ScanResult }
  | { ok: false; error: string; code?: string };

export function isRuntimeMessage(x: unknown): x is RuntimeMessage {
  return typeof x === 'object' && x !== null && 'type' in x && typeof (x as { type: string }).type === 'string';
}

export const ERROR_CODES = {
  NO_TAB: 'NO_TAB',
  RESTRICTED_PAGE: 'RESTRICTED_PAGE',
  INJECT_FAILED: 'INJECT_FAILED',
  MESSAGE_FAILED: 'MESSAGE_FAILED',
  TIMEOUT: 'TIMEOUT',
} as const;

export type CategoryLabelKey = PIICategory;

export const CATEGORY_LABELS: Record<PIICategory, string> = {
  email: 'E-mail',
  ssn: 'SSN (US)',
  'credit-card': 'Cartão',
  phone: 'Telefone (US)',
};
