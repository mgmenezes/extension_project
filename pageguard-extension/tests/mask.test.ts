import { describe, expect, it } from 'vitest';
import { maskCreditCard, maskEmail, maskForCategory, maskPhone, maskSsn } from '../src/utils/mask';

describe('mask', () => {
  it('mascara email', () => {
    expect(maskEmail('user@example.com')).toMatch(/^us/);
    expect(maskEmail('user@example.com')).toContain('@');
  });
  it('mascara ssn', () => {
    expect(maskSsn('123-45-6789')).toContain('6789');
    expect(maskSsn('123-45-6789')).toContain('••');
  });
  it('mascara telefone', () => {
    expect(maskPhone('(555) 123-4567')).toContain('4567');
  });
  it('mascara cartão', () => {
    expect(maskCreditCard('4111111111111111')).toContain('111');
  });
  it('maskForCategory delega', () => {
    expect(maskForCategory('email', 'a@b.co')).toBeTruthy();
  });
});
