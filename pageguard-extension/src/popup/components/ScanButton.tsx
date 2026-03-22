import type { ScanStatus } from '../hooks/useScan';

export function ScanButton({
  status,
  onScan,
  disabled,
}: {
  status: ScanStatus;
  onScan: () => void;
  disabled?: boolean;
}) {
  const busy = status === 'scanning';
  const label =
    status === 'scanning'
      ? 'Escaneando…'
      : status === 'error'
        ? 'Tentar novamente'
        : 'Escanear página';

  return (
    <button
      type="button"
      onClick={onScan}
      disabled={disabled || busy}
      className="w-full rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
      aria-busy={busy}
    >
      {label}
    </button>
  );
}
