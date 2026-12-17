// Trace model: derived links, coverage, search, export. No DOM.
import { CHAPTERS, NODES, MathNode, REFS } from './content';
import { L } from './i18n';

export const byId = new Map<string, MathNode>(NODES.map((n) => [n.id, n]));

export function validate(): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  const chs = new Set(CHAPTERS.map((c) => c.id));
  for (const n of NODES) {
    if (ids.has(n.id)) errs.push(`duplicate id ${n.id}`);
    ids.add(n.id);
    if (!chs.has(n.ch)) errs.push(`${n.id}: unknown chapter ${n.ch}`);
    for (const d of n.deps ?? []) if (!byId.has(d)) errs.push(`${n.id}: unknown dep ${d}`);
    for (const c of n.cites ?? []) if (!REFS[String(c.r)]) errs.push(`${n.id}: unknown ref ${c.r}`);
  }
  return errs;
}

export const usedBy = new Map<string, string[]>();
for (const n of NODES) for (const d of n.deps ?? []) {
  if (!usedBy.has(d)) usedBy.set(d, []);
  usedBy.get(d)!.push(n.id);
}

function closure(id: string, next: (x: string) => string[]): Set<string> {
  const seen = new Set<string>();
  const stack = [...next(id)];
  while (stack.length) {
    const x = stack.pop()!;
    if (seen.has(x) || x === id) continue;
    seen.add(x);
    stack.push(...next(x));
  }
  return seen;
}
export const ancestors = (id: string) => closure(id, (x) => byId.get(x)?.deps ?? []);
export const descendants = (id: string) => closure(id, (x) => usedBy.get(x) ?? []);

/** Longest-path depth from leaves (nodes with no deps) — used for layered trace layout. */
export function depthOf(): Map<string, number> {
  const memo = new Map<string, number>();
  const visiting = new Set<string>();
  const f = (id: string): number => {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return 0; // cycle guard
    visiting.add(id);
    const ds = byId.get(id)?.deps ?? [];
    const v = ds.length ? 1 + Math.max(...ds.map(f)) : 0;
    visiting.delete(id);
    memo.set(id, v);
    return v;
  };
  NODES.forEach((n) => f(n.id));
  return memo;
}

export function findCycles(): string[][] {
  const cycles: string[][] = [];
  const color = new Map<string, number>();
  const path: string[] = [];
  const dfs = (id: string) => {
    color.set(id, 1); path.push(id);
    for (const d of byId.get(id)?.deps ?? []) {
      if (color.get(d) === 1) cycles.push(path.slice(path.indexOf(d)).concat(d));
      else if (!color.get(d)) dfs(d);
    }
    path.pop(); color.set(id, 2);
  };
  NODES.forEach((n) => { if (!color.get(n.id)) dfs(n.id); });
  return cycles;
}

/** Coverage: claims (theorem/equation/definition) and the examples/demos that exercise them (direct or 1 hop). */
export const CLAIM_KINDS = new Set(['theorem', 'equation', 'definition']);
export function coverage(): { claim: MathNode; tests: MathNode[] }[] {
  return NODES.filter((n) => CLAIM_KINDS.has(n.kind)).map((claim) => {
    const tests = NODES.filter((t) => (t.kind === 'example' || t.kind === 'demo' || !!t.demo || !!t.py) && t.id !== claim.id && ((t.deps ?? []).includes(claim.id)));
    const self = claim.demo || claim.py ? [claim] : [];
    return { claim, tests: [...self, ...tests] };
  });
}

// ---------- search ----------
export function plain(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\\[a-zA-Z]+/g, ' ').replace(/[${}^_]/g, ' ').replace(/\s+/g, ' ').trim();
}
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const INDEX = NODES.map((n) => { const it = L(n, 'it'); return { n, title: norm(`${n.title} ${it.title}`), text: norm(`${n.id} ${n.sec} ${plain(n.idea ?? '')} ${plain(n.why ?? '')} ${plain(n.analogy ?? '')} ${plain(n.body)} ${plain(it.idea ?? '')} ${plain(it.why ?? '')} ${plain(it.analogy ?? '')} ${it.bodyLocal ? plain(it.body) : ''} ${n.lean?.path ?? ''}`) }; });
export function search(q: string, limit = 20): { node: MathNode; score: number; snippet: string }[] {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const out: { node: MathNode; score: number; snippet: string }[] = [];
  for (const e of INDEX) {
    let score = 0;
    let ok = true;
    for (const t of terms) {
      const inT = e.title.includes(t), inB = e.text.includes(t);
      if (!inT && !inB) { ok = false; break; }
      score += (inT ? 5 : 0) + (inB ? 1 : 0);
    }
    if (!ok) continue;
    const ln = L(e.n); const p = plain((ln.idea ?? '') + ' ' + ln.body);
    const at = norm(p).indexOf(terms[0]);
    const snippet = at >= 0 ? (at > 40 ? '…' : '') + p.slice(Math.max(0, at - 40), at + 80) + '…' : p.slice(0, 110) + '…';
    out.push({ node: e.n, score, snippet });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

// ---------- export ----------
export function citeText(n: MathNode): string {
  return (n.cites ?? []).map((c) => `[${REFS[String(c.r)]?.short ?? c.r}${c.loc ? ', ' + c.loc : ''}]`).join(' ');
}
export function toMarkdown(n: MathNode): string {
  const ln = L(n);
  const md = ln.body
    .replace(/<li>/g, '\n- ').replace(/<\/p>\s*<p>/g, '\n\n').replace(/<br\s*\/?>/g, '\n')
    .replace(/<tr>/g, '\n| ').replace(/<\/t[dh]>/g, ' |').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const meta = [`*${n.kind}* · Eto ${n.sec}${n.page ? ', p. ' + n.page : ''}`, citeText(n), n.lean ? `Lean: \`${n.lean.path}\` (class ${n.lean.cls ?? '?'})` : '', n.status ? `Status: ${n.status}` : '']
    .filter(Boolean).join('  \n');
  const intu = [ln.idea ? `**💡** ${ln.idea.replace(/<[^>]+>/g, '')}` : '', ln.why ? `**→** ${ln.why}` : '', ln.analogy ? `**≈** ${ln.analogy}` : ''].filter(Boolean).join('\n\n');
  return `### ${ln.title}  \`${n.id}\`\n\n${intu ? intu + '\n\n' : ''}${md}\n\n${meta}`;
}
const HEADER = `import sympy as sp, math, warnings\nwarnings.filterwarnings("ignore", category=DeprecationWarning)\ntry:\n    import numpy as np\nexcept ImportError:\n    pass\n`;
export function toPython(nodes: MathNode[]): string {
  const parts = [`# Arithmetic Tensor Geometry Lab — exported checks\n# Source: Eto, "Reading OpenAI's proof of the extended Riemann hypothesis"\n${HEADER}`];
  for (const n of nodes) if (n.py) parts.push(`\n# ${'='.repeat(70)}\n# [${n.id}] ${n.title}  (Eto ${n.sec})\n# ${'='.repeat(70)}\ndef check_${n.id.replace(/[^a-z0-9]/gi, '_')}():\n${n.py.split('\n').map((l) => '    ' + l).join('\n')}\n\ncheck_${n.id.replace(/[^a-z0-9]/gi, '_')}()\n`);
  return parts.join('');
}
export function toNotebook(nodes: MathNode[], title: string): string {
  const lines = (s: string) => s.split('\n').map((l, i, a) => (i < a.length - 1 ? l + '\n' : l));
  const cells: unknown[] = [
    { cell_type: 'markdown', metadata: {}, source: lines(`# ${title}\nExported from the Arithmetic Tensor Geometry Lab. Math in $…$ renders in Jupyter.`) },
    { cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: lines(HEADER) },
  ];
  for (const n of nodes) {
    cells.push({ cell_type: 'markdown', metadata: {}, source: lines(toMarkdown(n)) });
    if (n.py) cells.push({ cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: lines(n.py) });
  }
  return JSON.stringify({ cells, metadata: { kernelspec: { name: 'python3', display_name: 'Python 3', language: 'python' }, language_info: { name: 'python' } }, nbformat: 4, nbformat_minor: 5 }, null, 1);
}
export function jupyterLiteUrl(code: string): string {
  return 'https://jupyterlite.github.io/demo/repl/index.html?kernel=python&toolbar=1&code=' + encodeURIComponent(code);
}

// ---------- reading path ----------
export function readingPath(): MathNode[] {
  const order = new Map(CHAPTERS.map((c, i) => [c.id, i]));
  return [...NODES].sort((a, b) => (order.get(a.ch)! - order.get(b.ch)!) || (NODES.indexOf(a) - NODES.indexOf(b)));
}
