import type { ScanConfig, ScanResult } from '../shared/types';
import type { RuntimeMessage, StartScanResponse } from '../shared/messages';
import { ERROR_CODES } from '../shared/messages';
import { appendHistory, getLastScanResult, totalFindings } from '../shared/storage';

chrome.runtime.onMessage.addListener(
  (message: RuntimeMessage, _sender, sendResponse: (r: unknown) => void) => {
    if (message.type === 'GET_LAST_RESULT') {
      void (async () => {
        const result = await getLastScanResult();
        sendResponse({ type: 'LAST_RESULT', result } satisfies RuntimeMessage);
      })();
      return true;
    }

    if (message.type === 'START_SCAN') {
      void (async () => {
        const out = await runScanOnActiveTab(message.config);
        sendResponse(out);
      })();
      return true;
    }

    if (message.type === 'TOGGLE_HIGHLIGHTS') {
      void (async () => {
        const tab = await getActiveTab();
        if (!tab?.id) {
          sendResponse({ ok: false });
          return;
        }
        try {
          await chrome.tabs.sendMessage(tab.id, {
            type: 'TOGGLE_HIGHLIGHTS',
            visible: message.visible,
          } satisfies RuntimeMessage);
          sendResponse({ ok: true });
        } catch {
          sendResponse({ ok: false });
        }
      })();
      return true;
    }

    return false;
  }
);

async function runScanOnActiveTab(config: ScanConfig): Promise<StartScanResponse> {
  const tab = await getActiveTab();
  if (!tab?.id || !tab.url) {
    return { ok: false, error: 'Nenhuma aba ativa encontrada.', code: ERROR_CODES.NO_TAB };
  }
  if (isRestrictedUrl(tab.url)) {
    return {
      ok: false,
      error: 'Esta página não pode ser analisada (URL restrita: chrome://, about:, etc.).',
      code: ERROR_CODES.RESTRICTED_PAGE,
    };
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content-script.js'],
    });
  } catch (e) {
    return {
      ok: false,
      error: `Não foi possível injetar o content script. ${e instanceof Error ? e.message : String(e)}`,
      code: ERROR_CODES.INJECT_FAILED,
    };
  }

  try {
    const resp = (await chrome.tabs.sendMessage(tab.id, {
      type: 'RUN_SCAN',
      config,
    } satisfies RuntimeMessage)) as
      | { ok: true; result: ScanResult }
      | { ok: false; error?: string };

    if (!resp || typeof resp !== 'object' || !('ok' in resp) || !resp.ok) {
      return {
        ok: false,
        error: (resp as { error?: string })?.error ?? 'Resposta inválida do content script.',
        code: ERROR_CODES.MESSAGE_FAILED,
      };
    }

    const { result } = resp;
    await appendHistory(result);
    const n = totalFindings(result);
    await chrome.action.setBadgeText({
      tabId: tab.id,
      text: n > 0 ? String(n) : '',
    });
    await chrome.action.setBadgeBackgroundColor({ color: '#5b21b6' });
    return { ok: true, result };
  } catch (e) {
    return {
      ok: false,
      error: `Falha ao comunicar com a página: ${e instanceof Error ? e.message : String(e)}`,
      code: ERROR_CODES.MESSAGE_FAILED,
    };
  }
}

function isRestrictedUrl(url: string): boolean {
  const u = url.toLowerCase().split(/[#?]/)[0] ?? url;
  return (
    u.startsWith('chrome://') ||
    u.startsWith('chrome-extension://') ||
    u.startsWith('edge://') ||
    u.startsWith('about:') ||
    u.startsWith('devtools:') ||
    u.startsWith('view-source:') ||
    u.startsWith('moz-extension://') ||
    u.startsWith('brave://') ||
    u.startsWith('opera://')
  );
}

async function getActiveTab(): Promise<chrome.tabs.Tab | undefined> {
  const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
  return t;
}
