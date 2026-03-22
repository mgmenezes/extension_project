import type { ScanConfig, ScanResult } from '../shared/types';
import { mergeCountsIntoEmpty } from '../shared/types';
import type { RuntimeMessage } from '../shared/messages';
import { FLOAT_BTN_ID } from '../shared/constants';
import { buildScanForDocument } from './scanner';
import {
  applyHighlights,
  clearHighlightsFromDom,
  getHighlightsVisible,
  injectHighlightStyles,
  setHighlightsVisible,
} from './highlighter';

declare global {
  interface Window {
    __PAGEGUARD_CS_INIT__?: boolean;
  }
}

(function initPageGuardContentScript() {
  if (window.__PAGEGUARD_CS_INIT__) return;
  window.__PAGEGUARD_CS_INIT__ = true;

  injectHighlightStyles();
  createFloatingToggle();

  chrome.runtime.onMessage.addListener(
    (message: RuntimeMessage, _sender, sendResponse: (r: unknown) => void) => {
      if (message.type === 'RUN_SCAN') {
        const cfg = message.config as ScanConfig;
        queueMicrotask(() => {
          try {
            const t0 = performance.now();
            clearHighlightsFromDom();
            const { findings, counts, nodeMatches } = buildScanForDocument(cfg);
            applyHighlights(nodeMatches);
            const result: ScanResult = mergeCountsIntoEmpty({
              url: location.href,
              timestamp: Date.now(),
              durationMs: Math.round(performance.now() - t0),
              findings,
              counts,
            });
            sendResponse({ ok: true, result });
          } catch (e) {
            sendResponse({ ok: false, error: e instanceof Error ? e.message : String(e) });
          }
        });
        return true;
      }
      if (message.type === 'TOGGLE_HIGHLIGHTS') {
        setHighlightsVisible(message.visible);
        syncFloatButtonLabel();
        sendResponse({ ok: true });
        return true;
      }
      if (message.type === 'PING') {
        sendResponse({ ok: true });
        return true;
      }
      return false;
    }
  );
})();

function createFloatingToggle(): void {
  if (document.getElementById(FLOAT_BTN_ID)) return;
  const btn = document.createElement('button');
  btn.id = FLOAT_BTN_ID;
  btn.type = 'button';
  btn.textContent = 'PageGuard';
  btn.setAttribute('aria-label', 'Alternar destaques PageGuard');
  Object.assign(btn.style, {
    position: 'fixed',
    zIndex: '2147483646',
    bottom: '16px',
    right: '16px',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(15,23,42,0.15)',
    background: 'rgba(255,255,255,0.95)',
    color: '#0f172a',
    font: '600 12px system-ui, sans-serif',
    boxShadow: '0 4px 16px rgba(15,23,42,0.12)',
    cursor: 'pointer',
  } as CSSStyleDeclaration);
  btn.addEventListener('click', () => {
    const next = !getHighlightsVisible();
    setHighlightsVisible(next);
    syncFloatButtonLabel();
  });
  syncFloatButtonLabel(btn);
  document.documentElement.appendChild(btn);
}

function syncFloatButtonLabel(el: HTMLButtonElement = getFloatBtn()): void {
  if (!el) return;
  const on = getHighlightsVisible();
  el.textContent = on ? 'PageGuard: ON' : 'PageGuard: OFF';
}

function getFloatBtn(): HTMLButtonElement | null {
  return document.getElementById(FLOAT_BTN_ID) as HTMLButtonElement | null;
}
