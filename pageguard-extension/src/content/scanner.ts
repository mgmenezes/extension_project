import type { PIICategory, SanitizedFinding, ScanConfig } from '../shared/types';
import { emptyCounts } from '../shared/types';
import { findMatchesInText } from '../utils/pii-patterns';
import { maskForCategory } from '../utils/mask';

export interface TextNodeMatch {
  node: Text;
  ranges: Array<{ start: number; end: number; category: PIICategory; raw: string }>;
}

function skipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return true;
  if (el.closest('script, style, noscript')) return true;
  return false;
}

export function collectTextNodes(root: Document | HTMLElement = document.body): Text[] {
  if (!root) return [];
  const out: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const t = node as Text;
      const parent = t.parentElement;
      if (skipElement(parent)) return NodeFilter.FILTER_REJECT;
      const text = t.textContent ?? '';
      if (!text.trim()) return NodeFilter.FILTER_REJECT;
      if (parent?.closest('textarea')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let n: Node | null;
  while ((n = walker.nextNode())) {
    out.push(n as Text);
  }
  return out;
}

function contextAround(text: string, start: number, end: number, pad = 24): string {
  const a = Math.max(0, start - pad);
  const b = Math.min(text.length, end + pad);
  let s = text.slice(a, b).replace(/\s+/g, ' ').trim();
  if (a > 0) s = '…' + s;
  if (b < text.length) s = s + '…';
  return s;
}

export function buildScanForDocument(config: ScanConfig): {
  findings: SanitizedFinding[];
  counts: Record<PIICategory, number>;
  nodeMatches: TextNodeMatch[];
} {
  const enabled = new Set(config.enabledCategories);
  const counts = emptyCounts();
  const findings: SanitizedFinding[] = [];
  const nodeMatches: TextNodeMatch[] = [];
  const nodes = collectTextNodes();

  for (const node of nodes) {
    const text = node.textContent ?? '';
    const rawMatches = findMatchesInText(text, enabled);
    if (rawMatches.length === 0) continue;
    const ranges = rawMatches.map((m) => ({
      start: m.index,
      end: m.index + m.value.length,
      category: m.category,
      raw: m.value,
    }));
    nodeMatches.push({ node, ranges });
    for (const m of rawMatches) {
      counts[m.category]++;
      findings.push({
        id: crypto.randomUUID(),
        category: m.category,
        maskedValue: maskForCategory(m.category, m.value),
        context: contextAround(text, m.index, m.index + m.value.length),
      });
    }
  }

  return { findings, counts, nodeMatches };
}
