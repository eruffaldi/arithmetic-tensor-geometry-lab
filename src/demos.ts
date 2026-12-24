// Interactive demos. Each mounts into a host element; all numerics come from math.ts.
import * as M from './math';
import { Plot } from './plot';
import { getLang } from './i18n';

type Tex = (el: HTMLElement) => void;
type Demo = (host: HTMLElement, tex: Tex) => void;

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, html = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
};
const f3 = (v: number) => (Number.isFinite(v) ? (Math.abs(v) >= 1e5 ? v.toExponential(3) : (+v.toFixed(4)).toString()) : String(v));

function slider(host: HTMLElement, label: string, min: number, max: number, step: number, val: number, on: (v: number) => void, fmt = f3): HTMLInputElement {
  const wrap = h('label', { class: 'ctl' });
  const out = h('span', { class: 'val' }, fmt(val));
  const inp = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(val) });
  inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); on(+inp.value); });
  wrap.append(h('span', {}, label), inp, out);
  host.append(wrap);
  return inp;
}
function select(host: HTMLElement, label: string, opts: (string | number)[], val: string | number, on: (v: string) => void): HTMLSelectElement {
  const wrap = h('label', { class: 'ctl' });
  const s = h('select');
  opts.forEach((o) => s.append(h('option', { value: String(o) }, String(o))));
  s.value = String(val);
  s.addEventListener('change', () => on(s.value));
  wrap.append(h('span', {}, label), s);
  host.append(wrap);
  return s;
}
const controls = (host: HTMLElement) => { const c = h('div', { class: 'controls' }); host.append(c); return c; };
const readout = (host: HTMLElement) => { const r = h('div', { class: 'readout' }); host.append(r); return r; };
const plotBox = (host: HTMLElement, height = 240) => { const d = h('div'); host.append(d); return new Plot(d, height); };

// ---------------------------------------------------------------------------
const psi: Demo = (host, tex) => {
  const N = 200000;
  const P = M.chebyshevPsi(N);
  const st = { xmax: 100000, zeros: 0, fake: false, beta: 0.75, gamma: 14.134725 };
  const c = controls(host);
  select(c, 'x up to', [10000, 50000, 100000, 200000], st.xmax, (v) => { st.xmax = +v; draw(); });
  slider(c, 'true zeros used', 0, 10, 1, 0, (v) => { st.zeros = v; draw(); }, (v) => String(v));
  const cb = h('label', { class: 'ctl' }, '<span>inject off-line pair</span>');
  const chk = h('input', { type: 'checkbox' }); cb.prepend(chk); c.append(cb);
  chk.addEventListener('change', () => { st.fake = chk.checked; draw(); });
  slider(c, 'β of fake zero', 0.5, 0.95, 0.01, st.beta, (v) => { st.beta = v; draw(); });
  slider(c, 'γ of fake zero', 5, 60, 0.1, st.gamma, (v) => { st.gamma = v; draw(); });
  const pl = plotBox(host, 260);
  const ro = readout(host);
  function draw() {
    const xs: number[] = [], dev: number[] = [], up: number[] = [], lo: number[] = [], model: number[] = [];
    for (let i = 0; i <= 500; i++) {
      const x = Math.max(20, Math.round((st.xmax * i) / 500));
      xs.push(x); dev.push(P[x] - x); up.push(Math.sqrt(x)); lo.push(-Math.sqrt(x));
      let m = -Math.log(2 * Math.PI);
      for (let k = 0; k < st.zeros; k++) m += M.zeroPairTerm(x, 0.5, M.FIRST_ZEROS[k]);
      if (st.fake) m += M.zeroPairTerm(x, st.beta, st.gamma);
      model.push(m);
    }
    const series = [{ name: 'ψ(x) − x', x: xs, y: dev, slot: 1 }, { name: '±√x', x: xs, y: up, slot: 3, dash: true }, { name: ' ', x: xs, y: lo, slot: 3, dash: true }];
    if (st.zeros || st.fake) series.push({ name: st.fake ? 'zeros model (+fake)' : 'explicit formula, k zeros', x: xs, y: model, slot: 2 });
    pl.set(series, { xLabel: 'x', yLabel: 'deviation' });
    const x = st.xmax;
    ro.innerHTML = `At $x=${x}$: $\\psi(x)-x=${f3(P[x] - x)}$, $\\sqrt x=${f3(Math.sqrt(x))}$.` +
      (st.fake ? ` Fake pair amplitude $\\approx 2x^{\\beta}/|\\rho| = ${f3(2 * Math.pow(x, st.beta) / Math.hypot(st.beta, st.gamma))}$, i.e. $${f3(2 * Math.pow(x, st.beta - 0.5) / Math.hypot(st.beta, st.gamma))}\\sqrt x$ — it grows like $x^{\\beta-1/2}$ relative to the envelope.` : ' Add the fake pair to break the envelope.');
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const ledger: Demo = (host, tex) => {
  const c = controls(host);
  const wrap = h('label', { class: 'ctl' }, '<span>integer n</span>');
  const inp = h('input', { type: 'number', value: '360360', min: '2', max: '1000000000' });
  wrap.append(inp); c.append(wrap);
  const pl = plotBox(host, 220);
  const ro = readout(host);
  function draw() {
    const n = Math.max(2, Math.min(1e12, Math.trunc(+inp.value || 2)));
    const L = M.integerLedger(n);
    const xs = L.rows.map((_, i) => i);
    pl.set([
      { name: 'saving vₚ(n)·log p', x: xs, y: L.rows.map((r) => r.saving), slot: 1, kind: 'bar' },
      { name: 'cumulative', x: xs, y: L.rows.map((_, i) => L.rows.slice(0, i + 1).reduce((s, r) => s + r.saving, 0)), slot: 2 },
      { name: 'log|n|', x: xs, y: xs.map(() => L.size), slot: 3, dash: true },
    ], { xTicks: L.rows.map((r, i) => ({ v: i, label: `${r.p}${r.e > 1 ? '^' + r.e : ''}` })), yLabel: 'nats' });
    ro.innerHTML = `$n=${L.rows.map((r) => r.p + (r.e > 1 ? '^{' + r.e + '}' : '')).join('\\cdot ')}$. Sum of savings $=${f3(L.total)}$, $\\log|n|=${f3(L.size)}$: <b>equality</b>, i.e. $|n|\\prod_p|n|_p=1$.`;
    tex(ro);
  }
  inp.addEventListener('input', draw);
  draw();
};

// ---------------------------------------------------------------------------
const bombieri: Demo = (host, tex) => {
  const st = { r: 9, g: 1 };
  const c = controls(host);
  select(c, 'r (Q = r²)', [2, 3, 4, 5, 7, 8, 9, 11, 13, 16, 25, 27, 32], st.r, (v) => { st.r = +v; draw(); });
  slider(c, 'genus g', 0, 12, 1, st.g, (v) => { st.g = v; draw(); }, (v) => String(v));
  const pl = plotBox(host, 230);
  const ro = readout(host);
  function draw() {
    const { r, g } = st;
    const L = M.bombieriLedger(r, g);
    const gs = Array.from({ length: Math.max(13, Math.ceil((r * (r - 1)) / 2) + 2) }, (_, i) => i);
    const her = M.hermitian(r);
    pl.set([
      { name: 'Bombieri Q+(2g+1)√Q', x: gs, y: gs.map((x) => M.bombieriBound(L.Q, x)), slot: 1 },
      { name: 'Weil Q+1+2g√Q', x: gs, y: gs.map((x) => M.weilBound(L.Q, x)), slot: 2, dash: true },
      { name: 'Hermitian curve', x: [her.g], y: [her.N], slot: 3, kind: 'dot' },
    ], { xLabel: 'genus g', yLabel: 'max #points' });
    const valid = L.kernelExcess > 0;
    ro.innerHTML = `$Q=${L.Q}$, $a=r-1=${L.a}$, $b=r+2g=${L.b}$. Kernel excess $r-(g+1)^2=${L.kernelExcess}$ ` +
      (valid ? '<span class="ok">&gt; 0 ✓ (a nonzero τ exists)</span>' : '<span class="bad">≤ 0 ✗ — Riemann–Roch gives no kernel, argument not applicable</span>') +
      `.<br>Pole budget $ar+bQ=${L.poles}$; zeros $\\ge r(N-1)$ ⇒ $N\\le ${f3(L.poles / r + 1)}=Q+(2g+1)\\sqrt Q=${f3(M.bombieriBound(L.Q, g))}$ vs Weil $${f3(M.weilBound(L.Q, g))}$.` +
      `<br>Hermitian curve over $\\mathbb F_{${L.Q}}$: $g=${her.g}$, $N=r^3+1=${her.N}$ $=Q+1+2g\\sqrt Q=${M.weilBound(L.Q, her.g)}$: Weil is sharp, so exponent ½ is optimal.`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const vander: Demo = (host, tex) => {
  let Mx = 40;
  const c = controls(host);
  slider(c, 'M', 5, 300, 1, Mx, (v) => { Mx = v; draw(); }, (v) => String(v));
  const p1 = plotBox(host, 210), p2 = plotBox(host, 200);
  const ro = readout(host);
  function draw() {
    const ps = M.sieve(Math.min(Mx, 60));
    const xs = ps.map((_, i) => i);
    p1.set([
      { name: 'Fermat count Σ⌊j/p⌋', x: xs, y: ps.map((p) => M.fermatCount(Mx, p)), slot: 1, kind: 'bar' },
      { name: 'true vₚ(n)', x: xs, y: ps.map((p) => M.vandermondeValuation(Mx, p)), slot: 2, kind: 'bar' },
    ], { xTicks: ps.map((p, i) => ({ v: i, label: String(p) })), yLabel: 'valuation', title: `divisibility of n = ∏ j!, j ≤ ${Mx}` });
    const ms: number[] = [], mer: number[] = [], lg: number[] = [];
    for (let m = 2; m <= Mx; m++) { ms.push(m); mer.push(M.mertensSum(m)); lg.push(Math.log(m)); }
    p2.set([{ name: 'Σ log p / p', x: ms, y: mer, slot: 1 }, { name: 'log M', x: ms, y: lg, slot: 3, dash: true }], { xLabel: 'M', title: 'Mertens: difference stays bounded' });
    const logn = Array.from({ length: Mx + 1 }, (_, j) => M.lgamma(j + 1)).reduce((a, b) => a + b, 0);
    const lhs = M.sieve(Mx).reduce((s, p) => s + M.fermatCount(Mx, p) * Math.log(p), 0);
    ro.innerHTML = `Eq. (2): $\\sum_p\\sum_j\\lfloor j/p\\rfloor\\log p=${f3(lhs)}\\ \\le\\ \\log|n|=${f3(logn)}\\ \\le\\ \\binom{M+1}2\\log M=${f3(((Mx * (Mx + 1)) / 2) * Math.log(Mx))}$. Mertens difference: $${f3(M.mertensSum(Mx) - Math.log(Mx))}$.`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const rank41: Demo = (host, tex) => {
  const st = { q: 3, m: 1 };
  const c = controls(host);
  select(c, 'q', [2, 3, 5, 7], st.q, (v) => { st.q = +v; draw(); });
  select(c, 'm', [1, 2, 3], st.m, (v) => { st.m = +v; draw(); });
  const ro = readout(host);
  function draw() {
    const { q, m } = st;
    if (Math.pow(q, m + 2) > 400000) { ro.innerHTML = 'Too large for brute force here (q^(m+2) > 400 000).'; return; }
    const a = M.rankTable(q, m, 'v'), b = M.rankTable(q, m, 'v-b');
    const row = (name: string, r: number[]) => `<tr><td>${name}</td>${r.map((x) => `<td>${x} = ${q}<sup>${Math.round(Math.log(x) / Math.log(q))}</sup></td>`).join('')}</tr>`;
    ro.innerHTML = `<table class="mt"><tr><th>brute force</th><th>$u$</th><th>$(u,c)$</th><th>$(u,c,y)$</th></tr>${row('c = v', a)}${row('c = v − b mod q', b)}</table>
    <p>Rows enumerated: $q^{m+2}=${Math.pow(q, m + 2)}$. In the second row reading $y$ multiplies the rank by $q=${q}$: the residue $c$ does not determine $y$. This factor is what $e(T)$ measures (§6.4).</p>`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const temperature: Demo = (host, tex) => {
  let omega = 2.371552;
  const c = controls(host);
  slider(c, 'ω (matrix mult. exponent)', 2.0, 3.0, 0.001, omega, (v) => { omega = v; draw(); });
  const svgHost = h('div', { class: 'svgbox' }); host.append(svgHost);
  const ro = readout(host);
  function draw() {
    const W = 600, X = (t: number) => 30 + ((t - 0.9) / 1.2) * (W - 60);
    const lo = M.tempLower(), lw = M.tempLower(omega);
    const mk = (t: number, lab: string, cls: string, up: boolean) => `<line x1="${X(t)}" x2="${X(t)}" y1="44" y2="76" class="${cls}"/><text x="${X(t)}" y="${up ? 36 : 94}" text-anchor="middle" class="lbl">${lab}</text>`;
    svgHost.innerHTML = `<svg viewBox="0 0 ${W} 110" width="100%">
      <rect x="${X(lo)}" y="52" width="${X(1.5) - X(lo)}" height="16" class="allowed"/>
      <rect x="${X(lw)}" y="52" width="${X(1.5) - X(lw)}" height="16" class="allowed2"/>
      <line x1="${X(0.9)}" x2="${X(2.1)}" y1="60" y2="60" class="axis"/>
      ${mk(1, 'diameter 1 ✗', 'tk bad', true)}${mk(lo, '3log2/log7 ≈ ' + lo.toFixed(4), 'tk', false)}${mk(lw, '3/ω ≈ ' + lw.toFixed(4), 'tk', true)}${mk(1.5, 'W = 3/2 ✓', 'tk ok', false)}${mk(2, 'merge ≤ 2', 'tk', true)}
    </svg>`;
    ro.innerHTML = `Allowed window for $\\tau(\\triangle)$: $[${f3(lw)},\\ 1.5]$. Lower bounds come from fast matrix multiplication ($\\langle s,s,s\\rangle\\le D(R)$), the upper from Strassen’s degeneration. The actual value is the half-perimeter $W=\\frac32$, forced by [14, Thm 5.3]. Run backwards with $\\tau=\\frac32$: $3\\log s\\le\\frac32\\log R\\Rightarrow R\\ge s^2$.`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const width: Demo = (host, tex) => {
  type St = { S: M.Pt[]; x: M.Pt; logN: number };
  const presets: Record<string, St> = {
    'copy from O to (1,0)': { S: [[0, 0]], x: [1, 0], logN: Math.log(2) },
    'Ex 4.4: third reader': { S: [[0, 0], [1, 0]], x: [0, 1], logN: Math.log(2) },
    'inside hull: free': { S: [[0, 0], [1, 0], [0, 1]], x: [0.3, 0.3], logN: Math.log(2) },
    'final copy at D/100 (§6.8)': { S: [[0, 0], [1, 0]], x: [0.01, 0], logN: Math.log(5) },
    'reflection gain (§6.10)': { S: [[0, 0], [-1, 1]], x: [-1, -1], logN: Math.log(5) },
    'aperture: K_y and vD (§6.9)': { S: [[0, 0], [1.6, -0.8], [-2.4, 0.8]], x: [0.3, 0], logN: Math.log(5) },
  };
  let st: St = JSON.parse(JSON.stringify(presets['Ex 4.4: third reader']));
  const c = controls(host);
  select(c, 'preset', Object.keys(presets), 'Ex 4.4: third reader', (v) => { st = JSON.parse(JSON.stringify(presets[v])); draw(); });
  const add = h('button', { class: 'btn' }, '+ holder'); c.append(add);
  const del = h('button', { class: 'btn' }, '− holder'); c.append(del);
  add.onclick = () => { st.S.push([Math.random() * 2 - 1, Math.random() * 2 - 1]); draw(); };
  del.onclick = () => { if (st.S.length > 1) st.S.pop(); draw(); };
  const row = h('div', { class: 'two' }); host.append(row);
  const svgHost = h('div', { class: 'svgbox' }); row.append(svgHost);
  const plHost = h('div'); row.append(plHost);
  const pl = new Plot(plHost, 260);
  const ro = readout(host);
  const VB = 2.8, SZ = 320;
  const toS = ([x, y]: M.Pt) => [SZ / 2 + (x / VB) * (SZ / 2), SZ / 2 - (y / VB) * (SZ / 2)];
  const fromS = (px: number, py: number): M.Pt => [((px - SZ / 2) / (SZ / 2)) * VB, (-(py - SZ / 2) / (SZ / 2)) * VB];
  let drag: { i: number } | null = null;
  function draw() {
    const hull = M.convexHull(st.S), hull2 = M.convexHull([...st.S, st.x]);
    const poly = (H: M.Pt[]) => H.map((p) => toS(p).join(',')).join(' ');
    const grid = [-2, -1, 1, 2].map((t) => { const [a] = toS([t, 0]); const [, b] = toS([0, t]); return `<line x1="${a}" x2="${a}" y1="0" y2="${SZ}" class="g"/><line y1="${b}" y2="${b}" x1="0" x2="${SZ}" class="g"/>`; }).join('');
    const [ox, oy] = toS([0, 0]);
    svgHost.innerHTML = `<svg viewBox="0 0 ${SZ} ${SZ}" width="100%" style="touch-action:none;max-width:${SZ}px">
      ${grid}<line x1="0" x2="${SZ}" y1="${oy}" y2="${oy}" class="ax"/><line y1="0" y2="${SZ}" x1="${ox}" x2="${ox}" class="ax"/>
      <polygon points="${poly(hull2)}" class="hull2"/><polygon points="${poly(hull)}" class="hull"/>
      ${st.S.map((p, i) => { const [a, b] = toS(p); return `<circle cx="${a}" cy="${b}" r="9" class="pt" data-i="${i}"/>`; }).join('')}
      ${(() => { const [a, b] = toS(st.x); return `<circle cx="${a}" cy="${b}" r="9" class="pt2" data-i="-1"/><text x="${a + 11}" y="${b - 8}" class="lbl">x</text>`; })()}
    </svg>`;
    const svg = svgHost.querySelector('svg')!;
    const pos = (e: PointerEvent) => { const r = svg.getBoundingClientRect(); return fromS(((e.clientX - r.left) / r.width) * SZ, ((e.clientY - r.top) / r.height) * SZ); };
    svg.querySelectorAll('circle').forEach((el) => el.addEventListener('pointerdown', (e) => { drag = { i: +(el as SVGElement).dataset.i! }; (e.target as Element).setPointerCapture?.((e as PointerEvent).pointerId); e.preventDefault(); }));
    svg.addEventListener('pointermove', (e) => { if (!drag) return; const p = pos(e as PointerEvent); if (drag.i < 0) st.x = p; else st.S[drag.i] = p; update(); });
    svg.addEventListener('pointerup', () => { if (drag) { drag = null; draw(); } });
    update();
  }
  function update() {
    const hull = M.convexHull(st.S), hull2 = M.convexHull([...st.S, st.x]);
    const poly = (H: M.Pt[]) => H.map((p) => toS(p).join(',')).join(' ');
    svgHost.querySelector('.hull')?.setAttribute('points', poly(hull));
    svgHost.querySelector('.hull2')?.setAttribute('points', poly(hull2));
    svgHost.querySelectorAll('circle').forEach((el) => { const i = +(el as SVGElement).dataset.i!; const [a, b] = toS(i < 0 ? st.x : st.S[i]); el.setAttribute('cx', String(a)); el.setAttribute('cy', String(b)); });
    const lab = svgHost.querySelector('text'); if (lab) { const [a, b] = toS(st.x); lab.setAttribute('x', String(a + 11)); lab.setAttribute('y', String(b - 8)); }
    const { cost, integrand } = M.copyCost(st.S, st.x, 360);
    const th = integrand.map((_, i) => i);
    const hS = th.map((i) => Math.max(0, M.support(st.S, (2 * Math.PI * i) / 360)));
    pl.set([{ name: 'h_S(P)₊', x: th, y: hS, slot: 1, dash: true }, { name: '(x·P − h_S(P))₊', x: th, y: integrand, slot: 2 }],
      { xLabel: 'direction θ (deg)', title: 'integrand over directions', xTicks: [0, 90, 180, 270, 360].map((v) => ({ v, label: v + '°' })) });
    const W0 = M.meanWidth(st.S), W1 = M.meanWidth([...st.S, st.x]);
    ro.innerHTML = `$W(S)=${f3(W0)}$ (half perimeter), $W(S\\cup\\{x\\})=${f3(W1)}$. Copy cost increment $=${f3(cost)}$ (numerical ∫ of the orange curve ÷2 agrees). For an $N$-valued label with $\\log N=${f3(st.logN)}$: cost $\\le ${f3(cost * st.logN)}$ nats.` +
      (cost < 1e-9 ? ' <b>x is inside the hull: copying is free.</b>' : '');
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const smith: Demo = (host, tex) => {
  const presets: Record<string, string> = {
    'Ex 5.1: [[1,1],[1,1+p]], p=3': '1 1\n1 4',
    'p²·I₃ (visible divisibility)': '9 0 0\n0 9 0\n0 0 9',
    'Vandermonde 0..3': '1 0 0 0\n1 1 1 1\n1 2 4 8\n1 3 9 27',
    'diag(1, 2, 12)': '1 0 0\n0 2 0\n0 0 12',
  };
  const c = controls(host);
  const ta = h('textarea', { rows: '4', cols: '22', spellcheck: 'false' }) as HTMLTextAreaElement;
  ta.value = presets['Ex 5.1: [[1,1],[1,1+p]], p=3'];
  select(c, 'preset', Object.keys(presets), Object.keys(presets)[0], (v) => { ta.value = presets[v]; draw(); });
  const wrap = h('label', { class: 'ctl' }, '<span>prime p</span>'); const pin = h('input', { type: 'number', value: '3', min: '2' }); wrap.append(pin); c.append(wrap);
  const mt = h('label', { class: 'ctl col' }, '<span>integer matrix (rows)</span>'); mt.append(ta); c.append(mt);
  const pl = plotBox(host, 200);
  const ro = readout(host);
  function draw() {
    const A = ta.value.trim().split('\n').map((r) => r.trim().split(/[\s,]+/).map(Number));
    if (!A.length || A.some((r) => r.length !== A[0].length || r.some((v) => !Number.isFinite(v)))) { ro.textContent = 'Enter a rectangular integer matrix.'; return; }
    const p = Math.max(2, Math.trunc(+pin.value));
    const F = M.matrixFunctionals(A, p);
    const tot = M.totalSavings(A);
    const sum = tot.reduce((s, t) => s + t.saving, 0), size = M.frobeniusLogNorm(A);
    pl.set([
      { name: 'saving H − Bₚ', x: tot.map((_, i) => i), y: tot.map((t) => t.saving), slot: 1, kind: 'bar' },
      { name: 'log‖T‖₂ (budget)', x: tot.map((_, i) => i), y: tot.map(() => size), slot: 3, dash: true },
    ], { xTicks: tot.map((t, i) => ({ v: i, label: 'p=' + t.p })), title: 'product formula ledger' });
    ro.innerHTML = `Smith diagonal: $(${F.d.join(',\\,')})$, rank $r=${F.r}$. At $p=${p}$: exponents $a_i=(${F.a.join(',')})$.<br>
      $H=\\log r=${f3(F.H)}$, $P_p=\\log\\sum p^{-a_i}=${f3(F.P)}$, saving $=${f3(F.saving)}$ = visible $a_{\\min}\\log p=${f3(F.visible)}$ + hidden $${f3(F.hidden)}$ (≤ $\\log r$).<br>
      All primes: $\\sum_p(H-B_p)=${f3(sum)}\\ \\le\\ \\log\\|T\\|_2=${f3(size)}$ ${sum <= size + 1e-12 ? '✓' : '✗'}.`;
    tex(ro);
  }
  ta.addEventListener('input', draw); pin.addEventListener('input', draw);
  draw();
};

// ---------------------------------------------------------------------------
const pressure: Demo = (host, tex) => {
  const st = { l: 1, a: Math.log(2), N: 10 };
  const c = controls(host);
  slider(c, 'wire length ℓ', 0.25, 3, 0.05, st.l, (v) => { st.l = v; draw(); });
  slider(c, 'score a', 0.05, 3, 0.01, st.a, (v) => { st.a = v; draw(); });
  slider(c, 'copies N', 2, 150, 1, st.N, (v) => { st.N = v; draw(); }, (v) => String(v));
  const pl = plotBox(host, 240);
  const ro = readout(host);
  function draw() {
    const as: number[] = [], R: number[] = [], fin: number[] = [];
    for (let i = 1; i <= 40; i++) { const a = (3 * i) / 40; as.push(a); R.push(M.pressureWire(a, st.l)); fin.push(M.bestFiniteRate(st.N, a, st.l, 30 * st.N).rate); }
    pl.set([{ name: 'pressure R(a)', x: as, y: R, slot: 1 }, { name: `best rate, N = ${st.N}`, x: as, y: fin, slot: 2, dash: true },
      { name: 'current a', x: [st.a], y: [M.pressureWire(st.a, st.l)], slot: 3, kind: 'dot' }], { xLabel: 'score a', yLabel: 'rate' });
    const b = M.bestFiniteRate(st.N, st.a, st.l, 50 * st.N);
    ro.innerHTML = `$R(a)=\\ell\\log\\frac1{1-e^{-a/\\ell}}=${f3(M.pressureWire(st.a, st.l))}$, optimal degree per copy $\\delta^*=${f3(M.pressureArgmax(st.a, st.l))}$ $=-R'(a)$. Best finite rate at $N=${st.N}$: $${f3(b.rate)}$ at $D=${b.D}$ ($D/N=${f3(b.D / st.N)}$). With $\\ell=1,a=\\log2$: paper gives 0.455 ($N$=10), 0.658 ($N$=100), limit $\\log2$.`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const ledger6: Demo = (host, tex) => {
  const st = { lm: 12, xi: 0.05, q: 101, E: 2 };
  const c = controls(host);
  slider(c, 'log₁₀ m', 2, 40, 1, st.lm, (v) => { st.lm = v; draw(); }, (v) => String(v));
  slider(c, 'ξ', 0.001, 0.2, 0.001, st.xi, (v) => { st.xi = v; draw(); });
  slider(c, 'q', 3, 1000, 1, st.q, (v) => { st.q = v; draw(); }, (v) => String(v));
  slider(c, 'entropy E', 0, 50, 0.5, st.E, (v) => { st.E = v; draw(); });
  const pl = plotBox(host, 200);
  const ro = readout(host);
  function draw() {
    const logm = st.lm * Math.log(10);
    const A = Math.floor(Math.sqrt(logm));
    const surplus = Math.exp(st.xi * logm), extra = A * Math.log(st.q);
    pl.set([
      { name: 'savings beyond m·log q (= m^ξ)', x: [0], y: [surplus], slot: 1, kind: 'bar' },
      { name: 'size beyond m·log q (A log q + E)', x: [1], y: [extra + st.E], slot: 2, kind: 'bar' },
    ], { xTicks: [{ v: 0, label: 'savings' }, { v: 1, label: 'size' }], logY: false, title: 'per output, beyond break-even' });
    ro.innerHTML = `Break-even: $m$ tags save $m\\log q$, $m$ digits cost $m\\log q$ (cancel). Left: the zero’s surplus $m^\\xi=${f3(surplus)}$. Right: $A\\log q+E=${f3(extra)}+${f3(st.E)}$ with $A=\\lfloor\\sqrt{\\log m}\\rfloor=${A}$. ` +
      (surplus > extra + st.E ? '<span class="ok">Surplus wins ⇒ arithmetic cannot afford unpaid information in the extra digits ⇒ $e(T)\\le o(1)$.</span>' : '<span class="bad">Not yet: increase m — $m^\\xi$ eventually beats $\\sqrt{\\log m}\\,\\log q$.</span>');
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const dwork: Demo = (host, tex) => {
  const ps = M.sieve(100);
  const pl = plotBox(host, 230);
  pl.set([
    { name: '1/p (Vandermonde)', x: ps, y: ps.map((p) => 1 / p), slot: 3, dash: true },
    { name: 'γₚ = p/(p²−1) (Lubin–Tate)', x: ps, y: ps.map(M.lubinTateSlope), slot: 2 },
    { name: 'dₚ = (p−1)/p² (Dwork)', x: ps, y: ps.map(M.dworkSlope), slot: 1 },
  ], { xLabel: 'prime p', logY: true, logX: true, yLabel: 'rate per unit' });
  const ro = readout(host);
  ro.innerHTML = `All three agree to first order ($\\approx1/p$): $\\gamma_p=\\frac1p+\\frac1{p^3}+\\dots$, $d_p=\\frac1p-\\frac1{p^2}$. Dwork’s rate holds at <b>every unramified prime</b> with no auxiliary CM field: the price of exponential series is only $1/p^2$. Weight in the prime sum: $d_p\\log p$.`;
  tex(ro);
};

// ---------------------------------------------------------------------------
const slope: Demo = (host, tex) => {
  const st = { p: 5, k: 3 };
  const c = controls(host);
  select(c, 'p', [2, 3, 5, 7, 11, 13], st.p, (v) => { st.p = +v; draw(); });
  select(c, 'k factors', [2, 3, 4, 5, 6], st.k, (v) => { st.k = +v; draw(); });
  const ro = readout(host);
  function draw() {
    const { p, k } = st;
    const full = M.polyPow(M.gPoly(p), k), filt = M.slopeFiltered(p, k);
    const fmtP = (P: M.Poly) => [...P.entries()].sort((a, b) => a[0] - b[0]).filter(([, c]) => c !== 0n)
      .map(([e, c]) => `<tr><td>$X^{${e}}$</td><td>${c}</td><td>${M.vpBig(c, p)}</td></tr>`).join('');
    ro.innerHTML = `<div class="two"><div><b>unfiltered $g^{${k}}$</b><table class="mt"><tr><th>mono</th><th>coeff</th><th>$v_p$</th></tr>${fmtP(full)}</table></div>
      <div><b>slope-filtered $v_${k}$</b><table class="mt"><tr><th>mono</th><th>coeff</th><th>$v_p$</th></tr>${fmtP(filt)}</table></div></div>
      <p>$g(X)=1+${p}X+X^2$. In the middle degree $X^{${k}}$ the unfiltered coefficient mixes all splittings (valuation ${M.vpBig(full.get(k) ?? 0n, p)}); the filter keeps only the splitting where each factor carries $1/i$ of the degree, so it has valuation $${M.vpBig(filt.get(k) ?? 0n, p)}=k$: <b>one tag per factor</b>.</p>`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const aperture: Demo = (host, tex) => {
  const st = { lo: 2, hi: 3, v: 0.01, L: 1 };
  const c = controls(host);
  slider(c, 'cone r/s ≥', 0.5, 5, 0.05, st.lo, (v) => { st.lo = v; draw(); });
  slider(c, 'cone r/s ≤', 0.6, 8, 0.05, st.hi, (v) => { st.hi = v; draw(); });
  slider(c, 'v (copy at vD)', 0.005, 0.5, 0.005, st.v, (v) => { st.v = v; draw(); });
  const svgHost = h('div', { class: 'svgbox' }); host.append(svgHost);
  const ro = readout(host);
  function draw() {
    const hi = Math.max(st.hi, st.lo + 0.05);
    const D = M.apertureDelta(st.lo, hi);
    const S = 160, cx = S / 2, cy = S / 2, R = 70;
    const a1 = Math.atan(st.lo), a2 = Math.atan(hi);
    const arc = (a: number) => `${cx + R * Math.cos(a)},${cy - R * Math.sin(a)}`;
    const Ky: M.Pt[] = [[0, 0], [2 * st.L, -st.L], [-3 * st.L, st.L]];
    const vD: M.Pt = [st.v, 0];
    const cost = M.copyCost(Ky, vD).cost;
    const sc = 18, P = (p: M.Pt) => `${cx + p[0] * sc},${cy - p[1] * sc}`;
    svgHost.innerHTML = `<div class="two"><svg viewBox="0 0 ${S} ${S}" width="100%" style="max-width:240px"><text x="4" y="12" class="lbl">momenta P=(s,r)</text>
      <line x1="0" x2="${S}" y1="${cy}" y2="${cy}" class="ax"/><line y1="0" y2="${S}" x1="${cx}" x2="${cx}" class="ax"/>
      <path d="M${cx},${cy} L${arc(a1)} A${R},${R} 0 0 0 ${arc(a2)} Z" class="cone"/><text x="${cx + 30}" y="${cy - 60}" class="lbl">Ω</text></svg>
      <svg viewBox="0 0 ${S} ${S}" width="100%" style="max-width:240px"><text x="4" y="12" class="lbl">positions</text>
      <line x1="0" x2="${S}" y1="${cy}" y2="${cy}" class="ax"/><line y1="0" y2="${S}" x1="${cx}" x2="${cx}" class="ax"/>
      <polygon points="${Ky.map(P).join(' ')}" class="hull"/><circle cx="${cx + sc}" cy="${cy}" r="3" class="pt"/><text x="${cx + sc + 4}" y="${cy + 12}" class="lbl">D</text>
      <circle cx="${cx + Math.max(st.v * sc, 3)}" cy="${cy}" r="4" class="pt2"/><text x="4" y="${S - 6}" class="lbl">K_y (L=1) and copy at vD</text></svg></div>`;
    const ok = st.lo >= 2 - 1e-9 && hi <= 3 + 1e-9 || true;
    ro.innerHTML = `$\\Delta=\\int_\\Omega s\\,d\\mu=\\tfrac12(\\sin\\arctan ${f3(hi)}-\\sin\\arctan ${f3(st.lo)})=${f3(D)}$ (paper: $\\Omega=\\{2\\le r/s\\le3\\}$, $\\Delta\\approx0.0271$).<br>
      Copy increment of $vD$ over $K_y$: $W(K_y\\cup\\{vD\\})-W(K_y)=${f3(cost)}\\ \\ge\\ v\\Delta_{2,3}=${f3(st.v * M.apertureDelta(2, 3))}$ ${cost + 1e-12 >= st.v * M.apertureDelta(2, 3) ? '✓' : '✗'}. Per extra digit the gain is $\\ge v\\Delta\\log q$; with $A$ digits: $c_0A$, $c_0=\\Delta\\log q/100$.${ok ? '' : ''}`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const half: Demo = (host, tex) => {
  const st = { beta: 0.7 };
  const c = controls(host);
  slider(c, 'β* (real part of the zero)', 0.5, 1, 0.005, st.beta, (v) => { st.beta = v; draw(); });
  const pl = plotBox(host, 240);
  const ro = readout(host);
  function draw() {
    const delta = Math.max(0, (st.beta - 0.5) / 10 - 1e-6), xi = delta / 1000;
    const th: number[] = [], gain: number[] = [], cost: number[] = [];
    for (let i = 0; i <= 200; i++) { const t = i / 200; th.push(t); gain.push(t * (1 - xi) + st.beta - 1); cost.push(1 - (2 + 60 * xi) * t); }
    const lo = (1 - st.beta) / (1 - xi), hiT = 1 / (2 + 60 * xi);
    pl.set([
      { name: 'gain margin: θ(1−ξ)+β*−1', x: th, y: gain, slot: 1 },
      { name: 'budget margin: 1−(2+60ξ)θ', x: th, y: cost, slot: 2 },
      { name: 'chosen θ = ½ − δ', x: [0.5 - delta], y: [0], slot: 3, kind: 'dot' },
    ], { xLabel: 'θ, where m = X^θ', yLabel: 'margin / log X', yMin: -0.6, yMax: 0.6 });
    ro.innerHTML = `Both margins must be $>0$: need $\\theta>${f3(lo)}$ (surplus beats $m^\\xi$) and $\\theta<${f3(hiT)}$ (angular budget $m^{2+60\\xi}=o(X)$). ` +
      (lo < hiT ? `<span class="ok">Window open: $(${f3(lo)},${f3(hiT)})$; the paper takes $\\theta=\\frac12-\\delta=${f3(0.5 - delta)}$ with $\\delta=${f3(delta)}$.</span>` : '<span class="bad">Window closed: at β* = ½ gain (linear in m) and cost (quadratic in m) meet exactly at θ = ½. That is the critical line.</span>');
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const prop91: Demo = (host, tex) => {
  const st = { eps: 0.05, c: 1, E: 1 };
  const c = controls(host);
  slider(c, 'ε = Σw − M', 0.001, 0.3, 0.001, st.eps, (v) => { st.eps = v; draw(); });
  slider(c, 'constant c', 0, 10, 0.1, st.c, (v) => { st.c = v; draw(); });
  slider(c, 'fixed E (qualitative)', 0, 10, 0.1, st.E, (v) => { st.E = v; draw(); });
  const pl = plotBox(host, 230);
  const ro = readout(host);
  function draw() {
    const ms: number[] = [], ent: number[] = [];
    for (let m = 1; m <= 400; m += 3) { ms.push(m); ent.push(Math.min(1, Math.exp(1 - (m * st.eps - st.c)))); }
    pl.set([{ name: 'entropic: κ/ℓ ≤ e^{1−ϱ}', x: ms, y: ent, slot: 1 }], { xLabel: 'multiplicity m', logY: true, yLabel: 'max load fraction', yMin: 1e-12, yMax: 1 });
    const mStar = (st.c + st.E) / st.eps;
    ro.innerHTML = `<b>Qualitative</b> ($\\kappa=1$): contradiction as soon as $m>(c+E)/\\varepsilon=${f3(mStar)}$. One inequality suffices, because nondegeneracy says the load is exactly 1.<br>
      <b>Entropic</b>: the inequality only forces the load to be exponentially small ($\\varrho=m\\varepsilon-c$), never zero, so a <i>second, independent lower bound</i> is needed. That is Thm 6.3.`;
    tex(ro);
  }
  draw();
};

// ---------------------------------------------------------------------------
const roadmap: Demo = (host) => {
  const L: [string, string, string][] = [
    ['eq-explicit', '1  a zero off the line', 'ψ(x) deviates by x^β'],
    ['eq-excess', '   ⇒ prime excess', 'surplus m^ξ in Σ d_p log p'],
    ['thm-dwork', '   ⇒ tags at each prime', 'Dwork: saving d_p log p per degree'],
    ['def-pressure', '   ⇒ pressure gains', 'convexity: price drop ⇒ rate gain'],
    ['thm-pf', '   ⇒ product formula', 'Σ savings ≤ size + entropy'],
    ['thm-upper', 'UPPER: e(T) ≤ o(1)', 'no unpaid info mod q'],
  ];
  const R: [string, string, string][] = [
    ['eq-copy', '2  copy cost = what sticks out', 'W(S∪x) − W(S)'],
    ['eq-aperture', '   aperture cone Ω', 'gain Δ log q per extra digit'],
    ['con-shares', '   shares of w', 'tags at low read cost'],
    ['con-filters', '   slope filters', 'tags add across factors'],
    ['con-reflection', '   reflection + clock', 'multiplicity without width'],
    ['thm-lower', 'LOWER: e(T) ≥ c₀A', 'grows without bound'],
  ];
  const W = 680, bw = 300, bh = 46, gy = 14, top = 30;
  const box = (x: number, y: number, [id, t, s]: [string, string, string], cls: string) =>
    `<g class="rm ${cls}" data-id="${id}" transform="translate(${x},${y})" style="cursor:pointer"><rect width="${bw}" height="${bh}" rx="8"/><text x="12" y="19" class="t">${t.trim()}</text><text x="12" y="36" class="s">${s}</text></g>`;
  let svg = `<text x="${20 + bw / 2}" y="18" text-anchor="middle" class="h">Arithmetic (uses the zero)</text><text x="${W - 20 - bw / 2}" y="18" text-anchor="middle" class="h">Geometry (never sees primes)</text>`;
  L.forEach((b, i) => { svg += box(20, top + i * (bh + gy), b, i === L.length - 1 ? 'end a' : 'a'); if (i) svg += `<line x1="${20 + bw / 2}" x2="${20 + bw / 2}" y1="${top + i * (bh + gy) - gy}" y2="${top + i * (bh + gy)}" class="ln"/>`; });
  R.forEach((b, i) => { svg += box(W - 20 - bw, top + i * (bh + gy), b, i === R.length - 1 ? 'end geo' : 'geo'); if (i) svg += `<line x1="${W - 20 - bw / 2}" x2="${W - 20 - bw / 2}" y1="${top + i * (bh + gy) - gy}" y2="${top + i * (bh + gy)}" class="ln"/>`; });
  const yb = top + 6 * (bh + gy) + 10;
  svg += `<path d="M${20 + bw / 2},${yb - gy - 4} L${W / 2},${yb + 14}" class="ln"/><path d="M${W - 20 - bw / 2},${yb - gy - 4} L${W / 2},${yb + 14}" class="ln"/>`;
  svg += box(W / 2 - bw / 2, yb + 14, ['thm-contra', '3  contradiction: c₀A ≤ o(1)', 'so every zero has β = ½ (and ½ from m vs m²)'], 'end c');
  host.innerHTML = `<div class="svgbox roadmap"><svg viewBox="0 0 ${W} ${yb + 14 + bh + 6}" width="100%">${svg}</svg></div><div class="readout">Tap a box to read that step. Left column = chapter 7, right column = chapter 8, bottom = chapter 9.</div>`;
  host.querySelectorAll<SVGGElement>('.rm').forEach((g) => g.addEventListener('click', () => { location.hash = g.dataset.id!; }));
};

// ---------------------------------------------------------------------------
// Bookshelf metaphor: Chebyshev's budget, the hidden extra book, powering = zoom, and the two limits on m.
const mkShelf = (show: number[]): Demo => (host, tex) => {
  const IT = getLang() === 'it';
  const T = (en: string, it: string) => (IT ? it : en);
  const st = { step: show[0], N: 5, eps: 0.03, m: 4, lx: 12, beta: 0.7, th: 0.45 };
  const tabs = h('div', { class: 'controls shelf-tabs' }); host.append(tabs);
  const steps = [T('The shelf', 'Lo scaffale'), T('One book too many', 'Un libro di troppo'), '', ''];
  const ctl = h('div', { class: 'controls' }); host.append(ctl);
  const pic = h('div', { class: 'svgbox shelfbox' }); host.append(pic);
  const ro = readout(host);
  let W = 640; const PAD = 16;
  const narrow = () => W < 520;
  // draw a shelf of given length (in units) scaled to px by `scale`, with books [{w,label,cls}]
  const drawShelf = (y: number, len: number, scale: number, books: { w: number; label: string; cls: string }[], caption: string) => {
    let x = PAD, g = '';
    for (const b of books) {
      const bw = Math.max(1.5, b.w * scale);
      const hgt = 44 + ((b.label.length * 7) % 18);
      g += `<rect x="${x}" y="${y - hgt}" width="${bw - 1}" height="${hgt}" rx="2" class="book ${b.cls}"/>`;
      if (bw > 14) g += `<text x="${x + bw / 2}" y="${y - 8}" text-anchor="middle" class="bl">${b.label}</text>`;
      x += bw;
    }
    const L = len * scale, over = x - PAD > L + 0.5;
    g += `<rect x="${PAD}" y="${y}" width="${L}" height="7" rx="2" class="plank${over ? ' over' : ''}"/>`;
    g += `<line x1="${PAD + L}" x2="${PAD + L}" y1="${y - 70}" y2="${y + 7}" class="wall"/>`;
    g += `<text x="${PAD}" y="${y + 22}" class="cap">${caption}</text>`;
    return { g, used: x - PAD, L, over };
  };
  function draw() {
    tabs.innerHTML = show.length < 2 ? '' : show.map((i) => `<button class="btn ${i === st.step ? 'on' : ''}" data-s="${i}">${steps[i]}</button>`).join('');
    tabs.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => (b.onclick = () => { st.step = +b.dataset.s!; build(); }));
    build();
  }
  function build() {
    tabs.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => b.classList.toggle('on', +b.dataset.s! === st.step));
    ctl.innerHTML = '';
    if (st.step <= 2) slider(ctl, 'N', 2, 30, 1, st.N, (v) => { st.N = v; render(); }, (v) => String(v));
    if (st.step >= 1 && st.step <= 2) slider(ctl, T('surplus (share of shelf)', 'surplus (quota dello scaffale)'), 0.005, 0.1, 0.005, st.eps, (v) => { st.eps = v; render(); });
    if (st.step === 2) slider(ctl, T('power m', 'potenza m'), 1, 10, 1, st.m, (v) => { st.m = v; render(); }, (v) => String(v));
    if (st.step === 3) {
      slider(ctl, T('budget log₁₀ X', 'budget log₁₀ X'), 4, 24, 1, st.lx, (v) => { st.lx = v; render(); }, (v) => String(v));
      slider(ctl, T('β of the bad zero', 'β dello zero cattivo'), 0.5, 0.95, 0.01, st.beta, (v) => { st.beta = v; render(); });
      slider(ctl, T('m = X^θ, θ', 'm = X^θ, θ'), 0, 0.8, 0.01, st.th, (v) => { st.th = v; render(); });
    }
    render();
  }
  function render() {
    W = Math.max(300, Math.min(640, Math.round(pic.clientWidth || host.clientWidth || 640)));
    const S = M.shelfBooks(st.N);
    const base = S.books.map((b) => ({ w: b.w, label: b.v > 1 ? `${b.p}^${b.v}` : String(b.p), cls: b.guaranteed ? 'hi' : 'lo' }));
    const M0 = M.centralBinom(st.N).toString();
    const free = S.shelf - S.logM;
    if (st.step === 0) {
      const sc = (W - 2 * PAD) / S.shelf;
      const a = drawShelf(110, S.shelf, sc, base, narrow() ? T(`band ${st.N + 1}..${2 * st.N} · shelf ${f3(S.shelf)}`, `fascia ${st.N + 1}..${2 * st.N} · scaffale ${f3(S.shelf)}`) : T(`band ${st.N + 1}..${2 * st.N}   shelf = N·log 4 = ${f3(S.shelf)}   books = log M = ${f3(S.logM)}`, `fascia ${st.N + 1}..${2 * st.N}   scaffale = N·log 4 = ${f3(S.shelf)}   libri = log M = ${f3(S.logM)}`));
      pic.innerHTML = `<svg viewBox="0 0 ${W} 140" width="100%">${a.g}</svg>`;
      ro.innerHTML = T(
        `<b>Goal:</b> primes in the band $${st.N + 1}..${2 * st.N}$. <b>Tool:</b> $M=\\binom{${2 * st.N}}{${st.N}}=\\frac{(N+1)\\cdots(2N)}{N!}=${M0}$, built on purpose. The numerator is exactly the band, the denominator $N!$ stops at $N$: so every prime of the band survives. <b>Blue books</b>: those primes, each $\\log p$ thick. <b>Grey books</b>: smaller primes left over, not needed. The shelf is $\\log 4^N=N\\log 4$ long, because $M$ counts some of the $4^N$ subsets. Everything fits: the band cannot hold too many primes. $M$ is only the ruler.`,
        `<b>Obiettivo:</b> i primi nella fascia $${st.N + 1}..${2 * st.N}$. <b>Strumento:</b> $M=\\binom{${2 * st.N}}{${st.N}}=\\frac{(N+1)\\cdots(2N)}{N!}=${M0}$, costruito apposta. Il numeratore è esattamente la fascia, il denominatore $N!$ si ferma a $N$: quindi ogni primo della fascia sopravvive. <b>Libri blu</b>: quei primi, spessi $\\log p$. <b>Libri grigi</b>: primi più piccoli avanzati, non servono. Lo scaffale è lungo $\\log 4^N=N\\log 4$, perché $M$ conta una parte dei $4^N$ sottoinsiemi. Tutto ci sta: la fascia non può contenere troppi primi. $M$ è solo il righello.`);
    } else if (st.step === 1) {
      const sc = (W - 2 * PAD) / S.shelf;
      const extra = st.eps * S.shelf;
      const a = drawShelf(110, S.shelf, sc, [...base, { w: extra, label: '+', cls: 'sur' }], narrow() ? T(`free ${f3(free)} · extra ${f3(extra)}`, `libero ${f3(free)} · in più ${f3(extra)}`) : T(`free space ${f3(free)} vs extra book ${f3(extra)}`, `spazio libero ${f3(free)} contro libro in più ${f3(extra)}`));
      pic.innerHTML = `<svg viewBox="0 0 ${W} 140" width="100%">${a.g}</svg>`;
      ro.innerHTML = T(
        `If RH were false, some ranges would hold slightly <b>too many primes</b>: one extra book (red). But it is so thin that it disappears into the free space at the end of the shelf${extra < free ? ' — <b>it still fits, no contradiction</b>' : ' — here it overflows, but a real surplus is far thinner than this slider allows'}. The real excess is a relative $X^{\\beta-1}$: invisible on one shelf.`,
        `Se RH fosse falsa, in certe fasce ci sarebbero un po’ <b>troppi primi</b>: un libro in più (rosso). Ma è così sottile che sparisce nello spazio libero in fondo allo scaffale${extra < free ? ' — <b>ci sta ancora, nessuna contraddizione</b>' : ' — qui trabocca, ma un surplus vero è molto più sottile di quanto permetta lo slider'}. L’eccesso reale è un relativo $X^{\\beta-1}$: invisibile su uno scaffale solo.`);
    } else if (st.step === 2) {
      const maxLen = 10 * S.shelf, sc = (W - 2 * PAD) / maxLen;
      const scaled = base.map((b) => ({ ...b, w: b.w * st.m, label: st.m > 1 ? b.label + '×' + st.m : b.label }));
      const extra = st.eps * S.shelf * st.m;
      const a = drawShelf(80, S.shelf, sc * 1, [...base, { w: st.eps * S.shelf, label: '', cls: 'sur' }], T('m = 1', 'm = 1'));
      const b = drawShelf(190, S.shelf * st.m, sc, [...scaled, { w: extra, label: '', cls: 'sur' }], narrow() ? `M^${st.m}: ×${st.m}` : T(`M^${st.m}: shelf ×${st.m}, books ×${st.m}`, `M^${st.m}: scaffale ×${st.m}, libri ×${st.m}`));
      pic.innerHTML = `<svg viewBox="0 0 ${W} 220" width="100%">${a.g}${b.g}</svg>`;
      ro.innerHTML = T(
        `Taking $M^m$ multiplies the shelf by $m$ ($\\log M^m=m\\log M$) <b>and</b> every book by $m$. Extra book / shelf: ${f3(st.eps)} at $m=1$, ${f3(extra / (S.shelf * st.m))} at $m=${st.m}$ — <b>identical</b>. It is a zoom: bigger picture, no new detail. The free space is multiplied by $m$ too, and that is the problem: we need the surplus to grow $m$ times while the free space stays put.`,
        `Prendere $M^m$ moltiplica lo scaffale per $m$ ($\\log M^m=m\\log M$) <b>e</b> ogni libro per $m$. Libro in più / scaffale: ${f3(st.eps)} con $m=1$, ${f3(extra / (S.shelf * st.m))} con $m=${st.m}$ — <b>identico</b>. È uno zoom: foto più grande, nessun dettaglio nuovo. Anche lo spazio libero si moltiplica per $m$, ed è questo il problema: serve che il surplus cresca $m$ volte mentre lo spazio libero resta fermo.`);
    } else {
      const lX = st.lx * Math.LN10, lm = st.th * lX;
      const gainLog = lm + (st.beta - 1) * lX;           // log(m X^{β−1})
      const costLog = 2 * lm;                            // log(m²)
      const gainOk = gainLog > 0, costOk = costLog < lX;
      const lo = 1 - st.beta, hi = 0.5;
      // gauges on log scale: [-lX, +lX]
      const gx = (v: number) => PAD + ((Math.max(-lX, Math.min(lX, v)) + lX) / (2 * lX)) * (W - 2 * PAD);
      const gauge = (y: number, v: number, thr: number, ok: boolean, label: string, cls: string) =>
        `<text x="${PAD}" y="${y - 8}" class="cap">${ok ? '✓' : '✗'} ${label}</text><rect x="${PAD}" y="${y}" width="${W - 2 * PAD}" height="14" rx="7" class="gtrack"/>` +
        `<rect x="${PAD}" y="${y}" width="${Math.max(2, gx(v) - PAD)}" height="14" rx="7" class="${cls}"/><line x1="${gx(thr)}" x2="${gx(thr)}" y1="${y - 4}" y2="${y + 18}" class="wall"/>`;
      const wx = (t: number) => PAD + t / 0.8 * (W - 2 * PAD);
      const win = lo < hi ? `<rect x="${wx(lo)}" y="160" width="${wx(hi) - wx(lo)}" height="16" class="gok" opacity=".5"/>` : '';
      pic.innerHTML = `<svg viewBox="0 0 ${W} 200" width="100%">
        ${gauge(30, gainLog, 0, gainOk, narrow() ? T('surplus m·X^(β−1): past the line', 'surplus m·X^(β−1): oltre la linea') : T('1. surplus after m tags: m·X^(β−1)  (must pass the line, or it does not show)', '1. surplus dopo m tag: m·X^(β−1)  (deve superare la linea, altrimenti non si vede)'), 'gsur')}
        ${gauge(90, costLog, lX, costOk, narrow() ? T('angular budget m²: before the line X', 'budget angolare m²: prima della linea X') : T('2. angular budget used by m tags: m²  (must stay before the line X; it is not the shelf)', '2. budget angolare usato da m tag: m²  (deve restare prima della linea X; non è lo scaffale)'), 'gang')}
        <text x="${PAD}" y="152" class="cap">${narrow() ? T('θ window: 1−β … ½', 'finestra θ: 1−β … ½') : T('window for θ (m = X^θ): from 1−β to ½', 'finestra per θ (m = X^θ): da 1−β a ½')}</text>
        <rect x="${PAD}" y="160" width="${W - 2 * PAD}" height="16" rx="3" class="gtrack"/>${win}
        <line x1="${wx(st.th)}" x2="${wx(st.th)}" y1="156" y2="180" class="mark"/></svg>`;
      const fmt = (e: number) => `10^{${(+e.toFixed(2))}}`;
      const verdict = (it: boolean) => gainOk && costOk
        ? `<span class="ok">${it ? 'Valgono entrambe: con questo $m$ il surplus si vede e il budget è rispettato. La prova può partire.' : 'Both hold: with this $m$ the surplus shows and the budget is respected. The proof can run.'}</span>`
        : `<span class="bad">${!gainOk ? (it ? 'Il surplus non si vede ancora: aumenta θ. ' : 'The surplus does not show yet: increase θ. ') : ''}${!costOk ? (it ? 'Il budget angolare è superato: diminuisci θ. ' : 'The angular budget is exceeded: decrease θ. ') : ''}</span>`;
      ro.innerHTML = T(
        `Here $X=10^{${st.lx}}$, $m=${fmt(st.th * st.lx)}$. Surplus $m\\,X^{\\beta-1}=${fmt(st.th * st.lx + (st.beta - 1) * st.lx)}$; angular budget $m^2=${fmt(2 * st.th * st.lx)}$ against $10^{${st.lx}}$.<br>${verdict(false)}<br>The window $1-\\beta<\\theta<\\frac12$ is open only when $\\beta>\\frac12$: move β to 0.5 and it closes.`,
        `Qui $X=10^{${st.lx}}$, $m=${fmt(st.th * st.lx)}$. Surplus $m\\,X^{\\beta-1}=${fmt(st.th * st.lx + (st.beta - 1) * st.lx)}$; budget angolare $m^2=${fmt(2 * st.th * st.lx)}$ contro $10^{${st.lx}}$.<br>${verdict(true)}<br>La finestra $1-\\beta<\\theta<\\frac12$ è aperta solo se $\\beta>\\frac12$: porta β a 0.5 e si chiude.`);
    }
    tex(ro);
  }
  new ResizeObserver(() => { const w = Math.round(pic.clientWidth); if (w && Math.abs(w - W) > 24) render(); }).observe(pic);
  draw();
};

// Break-even ledger: main terms cancel, surplus is multiplied by m; the slack is multiplied only when powering.
const breakeven: Demo = (host, tex) => {
  const IT = getLang() === 'it';
  const T = (en: string, it: string) => (IT ? it : en);
  const st = { u: 2, eps: 0.1, slack: 2, frob: true };
  const q = 5;
  const tabs = h('div', { class: 'controls shelf-tabs' }); host.append(tabs);
  const ctl = controls(host);
  const pic = h('div', { class: 'svgbox shelfbox' }); host.append(pic);
  const ro = readout(host);
  slider(ctl, T('repetitions m', 'ripetizioni m'), 0, 4, 1, st.u, (v) => { st.u = v; draw(); }, (v) => String(q ** v));
  slider(ctl, T('surplus per tag', 'surplus per tag'), 0.01, 0.3, 0.01, st.eps, (v) => { st.eps = v; draw(); });
  slider(ctl, T('slack', 'margine'), 0.5, 10, 0.5, st.slack, (v) => { st.slack = v; draw(); });
  let W = 640; const PAD = 16;
  function draw() {
    W = Math.max(300, Math.min(640, Math.round(pic.clientWidth || host.clientWidth || 640)));
    tabs.innerHTML = [T('Frobenius', 'Frobenius'), T('Plain power', 'Potenza semplice')].map((l, i) => `<button class="btn ${(i === 0) === st.frob ? 'on' : ''}">${l}</button>`).join('');
    tabs.querySelectorAll('button').forEach((b, i) => ((b as HTMLElement).onclick = () => { st.frob = i === 0; draw(); }));
    const L = M.breakEven(q ** st.u, Math.log(q), st.eps, st.slack, st.frob);
    const full = W - 2 * PAD, sc = full / Math.max(L.savings, L.size), z = full / Math.max(L.surplus, L.slack);
    const seg = (x: number, y: number, w: number, cls: string, txt = '') => `<rect x="${x}" y="${y}" width="${Math.max(1.5, w)}" height="20" class="${cls}"/>` + (txt && w > txt.length * 7 + 8 ? `<text x="${x + w / 2}" y="${y + 14}" text-anchor="middle" class="seg">${txt}</text>` : '');
    const cap = (y: number, t: string) => `<text x="${PAD}" y="${y}" class="cap">${t}</text>`;
    const mw = L.main * sc;
    pic.innerHTML = `<svg viewBox="0 0 ${W} 226" width="100%">
      ${cap(14, T('Books (savings)', 'Libri (risparmi)'))}${seg(PAD, 20, mw, 'gmain', 'm·log q')}${seg(PAD + mw, 20, L.surplus * sc, 'gsur')}
      ${cap(60, T('Shelf (size)', 'Scaffale (taglia)'))}${seg(PAD, 66, mw, 'gwood', 'm·log q')}${seg(PAD + mw, 66, L.slack * sc, 'gslack')}
      ${cap(116, T('After cancelling m·log q, enlarged:', 'Tolto m·log q, ingrandito:'))}
      ${cap(136, T(`surplus ${f3(L.surplus)}`, `surplus ${f3(L.surplus)}`))}${seg(PAD, 142, L.surplus * z, 'gsur')}
      ${cap(182, T(`slack ${f3(L.slack)}`, `margine ${f3(L.slack)}`))}${seg(PAD, 188, L.slack * z, 'gslack')}</svg>`;
    const m = q ** st.u;
    ro.innerHTML = T(
      `$m=${m}$, one digit is worth $\\log ${q}=${f3(Math.log(q))}$. Savings $${f3(L.savings)}$, size $${f3(L.size)}$; the common part $m\\log q=${f3(L.main)}$ cancels.<br>` + (st.frob
        ? `The slack stays $${f3(L.slack)}$, the surplus is $${m}\\times${f3(st.eps)}=${f3(L.surplus)}$. ${L.surplus > L.slack ? '<span class="ok">The surplus wins: the books no longer fit.</span>' : '<span class="bad">Not yet: increase m.</span>'}`
        : `With a plain power the slack is also multiplied by $${m}$: $${f3(L.slack)}$. <span class="bad">${st.eps < st.slack ? 'No value of m will ever help.' : ''}</span>`) + `<br>Illustrative numbers. In the paper the slack is $A\\log q$ plus an entropy term, and the conclusion is not yet a contradiction but “the extra digits cannot carry unpaid information” (step 9).`,
      `$m=${m}$, una cifra vale $\\log ${q}=${f3(Math.log(q))}$. Risparmi $${f3(L.savings)}$, taglia $${f3(L.size)}$; la parte comune $m\\log q=${f3(L.main)}$ si cancella.<br>` + (st.frob
        ? `Il margine resta $${f3(L.slack)}$, il surplus è $${m}\\times${f3(st.eps)}=${f3(L.surplus)}$. ${L.surplus > L.slack ? '<span class="ok">Vince il surplus: i libri non ci stanno più.</span>' : '<span class="bad">Non ancora: aumenta m.</span>'}`
        : `Con la potenza semplice anche il margine è moltiplicato per $${m}$: $${f3(L.slack)}$. <span class="bad">${st.eps < st.slack ? 'Nessun valore di m aiuterà mai.' : ''}</span>`) + `<br>Numeri illustrativi. Nel paper il margine è $A\\log q$ più un termine di entropia, e la conclusione non è ancora una contraddizione ma “le cifre extra non possono portare informazione non pagata” (passo 9).`);
    tex(ro);
  }
  new ResizeObserver(() => { const w = Math.round(pic.clientWidth); if (w && Math.abs(Math.min(640, w) - W) > 24) draw(); }).observe(pic);
  draw();
};

const shelf = mkShelf([0, 1]), shelfPower = mkShelf([2]), shelfHalf = mkShelf([3]);

// |ζ(σ+it)| along a vertical line, computed from the alternating series; next to it, what the plain partial sum does.
const zetaLine: Demo = (host, tex) => {
  const IT = getLang() === 'it', T = (en: string, it: string) => (IT ? it : en);
  const st = { sigma: 0.5, t: 14.1347 };
  const c = controls(host);
  slider(c, T('σ (vertical line)', 'σ (retta verticale)'), 0.1, 1.5, 0.05, st.sigma, (v) => { st.sigma = v; draw(); });
  const ts = slider(c, T('height t', 'altezza t'), 0, 50, 0.01, st.t, (v) => { st.t = v; draw(); });
  const go = h('button', { class: 'btn' }, T('next zero ↑', 'prossimo zero ↑')); c.append(go);
  go.onclick = () => { const z = M.FIRST_ZEROS.find((g) => g > st.t + 0.01) ?? M.FIRST_ZEROS[0]; ts.value = String(z); ts.dispatchEvent(new Event('input')); };
  const pl = plotBox(host, 240), ro = readout(host);
  function draw() {
    const x: number[] = [], y: number[] = [];
    for (let i = 0; i <= 1000; i++) { const t = i / 20; if (t < 1 && st.sigma > 0.8) continue; const z = M.zeta(st.sigma, t); x.push(t); y.push(Math.hypot(z.re, z.im)); }
    const near = M.FIRST_ZEROS.find((g) => Math.abs(g - st.t) < 0.006), t = near ?? st.t;
    const z = M.zeta(st.sigma, t), a = Math.hypot(z.re, z.im);
    pl.set([{ name: '|ζ(σ+it)|', x, y, slot: 1 }, { name: T('you are here', 'sei qui'), x: [t], y: [a], slot: 2, kind: 'dot' }], { xLabel: T('height t', 'altezza t'), yLabel: '|ζ|' });
    const P = [100, 10000].map((n) => { const s = M.zetaPartial(st.sigma, t, n); return f3(+Math.hypot(s.re, s.im).toFixed(3)); });
    const zero = a < 1e-3, on = Math.abs(st.sigma - 0.5) < 1e-9;
    ro.innerHTML = `$|\\zeta(${f3(st.sigma)}+${f3(+t.toFixed(2))}i)|=${f3(+a.toFixed(4))}$. ` + (zero ? `<span class="ok">${T('This is a zero.', 'Questo è uno zero.')}</span>` : on ? T('Look for the points where the curve touches the bottom.', 'Cerca i punti in cui la curva tocca il fondo.') : T('Off the line ½ the curve does not touch zero in this range.', 'Fuori dalla retta ½, in questo intervallo la curva non tocca lo zero.')) +
      `<br>${T('Euler’s plain sum stopped at 100 and at 10,000 terms', 'La somma semplice di Eulero fermata a 100 e a 10.000 termini')}: $${P[0]}$, $${P[1]}$. ` + (st.sigma > 1 ? T('Here it settles: we are to the right of 1.', 'Qui si stabilizza: siamo a destra di 1.') : T('It does not settle: here the extension is needed.', 'Non si stabilizza: qui serve l’estensione.'));
    tex(ro);
  }
  draw();
};

// Characters of a clock with N hours: the weights, and Re psi(x, chi) next to the diagonal x.
const chars: Demo = (host, tex) => {
  const IT = getLang() === 'it', T = (en: string, it: string) => (IT ? it : en);
  const st = { N: 4, j: 1, X: 900 };
  const c = controls(host);
  select(c, T('hours of the clock N', 'ore dell’orologio N'), [1, 3, 4, 5, 7], st.N, (v) => { st.N = +v; st.j = Math.min(st.j, M.charCount(st.N) - 1); sync(); draw(); });
  const box = h('span'); c.append(box);
  const sync = () => { box.innerHTML = ''; select(box, T('character', 'carattere'), Array.from({ length: M.charCount(st.N) }, (_, i) => i), st.j, (v) => { st.j = +v; draw(); }); };
  const tab = h('div', { class: 'readout' }); host.append(tab);
  const pl = plotBox(host, 230), ro = readout(host);
  const show = (z: { re: number; im: number }) => { const r = +z.re.toFixed(2), i = +z.im.toFixed(2); return !i ? String(r) : !r ? (i === 1 ? 'i' : i === -1 ? '−i' : i + 'i') : `${r}${i > 0 ? '+' : '−'}${Math.abs(i)}i`; };
  function draw() {
    tab.innerHTML = `<div style="overflow-x:auto"><table class="mt"><tr><th>${T('remainder', 'resto')}</th>${Array.from({ length: st.N }, (_, r) => `<th>${r}</th>`).join('')}</tr><tr><td>χ</td>${Array.from({ length: st.N }, (_, r) => `<td>${show(M.dirichletChar(st.N, st.j, r))}</td>`).join('')}</tr></table></div>`;
    const P = M.psiChi(st.N, st.j, st.X), x: number[] = [], y: number[] = [];
    for (let i = 2; i <= st.X; i += 2) { x.push(i); y.push(P[i].re); }
    pl.set([{ name: T('Re ψ(x, χ)', 'Re ψ(x, χ)'), x, y, slot: 1 }, { name: 'x', x: [2, st.X], y: [2, st.X], slot: 3, dash: true }], { xLabel: 'x', yLabel: 'ψ' });
    ro.innerHTML = st.j === 0
      ? (st.N === 1 ? T('One hour, one weight: this is ψ(x), the function of ζ.', 'Un’ora sola, un peso solo: è ψ(x), la funzione di ζ.') : T('Principal character: it follows the diagonal, like ψ(x). Same zeros in the strip as ζ.', 'Carattere principale: segue la diagonale, come ψ(x). Nella striscia ha gli stessi zeri di ζ.'))
      : T(`The weights balance: at $x=${st.X}$ the real part is $${f3(+P[st.X].re.toFixed(1))}$, while $\\sqrt x\\approx${f3(+Math.sqrt(st.X).toFixed(0))}$. No main term, only waves.`, `I pesi si bilanciano: a $x=${st.X}$ la parte reale è $${f3(+P[st.X].re.toFixed(1))}$, mentre $\\sqrt x\\approx${f3(+Math.sqrt(st.X).toFixed(0))}$. Nessun termine principale, solo onde.`);
    tex(ro);
  }
  sync(); draw();
};

// The card game behind e(T): notes, a hint that is paid for, then the card is turned (Example 4.1 with m = 1, q = 5).
const surprise: Demo = (host, tex) => {
  const IT = getLang() === 'it', T = (en: string, it: string) => (IT ? it : en), q = 5;
  const st = { mode: 2, v: 3, b: 4, turned: false };
  const tabs = h('div', { class: 'controls shelf-tabs' }), pic = h('div', { class: 'svgbox shelfbox' }), ctl = controls(host);
  host.prepend(tabs); host.append(pic); const ro = readout(host);
  const turn = h('button', { class: 'btn on' }), deal = h('button', { class: 'btn' }, T('New card', 'Nuova carta')); ctl.append(turn, deal);
  turn.onclick = () => { st.turned = !st.turned; draw(); };
  deal.onclick = () => { st.v = Math.floor(Math.random() * q); st.b = Math.floor(Math.random() * q); st.turned = false; draw(); };
  const names = [T('Already face up', 'Già scoperta'), T('Honest hint', 'Indizio sincero'), T('Scrambled hint', 'Indizio mescolato')];
  let W = 340;
  function draw() {
    W = Math.max(280, Math.min(560, Math.round(pic.clientWidth || host.clientWidth || 340)));
    tabs.innerHTML = names.map((n, i) => `<button class="btn ${i === st.mode ? 'on' : ''}">${n}</button>`).join('');
    tabs.querySelectorAll('button').forEach((e, i) => ((e as HTMLElement).onclick = () => { st.mode = i; st.turned = false; draw(); }));
    turn.textContent = st.turned ? T('Cover it again', 'Ricopri') : T('Turn the card', 'Gira la carta');
    const S = M.surpriseGame(q, st.mode as 0 | 1 | 2), hint = (st.v - st.b + q) % q, open = st.turned || st.mode === 0;
    const poss = (d: number) => (open || st.mode === 1 ? d === st.v : true);
    const cw = Math.min(52, (W - 32 - 4 * 8) / 5), x0 = (W - (5 * cw + 32)) / 2;
    const cards = Array.from({ length: q }, (_, d) => `<g opacity="${poss(d) ? 1 : 0.18}"><rect x="${x0 + d * (cw + 8)}" y="112" width="${cw}" height="46" rx="6" class="${poss(d) ? 'gmain' : 'gslack'}"/><text x="${x0 + d * (cw + 8) + cw / 2}" y="142" text-anchor="middle" class="num">${d}</text></g>`).join('');
    const say = st.mode === 0 ? T('no hint needed', 'nessun indizio') : st.mode === 1 ? T(`hint: “it is ${st.v}”`, `indizio: “è ${st.v}”`) : T(`hint: “card minus secret = ${hint}”`, `indizio: “carta meno segreto = ${hint}”`);
    const unit = (W - 32) / 3, L = Math.log(q), bar = (x: number, w: number, c: string, t: string) => (w > 0 ? `<rect x="${x}" y="196" width="${w - 2}" height="24" class="${c}"/><text x="${x + w / 2 - 1}" y="212" text-anchor="middle" class="seg">${t}</text>` : '');
    const b0 = (S.before / L) * unit, b1 = (S.paid / L) * unit, b2 = st.turned ? (S.surprise / L) * unit : 0;
    pic.innerHTML = `<svg viewBox="0 0 ${W} 232" width="100%"><rect x="${W / 2 - 26}" y="8" width="52" height="68" rx="7" class="${open ? 'gwood' : 'gmain'}"/><text x="${W / 2}" y="52" text-anchor="middle" class="num" style="font-size:26px">${open ? st.v : '?'}</text>
      <text x="${W / 2}" y="98" text-anchor="middle" class="cap">${say} → ${T('it can still be:', 'può ancora essere:')}</text>${cards}
      <text x="16" y="186" class="cap">${T('what you can tell apart, in digits', 'cosa sai distinguere, in cifre')}</text>${bar(16, b0, 'gwood', T('before', 'prima'))}${bar(16 + b0, b1, 'gang', T('paid', 'pagato'))}${bar(16 + b0 + b1, b2, 'gsur', T('surprise', 'sorpresa'))}</svg>`;
    ro.innerHTML = !st.turned ? T('Before turning it: how much do you think you will learn?', 'Prima di girarla: quanto pensi di imparare?')
      : S.surprise > 0 ? `<span class="ok">${T('Surprise: one whole digit.', 'Sorpresa: una cifra intera.')}</span> ` + T(`You paid for a hint, but it left all five values open (the secret number was ${st.b}). Cases: $5\\to25\\to125$.`, `Hai pagato un indizio, ma lasciava aperti tutti e cinque i valori (il numero segreto era ${st.b}). Casi: $5\\to25\\to125$.`)
      : `<span class="bad">${T('Surprise: zero.', 'Sorpresa: zero.')}</span> ` + (st.mode === 0 ? T('You already saw it. This is the empty object: it passes every check and is worth nothing.', 'La vedevi già. È l’oggetto vuoto: supera ogni controllo e non vale niente.') : T('You had paid to know it. Cases: $5\\to25\\to25$.', 'Avevi pagato per saperlo. Casi: $5\\to25\\to25$.'));
    tex(ro);
  }
  new ResizeObserver(() => { const w = Math.round(pic.clientWidth); if (w && Math.abs(Math.min(560, w) - W) > 24) draw(); }).observe(pic);
  draw();
};

export const DEMOS: Record<string, Demo> = { surprise, chars, zetaLine, shelf, shelfPower, breakeven, shelfHalf, roadmap,  psi, ledger, bombieri, vander, rank41, temperature, width, smith, pressure, ledger6, dwork, slope, aperture, half, prop91 };
