import { CHAPTERS, NODES, REFS, MathNode, Kind } from './content';
import * as T from './model';
import { DEMOS } from './demos';
import { decodeBase64Text } from './payload';

// ---------------- state & persistence ----------------
type View = 'read' | 'trace' | 'matrix' | 'bookmarks' | 'refs';
interface Saved { bm: string[]; done: string[]; notes: Record<string, string>; last?: string; theme?: string }
const KEY = 'atg-lab-v1';
function load(): Saved {
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { bm: s.bm ?? [], done: s.done ?? [], notes: s.notes ?? {}, last: s.last, theme: s.theme }; }
  catch { return { bm: [], done: [], notes: {} }; }
}
const saved = load();
const bm = new Set(saved.bm), done = new Set(saved.done);
function persist() { try { localStorage.setItem(KEY, JSON.stringify({ bm: [...bm], done: [...done], notes: saved.notes, last: saved.last, theme: saved.theme })); } catch { /* storage unavailable: keep in memory */ } }

const st: { view: View; ch: string; node: string | null } = { view: 'read', ch: CHAPTERS[0].id, node: null };

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const KABBR: Record<Kind, string> = { goal: 'GOAL', concept: 'CON', definition: 'DEF', theorem: 'THM', equation: 'EQ', example: 'EX', demo: 'DEMO', remark: 'REM' };

function toast(msg: string) { const t = $('toast'); t.textContent = msg; t.style.opacity = '1'; setTimeout(() => (t.style.opacity = '0'), 1600); }

// ---------------- KaTeX (deferred payload hydration) ----------------
type RMI = (el: HTMLElement, o: object) => void;
let katexReady = false;
const pending = new Set<HTMLElement>();
function tex(el: HTMLElement) {
  if (!katexReady) { pending.add(el); return; }
  const rmi = (window as unknown as { renderMathInElement?: RMI }).renderMathInElement;
  rmi?.(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, strict: false });
}
async function hydrateKatex() {
  const el = document.getElementById('katex-payload');
  const raw = el?.textContent?.trim();
  if (!raw || raw.startsWith('__')) return;
  const { css, js, ar } = JSON.parse(decodeBase64Text(raw)) as { css: string; js: string; ar: string };
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);
  for (const code of [js, ar]) {
    await new Promise<void>((res) => {
      const s = document.createElement('script');
      s.src = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      s.onload = () => res(); s.onerror = () => res();
      document.head.append(s);
    });
  }
  katexReady = true;
  pending.forEach((e) => tex(e)); pending.clear();
}

// ---------------- routing ----------------
// Plain #name routing (artifact frames only pass plain names): #<nodeId>, #trace-<nodeId>, #c3, #matrix, #bookmarks, #refs
function setHash() {
  let h = '';
  if (st.view === 'trace') h = 'trace-' + (st.node ?? 'goal-erh');
  else if (st.view !== 'read') h = st.view;
  else h = st.node ?? st.ch;
  if (location.hash.slice(1) !== h) history.replaceState(null, '', '#' + h);
}
function readHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) { if (saved.last && T.byId.has(saved.last)) { st.node = saved.last; st.ch = T.byId.get(saved.last)!.ch; } return; }
  if (h === 'matrix' || h === 'bookmarks' || h === 'refs') { st.view = h; return; }
  if (h.startsWith('trace-') && T.byId.has(h.slice(6))) { st.view = 'trace'; st.node = h.slice(6); st.ch = T.byId.get(st.node)!.ch; return; }
  if (T.byId.has(h)) { st.view = 'read'; st.node = h; st.ch = T.byId.get(h)!.ch; return; }
  if (CHAPTERS.some((x) => x.id === h)) { st.view = 'read'; st.ch = h; st.node = null; }
}

export function go(id: string, view: View = 'read') {
  const n = T.byId.get(id); if (!n) return;
  st.view = view; st.ch = n.ch; st.node = id; saved.last = id; persist();
  document.body.classList.remove('tocopen');
  render();
  if (view === 'read') requestAnimationFrame(() => { const el = document.getElementById('n-' + id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1500); } });
}

// ---------------- header ----------------
function renderViews() {
  const vs: [View, string][] = [['read', 'Read'], ['trace', 'Trace'], ['matrix', 'Matrix'], ['bookmarks', `★ ${bm.size}`], ['refs', 'Refs']];
  $('views').innerHTML = vs.map(([v, l]) => `<button class="btn ${st.view === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('');
  $('views').querySelectorAll('button').forEach((b) => (b.onclick = () => { st.view = (b as HTMLElement).dataset.v as View; render(); window.scrollTo(0, 0); }));
}

function renderToc() {
  const prog = (ch: string) => { const ns = NODES.filter((n) => n.ch === ch); return `${ns.filter((n) => done.has(n.id)).length}/${ns.length}`; };
  let html = '<div class="tocsec">Reading path</div>';
  for (const c of CHAPTERS) {
    html += `<div class="ch ${c.id === st.ch ? 'cur' : ''}" data-ch="${c.id}"><span>${esc(c.title)}</span><span class="prog">${prog(c.id)}</span></div><div class="nodes">`;
    for (const n of NODES.filter((x) => x.ch === c.id))
      html += `<div class="nd ${done.has(n.id) ? 'done' : ''}" data-id="${n.id}"><span class="kb" style="background:var(--k-${n.kind})">${KABBR[n.kind]}</span><span class="t">${bm.has(n.id) ? '★ ' : ''}${esc(n.title)}</span></div>`;
    html += '</div>';
  }
  if (bm.size) {
    html += '<div class="tocsec">Bookmarks</div>';
    for (const id of bm) { const n = T.byId.get(id); if (n) html += `<div class="nd" data-id="${id}"><span class="kb" style="background:var(--k-${n.kind})">${KABBR[n.kind]}</span><span class="t">${esc(n.title)}</span></div>`; }
  }
  const toc = $('toc'); toc.innerHTML = html;
  toc.querySelectorAll('.ch').forEach((e) => ((e as HTMLElement).onclick = () => { st.ch = (e as HTMLElement).dataset.ch!; st.node = null; st.view = 'read'; document.body.classList.remove('tocopen'); render(); window.scrollTo(0, 0); }));
  toc.querySelectorAll('.nd').forEach((e) => ((e as HTMLElement).onclick = () => go((e as HTMLElement).dataset.id!)));
}

// ---------------- cards ----------------
function chip(id: string): string {
  const n = T.byId.get(id); if (!n) return '';
  return `<span class="chip" data-go="${id}" title="${esc(n.title)}"><i style="color:var(--k-${n.kind})">${KABBR[n.kind]}</i>${esc(n.title.length > 38 ? n.title.slice(0, 36) + '…' : n.title)}</span>`;
}
function citeChips(n: MathNode) {
  return (n.cites ?? []).map((c) => `<span class="chip" data-ref="${c.r}" title="${esc(REFS[String(c.r)]?.full ?? '')}">[${esc(REFS[String(c.r)]?.short ?? String(c.r))}${c.loc ? ', ' + esc(c.loc) : ''}]</span>`).join('');
}
function cardHtml(n: MathNode): string {
  const ub = T.usedBy.get(n.id) ?? [];
  return `<article class="card" id="n-${n.id}" style="--kc:var(--k-${n.kind})">
    <div class="top"><span class="k k-${n.kind}">${n.kind}</span><h3>${esc(n.title)}</h3>
      <div class="acts"><button data-bm="${n.id}" class="${bm.has(n.id) ? 'on' : ''}" title="Bookmark">${bm.has(n.id) ? '★' : '☆'}</button>
      <button data-done="${n.id}" class="${done.has(n.id) ? 'done' : ''}" title="Mark as understood">${done.has(n.id) ? '☑' : '☐'}</button>
      <button data-trace="${n.id}" title="Open in trace view">⌥</button><button data-link="${n.id}" title="Copy link">🔗</button></div></div>
    <div class="meta"><code>${n.id}</code> · Eto ${esc(n.sec)}${n.page ? `, p. ${n.page}` : ''}</div>
    <div class="body">${n.body}</div>
    ${n.demo ? `<div class="demo" data-demo="${n.demo}"><div class="ph">Interactive demo loads when visible…</div></div>` : ''}
    ${n.py ? `<details class="py"><summary>Python / SymPy check</summary><pre><code>${esc(n.py)}</code></pre>
      <div class="bar"><button class="btn" data-copy="${n.id}">Copy</button><button class="btn" data-dl="${n.id}">Download .py</button><button class="btn" data-run="${n.id}">Run here (Pyodide)</button><a class="btn" href="${esc(T.jupyterLiteUrl(n.py))}" target="_blank" rel="noopener">JupyterLite ↗</a></div><pre class="out" hidden></pre></details>` : ''}
    <div class="links">
      ${(n.deps ?? []).length ? `<div><span class="lab">depends on</span>${(n.deps ?? []).map(chip).join('')}</div>` : ''}
      ${ub.length ? `<div><span class="lab">used by</span>${ub.map(chip).join('')}</div>` : ''}
      ${(n.cites ?? []).length ? `<div><span class="lab">cites</span>${citeChips(n)}</div>` : ''}
      ${n.lean ? `<div class="lean">Lean: ${esc(n.lean.path)}${n.lean.cls ? ` · class ${esc(n.lean.cls)}` : ''}</div>` : ''}
      ${n.status ? `<div class="status">✔ ${esc(n.status)}</div>` : ''}
    </div>
    ${bm.has(n.id) ? `<textarea class="note" data-note="${n.id}" placeholder="Your notes on this node (saved locally)…">${esc(saved.notes[n.id] ?? '')}</textarea>` : ''}
  </article>`;
}

let demoObserver: IntersectionObserver | null = null;
function wire(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-go]').forEach((e) => (e.onclick = () => go(e.dataset.go!, st.view === 'trace' ? 'trace' : 'read')));
  root.querySelectorAll<HTMLElement>('[data-ref]').forEach((e) => (e.onclick = () => { st.view = 'refs'; render(); requestAnimationFrame(() => document.getElementById('ref-' + e.dataset.ref)?.scrollIntoView({ block: 'center' })); }));
  root.querySelectorAll<HTMLElement>('[data-bm]').forEach((e) => (e.onclick = () => { const id = e.dataset.bm!; bm.has(id) ? bm.delete(id) : bm.add(id); persist(); rerenderCard(id); renderToc(); renderViews(); }));
  root.querySelectorAll<HTMLElement>('[data-done]').forEach((e) => (e.onclick = () => { const id = e.dataset.done!; done.has(id) ? done.delete(id) : done.add(id); persist(); rerenderCard(id); renderToc(); updateProgress(); }));
  root.querySelectorAll<HTMLElement>('[data-trace]').forEach((e) => (e.onclick = () => go(e.dataset.trace!, 'trace')));
  root.querySelectorAll<HTMLElement>('[data-link]').forEach((e) => (e.onclick = () => { const u = location.href.split('#')[0] + '#' + e.dataset.link; copyText(u, 'Link copied'); }));
  root.querySelectorAll<HTMLElement>('[data-copy]').forEach((e) => (e.onclick = () => copyText(T.byId.get(e.dataset.copy!)!.py!, 'Code copied')));
  root.querySelectorAll<HTMLElement>('[data-dl]').forEach((e) => (e.onclick = () => { const n = T.byId.get(e.dataset.dl!)!; download(`${n.id}.py`, T.toPython([n]), 'text/x-python'); }));
  root.querySelectorAll<HTMLElement>('[data-run]').forEach((e) => (e.onclick = () => runPy(e.dataset.run!, e.closest('details')!.querySelector('.out') as HTMLElement)));
  root.querySelectorAll<HTMLTextAreaElement>('[data-note]').forEach((e) => (e.oninput = () => { saved.notes[e.dataset.note!] = e.value; persist(); }));
  demoObserver?.disconnect();
  demoObserver = new IntersectionObserver((ents) => {
    for (const en of ents) if (en.isIntersecting) {
      const host = en.target as HTMLElement; demoObserver!.unobserve(host);
      const d = DEMOS[host.dataset.demo!]; host.innerHTML = '';
      try { d ? d(host, tex) : (host.textContent = 'Demo missing'); } catch (err) { host.textContent = 'Demo error: ' + (err as Error).message; }
    }
  }, { rootMargin: '300px' });
  root.querySelectorAll<HTMLElement>('.demo[data-demo]').forEach((d) => demoObserver!.observe(d));
  tex(root);
}
function rerenderCard(id: string) {
  const old = document.getElementById('n-' + id); if (!old) return;
  const tmp = document.createElement('div'); tmp.innerHTML = cardHtml(T.byId.get(id)!);
  const nw = tmp.firstElementChild as HTMLElement; old.replaceWith(nw); wire(nw);
}
function updateProgress() {
  const ns = NODES.filter((n) => n.ch === st.ch); const k = ns.filter((n) => done.has(n.id)).length;
  const b = document.querySelector('.pbar>i') as HTMLElement | null; if (b) b.style.width = (100 * k) / ns.length + '%';
}

// ---------------- views ----------------
function renderRead(main: HTMLElement) {
  const ci = CHAPTERS.findIndex((c) => c.id === st.ch), ch = CHAPTERS[ci];
  const ns = NODES.filter((n) => n.ch === st.ch);
  const prev = CHAPTERS[ci - 1], next = CHAPTERS[ci + 1];
  main.innerHTML = `<div class="chhead"><div class="meta">Reading path · step ${ci + 1} of ${CHAPTERS.length}</div><h2>${esc(ch.title)}</h2><p class="goal">🎯 ${esc(ch.goal)}</p><div class="pbar"><i></i></div></div>
    ${ns.map(cardHtml).join('')}
    <div class="navfoot">${prev ? `<button class="btn" data-ch="${prev.id}">← ${esc(prev.title)}</button>` : '<span></span>'}${next ? `<button class="btn" data-ch="${next.id}">${esc(next.title)} →</button>` : ''}</div>`;
  main.querySelectorAll<HTMLElement>('.navfoot [data-ch]').forEach((b) => (b.onclick = () => { st.ch = b.dataset.ch!; st.node = null; render(); window.scrollTo(0, 0); }));
  wire(main); updateProgress();
}

function renderTrace(main: HTMLElement) {
  const id = st.node ?? 'goal-erh';
  const n = T.byId.get(id)!;
  const anc = T.ancestors(id), des = T.descendants(id);
  const cone = new Set([id, ...anc, ...des]);
  const depth = T.depthOf();
  const nodes = NODES.filter((x) => cone.has(x.id));
  const cols = new Map<number, MathNode[]>();
  nodes.forEach((x) => { const d = depth.get(x.id)!; if (!cols.has(d)) cols.set(d, []); cols.get(d)!.push(x); });
  const ds = [...cols.keys()].sort((a, b) => a - b);
  const BW = 170, BH = 34, GX = 46, GY = 10;
  const pos = new Map<string, [number, number]>();
  ds.forEach((d, ci) => cols.get(d)!.forEach((x, ri) => pos.set(x.id, [10 + ci * (BW + GX), 10 + ri * (BH + GY)])));
  const W = 20 + ds.length * (BW + GX), H = 20 + Math.max(...ds.map((d) => cols.get(d)!.length)) * (BH + GY);
  let edges = '';
  for (const x of nodes) for (const d of x.deps ?? []) if (pos.has(d)) {
    const [x1, y1] = pos.get(d)!, [x2, y2] = pos.get(x.id)!;
    const hot = x.id === id || d === id;
    const ax = x1 + BW, ay = y1 + BH / 2, bx = x2, by = y2 + BH / 2;
    edges += `<path class="edge ${hot ? 'hot' : ''}" d="M${ax},${ay} C${ax + GX},${ay} ${bx - GX},${by} ${bx},${by}" marker-end="url(#ar)"/>`;
  }
  const boxes = nodes.map((x) => { const [px, py] = pos.get(x.id)!; const t = x.title.length > 26 ? x.title.slice(0, 25) + '…' : x.title;
    return `<g class="tn ${x.id === id ? 'sel' : ''}" data-tn="${x.id}" transform="translate(${px},${py})"><title>${esc(x.title)}</title><rect width="${BW}" height="${BH}" rx="6" style="stroke:var(--k-${x.kind})"/><rect width="5" height="${BH}" rx="2" style="fill:var(--k-${x.kind});stroke:none"/><text x="10" y="14" style="font:600 9px var(--mono);fill:var(--k-${x.kind})">${KABBR[x.kind]} · ${x.id}</text><text x="10" y="27">${esc(t)}</text></g>`; }).join('');
  const sortByDepth = (s: Set<string>) => [...s].sort((a, b) => depth.get(a)! - depth.get(b)!);
  main.innerHTML = `<div class="chhead"><h2>Trace: ${esc(n.title)}</h2><p class="goal">Upstream cone (everything this node depends on, ${anc.size}) and downstream cone (everything that relies on it, ${des.size}). Left to right = foundations to conclusions. Click any box to re-centre; double-click to read it.</p></div>
    <div class="trace"><div class="tw"><svg width="${W}" height="${H}"><defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="var(--text-secondary)"/></marker></defs>${edges}${boxes}</svg></div></div>
    <div class="cols" style="margin-top:14px"><div><h3>⬆ Upstream (${anc.size})</h3><div class="list">${sortByDepth(anc).map((a) => `<div class="it" data-go="${a}">${chip(a)}</div>`).join('') || '<i>a foundation: depends on nothing</i>'}</div></div>
    <div><h3>⬇ Downstream (${des.size})</h3><div class="list">${sortByDepth(des).map((a) => `<div class="it" data-go="${a}">${chip(a)}</div>`).join('') || '<i>a leaf of the argument</i>'}</div></div></div>
    <div style="margin-top:14px">${cardHtml(n)}</div>`;
  main.querySelectorAll<SVGGElement>('[data-tn]').forEach((g) => {
    g.addEventListener('click', () => go(g.dataset.tn!, 'trace'));
    g.addEventListener('dblclick', () => go(g.dataset.tn!, 'read'));
  });
  wire(main);
  requestAnimationFrame(() => { const sel = main.querySelector('.tn.sel') as SVGGElement | null; sel?.scrollIntoView({ block: 'nearest', inline: 'center' }); });
}

function renderMatrix(main: HTMLElement) {
  const cov = T.coverage();
  const covered = cov.filter((c) => c.tests.length).length;
  const withLean = NODES.filter((n) => n.lean).length;
  const counts = Object.entries(NODES.reduce((a, n) => ((a[n.kind] = (a[n.kind] ?? 0) + 1), a), {} as Record<string, number>));
  main.innerHTML = `<div class="chhead"><h2>Traceability matrix</h2><p class="goal">Like requirements → tests: each claim (definition, theorem, equation) against the examples, demos and executable checks that exercise it, plus its Lean counterpart. Red edge = no direct example yet (a good place to work one out yourself).</p></div>
    <div><span class="stat"><b>${NODES.length}</b> nodes</span><span class="stat"><b>${covered}/${cov.length}</b> claims covered</span><span class="stat"><b>${withLean}</b> with Lean path</span><span class="stat"><b>${NODES.filter((n) => n.py).length}</b> Python checks</span><span class="stat"><b>${NODES.filter((n) => n.demo).length}</b> demos</span></div>
    <p class="meta">${counts.map(([k, v]) => `<span class="k k-${k}">${k}</span> ${v}`).join(' &nbsp; ')}</p>
    <div style="overflow-x:auto"><table class="mx"><tr><th>claim</th><th>§</th><th>covered by</th><th>Lean (class)</th></tr>
    ${CHAPTERS.map((ch) => { const rows = cov.filter((c) => c.claim.ch === ch.id); if (!rows.length) return '';
      return `<tr><td colspan="4" style="font-weight:600;padding-top:12px">${esc(ch.title)}</td></tr>` + rows.map((c) => `<tr class="${c.tests.length ? '' : 'gap'}"><td>${chip(c.claim.id)}</td><td class="meta">${esc(c.claim.sec)}</td><td>${c.tests.map((t) => `<span class="chip" data-go="${t.id}">${t.id === c.claim.id ? (t.demo ? '▣ own demo' : '▶ own check') : KABBR[t.kind] + ' ' + esc(t.id)}</span>`).join('') || '<span class="bad">—</span>'}</td><td class="lean">${c.claim.lean ? esc(c.claim.lean.cls ?? '✓') : ''}</td></tr>`).join(''); }).join('')}
    </table></div>`;
  wire(main);
}

function renderBookmarks(main: HTMLElement) {
  const list = [...bm].map((id) => T.byId.get(id)!).filter(Boolean);
  const tot = NODES.length, k = done.size;
  main.innerHTML = `<div class="chhead"><h2>★ Bookmarks & progress</h2><p class="goal">${k} of ${tot} nodes marked understood. Bookmarks and notes are stored in this browser.</p><div class="pbar"><i style="width:${(100 * k) / tot}%"></i></div></div>
    <div class="controls"><button class="btn" id="bmNb">Export bookmarks → notebook (.ipynb)</button><button class="btn" id="bmPy">→ Python (.py)</button><button class="btn" id="bmMd">→ Markdown</button></div>
    ${CHAPTERS.map((c) => { const ns = NODES.filter((n) => n.ch === c.id); const d = ns.filter((n) => done.has(n.id)).length; return `<div class="meta" style="display:flex;gap:8px;align-items:center"><span style="width:230px">${esc(c.title)}</span><div class="pbar" style="flex:1;margin:0"><i style="width:${(100 * d) / ns.length}%"></i></div><span>${d}/${ns.length}</span></div>`; }).join('')}
    <div style="margin-top:14px">${list.length ? list.map(cardHtml).join('') : '<p>No bookmarks yet: tap ☆ on any card.</p>'}</div>`;
  $('bmNb').onclick = () => download('atg-bookmarks.ipynb', T.toNotebook(list, 'ATG Lab — bookmarks'), 'application/x-ipynb+json');
  $('bmPy').onclick = () => download('atg-bookmarks.py', T.toPython(list), 'text/x-python');
  $('bmMd').onclick = () => download('atg-bookmarks.md', list.map((n) => T.toMarkdown(n) + (saved.notes[n.id] ? `\n\n> **My note:** ${saved.notes[n.id]}` : '')).join('\n\n---\n\n'), 'text/markdown');
  wire(main);
}

function renderRefs(main: HTMLElement) {
  const citedBy = (r: string) => NODES.filter((n) => (n.cites ?? []).some((c) => String(c.r) === r)).map((n) => n.id);
  main.innerHTML = `<div class="chhead"><h2>References</h2><p class="goal">Each source with the nodes that cite it (reverse trace). Numbers follow Eto’s bibliography.</p></div>
    ${Object.entries(REFS).map(([k, r]) => `<div class="card" id="ref-${k}" style="--kc:var(--k-remark)"><div class="top"><h3>${k === 'E' ? '★' : '[' + k + ']'} ${esc(r.short)}</h3></div><div class="body"><p>${esc(r.full)}${r.url ? ` <a href="${r.url}" target="_blank" rel="noopener">link ↗</a>` : ''}</p></div><div class="links"><div><span class="lab">cited by</span>${citedBy(k).map(chip).join('') || '—'}</div></div></div>`).join('')}`;
  wire(main);
}

function render() {
  renderViews(); renderToc(); setHash();
  const main = $('main');
  ({ read: renderRead, trace: renderTrace, matrix: renderMatrix, bookmarks: renderBookmarks, refs: renderRefs }[st.view] ?? renderRead)(main);
}

// ---------------- search ----------------
function setupSearch() {
  const q = $<HTMLInputElement>('q'), res = $('results');
  let sel = 0, items: ReturnType<typeof T.search> = [];
  const show = () => {
    items = T.search(q.value, 25);
    if (!q.value.trim()) { res.style.display = 'none'; return; }
    res.innerHTML = items.length ? items.map((r, i) => `<div class="r ${i === sel ? 'sel' : ''}" data-i="${i}"><span class="k k-${r.node.kind}">${r.node.kind}</span> <b>${esc(r.node.title)}</b><small>${esc(r.node.sec)} · ${esc(r.snippet)}</small></div>`).join('') : '<div class="r">No match</div>';
    res.style.display = 'block';
    res.querySelectorAll<HTMLElement>('[data-i]').forEach((e) => (e.onmousedown = (ev) => { ev.preventDefault(); pick(+e.dataset.i!); }));
  };
  const pick = (i: number) => { const r = items[i]; if (!r) return; res.style.display = 'none'; q.blur(); go(r.node.id); };
  q.addEventListener('input', () => { sel = 0; show(); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); show(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); show(); e.preventDefault(); }
    else if (e.key === 'Enter') pick(sel);
    else if (e.key === 'Escape') { res.style.display = 'none'; q.blur(); }
  });
  q.addEventListener('blur', () => setTimeout(() => (res.style.display = 'none'), 150));
  q.addEventListener('focus', show);
  document.addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') { e.preventDefault(); q.focus(); } });
}

// ---------------- export ----------------
type DL = { save: (o: { filename: string; data: Blob | string }) => Promise<unknown> } | null;
let dlNs: DL = null;
const inArtifact = () => !!(window as unknown as { claude?: { use?: unknown } }).claude?.use;
function copyText(text: string, ok: string) {
  try { navigator.clipboard.writeText(text).then(() => toast(ok), () => showText('Copy', text)); } catch { showText('Copy', text); }
}
function showText(name: string, text: string) {
  let m = document.getElementById('modal');
  if (!m) { m = document.createElement('div'); m.id = 'modal'; document.body.append(m); }
  m.innerHTML = `<div class="mbox"><div class="mhead"><b>${esc(name)}</b><span><button class="btn" id="mCopy">Copy all</button> <button class="btn" id="mClose">Close</button></span></div><p class="meta">Downloads are not available in this view: copy the content and save it as <code>${esc(name)}</code>.</p><textarea readonly></textarea></div>`;
  const ta = m.querySelector('textarea')!; ta.value = text;
  m.style.display = 'flex';
  (m.querySelector('#mClose') as HTMLElement).onclick = () => (m!.style.display = 'none');
  (m.querySelector('#mCopy') as HTMLElement).onclick = () => { ta.select(); try { navigator.clipboard.writeText(text).then(() => toast('Copied'), () => document.execCommand('copy')); } catch { document.execCommand('copy'); } };
}
async function download(name: string, text: string, mime: string) {
  if (dlNs) {
    try { await dlNs.save({ filename: name, data: new Blob([text], { type: mime }) }); toast('Saved ' + name); return; }
    catch { showText(name, text); return; }
  }
  if (inArtifact()) { showText(name, text); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Downloaded ' + name);
}
function setupExport() {
  const dd = $('exportDD'), menu = $('exportMenu');
  const chNodes = () => NODES.filter((n) => n.ch === st.ch);
  const chTitle = () => CHAPTERS.find((c) => c.id === st.ch)!.title;
  const items: [string, () => void][] = [
    ['📓 Chapter → Jupyter notebook', () => download(`atg-${st.ch}.ipynb`, T.toNotebook(chNodes(), 'ATG Lab — ' + chTitle()), 'application/x-ipynb+json')],
    ['📓 Bookmarks → Jupyter notebook', () => download('atg-bookmarks.ipynb', T.toNotebook([...bm].map((i) => T.byId.get(i)!), 'ATG Lab — bookmarks'), 'application/x-ipynb+json')],
    ['📓 Whole reading path → notebook', () => download('atg-all.ipynb', T.toNotebook(T.readingPath(), 'ATG Lab — full reading path'), 'application/x-ipynb+json')],
    ['---', () => {}],
    ['🐍 All SymPy checks → .py', () => download('atg-checks.py', T.toPython(T.readingPath()), 'text/x-python')],
    ['🐍 Chapter checks → .py', () => download(`atg-${st.ch}.py`, T.toPython(chNodes()), 'text/x-python')],
    ['---', () => {}],
    ['🔗 Trace graph → JSON (nodes + edges)', () => download('atg-trace.json', JSON.stringify({ nodes: NODES.map(({ body, py, ...m }) => ({ ...m, text: T.plain(body), hasPython: !!py })), edges: NODES.flatMap((n) => (n.deps ?? []).map((d) => ({ from: d, to: n.id, type: 'depends_on' }))), refs: REFS }, null, 1), 'application/json')],
    ['📝 Everything → Markdown', () => download('atg-lab.md', CHAPTERS.map((c) => `## ${c.title}\n\n_${c.goal}_\n\n` + NODES.filter((n) => n.ch === c.id).map(T.toMarkdown).join('\n\n')).join('\n\n'), 'text/markdown')],
  ];
  dd.innerHTML = items.map(([l], i) => (l === '---' ? '<hr>' : `<button data-x="${i}">${l}</button>`)).join('') + '<hr><a id="jlLink" class="ddlink" target="_blank" rel="noopener">🧪 Open chapter checks in JupyterLite ↗</a>';
  dd.querySelectorAll<HTMLElement>('[data-x]').forEach((b) => (b.onclick = () => { menu.classList.remove('open'); items[+b.dataset.x!][1](); }));
  $('exportBtn').onclick = (e) => { e.stopPropagation(); ($('jlLink') as HTMLAnchorElement).href = T.jupyterLiteUrl(T.toPython(chNodes().filter((n) => n.py))); menu.classList.toggle('open'); };
  document.addEventListener('click', () => menu.classList.remove('open'));
}

// ---------------- Pyodide (lazy, optional) ----------------
type Pyo = { loadPackage: (p: string[]) => Promise<void>; runPythonAsync: (c: string) => Promise<unknown>; setStdout: (o: { batched: (s: string) => void }) => void; setStderr: (o: { batched: (s: string) => void }) => void };
let pyo: Promise<Pyo> | null = null;
function getPyodide(log: (s: string) => void): Promise<Pyo> {
  if (pyo) return pyo;
  pyo = new Promise((res, rej) => {
    log('Loading Pyodide + SymPy (~15 MB, first time only)…\n');
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    s.onload = async () => {
      try {
        const p = await (window as unknown as { loadPyodide: (o: object) => Promise<Pyo> }).loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' });
        await p.loadPackage(['sympy', 'numpy']);
        res(p);
      } catch (e) { pyo = null; rej(e); }
    };
    s.onerror = () => { pyo = null; rej(new Error('Could not load Pyodide (offline or blocked). Use Copy / Download / JupyterLite instead.')); };
    document.head.append(s);
  });
  return pyo;
}
async function runPy(id: string, out: HTMLElement) {
  out.hidden = false; out.textContent = '';
  const log = (s: string) => { out.textContent += s; };
  try {
    const p = await getPyodide(log);
    out.textContent = '';
    p.setStdout({ batched: (s) => log(s + '\n') }); p.setStderr({ batched: (s) => log(s + '\n') });
    await p.runPythonAsync(T.byId.get(id)!.py!);
    if (!out.textContent) log('(no output)');
  } catch (e) { log('\n' + (e as Error).message); }
}

// ---------------- boot ----------------
function boot() {
  if (saved.theme) document.documentElement.dataset.theme = saved.theme;
  $('themeBtn').onclick = () => {
    const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark');
    saved.theme = dark ? 'light' : 'dark'; document.documentElement.dataset.theme = saved.theme; persist(); render();
  };
  $('menuBtn').onclick = () => document.body.classList.toggle('tocopen');
  document.body.addEventListener('click', (e) => { if (document.body.classList.contains('tocopen') && !(e.target as Element).closest('#toc,#menuBtn')) document.body.classList.remove('tocopen'); });
  const cl = (window as unknown as { claude?: { use?: (n: string) => Promise<DL> } }).claude;
  cl?.use?.('downloads').then((v) => (dlNs = v), () => {});
  readHash();
  window.addEventListener('hashchange', () => { readHash(); render(); if (st.node && st.view === 'read') go(st.node); });
  setupSearch(); setupExport();
  render();
  if (st.node && st.view === 'read') go(st.node);
  const idle = (window as unknown as { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1));
  idle(() => { hydrateKatex().catch((e) => console.warn('KaTeX payload failed', e)); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
