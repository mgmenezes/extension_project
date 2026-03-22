import type { ScanResult } from '../../shared/types';
import { CATEGORY_LABELS } from '../../shared/messages';

export function FindingsList({ result }: { result: ScanResult | null }) {
  if (!result?.findings.length) {
    return (
      <p className="text-sm text-slate-500" role="status">
        Nenhum achado neste scan.
      </p>
    );
  }
  return (
    <ul className="max-h-40 space-y-2 overflow-y-auto pr-1 text-sm" aria-label="Lista de achados">
      {result.findings.map((f) => (
        <li
          key={f.id}
          className="rounded-md border border-slate-200 bg-white px-2 py-1.5 shadow-sm"
        >
          <div className="text-xs font-semibold text-slate-600">{CATEGORY_LABELS[f.category]}</div>
          <div className="font-mono text-slate-900">{f.maskedValue}</div>
          <div className="text-xs text-slate-500">{f.context}</div>
        </li>
      ))}
    </ul>
  );
}
