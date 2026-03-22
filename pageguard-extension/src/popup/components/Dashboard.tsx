import type { PIICategory, ScanResult } from '../../shared/types';
import { ALL_CATEGORIES, emptyCounts } from '../../shared/types';
import { CategoryCard } from './CategoryCard';

export function Dashboard({ result }: { result: ScanResult | null }) {
  const counts = result ? { ...emptyCounts(), ...result.counts } : emptyCounts();
  return (
    <section className="grid grid-cols-2 gap-2" aria-label="Resumo por categoria">
      {ALL_CATEGORIES.map((c: PIICategory) => (
        <CategoryCard key={c} category={c} count={counts[c]} />
      ))}
    </section>
  );
}
