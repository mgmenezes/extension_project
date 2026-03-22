import { useCallback, useEffect, useState } from 'react';
import type { ScanResult } from '../../shared/types';
import { getHistory } from '../../shared/storage';
import { totalFindings } from '../../shared/storage';

function formatDate(ts: number) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(ts));
  } catch {
    return String(ts);
  }
}

export function HistoryPanel({ refreshKey }: { refreshKey: number }) {
  const [history, setHistory] = useState<ScanResult[]>([]);

  const load = useCallback(async () => {
    setHistory(await getHistory());
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pageguard-history-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!history.length) {
    return (
      <section className="rounded-lg border border-dashed border-slate-200 bg-white p-3 text-sm text-slate-500">
        Nenhum histórico ainda. Execute um scan.
      </section>
    );
  }

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Histórico</h2>
        <button
          type="button"
          onClick={exportJson}
          className="text-xs font-medium text-violet-700 hover:underline"
        >
          Exportar JSON
        </button>
      </div>
      <ul className="max-h-32 space-y-1 overflow-y-auto text-xs">
        {history.map((h, i) => (
          <li key={`${h.timestamp}-${i}`} className="truncate rounded border border-slate-100 bg-white px-2 py-1">
            <span className="font-medium text-slate-700">{totalFindings(h)} achados</span>
            <span className="text-slate-400"> · </span>
            <span className="text-slate-500">{formatDate(h.timestamp)}</span>
            <div className="truncate text-slate-400" title={h.url}>
              {h.url}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
