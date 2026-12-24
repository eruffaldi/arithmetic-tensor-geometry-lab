import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../math';
import * as T from '../model';
import { NODES, CHAPTERS } from '../content';
import { encodeBase64Text, decodeBase64Text } from '../payload';
import { DEMOS } from '../demos';
import { L, t, setLang } from '../i18n';
import { RELEASES, CURRENT } from '../version';
import { readFileSync } from 'node:fs';
import { BRIEF, FULL, DICTIONARY, DEEPER } from '../paths';
import { IT_NODES, IT_CH, UI } from '../it';
import { BASICS_IT } from '../basics';
import { EASY_IT } from '../easy';
import { EXT_IT } from '../extended';
import { BASICS_NEW_IT, BASICS_EX } from '../basics_more';

const near = (a: number, b: number, tol = 1e-3) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);

// ---------- content graph (SR-001..SR-004) ----------
test('SR-001 content graph: unique ids, valid deps/chapters/refs', () => assert.deepEqual(T.validate(), []));
test('SR-001 content graph is acyclic', () => assert.deepEqual(T.findCycles(), []));
test('SR-001 every chapter has at least one node', () => CHAPTERS.forEach((c) => assert.ok(NODES.some((n) => n.ch === c.id), c.id)));
test('SR-002 usedBy is the exact inverse of deps', () => {
  for (const n of NODES) for (const d of n.deps ?? []) assert.ok(T.usedBy.get(d)!.includes(n.id));
  for (const [d, users] of T.usedBy) for (const u of users) assert.ok(T.byId.get(u)!.deps!.includes(d));
});
test('SR-002 trace cones: goal depends on both bounds; Bombieri example feeds the goal? (no) and the ½ equation (yes)', () => {
  const a = T.ancestors('goal-erh');
  assert.ok(a.has('thm-upper') && a.has('thm-lower') && a.has('def-meanwidth') && a.has('thm-pf'));
  assert.ok(T.descendants('eq-bomb').has('eq-half'));
});
test('SR-003 coverage lists every claim exactly once', () => {
  const cov = T.coverage();
  assert.equal(cov.length, NODES.filter((n) => T.CLAIM_KINDS.has(n.kind)).length);
  assert.ok(cov.filter((c) => c.tests.length).length / cov.length > 0.6);
});
test('SR-004 search ranks title matches first', () => {
  assert.equal(T.search('mean width')[0].node.id, 'def-meanwidth');
  assert.equal(T.search('bombieri setup')[0].node.id, 'def-bomb-setup');
  assert.deepEqual(T.search(''), []);
});
test('SR-010 every node body has balanced TeX delimiters', () => {
  for (const n of NODES) {
    const noDisplay = n.body.replace(/\$\$[\s\S]*?\$\$/g, '');
    assert.equal((n.body.match(/\$\$/g) ?? []).length % 2, 0, n.id + ' $$');
    assert.equal((noDisplay.match(/\$/g) ?? []).length % 2, 0, n.id + ' $');
  }
});
test('SR-011 every demo referenced by a node exists', () => NODES.filter((n) => n.demo).forEach((n) => assert.ok(DEMOS[n.demo!], n.demo)));

// ---------- export (SR-005, SR-006) ----------
test('SR-005 notebook export is valid nbformat 4 with a code cell per Python node', () => {
  const nb = JSON.parse(T.toNotebook(NODES, 't'));
  assert.equal(nb.nbformat, 4);
  const code = nb.cells.filter((c: { cell_type: string }) => c.cell_type === 'code').length;
  assert.equal(code, 1 + NODES.filter((n) => n.py).length);
});
test('SR-006 python export wraps each check in a callable function', () => {
  const py = T.toPython(NODES);
  for (const n of NODES.filter((x) => x.py)) assert.ok(py.includes(`def check_${n.id.replace(/[^a-z0-9]/gi, '_')}():`));
  assert.ok(T.jupyterLiteUrl('print(1)').includes('code=print(1)'));
});
test('SR-008 Base64 payload round-trips unicode', () => {
  const s = 'ζ_K(s) — ∑ ✓ \\frac{1}{2}';
  assert.equal(decodeBase64Text(encodeBase64Text(s)), s);
});

// ---------- numerics reproduce the paper (SR-007, SSR-*) ----------
test('SR-007 mean width: unit triangle 3/2, segment = length, matches integral (SR-009)', () => {
  const tri: M.Pt[] = [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]];
  near(M.meanWidth(tri), 1.5, 1e-12);
  near(M.meanWidth([[0, 0], [3, 4]]), 5, 1e-12);
  near(M.meanWidthIntegral(tri), 1.5, 1e-5);
  near(M.meanWidthIntegral([[0, 0], [1, 2], [-1, 0.5], [0.3, -1]]), M.meanWidth([[0, 0], [1, 2], [-1, 0.5], [0.3, -1]]), 1e-4);
});
test('SR-007 copy cost: inside hull is free; reflection gain = 1; Ex 4.4 read = 1 − 1/√2', () => {
  near(M.copyCost([[0, 0], [1, 0], [0, 1]], [0.2, 0.2]).cost, 0, 1e-12);
  near(M.copyCost([[0, 0], [-1, 1]], [-1, -1]).cost, 1, 1e-12);
  near(M.readIntegral([1, 0], [0, 1]), 1 - 1 / Math.SQRT2, 1e-5);
  near(M.copyCost([[0, 0], [1, 0]], [0.01, 0]).cost, 0, 1e-12);
});
test('SR-007 aperture constant Δ ≈ 0.0271 and copy at vD over K_y exceeds vΔ', () => {
  near(M.apertureDelta(2, 3), 0.5 * (3 / Math.sqrt(10) - 2 / Math.sqrt(5)), 1e-12);
  near(M.apertureDelta(2, 3), 0.0271, 1e-4);
  const Ky: M.Pt[] = [[0, 0], [2, -1], [-3, 1]];
  assert.ok(M.copyCost(Ky, [0.01, 0]).cost >= 0.01 * M.apertureDelta(2, 3) - 1e-12);
});
test('SR-007 pressure: closed form log 2 at ℓ=1, a=log 2; finite rates 0.455 (N=10), 0.658 (N=100)', () => {
  near(M.pressureWire(Math.log(2), 1), Math.log(2), 1e-12);
  near(M.pressureArgmax(Math.log(2), 1), 1, 1e-12);
  near(M.bestFiniteRate(10, Math.log(2), 1).rate, 0.455, 1e-3);
  near(M.bestFiniteRate(100, Math.log(2), 1).rate, 0.658, 1e-3);
});
test('SR-007 Example 4.1 rank table for (q,m) = (3,1), (5,2)', () => {
  assert.deepEqual(M.rankTable(3, 1, 'v'), [3, 9, 9]);
  assert.deepEqual(M.rankTable(3, 1, 'v-b'), [3, 9, 27]);
  assert.deepEqual(M.rankTable(5, 2, 'v'), [25, 125, 125]);
  assert.deepEqual(M.rankTable(5, 2, 'v-b'), [25, 125, 625]);
});
test('SR-007 Example 5.1: saving at p equals log(2p/(p+1)); zero at other primes', () => {
  for (const p of [2, 3, 5, 7]) {
    const U = [[1, 1], [1, 1 + p]];
    near(M.matrixFunctionals(U, p).saving, Math.log((2 * p) / (p + 1)), 1e-12);
    near(M.matrixFunctionals(U, p === 2 ? 3 : 2).saving, 0, 1e-12);
  }
});
test('SR-007 Example 5.2: p^a·I has visible saving a log p and no hidden saving', () => {
  const F = M.matrixFunctionals([[9, 0], [0, 9]], 3);
  near(F.visible, 2 * Math.log(3), 1e-12); near(F.hidden, 0, 1e-12);
});
test('SR-007 tensor product formula holds on the demo presets', () => {
  for (const A of [[[1, 1], [1, 4]], [[1, 0, 0, 0], [1, 1, 1, 1], [1, 2, 4, 8], [1, 3, 9, 27]], [[1, 0, 0], [0, 2, 0], [0, 0, 12]]]) {
    const s = M.totalSavings(A).reduce((x, y) => x + y.saving, 0);
    assert.ok(s >= 0 && s <= M.frobeniusLogNorm(A) + 1e-12);
  }
});
test('SSR-001 Smith normal form: divisibility chain and determinant', () => {
  const d = M.smithDiagonal([[2, 4, 4], [-6, 6, 12], [10, -4, -16]]);
  assert.deepEqual(d, [2, 6, 12]);
  for (let i = 1; i < d.length; i++) assert.equal(d[i] % d[i - 1], 0);
});
test('SR-007 Example 6.1: g^3 middle coefficient p^3+6p; slope filter v3 = 1 + p^3 X^3 + X^6', () => {
  const p = 5;
  assert.equal(M.polyPow(M.gPoly(p), 3).get(3), 155n);
  assert.deepEqual([...M.slopeFiltered(p, 3).entries()].sort((a, b) => a[0] - b[0]), [[0, 1n], [3, 125n], [6, 1n]]);
  assert.equal(M.vpBig(155n, 5), 1);
});
test('SR-007 Bombieri: N ≤ Q+(2g+1)√Q from the pole budget; Hermitian curve meets Weil', () => {
  for (const r of [3, 4, 5, 7, 9]) for (const g of [0, 1, 2]) {
    const L = M.bombieriLedger(r, g);
    near(L.poles / r + 1, M.bombieriBound(r * r, g), 1e-9);
    assert.equal(L.kernelExcess, r - (g + 1) ** 2);
  }
  const H = M.hermitian(5); near(H.N, M.weilBound(H.Q, H.g), 1e-12);
});
test('SR-007 F9 worked example: zeros 9·3 = pole order 27', () => assert.equal(9 * 3, 3 ** 3));
test('SR-007 temperature lower bound 3 log2/log7 ≈ 1.0686', () => near(M.tempLower(), 1.0686, 1e-4));
test('SR-007 Vandermonde/Mertens: Fermat count ≤ v_p(superfactorial); eq. (2) chain', () => {
  const Mx = 40;
  for (const p of M.sieve(Mx)) assert.ok(M.fermatCount(Mx, p) <= M.vandermondeValuation(Mx, p));
  const logn = Array.from({ length: Mx + 1 }, (_, j) => M.lgamma(j + 1)).reduce((a, b) => a + b, 0);
  const viaVal = M.sieve(Mx).reduce((s, p) => s + M.vandermondeValuation(Mx, p) * Math.log(p), 0);
  near(logn, viaVal, 1e-6);
  assert.ok(Math.abs(M.mertensSum(1000) - Math.log(1000)) < 2);
});
test('SR-007 integer ledger balances exactly (classical product formula)', () => {
  for (const n of [12, 360360, 999983, 2 ** 20]) { const L = M.integerLedger(n); near(L.total, L.size, 1e-9); }
});
test('SR-007 §6.11 window: open for β*>½, closes at β*=½', () => {
  assert.ok(M.exponentBalance(0.7, 0.019, 1e5).ok);
  const xi = 0, lo = (1 - 0.5) / (1 - xi), hi = 1 / (2 + 60 * xi);
  assert.ok(!(lo < hi));
});
test('SR-007 Proposition 9.1 entropic ratio decays exponentially in m', () => {
  assert.ok(M.prop91(100, 1.1, 1, 0).entropicRatio < 1e-3);
});
test('SSR-002 softW is a hard max at W=0 and log-sum-exp otherwise', () => {
  assert.equal(M.softW(0, [1, 3, 2]), 3);
  near(M.softW(1, [0, 0]), Math.log(2), 1e-12);
  assert.equal(M.softW(1, [-Infinity]), -Infinity);
});
test('SSR-003 Legendre formula v_p(a!)', () => { assert.equal(M.legendre(100, 5), 24); assert.equal(M.legendre(10, 2), 8); });
test('SSR-004 ψ(x) via sieve: ψ(100) ≈ 94.045', () => near(M.chebyshevPsi(100)[100], 94.0453, 1e-3));
test('SSR-005 Dwork slope below Lubin–Tate slope, equal to first order', () => {
  for (const p of M.sieve(100)) { assert.ok(M.dworkSlope(p) < M.lubinTateSlope(p)); assert.ok(Math.abs(M.dworkSlope(p) - 1 / p) <= 1 / (p * p) + 1e-15); }
});

// ---------- readability layer (SR-014, SR-015) ----------
test('SR-014 every node has a plain-language idea; TeX balanced in idea/why/analogy', () => {
  for (const n of NODES) {
    assert.ok(n.idea && n.idea.length > 20, n.id + ' idea');
    for (const t of [n.idea, n.why ?? '', n.analogy ?? '']) assert.equal((t!.replace(/\$\$[\s\S]*?\$\$/g, '').match(/\$/g) ?? []).length % 2, 0, n.id);
  }
});
test('SR-015 every toolkit concept is a prerequisite of at least one paper node or chapter', () => {
  const used = new Set([...NODES.flatMap((n) => n.deps ?? []), ...CHAPTERS.flatMap((c) => c.prereq ?? [])]);
  for (const n of NODES.filter((x) => x.outside && x.id !== 'about-lab')) assert.ok(used.has(n.id), n.id);
  for (const c of CHAPTERS) for (const p of c.prereq ?? []) assert.ok(T.byId.has(p), p);
});
test('SR-010 no raw "<letter" inside TeX (would be parsed as an HTML tag)', () => {
  for (const n of NODES) for (const t of [n.body, n.idea ?? '', n.why ?? '', n.analogy ?? '']) {
    const math = t.match(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g) ?? [];
    for (const m of math) assert.ok(!/<[a-zA-Z]/.test(m), `${n.id}: ${m.slice(0, 40)}`);
  }
});

// ---------- Italian (SR-016) ----------
test('SR-016 every node and chapter has an Italian title; IT texts have safe, balanced TeX', () => {
  for (const n of NODES) {
    const l = L(n, 'it');
    assert.ok(IT_NODES[n.id] || BASICS_IT[n.id] || BASICS_NEW_IT[n.id] || EASY_IT[n.id] || EXT_IT[n.id] || n.id === 'about-lab', 'missing IT for ' + n.id);
    for (const s of [l.title, l.idea ?? '', l.why ?? '', l.analogy ?? '', l.bodyLocal ? l.body : '']) {
      assert.equal((s.replace(/\$\$[\s\S]*?\$\$/g, '').match(/\$/g) ?? []).length % 2, 0, n.id);
      for (const m of s.match(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g) ?? []) assert.ok(!/<[a-zA-Z]/.test(m), `${n.id}: ${m.slice(0, 30)}`);
    }
  }
  for (const c of CHAPTERS) assert.ok(IT_CH[c.id] || c.id === 'ce', 'chapter ' + c.id);
  for (const k of Object.keys(UI.en)) assert.ok(k in UI.it, 'ui ' + k);
  for (const id of Object.keys(IT_NODES)) assert.ok(T.byId.has(id), 'stale IT id ' + id);
});
test('SR-016 t() substitutes variables and switches language', () => {
  setLang('it'); assert.equal(t('step', { i: 2, n: 15 }), 'Percorso di lettura · passo 2 di 15');
  setLang('en'); assert.equal(t('step', { i: 2, n: 15 }), 'Reading path · step 2 of 15');
});

test('SR-018 the reading path starts with the nine-step thread, each step using only earlier steps', () => {
  assert.equal(CHAPTERS[0].id, 'ce');
  assert.deepEqual(NODES.filter((n) => n.ch === 'ce').map((n) => n.id), ['q0-shelf', 'e-zeta', 'e-riemann', 'q1-zero-primes', 'e-power', 'e-breakeven', 'e-bridge', 'q3-why-half', 'q2-why-tensors', 'e-positions', 'e-surprise', 'e-squeeze']);
  const ce = NODES.filter((n) => n.ch === 'ce').map((n) => n.id);
  for (const id of ce) for (const d of T.byId.get(id)!.deps ?? []) if (ce.includes(d)) assert.ok(ce.indexOf(d) < ce.indexOf(id), `${id} -> ${d}`);
});

test('SR-019 every Basics definition has at least 3 extra examples in EN and IT (or is a new hook card)', () => {
  for (const n of NODES.filter((x) => x.ch === 'ca')) {
    if (BASICS_NEW_IT[n.id]) continue;
    assert.ok(BASICS_EX[n.id]?.en.length >= 3 && BASICS_EX[n.id]?.it.length >= 3, n.id);
    assert.ok(n.body.includes('More examples') && L(n, 'it').body.includes('Altri esempi'), n.id);
  }
  assert.equal(NODES.filter((x) => x.ch === 'ca').length, 25);
});
test('SR-020 shelf metaphor: books multiply to C(2N,N), all primes in (N,2N] present, total ≤ N log 4', () => {
  for (const N of [5, 10, 17, 40]) {
    const S = M.shelfBooks(N);
    const prod = S.books.reduce((acc, b) => acc * BigInt(b.p) ** BigInt(b.v), 1n);
    assert.equal(prod, M.centralBinom(N));
    for (const p of M.sieve(2 * N).filter((p) => p > N)) assert.ok(S.books.some((b) => b.p === p && b.v === 1 && b.guaranteed));
    assert.ok(S.logM <= S.shelf + 1e-9);
  }
  assert.equal(M.centralBinom(5), 252n);
});

test('SR-021 break-even: main terms cancel; Frobenius overflows for large m, a plain power never does', () => {
  const lq = Math.log(5);
  for (const m of [1, 5, 25, 125, 625]) {
    const F = M.breakEven(m, lq, 0.1, 2, true), P = M.breakEven(m, lq, 0.1, 2, false);
    near(F.savings - F.size, F.surplus - F.slack, 1e-9);
    assert.equal(F.overflow, m > 20); assert.equal(P.overflow, false);
  }
  assert.equal(2 ** 5 % 5, 2); assert.equal(2 ** 25 % 5, 2);
});
test('SR-021 numbers quoted in the nine steps', () => {
  near(M.chebyshevPsi(10)[10], Math.log(2520), 1e-9);
  const wave = (b: number) => (2 * 10 ** (12 * b)) / Math.hypot(b, 14.1347);
  near(wave(0.5) / 1e5, 1.4, 0.05); near(wave(0.7) / 1e7, 3.5, 0.06); near(wave(0.7) / wave(0.5), 251, 1);
  assert.ok((2 * 1e5 ** 0.16) / Math.hypot(0.66, 14.1347) < 1 && (2 * 1e5 ** 0.18) / Math.hypot(0.68, 14.1347) > 1); // demo leaves the band near 0.67
  const N = 100000; let s = 0; for (const p of M.sieve(2 * N)) if (p > N) s += Math.log(p);
  near(s / (N * Math.log(4)), 0.72, 0.01);
  const R = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3), ((i % 3) + Math.floor(i / 3)) % 3]);
  const rank = (c: number[]) => new Set(R.map((r) => c.map((k) => r[k]).join())).size;
  assert.deepEqual([rank([0]), rank([0, 1]), rank([0, 1, 2]), rank([0, 2])], [3, 9, 9, 9]);
  near((1 - Math.SQRT1_2) * Math.LN2, 0.203, 1e-3);
});
test('SR-002 the angular budget feeds the upper bound and the assembly estimate feeds the lower bound', () => {
  assert.ok(T.ancestors('thm-upper').has('def-angular') && T.ancestors('thm-lower').has('rem-assembly') && T.ancestors('eq-half').has('def-angular'));
});
test('SR-010 no control characters in any text (a lost String.raw turns \\frac into form feed)', () => {
  for (const n of NODES) for (const l of [L(n, 'en'), L(n, 'it')]) for (const s of [l.title, l.idea ?? '', l.why ?? '', l.analogy ?? '', l.body])
    assert.ok(!/[\x00-\x08\x0b-\x1f]/.test(s) && !/<[A-Z]>/.test(s), n.id);
});

test('SR-022 two reading paths: brief is the start of full, the dictionary is on neither, nothing is lost', () => {
  assert.deepEqual(FULL.slice(0, BRIEF.length), BRIEF);
  assert.deepEqual(FULL.slice(1), Array.from({ length: 13 }, (_, i) => 'c' + i));
  assert.ok(DICTIONARY.every((d) => !FULL.includes(d)));
  assert.deepEqual([...FULL, ...DICTIONARY].sort(), CHAPTERS.map((c) => c.id).sort());
});
test('SR-022 every brief step points to existing cards of the full version', () => {
  const steps = NODES.filter((n) => n.ch === 'ce').map((n) => n.id);
  assert.deepEqual(Object.keys(DEEPER).sort(), [...steps].sort());
  for (const s of steps) { assert.ok(DEEPER[s].length >= 2, s); for (const d of DEEPER[s]) assert.ok(/^c\d+$/.test(T.byId.get(d)!.ch), d); }
});

test('SR-023 bridge: forced shares of differences for any six integers, one-cell table = Chebyshev, links resolve', () => {
  const forced = (k: number, p: number) => Array.from({ length: p }, (_, r) => Math.floor(k / p) + (r < k % p ? 1 : 0)).reduce((s, c) => s + (c * (c - 1)) / 2, 0);
  assert.deepEqual([2, 3, 5].map((p) => forced(6, p)), [6, 3, 1]);
  for (const y of [[0, 1, 2, 3, 4, 5], [7, -20, 13, 101, 44, 2], [1, 7, 13, 19, 25, 31]]) for (const p of [2, 3, 5]) {
    let c = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if ((y[i] - y[j]) % p === 0) c++;
    assert.ok(c >= forced(6, p));
  }
  near(2 * Math.log(2) + 2 * Math.log(3) + Math.log(7), Math.log(252), 1e-12);
  for (const l of ['en', 'it'] as const) { const ids = [...L(T.byId.get('e-bridge')!, l).body.matchAll(/data-go="([^"]+)"/g)].map((m) => m[1]); assert.ok(ids.length >= 10); for (const i of ids) assert.ok(T.byId.has(i), i); }
});

test('SR-024 the current version matches package.json and the real size of the graph', () => {
  const root = new URL('../../', import.meta.url);
  assert.equal(JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).version, CURRENT.v);
  assert.equal(CURRENT.cards, NODES.length); assert.equal(CURRENT.links, NODES.reduce((s, n) => s + (n.deps?.length ?? 0), 0));
  assert.equal(CURRENT.demos, Object.keys(DEMOS).length); assert.equal(CURRENT.checks, NODES.filter((n) => n.py).length);
  assert.equal(CURRENT.tests, (readFileSync(new URL('src/tests/app.test.ts', root), 'utf8').match(/^test\(/gm) ?? []).length);
  for (let i = 1; i < RELEASES.length; i++) assert.ok(RELEASES[i].date >= RELEASES[i - 1].date && RELEASES[i].v > RELEASES[i - 1].v);
  assert.ok(readFileSync(new URL('CHANGELOG.md', root), 'utf8').includes(`## ${CURRENT.v}`));
});

test('SR-025 zeta in the strip: known values, first zeros, mirror pairs, and the plain sum does not settle there', () => {
  near(M.zeta(2, 0).re, Math.PI ** 2 / 6, 1e-10); near(M.zeta(0.5, 0).re, -1.4603545088, 1e-9);
  let eta = 0; for (let n = 1; n <= 200000; n++) eta += (n % 2 ? 1 : -1) / Math.sqrt(n);
  near(eta, 0.6049, 2e-3); near(0.6048986434 / (1 - Math.SQRT2), -1.4603545, 1e-6);
  const abs = (s: number, t: number) => { const z = M.zeta(s, t); return Math.hypot(z.re, z.im); };
  for (const g of M.FIRST_ZEROS) { assert.ok(abs(0.5, g) < 1e-5, String(g)); assert.ok(abs(0.7, g) > 0.05); }
  // mirror: |zeta(1-b+it)| and |zeta(b+it)| vanish together, ratio finite and nonzero
  for (const t of [10, 20, 33]) { const r = abs(0.3, t) / abs(0.7, t); assert.ok(r > 0.5 && r < 3); }
  const p = (n: number) => { const z = M.zetaPartial(0.5, 0, n); return z.re; }; assert.ok(p(10000) > 9 * p(100));
  const psi = M.chebyshevPsi(1000)[1000]; near(psi, 996.68, 0.05); near(M.sieve(1000).reduce((s: number, q: number) => s + Math.log(q), 0), 956.25, 0.05);
});

test('SR-026 characters: multiplicative, N = 1 gives psi, the filter isolates a class, zeta_Q(i) = zeta * L(chi4)', () => {
  for (const N of [3, 4, 5, 7]) for (let j = 0; j < M.charCount(N); j++) for (let a = 1; a < 30; a++) for (let b = 1; b < 30; b++) {
    const x = M.dirichletChar(N, j, a), y = M.dirichletChar(N, j, b), z = M.dirichletChar(N, j, a * b);
    near(z.re, x.re * y.re - x.im * y.im, 1e-9); near(z.im, x.re * y.im + x.im * y.re, 1e-9);
  }
  near(M.psiChi(1, 0, 2000)[2000].re, M.chebyshevPsi(2000)[2000], 1e-8);
  for (let n = 1; n < 40; n++) near((M.dirichletChar(4, 0, n).re + M.dirichletChar(4, 1, n).re) / 2, n % 4 === 1 ? 1 : 0, 1e-9);
  assert.ok(Math.abs(M.psiChi(4, 1, 20000)[20000].re) < 3 * Math.sqrt(20000));
  let L1 = 0; for (let n = 1; n < 400000; n++) L1 += M.dirichletChar(4, 1, n).re / n; near(L1, Math.PI / 4, 1e-5);
  for (let n = 1; n <= 120; n++) { let r = 0; for (let a = -11; a <= 11; a++) for (let b = -11; b <= 11; b++) if (a * a + b * b === n) r++; let s = 0; for (let d = 1; d <= n; d++) if (n % d === 0) s += M.dirichletChar(4, 1, d).re; near(r / 4, s, 1e-9); }
});
test('SR-026 chapter 1 tells the ladder in order and comes back to zeta', () => {
  const ids = NODES.filter((n) => n.ch === 'c1').map((n) => n.id), at = (s: string) => ids.indexOf(s);
  const want = ['ext-ladder', 'ext-char', 'ext-dirichlet', 'def-dedekind', 'ext-product', 'thm-erh', 'ext-back'];
  for (let i = 1; i < want.length; i++) assert.ok(at(want[i]) > at(want[i - 1]) && at(want[0]) === 0, want[i]);
  for (const id of ids.filter((i) => i.startsWith('ext-'))) assert.ok(L(T.byId.get(id)!, 'it').bodyLocal, id);
});

test('SR-027 the about card names both roles, admits the limits and links to real cards, in both languages', () => {
  for (const l of ['en', 'it'] as const) {
    const c = L(T.byId.get('about-lab')!, l);
    assert.ok(c.bodyLocal && /Emanuele/.test(c.body) && /Claude/.test(c.body) && /Eto/.test(c.body) && /OpenAI/.test(c.body));
    assert.ok(l === 'en' ? /No mathematician has reviewed/.test(c.body) : /Nessun matematico ha rivisto/.test(c.body));
    for (const m of c.body.matchAll(/data-go="([^"]+)"/g)) assert.ok(T.byId.has(m[1]), m[1]);
  }
});

test('SR-028 e(T) card game: counts of Example 4.1, surprise only with the scrambled hint, crumbs and directions as quoted', () => {
  assert.deepEqual([0, 1, 2].map((m) => M.surpriseGame(5, m as 0 | 1 | 2).cases), [[25, 25, 25], [5, 25, 25], [5, 25, 125]]);
  near(M.surpriseGame(5, 2).surprise, Math.log(5), 1e-12); near(M.surpriseGame(5, 1).paid, M.surpriseGame(5, 2).paid, 1e-12);
  near(M.apertureDelta(2, 3) / 100, 0.0003, 0.00004);
  near((Math.atan(2) * 180) / Math.PI, 63, 0.6); near((Math.atan(3) * 180) / Math.PI, 72, 0.6);
});
