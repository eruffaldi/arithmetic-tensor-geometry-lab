// Content graph: the "traceability model applied to math".
// Each node is a requirement-like artefact (goal, definition, theorem, equation, example, demo, remark)
// with explicit upstream links (deps), sources (cites), formal counterpart (lean) and executable check (py).

export type Kind = 'goal' | 'concept' | 'definition' | 'theorem' | 'equation' | 'example' | 'demo' | 'remark';

import { EXT } from './extended';
import { BASICS } from './basics';
import { EASY, EASY_CH } from './easy';
import { BASICS_EX, BASICS_NEW, withExamples } from './basics_more';
import { ABOUT } from './about';
import { ORIENT, BACKGROUND, PREREQS, INTUITION, CHAPTER_STORY, EXTRA_REFS } from './intuition';

export interface Cite { r: number | string; loc?: string }
export interface MathNode {
  id: string;
  ch: string;
  kind: Kind;
  title: string;
  sec: string;          // section in Eto's paper
  page?: number;        // page in Eto's paper
  body: string;         // HTML + TeX ($..$, $$..$$)
  deps?: string[];      // upstream: this node uses these
  cites?: Cite[];
  lean?: { path: string; cls?: string };
  py?: string;          // SymPy / Python check
  demo?: string;        // interactive demo id
  status?: string;      // verification note
  idea?: string;        // plain-language one-liner
  why?: string;         // role in the proof
  analogy?: string;     // engineering analogy
  outside?: boolean;    // background material, not in Eto's paper
}
export interface Chapter { id: string; title: string; goal: string; story?: string; prereq?: string[] }

const BASE_REFS: Record<string, { short: string; full: string; url?: string }> = {
  E: { short: 'Eto 2026', full: 'T. Eto, Reading OpenAI’s proof of the extended Riemann hypothesis: an introduction to arithmetic tensor geometry (hexagon:2612.01637v1). Your uploaded PDF.', url: 'https://hexagonmath.org/2612.01637v1' },
  1: { short: 'Alpöge, Nov 2026', full: 'L. Alpöge, note accompanying the Lean formalization (RH, Dirichlet GRH), Nov 20 2026.', url: 'https://alpo.ge/remark.pdf' },
  4: { short: 'Bombieri 1974', full: 'E. Bombieri, Counting points on curves over finite fields (d’après Stepanov), Sém. Bourbaki Exp. 430, LNM 383.', url: 'https://doi.org/10.1007/BFb0057311' },
  5: { short: 'Bombieri–Gubler', full: 'E. Bombieri, W. Gubler, Heights in Diophantine Geometry, CUP 2006.', url: 'https://doi.org/10.1017/CBO9780511542879' },
  6: { short: 'Bryant–Tupper', full: 'D. Bryant, P. Tupper, Diversities and the geometry of hypergraphs, DMTCS 16 (2014).', url: 'https://doi.org/10.46298/dmtcs.2080' },
  7: { short: 'Christandl–Vrana–Zuiddam', full: 'M. Christandl, P. Vrana, J. Zuiddam, Universal points in the asymptotic spectrum of tensors, JAMS 36 (2023).', url: 'https://doi.org/10.1090/jams/996' },
  8: { short: 'Dwork 1962', full: 'B. Dwork, On the zeta function of a hypersurface, Publ. IHÉS 12 (1962).', url: 'https://doi.org/10.1007/BF02684275' },
  9: { short: 'Eto, Alpöge reading', full: 'T. Eto, Reading Alpöge’s proof of the Riemann hypothesis, hexagon:2611.01087.', url: 'https://hexagonmath.org/2611.01087v1' },
  10: { short: 'Eto, shortened proof', full: 'T. Eto, The shortened Lean proof of the Riemann hypothesis, hexagon:2612.00107.', url: 'https://hexagonmath.org/2612.00107v1' },
  11: { short: 'Eto, GRH monograph', full: 'T. Eto, The generalised Riemann hypothesis for Dirichlet L-functions: a complete proof, Zenodo.', url: 'https://doi.org/10.5281/zenodo.25044363' },
  12: { short: 'OpenAI [ACH]', full: 'OpenAI, Adelic comparison for tensors and Hodge filtrations (tensor product formula, Thm A.1).', url: 'https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/preprints/Adelic-comparison-for-tensors-and-Hodge-filtrations-December-11-2026/paper.pdf' },
  13: { short: 'OpenAI [ATG]', full: 'OpenAI, Arithmetic tensor geometry.', url: 'https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/preprints/Arithmetic-tensor-geometry-December-11-2026/paper.pdf' },
  14: { short: 'OpenAI, Euclidean geometry', full: 'OpenAI, Euclidean geometry in the asymptotic spectrum of tensors (temperature = mean width, Thm 5.3).', url: 'https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/preprints/Euclidean-geometry-in-the-asymptotic-spectrum-of-tensors-November-24-2026/paper.pdf' },
  15: { short: 'OpenAI ERH paper', full: 'OpenAI, The extended Riemann hypothesis for Dedekind zeta functions (145 pp.).', url: 'https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/preprints/The-extended-Riemann-hypothesis-for-Dedekind-zeta-functions-December-11-2026/paper.pdf' },
  16: { short: 'OpenAI Lean', full: 'OpenAI, Lean formalizations, commit 0a7d702.', url: 'https://github.com/openai/math/tree/0a7d702ba75db81ba09de7600adeefcd637588c1/lean' },
  18: { short: 'Rubinstein check', full: 'M. Rubinstein, OpenAI ERH Lean check.', url: 'https://mrubinst.github.io/openai-erh-lean-check/' },
  19: { short: 'Schneider', full: 'R. Schneider, Convex Bodies: the Brunn–Minkowski Theory, 2nd ed., CUP 2014.', url: 'https://doi.org/10.1017/CBO9781139003858' },
  20: { short: 'Sernau et al.', full: 'L. Sernau et al., GRH for Dirichlet L-functions in Lean 4.', url: 'https://github.com/lsernau/grh-lean' },
  21: { short: 'Stepanov 1969', full: 'S. A. Stepanov, On the number of points of a hyperelliptic curve over a finite prime field, Izv. 1969.', url: 'https://doi.org/10.1070/IM1969v003n05ABEH000834' },
  22: { short: 'Strassen 1969', full: 'V. Strassen, Gaussian elimination is not optimal, Numer. Math. 13 (1969).', url: 'https://doi.org/10.1007/BF02165411' },
  23: { short: 'Strassen 1987', full: 'V. Strassen, Relative bilinear complexity and matrix multiplication, Crelle 375/376 (1987).', url: 'https://doi.org/10.1515/crll.1987.375-376.406' },
  24: { short: 'Strassen 1988', full: 'V. Strassen, The asymptotic spectrum of tensors, Crelle 384 (1988).', url: 'https://doi.org/10.1515/crll.1988.384.102' },
  26: { short: 'Sutherland page report', full: 'Unsigned report on A. V. Sutherland’s MIT page: ERH verification status.', url: 'https://math.mit.edu/~drew/erh/' },
  27: { short: 'Wigderson–Zuiddam', full: 'A. Wigderson, J. Zuiddam, Asymptotic spectra: theory, applications, and extensions, Bull. AMS 63 (2026).', url: 'https://doi.org/10.1090/bull/1880' },
};

const BASE_CHAPTERS: Chapter[] = [
  EASY_CH.en,
  { id: 'c0', title: '0 · Orientation', goal: 'See the whole proof as one squeeze on one number, and learn how to read this lab.' },
  { id: 'c1', title: '1 · The target: from RH to ERH', goal: 'Climb from Euler to the extended hypothesis, come back to ζ, and know exactly what is claimed. Then keep apart the clock of the question (N) and the clock of the proof (q).' },
  { id: 'c2', title: '2 · Chebyshev’s principle', goal: 'Divisibility at many primes is paid for by one size. Learn the three needs: divisibility, amplification, cost.' },
  { id: 'c3', title: '3 · Stepanov–Bombieri model', goal: 'Work the model argument by hand; see where ½ comes from (gain ∝ r, cost ∝ r²).' },
  { id: 'c4', title: '4 · From rank to placed tensors', goal: 'Why one number is too poor, why rank measures information, why legs need positions.' },
  { id: 'c5', title: '5 · The geometric functional H', goal: 'H = soft log-rank whose temperature is the mean width; copying costs what sticks out of the hull.' },
  { id: 'c6', title: '6 · Arithmetic tensor geometry', goal: 'Local functionals P at primes, the tensor product formula, the residue functional J, reads and pressure.' },
  { id: 'c7', title: '7 · Upper bound (uses the zero)', goal: 'Follow how a zero ⇒ excess ⇒ tags ⇒ activation ⇒ e(T) ≤ o(1).' },
  { id: 'c8', title: '8 · Lower bound (pure geometry)', goal: 'See why e(T) ≥ c₀A: aperture, shares, slope filters, reflection, angular clock.' },
  { id: 'c9', title: '9 · Contradiction & the exponent ½', goal: 'Balance gain m against cost m² inside budget X.' },
  { id: 'c10', title: '10 · All number fields', goal: 'What changes for K ≠ ℚ and why the method is uniform.' },
  { id: 'c11', title: '11 · The two proofs compared', goal: 'Survival, replacement, inversion; the common scheme of Prop. 9.1.' },
  { id: 'c12', title: '12 · Formalization & trust', goal: 'What the Lean checks do and do not establish.' },
  { id: 'ca', title: 'Basics · definitions from scratch', goal: 'The elementary notions (primes, logs, complex numbers, O/o, congruences, rank…) with examples.', story: 'Basic definitions, each with an example and an analogy. If a word stops you, look it up here or in the Glossary.' },
  { id: 'cb', title: 'Toolkit · concepts from outside the paper', goal: 'Background a reader is assumed to know, each with an example and an analogy. Use on demand.' },
];

const PYH = 'import sympy as sp, math, warnings\nwarnings.filterwarnings("ignore", category=DeprecationWarning)\n';

const BASE_NODES: MathNode[] = [
  // ======================= c0 =======================
  { id: 'goal-erh', ch: 'c0', kind: 'goal', title: 'Top-level goal: ERH for every number field', sec: '§1, §2.1', page: 1,
    body: String.raw`<p>The root of the trace tree. Every node in this lab exists because, followed upward, it supports this statement:</p>
$$\forall K\ \text{number field},\quad \zeta_K(\rho)=0,\ 0<\Re\rho<1\ \Longrightarrow\ \Re\rho=\tfrac12 .$$
<p>For $K=\mathbb Q$ it is the Riemann hypothesis. Think of it like a <b>user requirement</b>: the theorems below are system requirements, the lemmas subsystem requirements, and the examples and demos are the <b>tests</b> that make each one concrete.</p>`,
    deps: ['thm-erh', 'thm-contra'], cites: [{ r: 15, loc: 'Thm 1.1' }, { r: 'E', loc: '§1' }] },
  { id: 'map-squeeze', ch: 'c0', kind: 'concept', title: 'The whole proof in one picture: a squeeze on e(T)', sec: '§1, §6', page: 2,
    body: String.raw`<p>The proof bounds one quantity, the <b>excess per output</b> $e(T)$, from both sides:</p>
<ul><li><b>Upper side (arithmetic):</b> if RH fails, a zero creates a surplus of primes, the tensor product formula turns it into $e(T)\le o(1)$.</li>
<li><b>Lower side (geometry):</b> a construction that never looks at primes produces an admissible $T$ with $e(T)\ge c_0A-o(A)$, $A=\lfloor\sqrt{\log m}\rfloor\to\infty$.</li></ul>
<p>Both cannot hold: contradiction. Keep this two-column picture in mind; every chapter adds to one column.</p>`,
    deps: ['thm-upper', 'thm-lower', 'def-excess'], cites: [{ r: 'E', loc: 'Fig. 10' }, { r: 15, loc: 'Fig. 2.2' }] },
  { id: 'map-howto', ch: 'c0', kind: 'remark', title: 'How to use this lab (trace model legend)', sec: '—',
    body: String.raw`<p><b>Kinds</b>: <span class="k k-goal">goal</span> <span class="k k-definition">definition</span> <span class="k k-theorem">theorem</span> <span class="k k-equation">equation</span> <span class="k k-example">example</span> <span class="k k-demo">demo</span> <span class="k k-concept">concept</span> <span class="k k-remark">remark</span>.</p>
<p><b>Trace links</b>: “depends on” = upstream, “used by” = downstream (computed). The <b>Trace</b> view shows the full ancestor/descendant cone of a node, the <b>Matrix</b> view shows which claims are “covered” by an example or demo, like a requirements-to-tests matrix.</p>
<p><b>Status</b> lines record what Eto says he checked (numerically or in Lean). <b>Lean</b> lines give the file in the OpenAI repo and the correspondence class A–E of Eto’s Appendix B.</p>
<p>Every node with a ▶ Python block can be copied, downloaded, run in-page (Pyodide) or opened in JupyterLite; bookmarked nodes export as a notebook.</p>` },

  // ======================= c1 =======================
  EXT['ext-ladder'], EXT['ext-char'], EXT['ext-dirichlet'],
  { id: 'def-dedekind', ch: 'c1', kind: 'definition', title: 'Dedekind zeta function', sec: '§2.1', page: 3,
    body: String.raw`<p>For a number field $K$ of degree $d$ with ring of integers $\mathcal O_K$, and $\mathrm N\mathfrak a=|\mathcal O_K/\mathfrak a|$:</p>
$$\zeta_K(s)=\sum_{\mathfrak a\ne0}\mathrm N\mathfrak a^{-s}=\prod_{\mathfrak p}\bigl(1-\mathrm N\mathfrak p^{-s}\bigr)^{-1}\qquad(\Re s>1).$$
<p>Hecke: meromorphic continuation to $\mathbb C$ with one simple pole at $s=1$ and a functional equation $s\leftrightarrow1-s$. Zeros in $0<\Re s<1$ are the nontrivial zeros. For $K=\mathbb Q$ it is Riemann’s $\zeta$.</p>`,
    cites: [{ r: 'E', loc: '§2.1' }],
    py: PYH + String.raw`# Euler product vs Dirichlet series for zeta_Q at s=2
s = 2
dirichlet = sum(sp.Rational(1, n**s) for n in range(1, 20001))
euler = sp.prod([1/(1 - sp.Rational(1, p**s)) for p in sp.primerange(2, 20000)])
print(float(dirichlet), float(euler), float(sp.zeta(2)))` },
  EXT['ext-product'],
  { id: 'thm-erh', ch: 'c1', kind: 'theorem', title: 'Theorem 2.1: ERH, Hecke and Artin corollaries', sec: '§2.1', page: 3,
    body: String.raw`<p>For every number field $K$, every zero of $\zeta_K$ in the open strip lies on $\Re s=\frac12$. Moreover all strip zeros of finite-order Hecke $L$-functions, and all strip zeros <i>and poles</i> of Artin $L$-functions, lie on the critical line.</p>
<p><b>Scope caveats:</b> not Artin’s holomorphy conjecture (poles on the line are not excluded); Größencharaktere of infinite order are not covered.</p>`,
    deps: ['def-dedekind', 'thm-contra', 'rem-corollaries'], cites: [{ r: 15, loc: 'Thm 1.1, Cor 1.2' }],
    lean: { path: 'Main.dedekindZeta_criticalLine; FormalConjectures.lean', cls: 'B' }, status: 'Comparator accepted both challenge files (Eto §10).' },
  EXT['ext-back'],
  { id: 'eq-explicit', ch: 'c1', kind: 'equation', title: 'Riemann’s explicit formula', sec: '§3.2', page: 4,
    body: String.raw`$$\psi(x)=\sum_{n\le x}\Lambda(n)=x-\sum_\rho\frac{x^\rho}{\rho}-\log2\pi-\tfrac12\log(1-x^{-2}).$$
<p>A zero $\rho=\beta+i\gamma$ contributes an oscillation of size $\approx x^\beta/|\rho|$, i.e. relative size $x^{\beta-1}$ against the main term. So <b>RH ⇔ $\psi(x)=x+O(x^{1/2+\varepsilon})$</b>. The demo lets you add a hypothetical zero with $\beta>\frac12$ and watch it escape the $\sqrt x$ envelope.</p>`,
    deps: ['def-dedekind'], cites: [{ r: 'E', loc: '§3.2' }],
    py: PYH + String.raw`# psi(x) - x against sqrt(x)
N = 10**5
psi = 0.0
for n in range(2, N+1):
    f = sp.factorint(n)
    if len(f) == 1:
        psi += math.log(next(iter(f)))
print('psi(N)-N =', psi - N, ' sqrt(N) =', math.sqrt(N))` },
  { id: 'demo-psi', ch: 'c1', kind: 'demo', title: 'ψ(x) − x and a hypothetical off-line zero', sec: '§3.2', demo: 'psi',
    body: String.raw`<p>Real data: $\psi(x)-x$ from a sieve, against $\pm\sqrt x$. Toggle the first true zeros (all at $\beta=\frac12$) or inject a fake pair at $\beta>\frac12$: its term $-2\Re(x^\rho/\rho)$ grows like $x^\beta$ and breaks the square-root scale. That persistent bias is what the OpenAI proof calls the <b>prime excess</b>.</p>`,
    deps: ['eq-explicit'] },
  { id: 'rem-onesided', ch: 'c1', kind: 'remark', title: 'Both proofs use only a one-sided consequence', sec: '§3.2', page: 4,
    body: String.raw`<p>Alpöge–Claude: a good <i>upper</i> bound for a positive prime sum excludes zeros (Landau). OpenAI: a zero off the line forces a <i>lower</i> bound for a weighted prime sum (an excess). So the OpenAI proof argues by contradiction from one hypothetical zero.</p>`,
    deps: ['eq-explicit'], cites: [{ r: 'E', loc: '§3.2' }] },

  EXT['ext-two-q'],

  // ======================= c2 =======================
  { id: 'eq-cheb', ch: 'c2', kind: 'equation', title: 'Chebyshev’s principle (eq. 1)', sec: '§3.1', page: 3,
    body: String.raw`$$n\ne0,\ p^{v_p}\mid n\ \forall p\ \Longrightarrow\ \sum_p v_p\log p\le\log|n| .$$
<p>Trivial, but powerful: find an integer you <i>know</i> is divisible by many primes and whose size you can compute <i>without</i> knowing those primes. Then divisibility (a lower bound) becomes an upper bound for a prime sum. The choice $n=\binom{2N}{N}$ gives $\sum_{N\lt p\le2N}\log p\le N\log4$. (Eto calls it Chebyshev’s choice; historically Chebyshev used the combination $\frac{(30n)!\,n!}{(15n)!\,(10n)!\,(6n)!}$, in the form of a step function, and the central binomial version is associated with Erdős, 1932.)</p>`,
    cites: [{ r: 'E', loc: '(1)' }],
    py: PYH + String.raw`N = 200
lhs = sum(math.log(p) for p in sp.primerange(N+1, 2*N+1))
print(lhs, '<=', N*math.log(4), '; log binom =', math.log(sp.binomial(2*N, N)))` },
  { id: 'demo-ledger', ch: 'c2', kind: 'demo', title: 'Product-formula ledger for an integer', sec: '§3.1, Ex 5.4', demo: 'ledger',
    body: String.raw`<p>Type any integer. Bars: local savings $v_p(n)\log p$ at each prime; total bar: $\log|n|$. For a scalar the ledger <b>balances exactly</b>: $|n|\prod_p|n|_p=1$. Later the same ledger, for tensors, becomes an inequality (Fig. 6).</p>`,
    deps: ['eq-cheb'] },
  { id: 'con-three', ch: 'c2', kind: 'concept', title: 'The three needs: divisibility, amplification, cost control', sec: '§3.1', page: 4,
    body: String.raw`<ul><li><b>Divisibility</b>: an integral object whose divisibility by primes encodes the prime sum, with independently computable size.</li>
<li><b>Amplification</b>: count the gain $m$ times but pay the fixed cost once: $m\cdot(\text{remainder})\le\text{budget}$.</li>
<li><b>Cost control</b>: each repetition costs $\approx m$, total $\approx m^2$, must fit in a budget $\approx x$, so $m\asymp\sqrt x$: <b>the critical line</b>.</li></ul>
<p>These are needs, not definitions; Eto uses them as coordinates to compare proofs.</p>`,
    deps: ['eq-cheb'], cites: [{ r: 'E', loc: '§3.1' }, { r: 9 }, { r: 10 }] },
  { id: 'rem-ac', ch: 'c2', kind: 'remark', title: 'How the Alpöge–Claude proof meets the three needs', sec: '§3.3', page: 4,
    body: String.raw`<p><b>Divisibility</b>: CM elliptic curve, inert primes, height-2 formal group; derivatives of theta functions divisible by $p^{\gamma_p a}$, $\gamma_p=p/(p^2-1)$. <b>Amplification</b>: a tower of $m$ theta lifts repeats the same divisibility $m$ times. <b>Cost</b>: projecting onto lifts creates denominators, controlled by Galois cohomology (Sha / Selmer). All meet in one Gram-determinant inequality.</p>`,
    deps: ['con-three'], cites: [{ r: 'E', loc: '§3.3' }, { r: 1 }, { r: 11 }] },

  // ======================= c3 =======================
  { id: 'def-bomb-setup', ch: 'c3', kind: 'definition', title: 'Bombieri’s setup', sec: '§3.4', page: 5,
    body: String.raw`<p>$C$ a smooth projective curve of genus $g$ over $\mathbb F_Q$, $Q=r^2$, $r$ a power of the characteristic, $r>(g+1)^2$. $P_\infty$ a rational point, $N=\#C(\mathbb F_Q)$. $L_j$ = functions with poles only at $P_\infty$ of order $\le j$. Put $a=r-1$, $b=r+2g$, $U=\{u^r: u\in L_a\}$. For $\tau=\sum u_i^r\otimes v_i$:</p>
$$\Phi(\tau)=\sum_i u_i^r v_i^Q,\qquad \Psi(\tau)=\sum_i u_i^r v_i\in L_{Q+2g}.$$`,
    cites: [{ r: 4 }, { r: 21 }, { r: 'E', loc: '§3.4' }] },
  { id: 'thm-bomb-vanish', ch: 'c3', kind: 'theorem', title: 'Frobenius ⇒ vanishing with multiplicity r', sec: '§3.4', page: 5,
    body: String.raw`<p>At a rational point $P\ne P_\infty$: $v(P)^Q=v(P)$, so $\Phi(\tau)(P)=\Psi(\tau)(P)$. Riemann–Roch: $\dim U\otimes L_b-\dim L_{Q+2g}\ge r-(g+1)^2>0$, so some $\tau\ne0$ has $\Psi(\tau)=0$. Then</p>
$$f=\Phi(\tau)=\sum_i u_i^r v_i^{Q}=\Bigl(\sum_i u_i v_i^{r}\Bigr)^{r}$$
<p>(additivity of $x\mapsto x^r$ in characteristic $p$) vanishes at every rational point, to order $\ge r$ because it is an $r$-th power. <b>Divisibility</b> = Frobenius; <b>amplification</b> = the $r$-th power, for free.</p>`,
    deps: ['def-bomb-setup'], cites: [{ r: 4 }, { r: 'E', loc: '§3.4' }] },
  { id: 'thm-bomb-nonzero', ch: 'c3', kind: 'theorem', title: 'Nonvanishing: Φ is injective', sec: '§3.4', page: 5,
    body: String.raw`<p>Choose bases of $L_a,L_b$ with distinct pole orders. $u^rv^Q$ has pole order $ri+Qj$ with $0\le ri\le ar\lt Q$, so $(i,j)$ is recovered from $ri+Qj$ (a mixed-radix encoding, like packing two bit-fields without overlap). Distinct pole orders cannot cancel, hence $f\ne0$.</p>
<p>The zero function vanishes to every order, so this step is essential. In the OpenAI proof it becomes a whole half of the paper.</p>`,
    deps: ['def-bomb-setup'], cites: [{ r: 4 }, { r: 'E', loc: '§3.4' }] },
  { id: 'eq-bomb', ch: 'c3', kind: 'equation', title: 'Zeros ≤ poles ⇒ N ≤ Q + (2g+1)√Q', sec: '§3.4', page: 5,
    body: String.raw`$$r(N-1)\le ar+bQ\ \Longrightarrow\ N\le Q+(2g+1)\sqrt Q .$$
<p>Optimal exponent $\frac12$; constant $2g+1$ instead of Weil’s $2g$. Dividing by the multiplicity $r$: $\frac{bQ}r=(r+2g)r=Q+2g\sqrt Q$ is the main term plus part of the error, $\frac{ar}r+1=r=\sqrt Q$ is the rest. The square root comes from $Q=r\cdot r$, which is what makes $f$ an $r$-th power.</p>`,
    deps: ['thm-bomb-vanish', 'thm-bomb-nonzero'], cites: [{ r: 4 }], status: 'Arithmetic re-checked by Eto.',
    py: PYH + String.raw`r, g = sp.symbols('r g', positive=True)
a, b, Q = r-1, r+2*g, r**2
N = sp.simplify((a*r + b*Q)/r + 1)
print(sp.expand(N), '== Q + (2g+1) r ?', sp.simplify(N - (Q + (2*g+1)*r)) == 0)` },
  { id: 'ex-f9', ch: 'c3', kind: 'example', title: 'Worked by hand: ℙ¹ over 𝔽₉', sec: '§3.4 (worked)',
    body: String.raw`<p>$g=0$, $r=3$, $Q=9$, $a=2$, $b=3$. The pairs $(u,v)=(x,1)$ and $(1,x^3)$ give $\Psi=x^3-x^3=0$. Hence</p>
$$f=x^3\cdot1^9-1\cdot(x^3)^9=x^3-x^{27}=-(x^9-x)^3 .$$
<p>$x^9-x$ vanishes at all 9 elements of $\mathbb F_9$; cubed, each zero has order 3: <b>27 zeros vs a pole of order 27</b>. Equality: the budget is used completely.</p>`,
    deps: ['thm-bomb-vanish', 'eq-bomb'],
    py: PYH + String.raw`x = sp.symbols('x')
# characteristic 3: (x^9 - x)^3 == x^27 - x^3
print(sp.Poly((x**9 - x)**3, x, modulus=3) == sp.Poly(x**27 - x**3, x, modulus=3))
# x^9 - x splits into distinct linear factors over F_9: over F_3 it factors into
# degree-1 and degree-2 irreducibles (each degree-2 one has 2 roots in F_9)
print(sp.factor_list(x**9 - x, modulus=3))` },
  { id: 'demo-bomb', ch: 'c3', kind: 'demo', title: 'Bombieri’s budget and the Hermitian curve', sec: '§3.4, §6.11', demo: 'bombieri',
    body: String.raw`<p>Pick $r$ and $g$. See the kernel excess $r-(g+1)^2$, the pole budget $ar+bQ$, the bound against Weil’s, and the Hermitian curve ($g=r(r-1)/2$, $N=r^3+1$) which shows the exponent $\frac12$ is optimal.</p>`,
    deps: ['eq-bomb'] },
  { id: 'rem-fourth', ch: 'c3', kind: 'remark', title: 'The fourth ingredient: nonvanishing', sec: '§3.4', page: 5,
    body: String.raw`<p>Frobenius gives divisibility, the $r$-th power gives amplification, the pole order is the cost. Easily overlooked: <b>$f\ne0$</b>. In Alpöge–Claude it sits inside the lower bound for one integral object. In OpenAI it becomes a separate quantitative theorem (Thm 6.3).</p>`,
    deps: ['thm-bomb-nonzero', 'con-three'], cites: [{ r: 'E', loc: '§3.4' }] },

  // ======================= c4 =======================
  { id: 'eq-vander', ch: 'c4', kind: 'equation', title: 'One Vandermonde for all primes (eq. 2)', sec: '§4.1', page: 6,
    body: String.raw`<p>$n=\det(y_i^j)=\prod_{i\lt j}(y_j-y_i)$. At a prime $p$, replace $Y^{kp+s}$ by $Y^s(Y^p-Y)^k$: still monic, so $n$ is unchanged, and by Fermat column $j$ becomes divisible by $p^{\lfloor j/p\rfloor}$. This change of basis can be done <i>separately</i> at each prime:</p>
$$\sum_{p\le M}\sum_{j=1}^{M}\Bigl\lfloor\frac jp\Bigr\rfloor\log p\le\log|n|\le\binom{M+1}{2}\log Y .$$
<p>Dividing by $\binom{M+1}2$ and $y_i=i$ gives <b>Mertens</b>: $\sum_{p\le M}\frac{\log p}p\le\log M+O(1)$.</p>`,
    deps: ['eq-cheb'], cites: [{ r: 15, loc: '§1.2' }, { r: 'E', loc: '(2)' }],
    py: PYH + String.raw`M = 30
n = sp.prod([sp.factorial(j) for j in range(M+1)])   # Vandermonde of 0..M = superfactorial
for p in sp.primerange(2, 12):
    fermat = sum(j//p for j in range(1, M+1))
    print(p, 'Fermat count', fermat, '<= v_p(n) =', sp.multiplicity(p, n))
print('Mertens:', sum(math.log(p)/p for p in sp.primerange(2, M+1)), 'vs log M', math.log(M))` },
  { id: 'demo-vander', ch: 'c4', kind: 'demo', title: 'Vandermonde → Mertens', sec: '§4.1', demo: 'vander',
    body: String.raw`<p>Slide $M$. Left: per prime, the Fermat-certified count $\sum_j\lfloor j/p\rfloor$ against the true $v_p(n)$ of the superfactorial. Right: $\sum_{p\le M}\log p/p$ against $\log M$.</p>`,
    deps: ['eq-vander'] },
  { id: 'rem-lessons', ch: 'c4', kind: 'remark', title: 'Two lessons that carry through the whole proof', sec: '§4.1', page: 6,
    body: String.raw`<ol><li>One object can be “divisible” at every prime at once, because the bookkeeping at $p$ happens after a <b>$p$-adically invertible, $p$-dependent change of basis</b>.</li>
<li>Multiplicity cannot be brute-forced: $n\mapsto n^m$ multiplies <i>both</i> sides of (2) by $m$. A richer object is needed.</li></ol>`,
    deps: ['eq-vander'], cites: [{ r: 'E', loc: '§4.1' }] },
  { id: 'con-rank', ch: 'c4', kind: 'concept', title: 'Rank as a measure of information', sec: '§4.2', page: 6,
    body: String.raw`<p>The label matrix $\sum_i e_i\otimes e_{y(i)}$ has rank = number of distinct values of $y$. Same rank as the Vandermonde-type $(y(i)^j)$: Lagrange interpolation is an invertible column change turning $(1,y,y^2,\dots)$ into $e_y$. Using several functions as one label, rank counts distinct tuples; appending $y$ increases rank iff two rows with the same label differ in $y$.</p>`,
    deps: ['rem-lessons'], cites: [{ r: 15, loc: '§2.4' }] },
  { id: 'ex-41', ch: 'c4', kind: 'example', title: 'Example 4.1: the rank jump by q as “nonvanishing”', sec: '§4.2', page: 7, demo: 'rank41',
    body: String.raw`<p>$y=u+q^mv$, extra digit $b$ independent, rows $(u,v,b)$. Compare residue copies $c=v$ vs $c=(v-b)\bmod q$:</p>
<table class="mt"><tr><th></th><th>$u$</th><th>$(u,c)$</th><th>$(u,c,y)$</th></tr><tr><td>$c=v$</td><td>$q^m$</td><td>$q^{m+1}$</td><td>$q^{m+1}$</td></tr><tr><td>$c=v-b$</td><td>$q^m$</td><td>$q^{m+1}$</td><td>$q^{m+2}$</td></tr></table>
<p>In the second row reading $y$ multiplies rank by $q$: that factor $q$ is the prototype of $e(T)$, the thing that replaces Bombieri’s $f\ne0$. The demo brute-forces it.</p>`,
    deps: ['con-rank'], cites: [{ r: 15, loc: '(2.5)' }], status: 'Eto verified (q,m)=(3,1),(5,2) by brute force; so does the demo.',
    py: PYH + String.raw`def ranks(q, m, mode):
    qm = q**m; A=set(); B=set(); C=set()
    for u in range(qm):
        for v in range(q):
            for b in range(q):
                y = u + qm*v
                c = v if mode == 'v' else (v - b) % q
                A.add(u); B.add((u, c)); C.add((u, c, y))
    return len(A), len(B), len(C)
for qm in [(3,1),(5,2)]:
    print(qm, ranks(*qm, 'v'), ranks(*qm, 'v-b'))` },
  { id: 'con-placed', ch: 'c4', kind: 'concept', title: 'Why legs need positions in the plane', sec: '§4.3', page: 7,
    body: String.raw`<p>An output $y=w+z$ is split into summands with different arithmetic roles. If $(w,z)$ is one label, appending $y$ is free (the pair determines it). We must distinguish having summands <b>together</b> from having them <b>separately</b>.</p>
<p>So each tensor index (leg) gets a point of $\mathbb R^2$; legs at one point are grouped; a <b>tensor restriction</b> applies one linear map per point. With $w,z$ at one point, $e_{(w,z)}\mapsto e_{(w,z,w+z)}$ is local and free; at different points no local map sees both. Think of nodes in a distributed system: a computation needing two values is free only where both are stored.</p>`,
    deps: ['con-rank'], cites: [{ r: 13, loc: '§§1.1, 3.1' }, { r: 'E', loc: 'Fig. 2' }] },

  // ======================= c5 =======================
  { id: 'def-meanwidth', ch: 'c5', kind: 'definition', title: 'Mean width W(S)', sec: '§4.4', page: 8,
    body: String.raw`<p>Support function $h_S(P)=\max_{x\in S}x\cdot P$. With $d\mu$ half the arc length on $S^1$:</p>
$$W(S)=\int_{S^1}h_S\,d\mu=\sqrt{2\pi}\,\mathbb E\max_{x\in S}\langle g,x\rangle .$$
<p>Normalised so that a segment has width = its length; in general $W(S)$ is <b>half the perimeter of the convex hull</b>. Unit equilateral triangle: $W=\frac32$.</p>`,
    cites: [{ r: 15, loc: '§4.2' }, { r: 19 }, { r: 6 }],
    py: PYH + String.raw`import numpy as np
S = np.array([[0,0],[1,0],[0.5, math.sqrt(3)/2]])
th = np.linspace(0, 2*np.pi, 200000, endpoint=False)
h = (S @ np.vstack([np.cos(th), np.sin(th)])).max(axis=0)
print('W =', h.mean()*np.pi, '(expected 1.5)')   # ∫ h dθ / 2 = mean(h)*2π/2` },
  { id: 'def-H', ch: 'c5', kind: 'definition', title: 'Definition 4.2: geometric tensor functional H', sec: '§4.4', page: 8,
    body: String.raw`<p>$H$: placed tensors $\to\mathbb R\cup\{-\infty\}$ with</p>
<ul><li>(H1) $H(T)=-\infty\iff T=0$; scalars free: $H(cT)=H(T)$.</li>
<li>(H2) additive: $H(T\otimes U)=H(T)+H(U)$.</li>
<li>(H3) monotone: no increase under tensor restriction (one linear map per point).</li>
<li>(H4) homogeneous of degree 1 under dilation of positions.</li>
<li>(H5) direct sums are a <b>log-sum-exp with temperature $W(S)$</b>:</li></ul>
$$H\Bigl(\bigoplus_j T_j\Bigr)=\mathrm{soft}_{W(S)}\bigl(H(T_j)\bigr)=W(S)\log\sum_j e^{H(T_j)/W(S)} .$$
<p>The <b>cost</b> of an operation is the increase in $H$ it causes.</p>`,
    deps: ['def-meanwidth', 'con-placed'], cites: [{ r: 15, loc: '§4.2' }, { r: 14 }],
    lean: { path: 'Price/Defs.lean: Price, ColdPrice', cls: 'A/B' } },
  { id: 'eq-shared', ch: 'c5', kind: 'equation', title: 'Shared label: H(D_S(N)) = W(S) log N (eq. 3)', sec: '§4.4', page: 8,
    body: String.raw`<p>A shared label $D_S(N)=\sum_{s\le N}\bigotimes_{x\in S}e_s$ is a direct sum of $N$ copies of the scalar 1, so (H5) gives</p>
$$H(D_S(N))=W(S)\log N .$$
<p>$H$ is a <b>soft logarithmic rank</b> whose temperature is the spread of the legs. All legs at one point: $W=0$, soft max = max, $H=0$ for every nonzero tensor.</p>`,
    deps: ['def-H'], cites: [{ r: 'E', loc: '(3)' }] },
  { id: 'ex-matrix', ch: 'c5', kind: 'example', title: 'Example 4.3: a matrix with legs at distance ℓ', sec: '§4.4', page: 8,
    body: String.raw`<p>Row and column operations are local maps at the two points, so $H(M)=H(I_r)$ by (H3), and $I_r=D_{\{x,y\}}(r)$, hence</p>$$H(M)=\ell\log\operatorname{rank}M .$$`,
    deps: ['eq-shared'] },
  { id: 'con-strassen', ch: 'c5', kind: 'concept', title: 'Why log-sum-exp: Strassen’s asymptotic spectrum', sec: '§4.5', page: 8,
    body: String.raw`<p>Spectral points $F\ge0$ are monotone under restriction, multiplicative under $\otimes$, additive under $\oplus$, $F(D(N))=N$. Then $H=\tau\log F$ is additive under $\otimes$ and its $\oplus$ rule is exactly $\tau\log\sum e^{H_j/\tau}$: logs turn additivity into log-sum-exp. Strassen: the spectrum is compact and detects asymptotic restriction exactly; asymptotic rank = max over the spectrum. These axioms explain the form but do <i>not</i> pick the temperature.</p>`,
    deps: ['def-H'], cites: [{ r: 24, loc: '(1.10),(1.13), Cor 2.6' }, { r: 27 }, { r: 7 }] },
  { id: 'thm-temp', ch: 'c5', kind: 'theorem', title: 'The temperature is forced to be the mean width', sec: '§4.5', page: 9, demo: 'temperature',
    body: String.raw`<p>For a label shared by a unit triangle, with unit wire $\tau=1$: merging two wires gives $\tau\le2$; Strassen’s degeneration of $\langle h,h,h\rangle$ to $D(\lceil\frac34h^2\rceil)$ gives $\tau\le\frac32$; Strassen’s 7-multiplication algorithm gives $3\log2\le\tau\log7$. So</p>
$$1.0686\approx\frac{3\log2}{\log7}\le\tau\le\frac32,$$
<p>and $\tau$ cannot be the diameter 1. In every Euclidean system (wires cost their length) $\tau(S)=W(S)$ [14, Thm 5.3]. Run backwards: $\tau=\frac32$ re-proves that $s\times s$ matrix multiplication needs $R\ge s^2$ products.</p>`,
    deps: ['con-strassen', 'eq-shared'], cites: [{ r: 14, loc: 'Thm 5.3' }, { r: 22 }, { r: 23, loc: 'Thm 6.6, Prop 5.10' }],
    py: PYH + String.raw`print('lower 3log2/log7 =', 3*math.log(2)/math.log(7))
for omega in [2.807, 2.3728, 2.371552]:
    print('omega', omega, '-> tau >=', 3/omega)
print('upper (and actual) = 1.5')` },
  { id: 'eq-copy', ch: 'c5', kind: 'equation', title: 'Copy cost = what sticks out of the hull (eq. 4)', sec: '§4.5', page: 9,
    body: String.raw`<p>Copying an $N$-valued label held on $S$ to a new point $x$ costs at most $(W(S\cup\{x\})-W(S))\log N$, and</p>
$$W(S\cup\{x\})-W(S)=\int\bigl(x\cdot P-h_S(P)\bigr)_+\,d\mu(P).$$
<p>Only directions where $x$ sticks out of the convex hull contribute; <b>a point inside the hull is copied for free</b>. This direction-by-direction bookkeeping is what the whole construction exploits.</p>`,
    deps: ['eq-shared', 'thm-temp'], cites: [{ r: 15, loc: 'Lemma 6.1' }, { r: 14, loc: 'Prop 5.2' }] },
  { id: 'demo-width', ch: 'c5', kind: 'demo', title: 'Mean-width playground: drag points, measure copy cost', sec: '§4.4–4.5, §6.10', demo: 'width',
    body: String.raw`<p>Drag the holders (blue) and the copy target (orange). Left: hull, $W(S)$, and the increment $W(S\cup\{x\})-W(S)$. Right: the integrand $(x\cdot P-h_S(P))_+$ around the circle of directions. Presets reproduce Example 4.4, the final copy at $D/100$ and the reflection gain of §6.10.</p>`,
    deps: ['eq-copy'] },
  { id: 'ex-44', ch: 'c5', kind: 'example', title: 'Example 4.4: two summands at two points', sec: '§4.5', page: 10,
    body: String.raw`<p>$w,z\in\mathbb Z/2$, legs of $T=\sum e_{(w,z)}\otimes e_w\otimes e_z$ at $O,(1,0),(0,1)$. Independent: $H=2\log2$. If $z=w$: shared label on the triangle, $H=(1+\frac1{\sqrt2})\log2$. The difference $(1-\frac1{\sqrt2})\log2$ is the information that the separately placed summands carry about their sum. On a line ($0,\frac12,1$) the middle copy is free: $\log2$; on a unit triangle $\frac32\log2$ vs $3\log2$ for independent wires.</p>`,
    deps: ['eq-copy'], cites: [{ r: 'E', loc: 'Ex 4.4' }],
    py: PYH + String.raw`W_tri = (1 + 1 + math.sqrt(2))/2    # half perimeter of O,(1,0),(0,1)
print('shared:', W_tri*math.log(2), ' independent:', 2*math.log(2), ' diff:', (2-W_tri)*math.log(2), (1-1/math.sqrt(2))*math.log(2))` },

  // ======================= c6 =======================
  { id: 'def-P', ch: 'c6', kind: 'definition', title: 'Tensor functional P at a finite place', sec: '§5.1', page: 10,
    body: String.raw`<p>At a place $v\mid p$, exchange rate $\lambda>0$, $\|T\|_v=\max|T_x|_v$. $P$ obeys (H1)–(H3),(H5) except:</p>
<ul><li>(P1) scalars are not free: $P(cT)=\lambda\log|c|_v+P(T)$;</li><li>(P2) only <b>integral</b> local maps must not increase $P$;</li><li>(P3) no dilation law.</li></ul>
<p>and $P(T)\le H(T)+\lambda\log\|T\|_v$. Integral changes of basis with integral inverses preserve $P$, so $P$ sees congruences between rows: more than the gcd of entries.</p>`,
    deps: ['def-H'], cites: [{ r: 15, loc: '§4.2' }, { r: 12 }, { r: 13 }] },
  { id: 'ex-51', ch: 'c6', kind: 'example', title: 'Example 5.1: hidden divisibility', sec: '§5.1', page: 11,
    body: String.raw`<p>$U=\begin{pmatrix}1&1\\1&1+p\end{pmatrix}$, legs at distance 1, $\lambda=1$. Every entry is a unit, $\det U=p$, $H(U)=\log2$. Integral row/column operations give $\operatorname{diag}(1,p)=1\oplus p$, so</p>
$$P(U)=\log(1+p^{-1})<\log2=H(U).$$
<p>The saving $H-P$ is positive exactly at $p$, though no entry is divisible by $p$.</p>`,
    deps: ['def-P', 'ex-matrix'], cites: [{ r: 15, loc: '§2.5' }],
    py: PYH + String.raw`from sympy.matrices.normalforms import smith_normal_form
p = 3
U = sp.Matrix([[1, 1], [1, 1+p]])
D = smith_normal_form(U, domain=sp.ZZ)
print(D)
a = [sp.multiplicity(p, D[i, i]) for i in range(2)]
P = math.log(sum(p**(-ai) for ai in a)); H = math.log(2)
print('H =', H, 'P =', P, 'saving =', H-P, '= log(2p/(p+1)) =', math.log(2*p/(p+1)))` },
  { id: 'ex-52', ch: 'c6', kind: 'example', title: 'Example 5.2: Smith normal form, all elementary divisors', sec: '§5.1', page: 11, demo: 'smith',
    body: String.raw`<p>$M\sim\operatorname{diag}(p^{a_1},\dots,p^{a_r})$ over $\mathbb Z_p$:</p>
$$P(M)=\log\sum_i p^{-a_i},\qquad H(M)-P(M)=a_{\min}\log p+\underbrace{\log\frac r{\sum_ip^{-(a_i-a_{\min})}}}_{\text{hidden},\ \in[0,\log r]} .$$
<p>The gcd sees only $a_{\min}$; $P$ sees all elementary divisors, but softly: at most $\log r$ hidden saving per prime. The demo computes the SNF and the ledger for any small integer matrix.</p>`,
    deps: ['ex-51'], cites: [{ r: 'E', loc: 'Ex 5.2' }] },
  { id: 'thm-pf', ch: 'c6', kind: 'theorem', title: 'Theorem 5.3: tensor product formula (adelic comparison)', sec: '§5.2', page: 12,
    body: String.raw`<p>There is a geometric $H$ over $\overline{\mathbb Q}$ such that for every number field $F$, every $\lambda>0$ and finite place $v$ there are local functionals, and for every nonzero placed $T$ over $F$:</p>
$$0\le\sum_{v\nmid\infty}n_v\bigl(B_v(T)-H(T)\bigr)+\lambda\sum_{v\mid\infty}n_v\log\|T\|_{v,2}.$$
<p>For integral $T$ over $\mathbb Q$, $\lambda=1$: $\displaystyle 0\le\sum_p\bigl(H(T)-B_p(T)\bigr)\le\log\|T\|_2$. <b>Total hidden divisibility at all primes is paid by archimedean size</b>: Chebyshev’s principle for tensors, the same shape as heights in Diophantine geometry.</p>`,
    deps: ['def-P', 'eq-cheb'], cites: [{ r: 15, loc: 'Thm 4.2' }, { r: 12, loc: 'Thm A.1' }, { r: 5 }],
    lean: { path: 'Price/ProductFormula.lean, Price/Global.lean: ColdPrice.exists_pf', cls: 'B (stmt), D (proof)' },
    status: 'Product formula checked on examples by Eto.' },
  { id: 'ex-54', ch: 'c6', kind: 'example', title: 'Example 5.4: the classical shadow (and strictness)', sec: '§5.2', page: 12,
    body: String.raw`<p>For a scalar $T=n$: $H=0$, $B_p=-v_p(n)\log p$, and (6) is $\sum_pv_p(n)\log p\le\log|n|$ <b>with equality</b> (the product formula $|n|\prod_p|n|_p=1$). For $U$ of Ex 5.1 at $p=3$: savings $\log\frac32$ vs size $\frac12\log19$, strict. A single Vandermonde matrix saves at most $\log(M+1)$ per prime, far less than (2): hence families, sectors and normalised limits.</p>`,
    deps: ['thm-pf', 'ex-51'], cites: [{ r: 'E', loc: 'Fig. 6' }] },
  { id: 'thm-J', ch: 'c6', kind: 'theorem', title: 'Proposition 5.5: residue-field functional J', sec: '§5.3', page: 13,
    body: String.raw`<p>From a functional $P$ at a place over $q$: shrink all positions by $a$ and take the first-order term</p>
$$J(T)=\lim_{a\downarrow0}\frac{P_a(T)}a,\qquad J(T)\le P(T)\le H(T).$$
<p>At tiny scale soft max ≈ hard max: terms divisible by $q$ contribute negatively and vanish, so <b>only $T\bmod q$ survives</b>. E.g. $\operatorname{diag}(1,q)$ reduces to rank 1: $J=0$ while $H=\log2$. $J$ is always built at the auxiliary prime $q$, never at a counted prime.</p>`,
    deps: ['def-P', 'thm-pf'], cites: [{ r: 15, loc: 'Lemma 4.3' }],
    lean: { path: 'Price/Residue.lean: ColdPrice.ProductFormulaAt.exists_reduction', cls: 'B' } },
  { id: 'def-read', ch: 'c6', kind: 'definition', title: 'Holding, shares and reads', sec: '§5.4', page: 13,
    body: String.raw`<p>A value is <b>held</b> on a polytope if it is a function of the labels at each vertex. A value $x\in G$ can be given by shares $u_1+\dots+u_k=x$, share $u_i$ held on $K_i\ni O$: a <b>read</b> with profile $f=\min_ih_{K_i}$. Its increase above the baseline ($x=0$) depends only on $f$, is nondecreasing in $f$, jointly convex in scale factors. For Ex 4.4’s two unit segments, the fresh-label increment is</p>
$$(\log|G|)\int\min(h_{K_1},h_{K_2})\,d\mu=\Bigl(1-\tfrac1{\sqrt2}\Bigr)\log|G| .$$
<p>Reads turn information questions into questions about piecewise-linear functions on the circle.</p>`,
    deps: ['eq-copy', 'ex-44'], cites: [{ r: 15, loc: 'Thm 6.3, §§4.1, 6' }],
    py: PYH + String.raw`import numpy as np
th = np.linspace(0, 2*np.pi, 400000, endpoint=False)
h1 = np.maximum(0, np.cos(th)); h2 = np.maximum(0, np.sin(th))
print(np.minimum(h1, h2).mean()*np.pi, 1 - 1/math.sqrt(2))` },
  { id: 'def-pressure', ch: 'c6', kind: 'definition', title: 'Pressure: degree allocated to powers', sec: '§5.4', page: 14, demo: 'pressure',
    body: String.raw`<p>Give a tensor a degree leg and score $-a$ per unit degree. One copy sees nothing; in $N$ copies the total-degree-$D$ block (a <b>sector</b>) is a wire of size $\binom{N+D-1}D$. Rate $=(H(T_{N,D})-aD)/N$; pressure $R$ = sup of limsup rates over $D=O(N)$. For a wire of length $\ell$ (Stirling, $\delta=D/N$):</p>
$$R(a)=\sup_\delta\ \ell\bigl[(1+\delta)\log(1+\delta)-\delta\log\delta\bigr]-a\delta=\ell\log\frac1{1-e^{-a/\ell}},\quad\delta^*=\frac1{e^{a/\ell}-1}.$$
<p>$R$ is convex, $R'(a)=-\delta^*$ = degree per copy. Analogy only: Bose–Einstein occupation, hence “Bose pressure”.</p>`,
    deps: ['eq-shared'], cites: [{ r: 15, loc: '§§7.1, 7.4' }], status: 'Paper values: N=10 → 0.455, N=100 → 0.658, limit log 2.',
    py: PYH + String.raw`a, l = math.log(2), 1
R = l*math.log(1/(1 - math.exp(-a/l)))
def best(N):
    return max((l*(sp.log(sp.binomial(N+D-1, D))) - a*D)/N for D in range(0, 20*N))
print('R =', R, ' N=10:', float(best(10)), ' N=100:', float(best(100)))` },
  { id: 'rem-activation-link', ch: 'c6', kind: 'remark', title: 'Pressure ↔ activation: why the slope matters', sec: '§5.4', page: 14,
    body: String.raw`<p>A tag at $p$ lowers the score by $d_p\log p$ per power. Convexity: $R(a-\beta)\ge R(a)+\beta\delta^*(a)$. Summed over primes, these gains are bounded (product formula on one nearly optimal sector) by archimedean size plus entropy: the <b>activation inequality</b>, which bounds the degree per copy $\bar k$ carried by an output.</p>`,
    deps: ['def-pressure', 'thm-pf'], cites: [{ r: 15, loc: '§7.1' }] },
  { id: 'rem-layers', ch: 'c6', kind: 'remark', title: 'What is classical, what is new (Fig. 9)', sec: '§5.5', page: 15,
    body: String.raw`<p><b>Classical</b>: Strassen’s preorders and spectrum, explicit spectral points, mean width of point sets (diversities). <b>New in [14]</b>: legs placed in a metric space, compatible spectral points, forced mean width, CAT(0) spectral spaces. <b>New in [12,13]</b>: local functionals at all places, tensor product inequality. <b>New in [15]</b>: uniform version over $\mathbb Q$, $J$, reads, pressure, tags, the construction. To read the proof you need only (H1)–(H5), eqs (3),(4), Thm 5.3 as a black box, $J$, reads, pressure.</p>`,
    deps: ['thm-pf', 'thm-J', 'def-pressure'], cites: [{ r: 'E', loc: '§5.5' }, { r: 6 }, { r: 7 }, { r: 27 }] },

  // ======================= c7 =======================
  { id: 'def-params', ch: 'c7', kind: 'definition', title: 'Parameters: X, q, m, A, δ, ξ', sec: '§6.1', page: 16,
    body: String.raw`<p>Primes are counted near $X\to\infty$. A large auxiliary prime $q$; multiplicity $m=q^u\asymp X^{1/2-\delta}$ (a power of $q$, so $b^m\equiv b\pmod q$); $\xi=\delta/1000$; $A=\lfloor\sqrt{\log m}\rfloor$ extra digits; $10\delta<\beta^*-\frac12$ from the zero. Integers measured lie in $[0,q^{m+A})$. Need $A\log q=o(\log m)$ (extra digits almost free) and $A/(\log\log m)^{C_0}\to\infty$ (gain beats carries). $c_0=\Delta\log q/100$.</p>`,
    deps: ['con-three'], cites: [{ r: 15, loc: '§3, §14' }] },
  { id: 'eq-excess', ch: 'c7', kind: 'equation', title: 'From a zero to a persistent prime excess (7), (8)', sec: '§6.2', page: 17,
    body: String.raw`$$S(X,s;E)=\sum_{sp/X\in E}d_p\log p,\qquad d_p=\frac{p-1}{p^2}.$$
<p>$E$ has logarithmic length $\log q$, so PNT gives main term $\log q$ (exactly one base-$q$ digit). If RH fails, a Gaussian-smoothed explicit formula isolates one dominant zero, positive dilations are kept, random translates assembled, and</p>
$$S(X,s;E)\ge\log q+m^{-1+\xi}\ \ (s\in I)\quad\Longrightarrow\quad m\,S(X,s;E)\ge m\log q+m^\xi .$$
<p>Under RH the excess is only $O(X^{-1/2}m^\xi)\log q=o(m^{-1+\xi})$.</p>`,
    deps: ['eq-explicit', 'def-params'], cites: [{ r: 15, loc: 'Lemma 3.3, Thm 3.1' }],
    lean: { path: 'Primes/Target.lean: PrimeTarget', cls: 'B' } },
  { id: 'def-Tplus', ch: 'c7', kind: 'definition', title: 'Momenta, low signals, T ⊂ T⁺', sec: '§6.3', page: 17,
    body: String.raw`<p>$T$: centered 0/1 label tensor, full row label at $O$, signals (functions of $i$) at other points. <b>Momenta</b> $P=(s,r)$ live in the dual plane, paired via $x\cdot P$; $s(P)$ = horizontal coordinate. Each <b>low signal</b> has a <b>frequency band</b>, and supplies tags only at momenta whose rescaled $s(P)$ lies in its band. $T^+$ adds, on the axis through $D=(1,0)$: residue copies $x_i\bmod q$ at $V_i=v_iD$ (tag suppliers), and exact copies of each of $n$ outputs at $D/100$.</p>`,
    deps: ['def-read', 'def-params'], cites: [{ r: 15, loc: '§§4.1, 5.2' }] },
  { id: 'def-angular', ch: 'c7', kind: 'definition', title: 'The angular budget: the cost that limits m', sec: '§6.4, §6.11', page: 23,
    body: String.raw`<p>To pass $m$ tags at horizontal momentum 1, each of the $m$ factors of an output carries momentum about $1/m$, so the low signals that supply the tags have frequency bands starting near $s_i\approx1/m$. In the measure $d\Lambda=d\mu\,d\rho/\rho^2$ on momenta, a low signal whose band starts at $s_i$ weighs $\propto1/s_i\approx m$. Hence about $m^2$ per output; the admissibility condition is</p>
$$\text{angular budget}\ \le\ n\,m^{2+50\xi},\qquad\text{and the proof needs } m^{2+60\xi}=o(X).$$
<p>This is a <b>separate constraint from the size</b> $\log|y|\le m\log q+o(\log m)$, whose main term cancels against the tags. It is used where the prime excess is applied: the tested momenta have scale about $1/X$, and the archimedean expense enters multiplied by that scale.</p>`,
    deps: ['def-Tplus', 'def-params', 'con-tagtest'], cites: [{ r: 15, loc: '§7.4, Lemma 12.1, (5.3)' }, { r: 'E', loc: '§6.11(c)' }] },
  { id: 'def-excess', ch: 'c7', kind: 'definition', title: 'Excess per output e(T) (eq. 9)', sec: '§6.4', page: 18,
    body: String.raw`$$B_{\rm low}=(\log q)\sum_i\bigl(W(K_i\cup\{V_i\})-W(K_i)\bigr),\qquad e(T)=\frac{J(T^+)-H(T)-B_{\rm low}}n .$$
<p>In words: information <b>modulo $q$</b> in the exact outputs, beyond what $T$ carried and what the residue copies were paid for. The tensor analogue of the factor $q$ in Ex 4.1. <b>Admissible</b>: outputs of size $\le m\log q+o(\log m)$, bounded low signals with an angular budget, and the tag test.</p>`,
    deps: ['def-Tplus', 'def-angular', 'thm-J', 'eq-copy', 'ex-41'], cites: [{ r: 15, loc: '(5.1), Def 5.3' }],
    lean: { path: 'Comparison/{TagTest,Gain,LowSignal}.lean', cls: 'B' } },
  { id: 'con-ledger', ch: 'c7', kind: 'concept', title: 'The accounting in one paragraph (Fig. 11)', sec: '§6.5', page: 18, demo: 'ledger6',
    body: String.raw`<p><b>Tags and digits break even</b>: main term $\log q$ per tag = size of one base-$q$ digit, so $m$ digits cost $m\log q$ and $m$ tags save $m\log q$. <b>The zero creates a surplus</b> $m^\xi$, far more than the extra digits’ cost $A\log q=o(\log m)$, so arithmetic cannot let the extra digits carry unpaid information mod $q$: $e(T)\le o(1)$. <b>The construction makes them carry it anyway</b>: $\ge c_0$ per extra digit. The gain is the information in the extra digits that the arithmetic cannot afford to see.</p>`,
    deps: ['eq-excess', 'def-excess'], cites: [{ r: 'E', loc: '§6.5' }] },
  { id: 'thm-dwork', ch: 'c7', kind: 'theorem', title: 'Tags from Dwork’s splitting function', sec: '§6.6', page: 18, demo: 'dwork',
    body: String.raw`<p>To be compatible with translations $z\mapsto z+c$, use exponential series corrected by $z^p\equiv z$: Dwork’s $\exp(\pi(Z-Z^p))$ with $\pi^{p-1}=-p$:</p>
$$\exp(\pi Z-\pi Z^p)=E_p(\pi Z)\prod_{j\ge2}\exp\Bigl(-\frac{(\pi Z)^{p^j}}{p^j}\Bigr),\qquad v_p([Z^k])\ge k\,d_p,\ \ d_p=\frac{p-1}{p^2}.$$
<p>The price of exponentials vs Vandermonde’s $1/p$ is $1/p^2$. One <b>tag</b> at $p$ certifies: on the part carrying $z^k$ the local score may drop by $kd_p\log p$ and still be bounded. Values may be units: divisibility is hidden, as in Ex 5.1.</p>`,
    deps: ['ex-51', 'eq-vander'], cites: [{ r: 8 }, { r: 15, loc: '§9, Thm 9.2' }],
    lean: { path: 'Pressure/Tag/Dwork.lean: dwork_integral', cls: 'B' }, status: 'Eto rederived that j=2 is the binding factor.' },
  { id: 'ex-61', ch: 'c7', kind: 'example', title: 'Example 6.1: why every splitting matters', sec: '§6.6', page: 19, demo: 'slope',
    body: String.raw`<p>$g(X)=1+pX+X^2$: in $[X^2]g^2=1+p^2+1$ only the splitting $2=1+1$ is divisible by $p^2$. Replacing $X$ by $XY$ in one factor separates splittings; a monomial $X^jY^j\cdot X^k$ has slope $j/(j+k)$ and slope $\frac12$ forces $j=k$. Filtering by slope $1/i$ at step $i$ gives $v_3=1+p^3X^3+X^6$, whereas $[X^3]g^3=p^3+6p$ has valuation 1 for $p\ge5$.</p>`,
    deps: ['thm-dwork'], cites: [{ r: 15, loc: '§2.7' }],
    py: PYH + String.raw`X, Y, p = sp.symbols('X Y p')
g = lambda t: 1 + p*t + t**2
print('[X^2] g^2 =', sp.expand(g(X)**2).coeff(X, 2))
print('[X^3] g^3 =', sp.expand(g(X)**3).coeff(X, 3))
v = g(X)
for i in (2, 3):
    prod = sp.Poly(sp.expand(g(X*Y)*v), X, Y)
    v = sum(c*X**d for (d, j), c in prod.terms() if d == 0 or j*i == d)
print('filtered v3 =', sp.expand(v))` },
  { id: 'con-tagtest', ch: 'c7', kind: 'concept', title: 'Tag test and transfer theorem', sec: '§6.6', page: 19,
    body: String.raw`<p>Initial conditions: a value held on $U$ supplies all $m$ tags where $h_U(P)>\frac34$; a low signal supplies one tag where its band matches and $V_i\cdot P>\frac34$. Products: tag counts add over every splitting $P=P_1+P_2$ (like $\nu([X^d]uv)\ge\min_{i+j=d}\nu(u_i)+\nu(v_j)$). The test requires every output to pass $m$ tags at every momentum with $s(P)=1$, in every “virtual spectral algebra”. It is purely combinatorial; an ultraproduct-based <b>transfer theorem</b> turns it into certificates at all relevant primes, so the construction never evaluates a functional at $p$.</p>`,
    deps: ['thm-dwork', 'def-Tplus'], cites: [{ r: 15, loc: 'Def 5.3, Thm 10.1' }],
    lean: { path: 'Activation/Transfer/*', cls: 'B' } },
  { id: 'eq-model', ch: 'c7', kind: 'equation', title: 'Model computation: k/ℓ ≤ e^{1−ϱ}', sec: '§6.7', page: 19,
    body: String.raw`<p>Translation by $z$ on polynomials has entries $\binom\ell kz^k$. Pretend the product formula applies to one entry: tags save $kmS$, size is $\le k(m\log q+o(\log m))$, surplus $k\varrho$, $\varrho=m^\xi/2$. Only the binomial can absorb it:</p>
$$k\varrho\le\log\binom\ell k\le k\log\frac{e\ell}k\ \Longrightarrow\ \frac k\ell\le e^{1-\varrho}.$$
<p>Only an exponentially small fraction of degree is carried by $z$: “there cannot be more zeros than poles”.</p>`,
    deps: ['eq-excess', 'thm-dwork', 'thm-pf'], cites: [{ r: 15, loc: '§2.6' }] },
  { id: 'thm-activation', ch: 'c7', kind: 'theorem', title: 'Activation inequality (Thm 11.2, Cor 11.3)', sec: '§6.7', page: 20,
    body: String.raw`<p>The real proof never applies the product formula to one entry. (1) Tags certify local pressure estimates. (2) Optimise over sectors of tensor powers and normalise: the relevant quantity is the exponent per copy $\bar k$. (3) Apply (5) once to one nearly optimal sector at all places:</p>
$$\text{gain}\times\bar k\le\bar k\,h_z+\bar k\log\frac{eD_f}{\bar k},\qquad \tfrac\varrho2\bar k\le U+e^{-\varrho/2}D_f .$$
<p>Within the theorem the inequality is applied once per use, and this theorem is its <b>only</b> place in the proof; the theorem itself (through Cor 11.3) is invoked at several stages. (4) Install sensors, propagate surpluses by Frobenius, extract outputs in characteristic 0, and only then reduce mod $q$ via $J\le H$ (reversing would identify $0$ and $q$).</p>`,
    deps: ['eq-model', 'rem-activation-link', 'con-tagtest'], cites: [{ r: 15, loc: 'Thm 11.2, Cor 11.3, §12' }],
    lean: { path: 'Activation/Gain/*', cls: 'B' } },
  { id: 'thm-upper', ch: 'c7', kind: 'theorem', title: 'Theorem 6.2: arithmetic bound e(T) ≤ o(1)', sec: '§6.7', page: 19,
    body: String.raw`<p>For regular data and the prime excess (7), with $H$ as in Thm 5.3 and $J$ at a prime above $q$, every admissible family satisfies</p>
$$J(T^+)\le H(T)+B_{\rm low}+o(n),\quad\text{i.e.}\quad e(T)\le o(1).$$
<p>All analytic arithmetic and all arithmetic at the counted primes lives here.</p>`,
    deps: ['thm-activation', 'def-excess', 'def-angular', 'eq-excess'], cites: [{ r: 15, loc: 'Thm 5.5' }],
    lean: { path: 'Activation/Statement.lean, Activation/Theorem.lean (ArithmeticBound)', cls: 'B' } },

  // ======================= c8 =======================
  { id: 'thm-lower', ch: 'c8', kind: 'theorem', title: 'Theorem 6.3: geometric construction e(T) ≥ c₀A', sec: '§6.8', page: 20,
    body: String.raw`<p>For regular data, $q$ large and <b>any</b> $H,J$ as above, there is an admissible family with</p>
$$e(T)\ge\frac{\Delta\log q}{100}A-o(A),\qquad\Delta=\frac12\int_2^3\frac{dt}{(1+t^2)^{3/2}}=\frac12\Bigl(\frac3{\sqrt{10}}-\frac2{\sqrt5}\Bigr)\approx0.0271 .$$
<p>No prime excess, no estimate at counted primes. In Lean it is proved for every pair satisfying the axioms.</p>`,
    deps: ['eq-aperture', 'con-shares', 'con-filters', 'con-reflection', 'con-clock', 'rem-assembly', 'def-excess'], cites: [{ r: 15, loc: 'Thm 5.6' }],
    lean: { path: 'Comparison/Gain.lean: GainLowerBound; Comparison/UnboundedGain.lean', cls: 'B' }, status: 'Constant Δ checked by Eto.' },
  { id: 'ex-zero-function', ch: 'c8', kind: 'example', title: 'Why multiplicity alone is worthless', sec: '§6.8', page: 20,
    body: String.raw`<p>$T=D_{\{O,D\}}(q)$: one output held at $O$ and $D$. Since $D\cdot P=1>\frac34$ when $s(P)=1$, it passes all $m$ tags. But the final copy at $D/100$ lies inside the segment $[O,D]$: free, so $H=J=\log q$ and $e(T)=0$. The tensor analogue of the zero function in Stepanov and of $n\mapsto n^m$: the multiplicity is paid for by the very quantity it should beat.</p>`,
    deps: ['def-excess', 'eq-copy'], cites: [{ r: 15, loc: '§2.7' }] },
  { id: 'eq-aperture', ch: 'c8', kind: 'equation', title: 'Where the gain comes from: the aperture Ω', sec: '§6.9', page: 20, demo: 'aperture',
    body: String.raw`<p>$y=Y_0+q^mY_1$ ($m$ ordinary digits, $A$ extra). $\Omega=\{s>0,\ 2\le r/s\le3\}$. Hold the extra digits on $K_y$ (thin triangle $O$, $L(2,-1)$, $L(-3,1)$) whose support function <b>vanishes on $\Omega$</b>. A copy at $vD$ sticks out in every direction of $\Omega$:</p>
$$(\log q)\bigl(W(K_y\cup\{vD\})-W(K_y)\bigr)\ge v\log q\int_\Omega s(P)\,d\mu=v\,\Delta\log q .$$
<p>With $v=\frac1{100}$ and $A$ digits: the main term. That the gain survives shares, carries and tags is the assembly estimate.</p>`,
    deps: ['eq-copy', 'def-params'], cites: [{ r: 15, loc: '§14' }],
    lean: { path: 'Comparison/Aperture.lean', cls: 'C' },
    py: PYH + String.raw`t = sp.symbols('t')
D = sp.integrate(1/(1+t**2)**sp.Rational(3,2), (t, 2, 3))/2
print(sp.nsimplify(D), float(D), float((3/sp.sqrt(10) - 2/sp.sqrt(5))/2))` },
  { id: 'con-shares', ch: 'c8', kind: 'concept', title: 'Shares of w: tags at low cost', sec: '§6.10', page: 21,
    body: String.raw`<p>Each output $y=w+\sum_{j=m}^{N-1}z_j$, $N=m^{1+2\xi}$. Since $h_{K_y}=0$ on $\Omega$, tags must come from summands. Holding $w$ at $D$ would cost profile $s_+$ (mass 1) and lose $N(1-\Delta)\log q$. Instead split $w$ into three shares on $[O,D]$, $[O,2D-a]$, $[O,2D-b]$: the read profile is the min of support functions, equal to $s$ on $\Omega$ with mass $\Delta+O(1/L)$, $L=m^{10}$. Yet each share passes all tags: where $h_{K_y}\le\frac34$, $(2D-a)\cdot P\ge\frac54$.</p>`,
    deps: ['def-read', 'eq-aperture', 'con-tagtest'], cites: [{ r: 15, loc: '§2.7, Prop 14.3' }] },
  { id: 'con-filters', ch: 'c8', kind: 'concept', title: 'Slope filters: amplification', sec: '§6.10', page: 21,
    body: String.raw`<p>Each $z_j$ is an $m$-th power ($b^m\equiv b$), but the product rule checks every splitting and one factor might carry all momentum. Split each factor into angular packets; with slopes $a_w,a_x,a_y$, $s(P_x)/s(P)=(a_y-a_w)/(a_y-a_x)$. At step $i$ keep only packets forcing this fraction $\approx1/i$. Inductively each of $k$ factors carries $\approx1/k$ of the momentum, in its band: tags add up to $k$. Ex 6.1 is the degree-model version.</p>`,
    deps: ['ex-61', 'con-tagtest'], cites: [{ r: 15, loc: 'Def 17.2, Thm 17.1, (18.1)' }],
    lean: { path: 'Resonance/*', cls: 'B' } },
  { id: 'con-reflection', ch: 'c8', kind: 'concept', title: 'Reflection by a controlled permutation', sec: '§6.10', page: 22,
    body: String.raw`<p>For a power of one signal two factors have equal slopes: no filter separates them. Add a random permutation $\pi$ of lanes, known only on/below the axis, write $\pi Y=u+d$ and use $uv=\pi(Y\cdot\pi^{-1}v)-dv$ to put factors at opposite slopes. Does $\pi Y$ still carry fresh info? $J$ makes the plane a spectral space, which has a CAT(0) extension; glue two “pages” along the region where $\pi$ is known; the wire between the copies of $(0,1)$ is forced to length 2; unfolding reflects page 2. So $\pi Y$ at $V$ behaves like $Y$ at the mirror $V'$:</p>
$$\bigl(W(\{O,V,V'\})-W(\{O,V\})\bigr)\log q=\bigl((1+\sqrt2)-\sqrt2\bigr)\log q=\log q .$$
<p>(Illustrative; proved bound tends to $(\sqrt2-1)/2\approx0.207$, enough.)</p>`,
    deps: ['eq-copy', 'thm-J'], cites: [{ r: 15, loc: '§16, Lemmas 16.6–16.8, Thm 16.1' }, { r: 14, loc: 'Prop 3.3, Thm 4.3' }],
    lean: { path: 'Reflection/Mirror/*', cls: 'B' } },
  { id: 'con-clock', ch: 'c8', kind: 'concept', title: 'The angular clock', sec: '§6.10', page: 22,
    body: String.raw`<p>For $j\ge N/2$ only $q$ factors are affordable; multiplicity must come from elsewhere. $b\mapsto b^k$ costs no width but all factors point the same way. Idea: a “time” $t(P)$ depending only on the direction, advancing by exactly $s(Q)$ per step $Q$. Factor the exponential series into fast (slope $\ge v_0$) and slow parts; a bit identity writes an idempotent as slow terms (moving the clock $<2kv_0$) plus terms with $\ge k$ fast factors. A block that must move the clock further needs $k$ fast factors, each a tag; $k\approx m(\log m)^3$.</p>`,
    deps: ['con-filters'], cites: [{ r: 15, loc: '§§19–20, Lemmas 19.1, 19.3' }],
    lean: { path: 'Clock/*', cls: 'B/D' } },
  { id: 'rem-assembly', ch: 'c8', kind: 'remark', title: 'Assembly estimate', sec: '§6.10', page: 23,
    body: String.raw`<p>A lower bound in which the big sharing baselines in $H$ and $J$ cancel; precision choices make remaining losses $o(A)$, including carries $O((\log\log m)^{C_0})$ per output, so the final-copy gain survives.</p>`,
    deps: ['con-shares', 'eq-aperture'], cites: [{ r: 15, loc: 'Prop 14.3, §14.4' }],
    lean: { path: 'DigitSum/*', cls: 'D' } },

  // ======================= c9 =======================
  { id: 'thm-contra', ch: 'c9', kind: 'theorem', title: 'The contradiction', sec: '§6.11', page: 23,
    body: String.raw`<p>Same $H$ and $J$ in both theorems. If RH failed, Thm 6.2 applied to the family of Thm 6.3 gives $c_0A-o(A)\le o(1)$, impossible since $A\to\infty$. In Lean (13 tactic lines) both ends are weakened symmetrically: “bounded by a constant” vs “unbounded”.</p>`,
    deps: ['thm-upper', 'thm-lower'], cites: [{ r: 'E', loc: '§6.11, §10.4' }],
    lean: { path: 'Comparison/CriticalLine.lean: critical_line_of_comparison', cls: 'B' } },
  { id: 'eq-half', ch: 'c9', kind: 'equation', title: 'Where ½ comes from: gain m vs cost m² vs budget X', sec: '§6.11', page: 23, demo: 'half',
    body: String.raw`<ul><li>(a) A zero gives relative deviation $X^{\beta^*-1}$.</li><li>(b) Multiplicity: surplus $\approx mX^{\beta^*-1}$, must exceed $m^\xi$.</li><li>(c) Cost: $m$ tags at momentum 1 ⇒ each factor carries $\approx1/m$ ⇒ bands start near $1/m$ ⇒ weight $\propto1/s_i\approx m$ per factor ⇒ $m^2$ per output (angular budget $\le nm^{2+50\xi}$), needs $m^{2+O(\xi)}=o(X)$.</li></ul>
$$m\asymp X^{1/2-\delta}:\quad mX^{\beta^*-1}\gg m^\xi\quad\text{and}\quad m^{2+60\xi}=o(X).$$`,
    deps: ['eq-excess', 'def-angular', 'con-filters', 'con-three', 'eq-bomb'], cites: [{ r: 15, loc: '§7.4, Lemma 12.1, (5.3)' }],
    py: PYH + String.raw`beta, delta, logX = 0.6, 0.009, 1e4
xi = delta/1000; logm = (0.5-delta)*logX
print('log surplus', logm + (beta-1)*logX, '> log m^xi', xi*logm)
print('log cost', (2+60*xi)*logm, '< log X', logX)` },
  { id: 'rem-table3', ch: 'c9', kind: 'remark', title: 'Table 3: Bombieri ↔ OpenAI', sec: '§6.11', page: 24,
    body: String.raw`<table class="mt"><tr><th>Curve over $\mathbb F_Q$</th><th>RH over $\mathbb Q$</th></tr>
<tr><td>rational points</td><td>primes, weight $d_p\log p$</td></tr><tr><td>$v(P)^Q=v(P)$</td><td>$z^p\equiv z\pmod p$ (Dwork)</td></tr>
<tr><td>$f=(\sum u_iv_i^r)^r$</td><td>$b^m\equiv b\pmod q$</td></tr><tr><td>mult. $r=\sqrt Q$</td><td>$m\asymp X^{1/2-\delta}$ tags</td></tr>
<tr><td>pole order $\le ar+bQ$</td><td>$\log|y|\le m\log q+o(\log m)$</td></tr><tr><td>$f\ne0$</td><td>$e(T)\ge c_0A-o(A)$</td></tr><tr><td>$r\cdot r\lesssim Q$</td><td>$m\cdot m\ll X$</td></tr></table>
<p>Structural, not formal. Hermitian curve: $r^3+1=Q+1+2g\sqrt Q$ shows $\frac12$ optimal for curves.</p>`,
    deps: ['eq-half', 'eq-bomb'], cites: [{ r: 15, loc: 'Table 2.1' }] },

  // ======================= c10 =======================
  { id: 'con-K', ch: 'c10', kind: 'concept', title: 'What changes for a number field K', sec: '§7.1', page: 24,
    body: String.raw`<ul><li><b>Galois reduction</b>: strip zeros of $\zeta_k$ are zeros of $\zeta_K$ for the Galois closure (Lean uses Artin formalism on prime sums).</li>
<li><b>Counting</b>: rational primes unramified in $K$ with a Frobenius weight; main term $(\log q)/d$; explicit formula via Hecke $L$ of cyclic subextensions.</li>
<li><b>Digit prime</b>: principal degree-one $\mathfrak p=(\alpha)\mid q$, $\mathcal O_K/\mathfrak p^j\cong\mathbb Z/q^j$, balanced generators $\beta_j$ (Dirichlet units). Chebotarev gives infinitely many.</li>
<li><b>Sizes</b> at every embedding: $m(\log q)/d+o(\log m)$, matching the main term; surplus $m^\xi$ carries no factor $d$.</li></ul>
<p>Unchanged: the plane, $m$ tags, width calculus, reflection, filters, clock.</p>`,
    deps: ['eq-excess', 'thm-lower'], cites: [{ r: 15, loc: '§§3, 4, 5.4, Prop 3.4' }],
    lean: { path: 'Primes/Digit/Defs.lean: DigitPrime; Primes/Theorem.lean', cls: 'B / D' } },
  { id: 'rem-uniform', ch: 'c10', kind: 'remark', title: 'Why the method is uniform in K', sec: '§7.2', page: 25,
    body: String.raw`<p>(1) Analytic input: Hecke’s abelian theory + Brauer induction + Chebotarev; no further automorphy, no CM. (2) Arithmetic input: the universal congruence $h(z)^p\equiv z$ mod a place with Frobenius $h^{-1}$. (3) The auxiliary object makes sense over $\mathcal O_K$, and Thm 5.3 holds for all number fields at once.</p>`,
    deps: ['con-K', 'thm-pf'], cites: [{ r: 'E', loc: '§7.2' }] },
  { id: 'rem-corollaries', ch: 'c10', kind: 'remark', title: 'The corollaries: Hecke, Artin, Dirichlet', sec: '§7.3', page: 25,
    body: String.raw`<p>A finite-order Hecke character factors through a finite abelian extension whose $\zeta$ is a product of Hecke $L$’s, all holomorphic in the strip: ERH locates their zeros. Artin $L$: Brauer induction writes them as products of integer powers of Hecke $L$’s (zeros and poles). Dirichlet GRH = cyclotomic case. Lean uses formalized class field theory.</p>`,
    deps: ['con-K'], cites: [{ r: 15, loc: '§20.8' }],
    lean: { path: 'LFunction/CriticalStrip.lean, LFunction/Orders.lean', cls: 'B' } },

  // ======================= c11 =======================
  { id: 'rem-survives', ch: 'c11', kind: 'remark', title: 'What survives from Alpöge–Claude', sec: '§8.1', page: 25,
    body: String.raw`<p>One global object bounded once in size; divisibility exhibited after a prime-dependent integral change of coordinates; comparison through a product formula. Toy versions literally coincide: Vandermonde of $0..M$ = $\prod_{j\le M}j!$, and $\sum_j\lfloor j/p\rfloor$ is the first Legendre term. Same amplification lesson. Both balance gain $\propto m$ against cost $\propto m^2$ in a budget linear in the scale (whether the two quadratic costs are one constraint is open).</p>`,
    deps: ['con-three', 'eq-vander', 'rem-ac'], cites: [{ r: 'E', loc: '§8.1, Table 4' }] },
  { id: 'rem-replaced', ch: 'c11', kind: 'remark', title: 'What is replaced', sec: '§8.2', page: 26, demo: 'dwork',
    body: String.raw`<p><b>Divisibility</b>: height-2 Lubin–Tate at inert primes ($\gamma_p=\frac1p+\frac1{p^3}+\dots$) → Dwork at every unramified prime ($d_p=\frac1p-\frac1{p^2}$): equal to first order, and this removes the need for CM. <b>Multiplicity</b>: $m$ theta lifts → Frobenius at a second prime $q$. <b>Cost control</b>: Selmer/Sha denominators → nothing is projected; explicit costs $H-J$, $B_{\rm low}$, carries, angular budget.</p>`,
    deps: ['rem-survives', 'thm-dwork'], cites: [{ r: 'E', loc: '§8.2' }] },
  { id: 'con-inversion', ch: 'c11', kind: 'concept', title: 'The inversion (Fig. 15)', sec: '§8.3', page: 26,
    body: String.raw`<p>Both proofs bound one quantity from two sides, but the deepest arithmetic sits on opposite sides. AC: the <b>nondegeneracy</b> side needs it (theta lifts nonzero, exact period formula, Galois cohomology). OA: the nondegeneracy side uses <b>no counted primes, no excess</b>; its depth is geometric (mean widths, CAT(0) pages, digits). All analytic arithmetic sits in the upper bound.</p>`,
    deps: ['thm-upper', 'thm-lower', 'rem-ac'], cites: [{ r: 'E', loc: '§8.3' }] },
  { id: 'thm-91', ch: 'c11', kind: 'theorem', title: 'Proposition 9.1: the common scheme', sec: '§9', page: 29, demo: 'prop91',
    body: String.raw`<p>Counted places $S$ with weights $w_v$, main term $M$, multiplicity $m$, constant $c$. Objects with load $\kappa\ge0$, savings $\sigma_v$, size $h$, entropy $E$:</p>
$$\text{(PF)}\ \sum\sigma_v\le h+E,\quad\text{(Div)}\ \sigma_v\ge m\kappa w_v,\quad\text{(Ht)}\ h\le\kappa(mM+c).$$
$$\varepsilon=\sum_Sw_v-M\ \Longrightarrow\ \kappa(m\varepsilon-c)\le E .$$
<p><b>Qualitative regime</b> ($\kappa\in\{0,1\}$, $E$ fixed): nondegeneracy used inside the inequality, $\varepsilon\le(c+E)/m$. <b>Entropic regime</b> ($E\le\kappa\log(e\ell/\kappa)$): $\kappa/\ell\le e^{1-\varrho}$; small but nonzero load, so a <b>second independent lower bound</b> is needed. OpenAI lives in the entropic regime.</p>`,
    deps: ['con-three', 'eq-model', 'eq-bomb'], cites: [{ r: 'E', loc: 'Prop 9.1, Table 6' }],
    py: PYH + String.raw`k, m, w, M, c, h, E = sp.symbols('kappa m w M c h E', nonnegative=True)
# (Div) summed: m*kappa*sum(w) <= sum(sigma) <= h + E <= kappa*(m*M + c) + E
eps = sp.symbols('epsilon')
print(sp.simplify(m*k*(M+eps) - (k*(m*M + c) + E)))   # <= 0  <=>  kappa(m eps - c) <= E
# Bombieri instance: w=1 over N-1 points, m=r, M=Q=r^2, c=(2g+1)Q - r
r, g, N = sp.symbols('r g N', positive=True)
print(sp.solve(sp.Eq(r*((N-1) - r**2) - ((2*g+1)*r**2 - r), 0), N))` },
  { id: 'rem-tradeoffs', ch: 'c11', kind: 'remark', title: 'Trade-offs (Table 5) and beyond the paradigm', sec: '§8.4–8.6', page: 27,
    body: String.raw`<p>A displacement of difficulty, not a simplification. AC gives an unconditional one-sided square-root bound for a weighted prime sum <i>before</i> excluding zeros; OA does not supply that route. OA reaches every number field, paying with a new theory (ATG) and a long construction. Four OA ingredients lie beyond the three-mechanism paradigm: nondegeneracy as a quantity, positions (together vs separately), the tag calculus, reflection.</p>`,
    deps: ['con-inversion', 'rem-replaced', 'thm-91'], cites: [{ r: 'E', loc: '§§8.4–8.6, Table 5' }] },

  // ======================= c12 =======================
  { id: 'con-lean-skeleton', ch: 'c12', kind: 'concept', title: 'The Lean skeleton: four propositions', sec: '§10.4', page: 33,
    body: String.raw`<table class="mt"><tr><th>Lean</th><th>content</th><th>paper</th></tr>
<tr><td>PrimeTarget</td><td>zero off line ⇒ Galois $K$ + frequent prime excess</td><td>Lemma 3.3</td></tr>
<tr><td>HasDigitPrimes</td><td>principal unramified degree-one primes, $q$ arbitrarily large</td><td>Def 3.2</td></tr>
<tr><td>ArithmeticBound</td><td>under the excess, $e(T)$ eventually bounded (witness 5)</td><td>Thm 5.5</td></tr>
<tr><td>GainLowerBound</td><td>for all $H,J$ satisfying the axioms, unbounded $e(T)$ ($q\ge10^6$)</td><td>Thm 5.6</td></tr></table>
<p>The constructive half holds for every functional pair (<code>ColdPrice</code>); the special functional with a product formula is needed only arithmetically.</p>`,
    deps: ['thm-contra', 'eq-excess', 'thm-upper', 'thm-lower'], cites: [{ r: 16 }, { r: 'E', loc: '§10.4' }] },
  { id: 'con-audit', ch: 'c12', kind: 'concept', title: 'Three questions about a formal proof', sec: '§10', page: 30,
    body: String.raw`<p>(i) Does the kernel accept it, from which axioms? (ii) Do the theorems have the challenge types? (iii) Do the challenge statements mean RH/GRH/ERH/Hecke/Artin? Machine checks answer (i),(ii): build of 1 083 files, only <code>propext</code>, <code>Classical.choice</code>, <code>Quot.sound</code>; leanchecker and lean4lean replays; Comparator accepted. (iii) is human judgement, supported by audit lemmas (e.g. ERH equivalent to an independently written textbook ERH, non-vacuous). Mathlib’s <code>dedekindZeta</code> is only the Dirichlet series, so the formal ERH quantifies over all holomorphic continuations.</p>`,
    deps: ['con-lean-skeleton', 'thm-erh'], cites: [{ r: 'E', loc: '§§10.1–10.3, Tables 7–8' }, { r: 18 }, { r: 26 }] },
  { id: 'rem-limits', ch: 'c12', kind: 'remark', title: 'Remaining limitations', sec: '§10.6, §11', page: 34,
    body: String.raw`<p>Machine checks establish derivability from three axioms; they do not establish that the Lean proof follows the paper step by step (that rests on reading). The Lean product formula is a specialization of [12, Thm A.1] with a partly different proof. Open questions: is the quadratic cost one constraint or two? Can OA’s method give direct square-root prime-sum bounds in Frobenius classes? Is $J$ new?</p>`,
    deps: ['con-audit'], cites: [{ r: 'E', loc: '§§10.6, 11' }, { r: 12 }] },
];

export const REFS = { ...BASE_REFS, ...EXTRA_REFS };
export const CHAPTERS: Chapter[] = BASE_CHAPTERS.map((c) => ({ ...c, ...(CHAPTER_STORY[c.id] ?? {}) }));
const ORDERED = (() => { const a = [...BASE_NODES]; a.splice(a.findIndex((n) => n.id === 'map-squeeze') + 1, 0, ...ORIENT); { const c0 = a.reduce((k, n, i) => (n.ch === 'c0' ? i : k), 0); a.splice(c0 + 1, 0, ABOUT); } const basics = [...BASICS, ...BASICS_NEW].map((n) => ({ ...n, body: withExamples(n.body, BASICS_EX[n.id]?.en, 'More examples') }));
  return [...EASY, ...a, ...basics, ...BACKGROUND]; })();
export const NODES: MathNode[] = ORDERED.map((n) => ({
  ...n,
  ...(INTUITION[n.id] ?? {}),
  deps: [...(PREREQS[n.id] ?? []), ...(n.deps ?? [])],
}));
