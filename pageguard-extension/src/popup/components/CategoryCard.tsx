import type { PIICategory } from '../../shared/types';
import { CATEGORY_LABELS } from '../../shared/messages';

const color: Record<PIICategory, string> = {
  email: 'border-blue-200 bg-blue-50 text-blue-900',
  ssn: 'border-red-200 bg-red-50 text-red-900',
  'credit-card': 'border-violet-200 bg-violet-50 text-violet-900',
  phone: 'border-emerald-200 bg-emerald-50 text-emerald-900',
};

export function CategoryCard({ category, count }: { category: PIICategory; count: number }) {
  return (
    <div
      className={`rounded-lg border px-3 py-2 text-sm font-medium ${color[category]}`}
      role="status"
      aria-label={`${CATEGORY_LABELS[category]}: ${count}`}
    >
      <div className="text-xs opacity-80">{CATEGORY_LABELS[category]}</div>
      <div className="text-xl tabular-nums">{count}</div>
    </div>
  );
}
