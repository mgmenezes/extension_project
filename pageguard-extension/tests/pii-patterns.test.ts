import { describe, expect, it } from 'vitest';
import { findMatchesInText } from '../src/utils/pii-patterns';
import type { PIICategory } from '../src/shared/types';

const all = new Set<PIICategory>(['email', 'ssn', 'credit-card', 'phone']);

describe('findMatchesInText', () => {
  it('detecta email', () => {
    const m = findMatchesInText('Contact: admin@company.com please', all);
    expect(m.some((x) => x.category === 'email')).toBe(true);
  });
  it('detecta ssn', () => {
    const m = findMatchesInText('SSN 123-45-6789 here', all);
    expect(m.some((x) => x.category === 'ssn')).toBe(true);
  });
  it('detecta cartão com Luhn', () => {
    const m = findMatchesInText('Card 4111111111111111 end', all);
    expect(m.some((x) => x.category === 'credit-card')).toBe(true);
  });
  it('filtra por categoria habilitada', () => {
    const onlyEmail = new Set<PIICategory>(['email']);
    const m = findMatchesInText('123-45-6789 and x@y.com', onlyEmail);
    expect(m.every((x) => x.category === 'email')).toBe(true);
  });
});
