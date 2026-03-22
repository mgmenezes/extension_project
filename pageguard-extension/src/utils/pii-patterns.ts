import type { PIICategory } from '../shared/types';
import { luhnCheck } from './luhn';

export interface PatternMatch {
  category: PIICategory;
  value: string;
  index: number;
}

export interface PatternDef {
  category: PIICategory;
  regex: RegExp;
  validate?: (value: string) => boolean;
}

/** Reset lastIndex se regex global */
function execAll(text: string, regex: RegExp): Array<{ match: string; index: number }> {
  const re = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`);
  const out: Array<{ match: string; index: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m[0].length === 0) {
      re.lastIndex++;
      continue;
    }
    out.push({ match: m[0], index: m.index });
    if (m.index === re.lastIndex) re.lastIndex++;
  }
  return out;
}

export const PATTERN_DEFS: PatternDef[] = [
  {
    category: 'email',
    regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  },
  {
    category: 'ssn',
    regex: /\b\d{3}-\d{2}-\d{4}\b/g,
  },
  {
    category: 'phone',
    regex: /\b(?:\+1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
  },
  {
    category: 'credit-card',
    regex: /\b(?:\d[ -]*?){13,19}\b/g,
    validate: (v) => luhnCheck(v),
  },
];

export function findMatchesInText(
  text: string,
  enabledCategories: Set<PIICategory>
): PatternMatch[] {
  const all: PatternMatch[] = [];
  for (const def of PATTERN_DEFS) {
    if (!enabledCategories.has(def.category)) continue;
    for (const { match, index } of execAll(text, def.regex)) {
      if (def.validate && !def.validate(match)) continue;
      all.push({ category: def.category, value: match, index });
    }
  }
  all.sort((a, b) => a.index - b.index || b.value.length - a.value.length);
  const kept: PatternMatch[] = [];
  let lastEnd = -1;
  for (const m of all) {
    const end = m.index + m.value.length;
    if (m.index < lastEnd) continue;
    kept.push(m);
    lastEnd = end;
  }
  return kept;
}
