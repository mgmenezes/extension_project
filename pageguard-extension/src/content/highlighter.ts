import type { PIICategory } from '../shared/types';
import { HIGHLIGHT_STYLE_ID, MARK_CLASS_PREFIX } from '../shared/constants';
import type { TextNodeMatch } from './scanner';
import { INJECTED_HIGHLIGHT_CSS } from './injected-css';

let highlightsVisible = true;

export function injectHighlightStyles(): void {
  if (document.getElementById(HIGHLIGHT_STYLE_ID)) return;
  const el = document.createElement('style');
  el.id = HIGHLIGHT_STYLE_ID;
  el.textContent = INJECTED_HIGHLIGHT_CSS;
  (document.head || document.documentElement).appendChild(el);
}

export function removeHighlightStyles(): void {
  document.getElementById(HIGHLIGHT_STYLE_ID)?.remove();
}

export function applyHighlights(nodeMatches: TextNodeMatch[]): void {
  injectHighlightStyles();
  for (const { node, ranges } of nodeMatches) {
    if (!node.isConnected) continue;
    applyHighlightsToTextNode(node, ranges);
  }
}

function applyHighlightsToTextNode(
  textNode: Text,
  ranges: Array<{ start: number; end: number; category: PIICategory }>
): void {
  const text = textNode.textContent ?? '';
  if (!ranges.length) return;
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const merged: typeof sorted = [];
  for (const r of sorted) {
    const last = merged[merged.length - 1];
    if (last && r.start < last.end) continue;
    merged.push(r);
  }
  const frag = document.createDocumentFragment();
  let last = 0;
  for (const m of merged) {
    if (m.start > last) frag.appendChild(document.createTextNode(text.slice(last, m.start)));
    const mark = document.createElement('mark');
    mark.className = `${MARK_CLASS_PREFIX} ${MARK_CLASS_PREFIX}--${m.category}`;
    mark.setAttribute('data-pg-category', m.category);
    mark.setAttribute('role', 'mark');
    mark.textContent = text.slice(m.start, m.end);
    frag.appendChild(mark);
    last = m.end;
  }
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  textNode.parentNode?.replaceChild(frag, textNode);
}

export function clearHighlightsFromDom(): void {
  const sel = `mark.${MARK_CLASS_PREFIX}`;
  document.querySelectorAll(sel).forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(mark.textContent ?? ''), mark);
  });
  document.body?.normalize();
}

export function setHighlightsVisible(visible: boolean): void {
  highlightsVisible = visible;
  document.documentElement.classList.toggle('pageguard-hl-hidden', !visible);
}

export function getHighlightsVisible(): boolean {
  return highlightsVisible;
}
