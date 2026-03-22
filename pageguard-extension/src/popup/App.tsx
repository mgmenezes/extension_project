import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ScanResult } from '../shared/types';
import type { RuntimeMessage } from '../shared/messages';
import { Dashboard } from './components/Dashboard';
import { FindingsList } from './components/FindingsList';
import { HistoryPanel } from './components/HistoryPanel';
import { ScanButton } from './components/ScanButton';
import { SettingsPanel } from './components/SettingsPanel';
import { settingsToScanConfig, useSettings } from './hooks/useSettings';
import { useScan } from './hooks/useScan';

export default function App() {
  const { settings, loading: settingsLoading, toggleCategory } = useSettings();
  const { status, result, error, scan, reset, setResult } = useScan();
  const [hlVisible, setHlVisible] = useState(true);
  const [historyTick, setHistoryTick] = useState(0);

  const config = useMemo(() => settingsToScanConfig(settings), [settings]);

  useEffect(() => {
    chrome.runtime.sendMessage({ type: 'GET_LAST_RESULT' } satisfies RuntimeMessage, (r: unknown) => {
      if (chrome.runtime.lastError) return;
      const msg = r as { type?: string; result?: ScanResult | null };
      if (msg?.type === 'LAST_RESULT' && msg.result) setResult(msg.result);
    });
  }, [setResult]);

  const onScan = useCallback(async () => {
    if (status === 'error') reset();
    await scan(config);
    setHistoryTick((t) => t + 1);
  }, [scan, config, status, reset]);

  const onToggleHighlights = useCallback(async () => {
    const next = !hlVisible;
    setHlVisible(next);
    await chrome.runtime.sendMessage({
      type: 'TOGGLE_HIGHLIGHTS',
      visible: next,
    } satisfies RuntimeMessage);
  }, [hlVisible]);

  const statusLabel =
    status === 'idle'
      ? 'Pronto'
      : status === 'scanning'
        ? 'Escaneando…'
        : status === 'done'
          ? 'Concluído'
          : 'Erro';

  return (
    <div className="flex min-h-[480px] flex-col gap-3 p-3">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-900">PageGuard</h1>
          <p className="text-xs text-slate-500">Detector local de PII (demonstração)</p>
        </div>
        <div
          className="rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600"
          role="status"
          aria-live="polite"
        >
          {statusLabel}
        </div>
      </header>

      <ScanButton
        status={status}
        onScan={onScan}
        disabled={settingsLoading || !settings?.enabledCategories.length}
      />

      {status === 'error' && error && (
        <div
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          role="alert"
        >
          {error}
        </div>
      )}

      <SettingsPanel settings={settings} onToggle={toggleCategory} disabled={status === 'scanning'} />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onToggleHighlights}
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Destaques na página: {hlVisible ? 'ON' : 'OFF'}
        </button>
      </div>

      <Dashboard result={result} />

      <section>
        <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Achados</h2>
        <FindingsList result={result} />
      </section>

      {result && (
        <p className="text-xs text-slate-400">
          Scan em {Math.round(result.durationMs)} ms · valores sempre mascarados aqui.
        </p>
      )}

      <HistoryPanel refreshKey={historyTick} />
    </div>
  );
}
