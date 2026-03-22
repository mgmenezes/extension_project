import { describe, expect, it } from 'vitest';
import { luhnCheck } from '../src/utils/luhn';

describe('luhnCheck', () => {
  it('aceita número válido Visa test', () => {
    expect(luhnCheck('4111111111111111')).toBe(true);
  });
  it('rejeita número inválido', () => {
    expect(luhnCheck('4111111111111112')).toBe(false);
  });
  it('aceita com espaços', () => {
    expect(luhnCheck('5555 5555 5555 4444')).toBe(true);
  });
});
