import { useCallback, useState } from 'react';
import type { ScanConfig, ScanResult } from '../../shared/types';
import type { StartScanResponse } from '../../shared/messages';

export type ScanStatus = 'idle' | 'scanning' | 'done' | 'error';

export function useScan() {
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scan = useCallback(async (config: ScanConfig) => {
    setStatus('scanning');
    setError(null);
    const res = (await chrome.runtime.sendMessage({
      type: 'START_SCAN',
      config,
    })) as StartScanResponse;

    if (res.ok) {
      setResult(res.result);
      setStatus('done');
    } else {
      setError(res.error ?? 'Erro desconhecido');
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setError(null);
  }, []);

  return { status, result, error, scan, reset, setResult };
}
