import { CHAPTERS, NODES, REFS, MathNode, Kind } from './content';
import * as T from './model';
import { DEMOS } from './demos';
import { decodeBase64Text } from './payload';
import { RELEASES, CURRENT, shortDate } from './version';
import { PathId, DICTIONARY, DEEPER, chaptersOf, onPath } from './paths';
import { t as tx, L, LC, setLang, getLang, Lang, kindName } from './i18n';

// ---------------- state & persistence ----------------
type View = 'read' | 'trace' | 'matrix' | 'bookmarks' | 'refs' | 'glossary';
interface Saved { bm: string[]; done: string[]; notes: Record<string, string>; last?: string; theme?: string; mode?: string; lang?: string; path?: PathId }
const KEY = 'atg-lab-v1';
function load(): Saved {
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { bm: s.bm ?? [], done: s.done ?? [], notes: s.notes ?? {}, last: s.last, theme: s.theme, mode: s.mode, lang: s.lang, path: s.path === 'brief' || s.path === 'full' ? s.path : undefined }; }
  catch { return { bm: [], done: [], notes: {} }; }
}
const saved = load();
const bm = new Set(saved.bm), done = new Set(saved.done);
function persist() { try { localStorage.setItem(KEY, JSON.stringify({ bm: [...bm], done: [...done], notes: saved.notes, last: saved.last, theme: saved.theme, mode: saved.mode, lang: saved.lang, path: saved.path })); } catch { /* storage unavailable: keep in memory */ } }

const st: { view: View; ch: string; node: string | null } = { view: 'read', ch: CHAPTERS[0].id, node: null };

// Reading path: brief (nine steps) or full. `home` remembers the last place on the path, so details and dictionary can lead back.
let path: PathId = saved.path ?? 'brief';
let home: { ch: string; node: string | null } = { ch: CHAPTERS[0].id, node: null };
function setPath(p: PathId) { path = saved.path = p; persist(); }
function openChapter(ch: string) { st.view = 'read'; st.ch = ch; st.node = null; document.body.classList.remove('tocopen'); render(); window.scrollTo(0, 0); }
function goHome() { if (home.node) go(home.node); else openChapter(home.ch); }
const chooser = (sub: boolean) => `<div class="chooser${sub ? '' : ' mini'}" role="group" aria-label="${tx('choose')}">${(['brief', 'full'] as PathId[]).map((p) => `<button class="btn ${path === p ? 'on' : ''}" data-path="${p}" aria-pressed="${path === p}"><b>${tx(p)}</b>${sub ? `<small>${tx(p === 'brief' ? 'briefSub' : 'fullSub')}</small>` : ''}</button>`).join('')}</div>`;
const verBtn = () => `<button class="ver" data-ver>${tx('version', { v: CURRENT.v, d: shortDate(CURRENT.date, getLang()) })}</button>`;
function openVersions() {
  const d = $('verDlg') as unknown as HTMLDialogElement, it = getLang() === 'it', max = CURRENT.cards;
  const links = NODES.reduce((s, n) => s + (n.deps?.length ?? 0), 0), longest = Math.max(...T.depthOf().values());
  d.innerHTML = `<h2>${tx('verTitle')}</h2><p>${tx('verNow', { n: NODES.length, l: links, a: T.ancestors('goal-erh').size, d: longest })}</p>
    ${[...RELEASES].reverse().map((r) => `<div class="rel"><div><b>${r.v}</b> <span class="meta">${shortDate(r.date, getLang())}</span></div><div>${esc(it ? r.it : r.en)}</div>
      <div class="relbar"><i style="width:${(100 * r.cards) / max}%"></i></div>
      <div class="meta">${r.cards} ${tx('vCards')} · ${r.links} ${tx('vLinks')} · ${r.demos} ${tx('vDemos')} · ${r.checks} ${tx('vChecks')}</div></div>`).join('')}
    <button class="btn on" id="verClose">${tx('close')}</button>`;
  $('verClose').onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
  d.showModal(); d.scrollTop = 0;
}
function wireChooser(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-ver]').forEach((b) => (b.onclick = openVersions)); root.querySelectorAll<HTMLElement>('[data-path]').forEach((b) => (b.onclick = () => { setPath(b.dataset.path as PathId); render(); })); }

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
  if (h === 'matrix' || h === 'bookmarks' || h === 'refs' || h === 'glossary') { st.view = h; return; }
  if (h.startsWith('trace-') && T.byId.has(h.slice(6))) { st.view = 'trace'; st.node = h.slice(6); st.ch = T.byId.get(st.node)!.ch; return; }
  if (T.byId.has(h)) { st.view = 'read'; st.node = h; st.ch = T.byId.get(h)!.ch; return; }
  if (CHAPTERS.some((x) => x.id === h)) { st.view = 'read'; st.ch = h; st.node = null; }
}

/** Jump to a card and stay on it while formulas and lazy demos above it change the page height; any touch by the reader stops this. */
let landing = 0;
function land(id: string) {
  const me = ++landing, stop = () => { if (landing === me) landing++; };
  for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(ev, stop, { once: true, passive: true });
  const step = (k: number) => { if (landing !== me) return; document.getElementById('n-' + id)?.scrollIntoView({ behavior: 'auto', block: 'start' }); if (k < 14) setTimeout(() => step(k + 1), 120); };
  step(0);
}
export function go(id: string, view: View = 'read') {
  const n = T.byId.get(id); if (!n) return;
  st.view = view; st.ch = n.ch; st.node = id; saved.last = id; persist();
  document.body.classList.remove('tocopen');
  render();
  if (view === 'read') requestAnimationFrame(() => { const el = document.getElementById('n-' + id); if (el) { land(id); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1500); } });
}

// ---------------- header ----------------
function renderViews() {
  const vs: [View, string][] = [['read', tx('read')], ['trace', tx('trace')], ['matrix', tx('matrix')], ['glossary', tx('glossary')], ['bookmarks', `★ ${bm.size}`], ['refs', tx('refs')]];
  $('views').innerHTML = vs.map(([v, l]) => `<button class="btn ${st.view === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('');
  $('views').querySelectorAll('button').forEach((b) => (b.onclick = () => { st.view = (b as HTMLElement).dataset.v as View; render(); window.scrollTo(0, 0); }));
}

function renderToc() {
  const prog = (ch: string) => { const ns = NODES.filter((n) => n.ch === ch); return `${ns.filter((n) => done.has(n.id)).length}/${ns.length}`; };
  let html = `<div class="tocsec">${tx('readingPath')}</div>${chooser(false)}`;
  const main = chaptersOf(path), aside = !main.includes(st.ch) && !DICTIONARY.includes(st.ch) ? [st.ch] : [];
  for (const id of [...main, ...aside, ...DICTIONARY]) {
    const c = CHAPTERS.find((x) => x.id === id)!;
    if (id === DICTIONARY[0]) html += `<div class="tocsec">${tx('dict')}</div>`;
    if (id === aside[0]) html += `<div class="tocsec">${tx('deeper')}</div>`;
    html += `<div class="ch ${c.id === st.ch ? 'cur' : ''}" data-ch="${c.id}"><span>${esc(LC(c).title)}</span><span class="prog">${prog(c.id)}</span></div><div class="nodes">`;
    for (const n of NODES.filter((x) => x.ch === c.id))
      html += `<div class="nd ${done.has(n.id) ? 'done' : ''}" data-id="${n.id}"><span class="kb" style="background:var(--k-${n.kind})">${KABBR[n.kind]}</span><span class="t">${bm.has(n.id) ? '★ ' : ''}${esc(L(n).title)}</span></div>`;
    html += '</div>';
  }
  if (bm.size) {
    html += `<div class="tocsec">${tx('bookmarks')}</div>`;
    for (const id of bm) { const n = T.byId.get(id); if (n) html += `<div class="nd" data-id="${id}"><span class="kb" style="background:var(--k-${n.kind})">${KABBR[n.kind]}</span><span class="t">${esc(L(n).title)}</span></div>`; }
  }
  html += verBtn();
  const toc = $('toc'); toc.innerHTML = html; wireChooser(toc);
  toc.querySelectorAll('.ch').forEach((e) => ((e as HTMLElement).onclick = () => openChapter((e as HTMLElement).dataset.ch!)));
  toc.querySelectorAll('.nd').forEach((e) => ((e as HTMLElement).onclick = () => go((e as HTMLElement).dataset.id!)));
}

// ---------------- cards ----------------
function chip(id: string): string {
  const n = T.byId.get(id); if (!n) return '';
  const tt = L(n).title;
  return `<span class="chip" data-go="${id}" title="${esc(tt)}"><i style="color:var(--k-${n.kind})">${KABBR[n.kind]}</i>${esc(tt.length > 38 ? tt.slice(0, 36) + '…' : tt)}</span>`;
}
function citeChips(n: MathNode) {
  return (n.cites ?? []).map((c) => `<span class="chip" data-ref="${c.r}" title="${esc(REFS[String(c.r)]?.full ?? '')}">[${esc(REFS[String(c.r)]?.short ?? String(c.r))}${c.loc ? ', ' + esc(c.loc) : ''}]</span>`).join('');
}
function deeperHtml(id: string): string {
  const by = new Map<string, string[]>();
  for (const d of DEEPER[id]) { const c = T.byId.get(d)!.ch; by.set(c, [...(by.get(c) ?? []), d]); }
  return `<div class="deeper"><span class="lab2">${tx('deeper')}</span>${[...by].map(([c, ids]) => `<div><span class="lab">${tx('chap', { n: c.slice(1) })}</span>${ids.map(chip).join('')}</div>`).join('')}</div>`;
}
function cardHtml(n: MathNode): string {
  const ub = T.usedBy.get(n.id) ?? [];
  const l = L(n), it = getLang() === 'it';
  const plain = n.ch === 'ce' || n.id === 'map-story' || n.id === 'about-lab'; // plain-language bodies stay visible in “Ideas only”
  return `<article class="card" id="n-${n.id}" style="--kc:var(--k-${n.kind})">
    <div class="top"><span class="k k-${n.kind}">${kindName(n.kind)}</span><h3>${esc(l.title)}</h3>
      <div class="acts"><button data-bm="${n.id}" class="${bm.has(n.id) ? 'on' : ''}" title="${tx('bmTitle')}">${bm.has(n.id) ? '★' : '☆'}</button>
      <button data-done="${n.id}" class="${done.has(n.id) ? 'done' : ''}" title="${tx('markTitle')}">${done.has(n.id) ? '☑' : '☐'}</button>
      <button data-trace="${n.id}" title="${tx('traceTitle')}">⌥</button><button data-link="${n.id}" title="${tx('linkTitle')}">🔗</button></div></div>
    <div class="meta"><code>${n.id}</code> · ${n.outside ? `<span class="outside">${tx('outside')}</span>` : `Eto ${esc(n.sec)}${n.page ? `, p. ${n.page}` : ''}`}</div>
    ${l.idea ? `<div class="idea"><span class="lab2">${tx('inOne')}</span>${l.idea}</div>` : ''}
    ${l.why || l.analogy ? `<div class="intu">${l.why ? `<p><span class="lab2">${tx('role')}</span>${l.why}</p>` : ''}${l.analogy ? `<p><span class="lab2">${tx('think')}</span>${l.analogy}</p>` : ''}</div>` : ''}
    <div class="flabel${plain ? ' plain' : ''}">${plain ? tx('explained') : tx('formal')} ${it && !l.bodyLocal ? `<span class="fen">${tx('formalEn')}</span>` : ''}</div>
    <div class="body formal${plain ? ' plain' : ''}">${l.body}</div>
    ${n.demo ? `<div class="demo" data-demo="${n.demo}"><div class="ph">${tx('demoLoading')}</div></div>` : ''}
    ${n.py ? `<details class="py"><summary>${tx('pyCheck')}</summary><pre><code>${esc(n.py)}</code></pre>
      <div class="bar"><button class="btn" data-copy="${n.id}">${tx('copy')}</button><button class="btn" data-dl="${n.id}">${tx('downloadPy')}</button><button class="btn" data-run="${n.id}">${tx('runHere')}</button><a class="btn" href="${esc(T.jupyterLiteUrl(n.py))}" target="_blank" rel="noopener">JupyterLite ↗</a></div><pre class="out" hidden></pre></details>` : ''}
    ${DEEPER[n.id] ? deeperHtml(n.id) : ''}
    <div class="links">
      ${DEEPER[n.id] ? '' : (n.deps ?? []).length ? `<div><span class="lab">${tx('dependsOn')}</span>${(n.deps ?? []).map(chip).join('')}</div>` : ''}
      ${DEEPER[n.id] ? '' : ub.length ? `<div><span class="lab">${tx('usedBy')}</span>${ub.map(chip).join('')}</div>` : ''}
      ${(n.cites ?? []).length ? `<div><span class="lab">${tx('cites')}</span>${citeChips(n)}</div>` : ''}
      ${n.lean ? `<div class="lean">Lean: ${esc(n.lean.path)}${n.lean.cls ? ` · class ${esc(n.lean.cls)}` : ''}</div>` : ''}
      ${n.status ? `<div class="status">✔ ${esc(n.status)}</div>` : ''}
    </div>
    ${bm.has(n.id) ? `<textarea class="note" data-note="${n.id}" placeholder="${tx('notePh')}">${esc(saved.notes[n.id] ?? '')}</textarea>` : ''}
  </article>`;
}

let demoObserver: IntersectionObserver | null = null;
function wire(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-go]').forEach((e) => (e.onclick = () => { go(e.dataset.go!, st.view === 'trace' ? 'trace' : 'read'); }));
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
  const ch = LC(CHAPTERS.find((c) => c.id === st.ch)!), line = chaptersOf(path), ci = line.indexOf(st.ch), on = ci >= 0, isDict = DICTIONARY.includes(st.ch);
  const byId = (id?: string) => CHAPTERS.find((c) => c.id === id);
  if (on && !(home.ch === st.ch && !st.node)) home = { ch: st.ch, node: st.node };
  const homeTitle = home.node ? L(T.byId.get(home.node)!).title : LC(byId(home.ch)!).title;
  const back = `<button class="btn" data-home>${esc(tx('backTo', { t: homeTitle }))}</button>`;
  const ns = NODES.filter((n) => n.ch === st.ch);
  const prev = on ? byId(line[ci - 1]) : undefined, next = on ? byId(line[ci + 1]) : undefined;
  const head = on ? (path === 'brief' ? tx('briefStep') : tx('step', { i: ci + 1, n: line.length })) : isDict ? tx('dict') : tx('deeper');
  const foot = !on ? `<div class="navfoot">${back}${isDict ? '' : `<button class="btn" data-full>${tx('goFull')}</button>`}</div>`
    : path === 'brief' ? `<div class="briefend"><p>${tx('briefEnd')}</p><button class="btn on" data-full>${tx('goFull')}</button></div>` : '';
  main.innerHTML = `<div class="chhead">${on ? '' : `<div class="aside"><span>${tx(isDict ? 'asideDict' : 'aside')}</span>${back}</div>`}<div class="meta">${head}</div><h2>${esc(ch.title)}</h2>${ch.story ? `<p class="story">${esc(ch.story)}</p>` : ''}<p class="goal"><b>${tx('goal')}</b> ${esc(ch.goal)}</p>${tx('demoNote') && ns.some((n) => n.demo) ? `<p class="meta">${tx('demoNote')}</p>` : ''}${ch.prereq?.length ? `<div class="prereq"><span class="lab">${tx('toolkitFor')}</span>${ch.prereq.map(chip).join('')}</div>` : ''}${st.ch === 'ce' ? `<p class="lab2">${tx('choose')}</p>${chooser(true)}${verBtn()} <button class="ver" data-go="about-lab">${tx('aboutLink')}</button>` : ''}<div class="pbar"><i></i></div></div>
    ${ns.map(cardHtml).join('')}
    ${foot || `<div class="navfoot">${prev ? `<button class="btn" data-ch="${prev.id}">← ${esc(LC(prev).title)}</button>` : '<span></span>'}${next ? `<button class="btn" data-ch="${next.id}">${esc(LC(next).title)} →</button>` : ''}</div>`}`;
  main.querySelectorAll<HTMLElement>('[data-home]').forEach((b) => (b.onclick = goHome));
  main.querySelectorAll<HTMLElement>('[data-full]').forEach((b) => (b.onclick = () => { const next = st.ch === 'ce' ? 'c0' : null; setPath('full'); if (next) openChapter(next); else render(); }));
  wireChooser(main);
  main.querySelectorAll<HTMLElement>('.navfoot [data-ch]').forEach((b) => (b.onclick = () => openChapter(b.dataset.ch!)));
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
  const boxes = nodes.map((x) => { const [px, py] = pos.get(x.id)!; const xt = L(x).title, t = xt.length > 26 ? xt.slice(0, 25) + '…' : xt;
    return `<g class="tn ${x.id === id ? 'sel' : ''}" data-tn="${x.id}" transform="translate(${px},${py})"><title>${esc(L(x).title)}</title><rect width="${BW}" height="${BH}" rx="6" style="stroke:var(--k-${x.kind})"/><rect width="5" height="${BH}" rx="2" style="fill:var(--k-${x.kind});stroke:none"/><text x="10" y="14" style="font:600 9px var(--mono);fill:var(--k-${x.kind})">${KABBR[x.kind]} · ${x.id}</text><text x="10" y="27">${esc(t)}</text></g>`; }).join('');
  const sortByDepth = (s: Set<string>) => [...s].sort((a, b) => depth.get(a)! - depth.get(b)!);
  main.innerHTML = `<div class="chhead"><h2>${tx('traceHead')}: ${esc(L(n).title)}</h2><p class="goal">${tx('traceGoal', { a: anc.size, d: des.size })}</p></div>
    <div class="trace"><div class="tw"><svg width="${W}" height="${H}"><defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="var(--text-secondary)"/></marker></defs>${edges}${boxes}</svg></div></div>
    <div class="cols" style="margin-top:14px"><div><h3>⬆ ${tx('up')} (${anc.size})</h3><div class="list">${sortByDepth(anc).map((a) => `<div class="it" data-go="${a}">${chip(a)}</div>`).join('') || `<i>${tx('foundation')}</i>`}</div></div>
    <div><h3>⬇ ${tx('down')} (${des.size})</h3><div class="list">${sortByDepth(des).map((a) => `<div class="it" data-go="${a}">${chip(a)}</div>`).join('') || `<i>${tx('leaf')}</i>`}</div></div></div>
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
  main.innerHTML = `<div class="chhead"><h2>${tx('mxTitle')}</h2><p class="goal">${tx('mxGoal')}</p></div>
    <div><span class="stat"><b>${NODES.length}</b> nodes</span><span class="stat"><b>${covered}/${cov.length}</b> claims covered</span><span class="stat"><b>${withLean}</b> with Lean path</span><span class="stat"><b>${NODES.filter((n) => n.py).length}</b> Python checks</span><span class="stat"><b>${NODES.filter((n) => n.demo).length}</b> demos</span></div>
    <p class="meta">${counts.map(([k, v]) => `<span class="k k-${k}">${k}</span> ${v}`).join(' &nbsp; ')}</p>
    <div style="overflow-x:auto"><table class="mx"><tr><th>claim</th><th>§</th><th>covered by</th><th>Lean (class)</th></tr>
    ${CHAPTERS.map((ch) => { const rows = cov.filter((c) => c.claim.ch === ch.id); if (!rows.length) return '';
      return `<tr><td colspan="4" style="font-weight:600;padding-top:12px">${esc(LC(ch).title)}</td></tr>` + rows.map((c) => `<tr class="${c.tests.length ? '' : 'gap'}"><td>${chip(c.claim.id)}</td><td class="meta">${esc(c.claim.sec)}</td><td>${c.tests.map((t) => `<span class="chip" data-go="${t.id}">${t.id === c.claim.id ? (t.demo ? '▣ own demo' : '▶ own check') : KABBR[t.kind] + ' ' + esc(t.id)}</span>`).join('') || '<span class="bad">—</span>'}</td><td class="lean">${c.claim.lean ? esc(c.claim.lean.cls ?? '✓') : ''}</td></tr>`).join(''); }).join('')}
    </table></div>`;
  wire(main);
}

function renderBookmarks(main: HTMLElement) {
  const list = [...bm].map((id) => T.byId.get(id)!).filter(Boolean);
  const tot = NODES.length, k = done.size;
  main.innerHTML = `<div class="chhead"><h2>${tx('bmViewTitle')}</h2><p class="goal">${tx('bmGoal', { k, n: tot })}</p><div class="pbar"><i style="width:${(100 * k) / tot}%"></i></div></div>
    <div class="controls"><button class="btn" id="bmNb">Export bookmarks → notebook (.ipynb)</button><button class="btn" id="bmPy">→ Python (.py)</button><button class="btn" id="bmMd">→ Markdown</button></div>
    ${CHAPTERS.map((c) => { const ns = NODES.filter((n) => n.ch === c.id); const d = ns.filter((n) => done.has(n.id)).length; return `<div class="meta" style="display:flex;gap:8px;align-items:center"><span style="width:230px">${esc(LC(c).title)}</span><div class="pbar" style="flex:1;margin:0"><i style="width:${(100 * d) / ns.length}%"></i></div><span>${d}/${ns.length}</span></div>`; }).join('')}
    <div style="margin-top:14px">${list.length ? list.map(cardHtml).join('') : `<p>${tx('noBm')}</p>`}</div>`;
  $('bmNb').onclick = () => download('atg-bookmarks.ipynb', T.toNotebook(list, 'ATG Lab — bookmarks'), 'application/x-ipynb+json');
  $('bmPy').onclick = () => download('atg-bookmarks.py', T.toPython(list), 'text/x-python');
  $('bmMd').onclick = () => download('atg-bookmarks.md', list.map((n) => T.toMarkdown(n) + (saved.notes[n.id] ? `\n\n> **My note:** ${saved.notes[n.id]}` : '')).join('\n\n---\n\n'), 'text/markdown');
  wire(main);
}

function renderRefs(main: HTMLElement) {
  const citedBy = (r: string) => NODES.filter((n) => (n.cites ?? []).some((c) => String(c.r) === r)).map((n) => n.id);
  main.innerHTML = `<div class="chhead"><h2>${tx('refsTitle')}</h2><p class="goal">${tx('refsGoal')}</p></div>
    ${Object.entries(REFS).map(([k, r]) => `<div class="card" id="ref-${k}" style="--kc:var(--k-remark)"><div class="top"><h3>${k === 'E' ? '★' : '[' + k + ']'} ${esc(r.short)}</h3></div><div class="body"><p>${esc(r.full)}${r.url ? ` <a href="${r.url}" target="_blank" rel="noopener">link ↗</a>` : ''}</p></div><div class="links"><div><span class="lab">${tx('citedBy')}</span>${citedBy(k).map(chip).join('') || '—'}</div></div></div>`).join('')}`;
  wire(main);
}

function renderGlossary(main: HTMLElement) {
  const items = NODES.filter((n) => n.kind === 'definition' || n.kind === 'concept').map((n) => ({ n, l: L(n) }))
    .sort((a, b) => a.l.title.localeCompare(b.l.title, getLang()));
  main.innerHTML = `<div class="chhead"><h2>${tx('glossTitle')}</h2><p class="goal">${tx('glossGoal')}</p></div>
    <div class="gloss">${items.map(({ n, l }) => `<div class="gi" data-go="${n.id}"><div class="gt"><span class="kb" style="background:var(--k-${n.kind})">${KABBR[n.kind]}</span> <b>${esc(l.title)}</b> <span class="meta">${n.outside ? esc(LC(CHAPTERS.find((c) => c.id === n.ch)!).title.split(' · ')[0]) : 'Eto ' + esc(n.sec)}</span></div><div class="gd">${l.idea ?? ''}</div></div>`).join('')}</div>`;
  wire(main);
}

function render() {
  renderViews(); renderToc(); setHash();
  const main = $('main');
  ({ read: renderRead, trace: renderTrace, matrix: renderMatrix, bookmarks: renderBookmarks, refs: renderRefs, glossary: renderGlossary }[st.view] ?? renderRead)(main);
}

// ---------------- search ----------------
function setupSearch() {
  const q = $<HTMLInputElement>('q'), res = $('results');
  let sel = 0, items: ReturnType<typeof T.search> = [];
  const show = () => {
    items = T.search(q.value, 25);
    if (!q.value.trim()) { res.style.display = 'none'; return; }
    res.innerHTML = items.length ? items.map((r, i) => `<div class="r ${i === sel ? 'sel' : ''}" data-i="${i}"><span class="k k-${r.node.kind}">${kindName(r.node.kind)}</span> <b>${esc(L(r.node).title)}</b><small>${esc(r.node.sec)} · ${esc(r.snippet)}</small></div>`).join('') : '<div class="r">No match</div>';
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
  const IT = getLang() === 'it';
  const chTitle = () => LC(CHAPTERS.find((c) => c.id === st.ch)!).title;
  const items: [string, () => void][] = [
    [(IT ? '📓 Capitolo → notebook Jupyter' : '📓 Chapter → Jupyter notebook'), () => download(`atg-${st.ch}.ipynb`, T.toNotebook(chNodes(), 'ATG Lab — ' + chTitle()), 'application/x-ipynb+json')],
    [(IT ? '📓 Segnalibri → notebook Jupyter' : '📓 Bookmarks → Jupyter notebook'), () => download('atg-bookmarks.ipynb', T.toNotebook([...bm].map((i) => T.byId.get(i)!), 'ATG Lab — bookmarks'), 'application/x-ipynb+json')],
    [(IT ? '📓 Tutto il percorso → notebook' : '📓 Whole reading path → notebook'), () => download('atg-all.ipynb', T.toNotebook(T.readingPath(), 'ATG Lab — full reading path'), 'application/x-ipynb+json')],
    ['---', () => {}],
    [(IT ? '🐍 Tutte le verifiche SymPy → .py' : '🐍 All SymPy checks → .py'), () => download('atg-checks.py', T.toPython(T.readingPath()), 'text/x-python')],
    [(IT ? '🐍 Verifiche del capitolo → .py' : '🐍 Chapter checks → .py'), () => download(`atg-${st.ch}.py`, T.toPython(chNodes()), 'text/x-python')],
    ['---', () => {}],
    [(IT ? '🔗 Grafo di traccia → JSON (nodi + archi)' : '🔗 Trace graph → JSON (nodes + edges)'), () => download('atg-trace.json', JSON.stringify({ nodes: NODES.map(({ body, py, ...m }) => ({ ...m, text: T.plain(body), hasPython: !!py })), edges: NODES.flatMap((n) => (n.deps ?? []).map((d) => ({ from: d, to: n.id, type: 'depends_on' }))), refs: REFS }, null, 1), 'application/json')],
    [(IT ? '📝 Tutto → Markdown' : '📝 Everything → Markdown'), () => download('atg-lab.md', CHAPTERS.map((c) => `## ${LC(c).title}\n\n_${LC(c).goal}_\n\n` + NODES.filter((n) => n.ch === c.id).map(T.toMarkdown).join('\n\n')).join('\n\n'), 'text/markdown')],
  ];
  dd.innerHTML = items.map(([l], i) => (l === '---' ? '<hr>' : `<button data-x="${i}">${l}</button>`)).join('') + `<hr><a id="jlLink" class="ddlink" target="_blank" rel="noopener">🧪 ${IT ? 'Apri le verifiche del capitolo in JupyterLite' : 'Open chapter checks in JupyterLite'} ↗</a>`;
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
  const applyMode = () => { document.body.classList.toggle('intuition', saved.mode === 'intuition'); $('modeBtn').textContent = saved.mode === 'intuition' ? tx('ideasOnly') : tx('ideasFormal'); $('modeBtn').classList.toggle('on', saved.mode === 'intuition'); };
  $('modeBtn').onclick = () => { saved.mode = saved.mode === 'intuition' ? 'full' : 'intuition'; persist(); applyMode(); };
  applyMode();
  $('menuBtn').onclick = () => document.body.classList.toggle('tocopen');
  document.body.addEventListener('click', (e) => { if (document.body.classList.contains('tocopen') && !(e.target as Element).closest('#toc,#menuBtn')) document.body.classList.remove('tocopen'); });
  const cl = (window as unknown as { claude?: { use?: (n: string) => Promise<DL> } }).claude;
  cl?.use?.('downloads').then((v) => (dlNs = v), () => {});
  const applyLang = () => {
    document.documentElement.lang = getLang();
    $('subtitle').textContent = tx('subtitle'); ($('q') as HTMLInputElement).placeholder = tx('search');
    $('exportBtn').textContent = tx('export'); $('langBtn').textContent = tx('langBtn');
    applyMode(); setupExport();
  };
  $('langBtn').onclick = () => { const l: Lang = getLang() === 'it' ? 'en' : 'it'; saved.lang = l; setLang(l); persist(); applyLang(); render(); };
  setLang((saved.lang as Lang) ?? (navigator.language?.toLowerCase().startsWith('it') ? 'it' : 'en'));
  applyLang();
  readHash();
  if (!saved.path && !onPath(path, st.ch) && !DICTIONARY.includes(st.ch)) path = 'full'; // deep link or returning reader
  window.addEventListener('hashchange', () => { readHash(); render(); if (st.node && st.view === 'read') go(st.node); });
  // remember the card a reader leaves from (chips, demos), so details and dictionary can lead back to it
  document.addEventListener('click', (e) => { const id = (e.target as Element).closest?.('.card')?.id.slice(2); const n = id && T.byId.get(id); if (n && onPath(path, n.ch)) home = { ch: n.ch, node: n.id }; }, true);
  setupSearch();
  render();
  if (st.node && st.view === 'read') go(st.node);
  let started = false;
  const start = () => { if (started) return; started = true; hydrateKatex().catch((e) => console.warn('KaTeX payload failed', e)); };
  const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  if (ric) ric(start, { timeout: 800 }); else setTimeout(start, 1);
  setTimeout(start, 1200); // hard fallback: some pages never report idle
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
