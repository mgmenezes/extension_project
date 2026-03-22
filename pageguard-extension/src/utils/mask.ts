import type { PIICategory } from '../shared/types';

export function maskEmail(value: string): string {
  const at = value.indexOf('@');
  if (at <= 0) return '•••@•••';
  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  const showLocal = local.slice(0, 2);
  const showDom = domain.split('.').pop() ?? '';
  return `${showLocal}•••@${domain.slice(0, 1)}•••.${showDom}`;
}

export function maskSsn(value: string): string {
  const d = value.replace(/\D/g, '');
  if (d.length !== 9) return '•••-••-••••';
  return `${d.slice(0, 3)}-••-${d.slice(5)}`;
}

export function maskPhone(value: string): string {
  const d = value.replace(/\D/g, '');
  if (d.length < 10) return '(•••) •••-••••';
  return `(•••) •••-${d.slice(-4)}`;
}

export function maskCreditCard(value: string): string {
  const d = value.replace(/\D/g, '');
  if (d.length < 4) return '••••';
  return `${d.slice(0, 3)}•••••••${d.slice(-4)}`;
}

export function maskForCategory(category: PIICategory, raw: string): string {
  switch (category) {
    case 'email':
      return maskEmail(raw);
    case 'ssn':
      return maskSsn(raw);
    case 'credit-card':
      return maskCreditCard(raw);
    case 'phone':
      return maskPhone(raw);
    default:
      return '•••';
  }
}
