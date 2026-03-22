export type PIICategory = 'email' | 'ssn' | 'credit-card' | 'phone';

export interface SanitizedFinding {
  id: string;
  category: PIICategory;
  maskedValue: string;
  /** Trecho ao redor para contexto (sem valor completo) */
  context: string;
}

export interface ScanResult {
  url: string;
  timestamp: number;
  durationMs: number;
  findings: SanitizedFinding[];
  counts: Record<PIICategory, number>;
}

export interface ScanConfig {
  enabledCategories: PIICategory[];
}

export interface UserSettings {
  enabledCategories: PIICategory[];
}

export const ALL_CATEGORIES: PIICategory[] = ['email', 'ssn', 'credit-card', 'phone'];

export function emptyCounts(): Record<PIICategory, number> {
  return {
    email: 0,
    ssn: 0,
    'credit-card': 0,
    phone: 0,
  };
}

export function mergeCountsIntoEmpty(result: ScanResult): ScanResult {
  return {
    ...result,
    counts: { ...emptyCounts(), ...result.counts },
  };
}
