// Pure numerical / number-theoretic core. No DOM. Unit-tested in tests/app.test.ts.

export type Pt = [number, number];

// ---------- elementary number theory ----------
export function sieve(n: number): number[] {
  const mark = new Uint8Array(n + 1);
  const ps: number[] = [];
  for (let i = 2; i <= n; i++) {
    if (!mark[i]) {
      ps.push(i);
      for (let j = i * i; j <= n; j += i) mark[j] = 1;
    }
  }
  return ps;
}

export function factorize(n: number): [number, number][] {
  const out: [number, number][] = [];
  let m = Math.abs(Math.trunc(n));
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) { m /= p; e++; }
    if (e) out.push([p, e]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}

/** Chebyshev ledger for an integer: savings v_p(n) log p per prime, against log|n|. */
export function integerLedger(n: number): { rows: { p: number; e: number; saving: number }[]; size: number; total: number } {
  const rows = factorize(n).map(([p, e]) => ({ p, e, saving: e * Math.log(p) }));
  const total = rows.reduce((s, r) => s + r.saving, 0);
  return { rows, size: Math.log(Math.abs(n)), total };
}

/** Legendre: v_p(a!) = sum_{e>=1} floor(a/p^e). */
export function legendre(a: number, p: number): number {
  let s = 0;
  for (let pe = p; pe <= a; pe *= p) s += Math.floor(a / pe);
  return s;
}

/** v_p of the Vandermonde determinant of 0..M, i.e. of the superfactorial prod_{j<=M} j!. */
export function vandermondeValuation(M: number, p: number): number {
  let s = 0;
  for (let j = 1; j <= M; j++) s += legendre(j, p);
  return s;
}

/** The first Legendre term, which is what the Fermat change of basis certifies: sum_j floor(j/p). */
export function fermatCount(M: number, p: number): number {
  let s = 0;
  for (let j = 1; j <= M; j++) s += Math.floor(j / p);
  return s;
}

export function mertensSum(M: number): number {
  return sieve(M).reduce((s, p) => s + Math.log(p) / p, 0);
}

export const dworkSlope = (p: number) => (p - 1) / (p * p);
export const lubinTateSlope = (p: number) => p / (p * p - 1);

// ---------- Lanczos log-gamma ----------
const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export function lgamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1;
  let a = 0.99999999999980993;
  const t = x + 7.5;
  for (let i = 0; i < 8; i++) a += LG[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
export const logBinom = (n: number, k: number) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);

// ---------- convex geometry: support functions, mean width ----------
export function convexHull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const uniq: Pt[] = [];
  for (const q of p) if (!uniq.length || Math.hypot(q[0] - uniq[uniq.length - 1][0], q[1] - uniq[uniq.length - 1][1]) > 1e-12) uniq.push(q);
  if (uniq.length < 3) return uniq;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [];
  for (const q of uniq) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 1e-12) lower.pop(); lower.push(q); }
  const upper: Pt[] = [];
  for (let i = uniq.length - 1; i >= 0; i--) { const q = uniq[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 1e-12) upper.pop(); upper.push(q); }
  upper.pop(); lower.pop();
  return lower.concat(upper);
}

/** Mean width with the paper's normalisation: half the perimeter of the hull (segment -> its length). */
export function meanWidth(S: Pt[]): number {
  const h = convexHull(S);
  if (h.length <= 1) return 0;
  if (h.length === 2) return Math.hypot(h[1][0] - h[0][0], h[1][1] - h[0][1]);
  let per = 0;
  for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; per += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  return per / 2;
}

export const support = (S: Pt[], th: number) => Math.max(...S.map(([x, y]) => x * Math.cos(th) + y * Math.sin(th)));

/** Numerical W(S) = ∫ h_S dμ, dμ = half arc length. Used to cross-check meanWidth. */
export function meanWidthIntegral(S: Pt[], n = 4096): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += support(S, (2 * Math.PI * (i + 0.5)) / n);
  return (s * (2 * Math.PI / n)) / 2;
}

/** Copy cost increment (eq. 4): W(S ∪ {x}) − W(S), plus the integrand on the circle for plotting. */
export function copyCost(S: Pt[], x: Pt, n = 360): { cost: number; integrand: number[] } {
  const integrand: number[] = [];
  for (let i = 0; i < n; i++) {
    const th = (2 * Math.PI * i) / n;
    integrand.push(Math.max(0, x[0] * Math.cos(th) + x[1] * Math.sin(th) - support(S, th)));
  }
  return { cost: meanWidth([...S, x]) - meanWidth(S), integrand };
}

/** H of a shared label of size N on S (eq. 3). */
export const sharedLabelH = (S: Pt[], N: number) => meanWidth(S) * Math.log(N);

/** soft_W(c_j) = W log Σ exp(c_j / W), hard max when W = 0. */
export function softW(W: number, cs: number[]): number {
  const finite = cs.filter((c) => c !== -Infinity);
  if (!finite.length) return -Infinity;
  const mx = Math.max(...finite);
  if (W === 0) return mx;
  return mx + W * Math.log(finite.reduce((s, c) => s + Math.exp((c - mx) / W), 0));
}

/** Aperture mass Δ = ∫_Ω s dμ for the cone lo <= r/s <= hi, s>0. */
export const apertureDelta = (lo: number, hi: number) => (Math.sin(Math.atan(hi)) - Math.sin(Math.atan(lo))) / 2;

/** Read profile integral: ∫ min(h_K1, h_K2)_+ dμ for two segments from the origin. */
export function readIntegral(K1: Pt, K2: Pt, n = 4096): number {
  let s = 0;
  for (let i = 0; i < n; i++) {
    const th = (2 * Math.PI * (i + 0.5)) / n;
    const h1 = Math.max(0, K1[0] * Math.cos(th) + K1[1] * Math.sin(th));
    const h2 = Math.max(0, K2[0] * Math.cos(th) + K2[1] * Math.sin(th));
    s += Math.min(h1, h2);
  }
  return (s * (2 * Math.PI / n)) / 2;
}

// ---------- Smith normal form & local functionals ----------
export function smithDiagonal(A: number[][]): number[] {
  const M = A.map((r) => r.map((v) => BigInt(Math.trunc(v))));
  const rows = M.length, cols = M[0]?.length ?? 0;
  const abs = (x: bigint) => (x < 0n ? -x : x);
  let t = 0;
  while (t < Math.min(rows, cols)) {
    // pivot: smallest nonzero |entry| in submatrix
    let pr = -1, pc = -1;
    for (let i = t; i < rows; i++) for (let j = t; j < cols; j++)
      if (M[i][j] !== 0n && (pr < 0 || abs(M[i][j]) < abs(M[pr][pc]))) { pr = i; pc = j; }
    if (pr < 0) break;
    [M[t], M[pr]] = [M[pr], M[t]];
    for (const r of M) [r[t], r[pc]] = [r[pc], r[t]];
    let done = false;
    while (!done) {
      done = true;
      for (let i = t + 1; i < rows; i++) {
        const q = M[i][t] / M[t][t];
        if (q) for (let j = t; j < cols; j++) M[i][j] -= q * M[t][j];
        if (M[i][t] !== 0n) { [M[t], M[i]] = [M[i], M[t]]; done = false; }
      }
      for (let j = t + 1; j < cols; j++) {
        const q = M[t][j] / M[t][t];
        if (q) for (let i = t; i < rows; i++) M[i][j] -= q * M[i][t];
        if (M[t][j] !== 0n) { for (const r of M) [r[t], r[j]] = [r[j], r[t]]; done = false; }
      }
      if (done) {
        // divisibility condition
        outer: for (let i = t + 1; i < rows; i++) for (let j = t + 1; j < cols; j++)
          if (M[i][j] % M[t][t] !== 0n) { for (let k = t; k < cols; k++) M[t][k] += M[i][k]; done = false; break outer; }
      }
    }
    t++;
  }
  const d: number[] = [];
  for (let i = 0; i < Math.min(rows, cols); i++) if (M[i][i] !== 0n) d.push(Number(abs(M[i][i])));
  return d;
}

export function vp(n: number, p: number): number { let e = 0; n = Math.abs(n); if (!n) return Infinity; while (n % p === 0) { n /= p; e++; } return e; }

/** For an integer matrix with legs at distance 1 and λ=1: H = log r, P_p = log Σ p^{-a_i}. */
export function matrixFunctionals(A: number[][], p: number) {
  const d = smithDiagonal(A);
  const r = d.length;
  const a = d.map((x) => vp(x, p));
  const H = r ? Math.log(r) : -Infinity;
  const P = r ? Math.log(a.reduce((s, ai) => s + Math.pow(p, -ai), 0)) : -Infinity;
  const amin = r ? Math.min(...a) : 0;
  return { d, r, a, H, P, saving: H - P, visible: amin * Math.log(p), hidden: H - P - amin * Math.log(p) };
}

export function frobeniusLogNorm(A: number[][]): number {
  return 0.5 * Math.log(A.flat().reduce((s, v) => s + v * v, 0));
}

/** Sum of savings over all primes dividing some elementary divisor. */
export function totalSavings(A: number[][]): { p: number; saving: number }[] {
  const d = smithDiagonal(A);
  const ps = new Set<number>();
  d.forEach((x) => factorize(x).forEach(([p]) => ps.add(p)));
  return [...ps].sort((x, y) => x - y).map((p) => ({ p, saving: matrixFunctionals(A, p).saving }));
}

// ---------- pressure (§5.4) ----------
export const pressureWire = (a: number, l: number) => l * Math.log(1 / (1 - Math.exp(-a / l)));
export const pressureArgmax = (a: number, l: number) => 1 / (Math.exp(a / l) - 1);
export function bestFiniteRate(N: number, a: number, l: number, Dmax = 50 * N): { rate: number; D: number } {
  let best = -Infinity, bD = 0;
  for (let D = 0; D <= Dmax; D++) {
    const r = (l * logBinom(N + D - 1, D) - a * D) / N;
    if (r > best) { best = r; bD = D; }
  }
  return { rate: best, D: bD };
}

// ---------- Example 4.1 rank table ----------
export function rankTable(q: number, m: number, mode: 'v' | 'v-b'): [number, number, number] {
  const qm = Math.pow(q, m);
  const A = new Set<number>(), B = new Set<string>(), C = new Set<string>();
  for (let u = 0; u < qm; u++) for (let v = 0; v < q; v++) for (let b = 0; b < q; b++) {
    const y = u + qm * v;
    const c = mode === 'v' ? v : (((v - b) % q) + q) % q;
    A.add(u); B.add(`${u},${c}`); C.add(`${u},${c},${y}`);
  }
  return [A.size, B.size, C.size];
}

// ---------- polynomials over Z (BigInt) for Example 6.1 ----------
export type Poly = Map<number, bigint>; // exponent -> coefficient
export function polyMul(f: Poly, g: Poly): Poly {
  const h: Poly = new Map();
  for (const [i, a] of f) for (const [j, b] of g) h.set(i + j, (h.get(i + j) ?? 0n) + a * b);
  return h;
}
export function vpBig(n: bigint, p: number): number { const P = BigInt(p); if (n === 0n) return Infinity; let e = 0; if (n < 0n) n = -n; while (n % P === 0n) { n /= P; e++; } return e; }
export const gPoly = (p: number): Poly => new Map([[0, 1n], [1, BigInt(p)], [2, 1n]]);
/** Slope-filtered product: v_1 = g, v_i = keep monomials of g(XY) v_{i-1}(X) with j/d = 1/i. */
export function slopeFiltered(p: number, k: number): Poly {
  const g = gPoly(p);
  let v: Poly = g;
  for (let i = 2; i <= k; i++) {
    const nv: Poly = new Map();
    for (const [a, ca] of g) for (const [b, cb] of v) {
      const d = a + b;
      if (d === 0 || a * i === d) nv.set(d, (nv.get(d) ?? 0n) + ca * cb);
    }
    v = nv;
  }
  return v;
}
export function polyPow(f: Poly, k: number): Poly { let r: Poly = new Map([[0, 1n]]); for (let i = 0; i < k; i++) r = polyMul(r, f); return r; }

// ---------- explicit formula ----------
/** ψ(x) sampled at integer points 1..n. */
export function chebyshevPsi(n: number): Float64Array {
  const lam = new Float64Array(n + 1);
  for (const p of sieve(n)) { const lp = Math.log(p); for (let pk = p; pk <= n; pk *= p) lam[pk] = lp; }
  const psi = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) psi[i] = psi[i - 1] + lam[i];
  return psi;
}
/** Contribution of a conjugate pair of zeros ρ=β±iγ: −2 Re(x^ρ/ρ). */
export function zeroPairTerm(x: number, beta: number, gamma: number): number {
  const r2 = beta * beta + gamma * gamma, lx = Math.log(x), mag = Math.pow(x, beta);
  const c = Math.cos(gamma * lx), s = Math.sin(gamma * lx);
  return -2 * mag * (beta * c + gamma * s) / r2;
}
export const FIRST_ZEROS = [14.134725, 21.022040, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832];

// ---------- Bombieri ----------
export const bombieriBound = (Q: number, g: number) => Q + (2 * g + 1) * Math.sqrt(Q);
export const weilBound = (Q: number, g: number) => Q + 1 + 2 * g * Math.sqrt(Q);
export const hermitian = (r: number) => ({ Q: r * r, g: (r * (r - 1)) / 2, N: r * r * r + 1 });
export function bombieriLedger(r: number, g: number) {
  const Q = r * r, a = r - 1, b = r + 2 * g;
  return { Q, a, b, poles: a * r + b * Q, kernelExcess: r - (g + 1) * (g + 1), Nmax: Math.floor((a * r + b * Q) / r) + 1 };
}

// ---------- §6.11 exponent balance (logs base e of X) ----------
export function exponentBalance(beta: number, delta: number, logX: number) {
  const xi = delta / 1000;
  const logm = (0.5 - delta) * logX;
  return {
    xi, logm,
    surplus: logm + (beta - 1) * logX,          // log(m X^{β-1})
    need: xi * logm,                             // log(m^ξ)
    cost: (2 + 60 * xi) * logm,                  // log(m^{2+60ξ})
    budget: logX,
    ok: logm + (beta - 1) * logX > xi * logm && (2 + 60 * xi) * logm < logX,
  };
}

// ---------- Proposition 9.1 ----------
export function prop91(m: number, sumW: number, M: number, c: number) {
  const eps = sumW - M;
  const rho = m * eps - c;
  return { eps, rho, qualitativeBound: (E: number) => (c + E) / m, entropicRatio: Math.exp(1 - rho) };
}

// ---------- temperature (§4.5) ----------
export const tempLower = (omega?: number) => (omega ? 3 / omega : (3 * Math.log(2)) / Math.log(7));

// ---------- bookshelf metaphor (Chebyshev) ----------
/** Kummer/Legendre: v_p(C(2N,N)) = Σ_k (⌊2N/p^k⌋ − 2⌊N/p^k⌋). */
export function centralBinomValuation(N: number, p: number): number {
  let s = 0;
  for (let pk = p; pk <= 2 * N; pk *= p) s += Math.floor((2 * N) / pk) - 2 * Math.floor(N / pk);
  return s;
}
export function centralBinom(N: number): bigint { let r = 1n; for (let k = 1; k <= N; k++) r = (r * BigInt(N + k)) / BigInt(k); return r; }
/** Books on Chebyshev's shelf: prime factors of C(2N,N) with thickness v·log p; guaranteed = N < p ≤ 2N. */
export function shelfBooks(N: number): { books: { p: number; v: number; w: number; guaranteed: boolean }[]; shelf: number; logM: number } {
  const books = sieve(2 * N).map((p) => ({ p, v: centralBinomValuation(N, p) }))
    .filter((b) => b.v > 0).map((b) => ({ ...b, w: b.v * Math.log(b.p), guaranteed: b.p > N }));
  books.sort((a, b) => Number(b.guaranteed) - Number(a.guaranteed) || b.p - a.p);
  return { books, shelf: N * Math.log(4), logM: books.reduce((s, b) => s + b.w, 0) };
}

/** Accounts per output: m tags of (logq + eps) against size m·logq + slack; a plain power also multiplies the slack by m. */
export function breakEven(m: number, logq: number, eps: number, slack: number, frobenius: boolean) {
  const main = m * logq, surplus = m * eps, sl = frobenius ? slack : m * slack;
  return { main, surplus, slack: sl, savings: main + surplus, size: main + sl, overflow: surplus > sl };
}

/** ζ(σ+it) for σ>0 (s≠1) from the alternating series, accelerated (Borwein); accurate for |t| up to about 60. */
const ZN = 80;
const ZD: number[] = (() => { const d: number[] = []; let term = 1 / ZN, sum = 0; for (let i = 0; i <= ZN; i++) { if (i > 0) term *= (4 * (ZN + i - 1) * (ZN - i + 1)) / ((2 * i) * (2 * i - 1)); sum += term; d.push(ZN * sum); } return d; })();
export function zeta(sigma: number, t: number): { re: number; im: number } {
  let re = 0, im = 0;
  for (let k = 0; k < ZN; k++) {
    const w = (k % 2 ? -1 : 1) * (1 - ZD[k] / ZD[ZN]), L = Math.log(k + 1), a = w * Math.exp(-sigma * L);
    re += a * Math.cos(t * L); im -= a * Math.sin(t * L);
  }
  const r = Math.exp((1 - sigma) * Math.LN2), dr = 1 - r * Math.cos(t * Math.LN2), di = r * Math.sin(t * Math.LN2), D = dr * dr + di * di;
  return { re: (re * dr + im * di) / D, im: (im * dr - re * di) / D };
}
/** Euler's plain sum stopped at N terms (diverges for σ ≤ 1). */
export function zetaPartial(sigma: number, t: number, N: number): { re: number; im: number } {
  let re = 0, im = 0;
  for (let n = 1; n <= N; n++) { const L = Math.log(n), a = Math.exp(-sigma * L); re += a * Math.cos(t * L); im -= a * Math.sin(t * L); }
  return { re, im };
}

/** Dirichlet characters for moduli whose unit group is cyclic, indexed by j = 0..φ(N)−1 (0 = principal). */
const GEN: Record<number, number> = { 1: 0, 3: 2, 4: 3, 5: 2, 7: 3 };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const charCount = (N: number) => (N === 1 ? 1 : Array.from({ length: N }, (_, r) => r).filter((r) => gcd(r, N) === 1).length);
export function dirichletChar(N: number, j: number, n: number): { re: number; im: number } {
  if (N === 1) return { re: 1, im: 0 };
  const r = ((n % N) + N) % N;
  if (gcd(r, N) !== 1) return { re: 0, im: 0 };
  let a = 0, v = 1; while (v !== r) { v = (v * GEN[N]) % N; a++; }
  const t = (2 * Math.PI * j * a) / charCount(N);
  return { re: Math.cos(t), im: Math.sin(t) };
}
/** ψ(x,χ) = Σ_{p^k ≤ x} χ(p^k) log p for all x ≤ X. */
export function psiChi(N: number, j: number, X: number): { re: number; im: number }[] {
  const w = Array.from({ length: X + 1 }, () => ({ re: 0, im: 0 }));
  for (const p of sieve(X)) for (let v = p; v <= X; v *= p) { const c = dirichletChar(N, j, v); w[v] = { re: c.re * Math.log(p), im: c.im * Math.log(p) }; }
  for (let i = 1; i <= X; i++) { w[i].re += w[i - 1].re; w[i].im += w[i - 1].im; }
  return w;
}

/** Card game of Example 4.1 (m = 1), by counting cases: 0 = card already known, 1 = honest hint c = v, 2 = scrambled hint c = v − b. Values are logs of case counts. */
export function surpriseGame(q: number, mode: 0 | 1 | 2) {
  const A = new Set<string>(), B = new Set<string>(), C = new Set<string>();
  for (let u = 0; u < q; u++) for (let v = 0; v < q; v++) for (let b = 0; b < q; b++) {
    const known = mode === 0 ? `${u},${v}` : `${u}`, hint = mode === 0 ? '' : String(mode === 1 ? v : (v - b + q) % q);
    A.add(known); B.add(known + '|' + hint); C.add(known + '|' + hint + '|' + v);
  }
  return { before: Math.log(A.size), paid: Math.log(B.size / A.size), surprise: Math.log(C.size / B.size), cases: [A.size, B.size, C.size] };
}
