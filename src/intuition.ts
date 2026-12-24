// Readability layer: plain-language idea, role in the proof, analogy for every node;
// chapter stories; a background "toolkit" chapter with concepts from outside the paper.
import type { MathNode } from './content';

export interface Intu { idea: string; why?: string; analogy?: string }

export const EXTRA_REFS: Record<string, { short: string; full: string; url?: string }> = {
  Dir: { short: 'Dirichlet 1837', full: 'P. G. Lejeune Dirichlet, Beweis des Satzes, dass jede unbegrenzte arithmetische Progression […] unendlich viele Primzahlen enthält, Abh. Königl. Preuss. Akad. Wiss. (1837).' },
  Rie: { short: 'Riemann 1859', full: 'B. Riemann, Ueber die Anzahl der Primzahlen unter einer gegebenen Grösse, Monatsberichte der Berliner Akademie (1859).' },
  PT: { short: 'Platt–Trudgian 2021', full: 'D. Platt, T. Trudgian, The Riemann hypothesis is true up to 3·10¹², Bull. London Math. Soc. 53 (2021).', url: 'https://arxiv.org/abs/2004.09765' },
  Cheb: { short: 'Chebyshev 1852', full: 'P. L. Chebyshev (Tchebichef), Mémoire sur les nombres premiers, J. Math. Pures Appl. 17 (1852).' },
  ErB: { short: 'Erdős 1932', full: 'P. Erdős, Beweis eines Satzes von Tschebyschef, Acta Litt. Sci. Szeged 5 (1932).' },
  Kob: { short: 'Koblitz', full: 'N. Koblitz, p-adic Numbers, p-adic Analysis, and Zeta-Functions, 2nd ed., GTM 58, Springer 1984.', url: 'https://doi.org/10.1007/978-1-4612-1112-9' },
  Edw: { short: 'Edwards', full: 'H. M. Edwards, Riemann’s Zeta Function, Academic Press 1974 (Dover reprint 2001).' },
  Sch: { short: 'W. Schmidt', full: 'W. M. Schmidt, Equations over Finite Fields: An Elementary Approach, LNM 536, Springer 1976 (Stepanov’s method in detail).' },
  BCS: { short: 'Bürgisser–Clausen–Shokrollahi', full: 'P. Bürgisser, M. Clausen, M. A. Shokrollahi, Algebraic Complexity Theory, Springer 1997 (tensor rank, restriction, degeneration, ω).', url: 'https://doi.org/10.1007/978-3-662-03338-8' },
  BH: { short: 'Bridson–Haefliger', full: 'M. Bridson, A. Haefliger, Metric Spaces of Non-positive Curvature, Springer 1999 (CAT(0) spaces, gluing).', url: 'https://doi.org/10.1007/978-3-662-12494-9' },
  Guth: { short: 'Guth', full: 'L. Guth, Polynomial Methods in Combinatorics, AMS University Lecture Series 64, 2016 (auxiliary polynomials, Stepanov–Bombieri lineage).', url: 'https://doi.org/10.1090/ulect/064' },
  Scho: { short: 'Schoutens', full: 'H. Schoutens, The Use of Ultraproducts in Commutative Algebra, LNM 1999, Springer 2010.', url: 'https://doi.org/10.1007/978-3-642-13368-8' },
  Neu: { short: 'Neukirch', full: 'J. Neukirch, Algebraic Number Theory, Grundlehren 322, Springer 1999 (number fields, ideals, Frobenius, Chebotarev, product formula).', url: 'https://doi.org/10.1007/978-3-662-03983-0' },
};

// ---------------------------------------------------------------------------
// Background toolkit (outside the paper)
const PYH = 'import sympy as sp, math, warnings\nwarnings.filterwarnings("ignore", category=DeprecationWarning)\n';
export const ORIENT: MathNode[] = [
  { id: 'map-story', ch: 'c0', kind: 'concept', title: 'The proof in seven plain steps', sec: '§1, §6 (retold)', demo: 'roadmap',
    idea: 'A bad zero would create a tiny but persistent surplus of primes. The proof shows that such a surplus would let a carefully built tensor be both “almost information-free mod q” (arithmetic) and “rich in information mod q” (geometry).',
    why: 'Read this before anything else, and come back to it whenever you get lost. Click a box in the roadmap to jump to that step.',
    analogy: 'An audit that is run two ways: the accounting rules (arithmetic) say the books have no unexplained money; a forensic reconstruction (geometry) finds unexplained money. Both cannot be right, so the premise (a bad zero) is false.',
    body: String.raw`<ol>
<li><b>Primes ↔ zeros.</b> By the explicit formula, a zero with $\Re\rho=\beta>\frac12$ makes weighted prime counts exceed their main term by a relative amount $\approx X^{\beta-1}$, persistently. (ch. 1)</li>
<li><b>Budget.</b> Chebyshev’s principle: divisibility savings at all primes $\le$ size. So we need an object whose divisibility at each counted prime $p$ is forced, and whose size we control. (ch. 2–3)</li>
<li><b>Object.</b> Not an integer but a <b>tensor</b> recording base-$q$ digits of integers $y\lt q^{m+A}$, with its legs <b>placed in the plane</b>. Its information is measured by $H$, a soft log-rank whose temperature is the mean width of where the legs sit. (ch. 4–5)</li>
<li><b>Divisibility = tags.</b> Dwork’s series makes each counted prime $p$ contribute a saving of $d_p\log p$ per unit of degree (“a tag”). There are $m$ tags per output, and thanks to the surplus their total saving beats the size of the $m$ ordinary digits by $m^\xi$. (ch. 6–7)</li>
<li><b>Arithmetic bound.</b> The tensor product formula (savings at all primes $\le$ archimedean size), applied through “pressure”, says the outputs cannot carry unpaid information modulo $q$: $e(T)\le o(1)$. (ch. 7)</li>
<li><b>Geometric bound.</b> Independently, a construction using only convex geometry (an aperture cone, shares, slope filters, a reflection, an angular clock) builds an admissible $T$ whose $A$ extra digits carry at least $c_0$ each: $e(T)\ge c_0A\to\infty$. (ch. 8)</li>
<li><b>Contradiction and ½.</b> Both bounds apply to the same $T$, which is impossible. The method works exactly when $\beta>\frac12$: $m$ tags give gain $\propto m$, but they also use a separate <i>angular budget</i> $\propto m^2$, which must stay below $X$. (ch. 9)</li></ol>`,
    deps: ['map-squeeze'] },
];

export const BACKGROUND: MathNode[] = [
  { id: 'bg-valuation', ch: 'cb', kind: 'concept', title: 'p-adic valuation: “divisible” = “small at p”', sec: 'background', outside: true,
    idea: String.raw`$v_p(n)$ counts how many times $p$ divides $n$; the $p$-adic size $|n|_p=p^{-v_p(n)}$ is <b>small</b> when $n$ is <b>very divisible</b> by $p$.`,
    why: 'Every “divisibility” statement in the paper is a statement about being small in one of these sizes.',
    analogy: 'Trailing zeros of a number written in base p: more trailing zeros = “closer to 0” in that base.',
    body: String.raw`<p>$v_3(54)=3$ because $54=2\cdot3^3$; so $|54|_3=3^{-3}=1/27$, while $|54|_2=1/2$ and the usual size is $|54|_\infty=54$.</p>
<p>Rules: $v_p(ab)=v_p(a)+v_p(b)$ and $v_p(a+b)\ge\min(v_p(a),v_p(b))$ (the <i>ultrametric</i> inequality: sums are at least as divisible as the least divisible term). For polynomials: the coefficient of $X^d$ in $uv$ is $\sum_{i+j=d}u_iv_j$, so its valuation is $\ge\min_{i+j=d}(v(u_i)+v(v_j))$ — exactly the rule the paper’s “tags” follow.</p>`,
    cites: [{ r: 'Kob', loc: 'Ch. I' }],
    py: PYH + String.raw`n = 54
for p in [2, 3, 5]:
    v = sp.multiplicity(p, n)
    print(p, 'v_p =', v, ' |n|_p =', sp.Rational(1, p**v))` },
  { id: 'bg-product-formula', ch: 'cb', kind: 'concept', title: 'The product formula: sizes at all places balance', sec: 'background', outside: true, deps: ['bg-valuation'],
    idea: String.raw`For a nonzero rational $x$, multiplying its usual size by all its $p$-adic sizes gives exactly 1: $|x|_\infty\prod_p|x|_p=1$.`,
    why: 'It is the precise form of “a nonzero integer is at least 1”; the tensor product formula (Thm 5.3) is its generalisation to tensors.',
    analogy: 'Double-entry bookkeeping: what an integer “saves” by being divisible at primes is exactly what it “spends” by being large.',
    body: String.raw`<p>$12$: $|12|_\infty=12$, $|12|_2=\frac14$, $|12|_3=\frac13$, product $=1$. In logs: $\sum_p v_p(n)\log p=\log|n|$.</p>
<p>The places of $\mathbb Q$ are $\infty$ (usual size) and every prime $p$. A <b>nonzero integer</b> has $|n|_p\le1$ for all $p$, hence $|n|_\infty\ge1$. Whole areas of number theory (transcendence, Diophantine approximation, Chebyshev, Stepanov, now OpenAI) are elaborate ways of building a nonzero integer-like object and then using this one fact.</p>`,
    cites: [{ r: 'Neu', loc: 'III §1' }, { r: 5, loc: 'Ch. 1' }],
    py: PYH + String.raw`x = sp.Rational(-360, 77)
val = abs(x)
for p in sp.primerange(2, 20):
    val *= sp.Rational(p) ** (sp.multiplicity(p, x.q) - sp.multiplicity(p, abs(x.p)))
print('|x|_inf * prod_p |x|_p =', val)` },
  { id: 'bg-auxpoly', ch: 'cb', kind: 'concept', title: 'The auxiliary-polynomial method (the family this proof belongs to)', sec: 'background', outside: true, deps: ['bg-product-formula'],
    idea: 'Build, by linear algebra, a nonzero object that vanishes a lot at the points you want to count; bound its size; “zeros ≤ size” then bounds the count.',
    why: 'Chebyshev, Thue–Siegel, Stepanov–Bombieri and the OpenAI proof are all instances. Recognising the pattern makes the 145 pages navigable.',
    analogy: 'Pigeonhole: more unknown coefficients than constraints ⇒ a nonzero solution exists (Siegel’s lemma). Then you exploit it.',
    body: String.raw`<ol><li><b>Existence</b>: if you impose fewer linear conditions than you have free coefficients, a nonzero solution exists.</li>
<li><b>Vanishing</b>: arrange that it vanishes (or is divisible) at many points / primes, ideally with high multiplicity.</li>
<li><b>Nonvanishing</b>: show it is not identically zero (often the hardest step).</li>
<li><b>Size</b>: a nonzero object cannot vanish more than its size allows (degree, pole order, archimedean size).</li></ol>
<p>Modern combinatorics uses the same scheme (“polynomial method”: Dvir’s finite-field Kakeya proof, Guth–Katz). In the OpenAI proof step 3 becomes a whole theorem (Thm 6.3).</p>`,
    cites: [{ r: 'Guth', loc: 'Ch. 1–3' }, { r: 'Sch', loc: 'Ch. I' }] },
  { id: 'bg-finite-fields', ch: 'cb', kind: 'concept', title: 'Finite fields and Frobenius', sec: 'background', outside: true,
    idea: String.raw`In a field with $Q$ elements every element satisfies $x^Q=x$, and $x\mapsto x^p$ is additive: $(a+b)^p=a^p+b^p$.`,
    why: String.raw`Frobenius is the source of divisibility in Bombieri ($v^Q=v$ at rational points) and of multiplicity ($f$ is an $r$-th power). In the OpenAI proof its echo is $z^p\equiv z\pmod p$ and $b^m\equiv b\pmod q$.`,
    analogy: 'A permutation that fixes exactly the “rational” points: the points you count are its fixed points.',
    body: String.raw`<p>$\mathbb F_p=\mathbb Z/p$; $\mathbb F_Q$ exists for every prime power $Q$. Fermat: $a^p=a$ in $\mathbb F_p$. The polynomial $x^Q-x$ has as roots exactly the $Q$ elements of $\mathbb F_Q$. Points of a curve over $\mathbb F_Q$ are the fixed points of the Frobenius map $(x,y)\mapsto(x^Q,y^Q)$ acting on points over the algebraic closure.</p>`,
    cites: [{ r: 'Sch' }, { r: 4 }],
    py: PYH + String.raw`x = sp.symbols('x')
p = 5
print(sp.expand((x + 1)**p, modulus=p))      # x**5 + 1 : the 'freshman's dream'
print([pow(a, p, p) == a for a in range(p)])  # Fermat` },
  { id: 'bg-functions-curve', ch: 'cb', kind: 'concept', title: 'Functions on a curve: zeros, poles, Riemann–Roch', sec: 'background', outside: true, deps: ['bg-finite-fields'],
    idea: 'A nonzero function on a closed curve has as many zeros as poles (with multiplicity). The space of functions with poles of order ≤ j at one point has dimension about j − g + 1.',
    why: 'The first fact is Bombieri’s “size bound”; the second is the dimension count that guarantees the auxiliary function exists.',
    analogy: String.raw`For rational functions in one variable: $\deg(\text{numerator})$ zeros, and the same number of poles if you count the point $\infty$.`,
    body: String.raw`<p>On $\mathbb P^1$ (genus 0), $L_j$ = polynomials of degree $\le j$: dimension $j+1$, and a degree-$d$ polynomial has $d$ zeros and a pole of order $d$ at $\infty$. Riemann–Roch for genus $g$: $\dim L_j=j-g+1$ once $j\ge2g-1$. The genus $g$ is the number of “holes”; it costs $g$ dimensions.</p>`,
    cites: [{ r: 'Sch', loc: 'Ch. II' }] },
  { id: 'bg-zeta-primes', ch: 'cb', kind: 'concept', title: 'Why zeros of ζ control primes', sec: 'background', outside: true,
    idea: 'The Euler product turns the primes into ζ; taking the logarithmic derivative and a contour integral turns ζ’s zeros back into an exact formula for prime counts.',
    why: 'This is why a statement about zeros (RH) is a statement about how regularly primes are distributed.',
    analogy: 'Primes are a signal; zeros are its spectrum. Each zero ρ = β + iγ contributes a wave of frequency γ (in log x) and amplitude x^β.',
    body: String.raw`<p>$\log\zeta(s)=\sum_p\sum_k p^{-ks}/k$, so $-\zeta'/\zeta(s)=\sum_n\Lambda(n)n^{-s}$. Perron’s formula + shifting the contour past the zeros gives the explicit formula $\psi(x)=x-\sum_\rho x^\rho/\rho-\dots$ The pole at $s=1$ gives the main term $x$ (prime number theorem); every zero gives an oscillation. If all $\beta=\frac12$, the error is about $\sqrt x$: the best possible.</p>`,
    cites: [{ r: 'Edw', loc: 'Ch. 1–3' }] },
  { id: 'bg-numberfields', ch: 'cb', kind: 'concept', title: 'Number fields, prime ideals, Frobenius elements', sec: 'background', outside: true, deps: ['bg-zeta-primes'],
    idea: String.raw`A number field $K$ is a finite extension of $\mathbb Q$ (like $\mathbb Q(i)$). A rational prime $p$ factors into prime ideals of $K$; how it factors is governed by a “Frobenius element”, and Chebotarev says every factorisation pattern occurs with a predictable frequency.`,
    why: 'ERH is about ζ_K for every K; §7 of the paper needs splitting, degree-one primes and Chebotarev.',
    analogy: String.raw`In $\mathbb Z[i]$: $5=(2+i)(2-i)$ splits, $3$ stays prime (inert), $2=-i(1+i)^2$ ramifies. Which happens depends only on $p\bmod4$.`,
    body: String.raw`<p>$\mathcal O_K$ = algebraic integers of $K$; unique factorisation holds for <i>ideals</i>. $\mathrm N\mathfrak p=|\mathcal O_K/\mathfrak p|=p^f$. A degree-one prime has $\mathcal O_K/\mathfrak p\cong\mathbb Z/p$: the paper uses such a $\mathfrak p=(\alpha)$ over $q$ so base-$q$ digits still make sense in $\mathcal O_K$. Brauer induction and class field theory express $\zeta_K$ through Hecke $L$-functions of abelian pieces.</p>`,
    cites: [{ r: 'Neu', loc: 'I §8, VII §13' }] },
  { id: 'bg-tensor', ch: 'cb', kind: 'concept', title: 'Tensors, legs and rank', sec: 'background', outside: true,
    idea: String.raw`A tensor is a multi-index array $T_{ijk\ldots}$; each index is a “leg”. A matrix is a 2-leg tensor. Rank measures how many simple pieces you need; direct sum is block-diagonal, tensor product is Kronecker product.`,
    why: 'The paper replaces “one integer” (Chebyshev) by a tensor, because a tensor can record which data are known together.',
    analogy: 'A sparse relation table with one column per leg: the 0/1 label tensor Σ e_{(i)} ⊗ e_{f(i)} ⊗ … is literally the table of rows (i, f(i), …).',
    body: String.raw`<p>Matrix rank = number of nonzero rows after Gaussian elimination. For a 0/1 table $\sum_i e_i\otimes e_{y(i)}$, rank $=\#\{y(i)\}$. Direct sum $T\oplus U$: put them in disjoint blocks; $H$ of a direct sum is a soft max. Tensor product $T\otimes U$: all pairs; ranks multiply, so $\log$-rank adds. Higher-order tensors have several inequivalent ranks; Strassen’s theory handles them all at once.</p>`,
    cites: [{ r: 'BCS', loc: 'Ch. 14–15' }],
    py: PYH + String.raw`# label matrix of y(i) = i mod 3 on 9 rows: rank = number of distinct values
rows = [(i, i % 3) for i in range(9)]
M = sp.zeros(9, 3)
for i, y in rows: M[i, y] = 1
print('rank =', M.rank())` },
  { id: 'bg-restriction', ch: 'cb', kind: 'concept', title: 'Restriction: one tensor “simulating” another', sec: 'background', outside: true, deps: ['bg-tensor'],
    idea: String.raw`$T\le S$ ($T$ is a restriction of $S$) if applying one linear map to each leg of $S$ produces $T$. Such maps are “free operations”; every reasonable cost must not increase under them.`,
    why: 'Axiom (H3); in the paper legs at the same point share one map, so restriction is “local computation”.',
    analogy: 'A reduction in complexity theory: if T reduces to S by local maps, T is no harder than S.',
    body: String.raw`<p>Example: matrix multiplication of $h\times h$ matrices is a 3-leg tensor $\langle h,h,h\rangle$. Strassen’s 7-multiplication algorithm says $\langle2,2,2\rangle\le D(7)$ (a restriction of 7 independent products). The exponent $\omega$ of matrix multiplication is defined through restrictions of powers: $\langle h,h,h\rangle^{\otimes k}\le D(R_k)$. <b>Degeneration</b> allows limits of restrictions and gives Strassen’s border-rank bounds used in §4.5.</p>`,
    cites: [{ r: 'BCS', loc: 'Ch. 15' }, { r: 22 }] },
  { id: 'bg-spectrum', ch: 'cb', kind: 'concept', title: 'Strassen’s asymptotic spectrum in one picture', sec: 'background', outside: true, deps: ['bg-restriction'],
    idea: 'Consider all “measurements” F of tensors that are monotone under restriction, multiply under ⊗, add under ⊕ and give N on N independent copies. Strassen proved these measurements decide exactly which large powers of tensors restrict to which.',
    why: 'H is (the log of) such a measurement; this explains its axioms. The OpenAI paper adds positions and finds the temperature must be the mean width.',
    analogy: 'Like characters of a group, or like a complete set of invariants: two tensors are asymptotically comparable iff every measurement agrees.',
    body: String.raw`<p>Examples of spectral points: ranks of flattenings (for some tensors), the support functionals, the quantum functionals of Christandl–Vrana–Zuiddam. $\log F$ turns $\otimes$ into $+$ and $\oplus$ into $\log\sum e^{(\cdot)}$. Asymptotic rank $=\max_F F(T)$ (Strassen’s duality theorem).</p>`,
    cites: [{ r: 24 }, { r: 27 }, { r: 7 }] },
  { id: 'bg-softmax', ch: 'cb', kind: 'concept', title: 'Log-sum-exp: a smooth max with a temperature', sec: 'background', outside: true,
    idea: String.raw`$\mathrm{soft}_\tau(c_1,\dots,c_k)=\tau\log\sum_je^{c_j/\tau}$ lies between $\max c_j$ and $\max c_j+\tau\log k$. At $\tau=0$ it is the max; large $\tau$ rewards having many options.`,
    why: 'Axiom (H5): the temperature is the mean width W(S). Spread-out legs ⇒ high temperature ⇒ direct sums (many alternatives) cost more.',
    analogy: 'The softmax/logsumexp of machine learning, or the free energy F = −T log Z of physics.',
    body: String.raw`<p>$k$ equal values $c$: $\mathrm{soft}_\tau=c+\tau\log k$. That is eq. (3): $N$ copies of the scalar 1 ($c=0$) give $W\log N$. At temperature 0 the extra $\tau\log k$ disappears, which is why $J$ (temperature $\to0$) only sees the dominant terms, i.e. $T\bmod q$.</p>`,
    py: PYH + String.raw`import numpy as np
c = np.array([1.0, 0.9, 0.2])
for tau in [0, 0.01, 0.1, 1, 10]:
    v = c.max() if tau == 0 else tau*np.log(np.exp(c/tau).sum())
    print(f'tau={tau:<5} soft={v:.4f}  (max={c.max()}, max+tau*log k={c.max()+tau*np.log(3):.4f})')` },
  { id: 'bg-convex', ch: 'cb', kind: 'concept', title: 'Convex hulls, support functions, Cauchy’s formula', sec: 'background', outside: true,
    idea: String.raw`A convex set is described by its support function $h_S(P)=\max_{x\in S}x\cdot P$: how far it reaches in direction $P$. Averaging $h_S$ over directions gives the mean width; in 2D it is half the perimeter (Cauchy).`,
    why: 'Positions of legs live in the plane, “momenta” P live in the dual plane; every cost in the construction is an integral of support functions.',
    analogy: 'Measuring the shadow of an object from every angle; the support function is the shadow’s far edge.',
    body: String.raw`<p>$h_{S\cup T}=\max(h_S,h_T)$; $h_{S+T}=h_S+h_T$ (Minkowski sum). Copying to a new point $x$ adds $\int(x\cdot P-h_S(P))_+d\mu$: only directions where $x$ beats the old shadow. A segment of length $L$: $h=L\cos^+$, average $\int L\cos^+\,d\theta/2=L$.</p>`,
    cites: [{ r: 19, loc: '§1.7, §4.2' }] },
  { id: 'bg-snf', ch: 'cb', kind: 'concept', title: 'Smith normal form: diagonalising over the integers', sec: 'background', outside: true, deps: ['bg-valuation'],
    idea: String.raw`Using only integer row/column operations with integer inverses, every integer matrix becomes $\operatorname{diag}(d_1,\dots,d_r)$ with $d_1\mid d_2\mid\dots$. The $d_i$ (elementary divisors) are invariants.`,
    why: 'P at a prime p is computed from the p-parts of the d_i; this is how “hidden divisibility” is made visible.',
    analogy: 'Changing coordinates without ever introducing fractions; like reducing a lattice basis to its canonical form.',
    body: String.raw`<p>$\begin{pmatrix}1&1\\1&1+p\end{pmatrix}\to\begin{pmatrix}1&0\\0&p\end{pmatrix}$: subtract row 1 from row 2, then column 1 from column 2. The product $d_1\cdots d_r$ is the gcd of maximal minors; for square matrices $|\det|$.</p>`,
    py: PYH + String.raw`from sympy.matrices.normalforms import smith_normal_form
print(smith_normal_form(sp.Matrix([[2,4,4],[-6,6,12],[10,-4,-16]]), domain=sp.ZZ))` },
  { id: 'bg-heights', ch: 'cb', kind: 'concept', title: 'Heights: arithmetic size', sec: 'background', outside: true, deps: ['bg-product-formula'],
    idea: String.raw`The height of a rational number $a/b$ (in lowest terms) is about $\log\max(|a|,|b|)$: it sums its sizes over all places. Heights measure “arithmetic complexity”.`,
    why: 'Theorem 5.3 has exactly the shape of height inequalities in Diophantine geometry: local savings at primes ≤ archimedean size.',
    analogy: 'The number of bits needed to write the number down.',
    body: String.raw`<p>$h(x)=\sum_v\log\max(1,|x|_v)$. By the product formula $h(x)=h(1/x)$. Northcott: finitely many points of bounded height and degree. In the paper the “height” of a tensor is $\log\|T\|_2$ at $\infty$ and the savings are $H-B_p$ at finite places.</p>`,
    cites: [{ r: 5, loc: 'Ch. 1–2' }] },
  { id: 'bg-entropy', ch: 'cb', kind: 'concept', title: 'Counting = exponential of entropy (Stirling)', sec: 'background', outside: true,
    idea: String.raw`$\log\binom{N}{\delta N}\approx N\cdot(\text{entropy})$. The number of ways to distribute $D$ units of degree among $N$ copies is $\binom{N+D-1}{D}$, whose log grows linearly in $N$.`,
    why: 'Pressure (§5.4) and the activation inequality are optimisations of “log-count minus price × degree”, solved by Stirling.',
    analogy: 'Stars and bars; Bose–Einstein statistics (indistinguishable particles in N boxes).',
    body: String.raw`<p>$\log\binom{N+D-1}{D}\approx N[(1+\delta)\log(1+\delta)-\delta\log\delta]$ with $\delta=D/N$. Maximising this minus $a\delta/\ell$ gives $\delta^*=1/(e^{a/\ell}-1)$: the Bose–Einstein occupation number. Also $\log\binom\ell k\le k\log(e\ell/k)$, used in the model computation (§6.7).</p>`,
    py: PYH + String.raw`N, D = 1000, 800
d = D/N
exact = float(sp.log(sp.binomial(N+D-1, D)))
approx = N*((1+d)*math.log(1+d) - d*math.log(d))
print(exact, approx)` },
  { id: 'bg-ultraproduct', ch: 'cb', kind: 'concept', title: 'Ultraproducts and transfer', sec: 'background', outside: true,
    idea: 'An ultraproduct glues infinitely many structures (e.g. one for each prime) into one; Łoś’s theorem: a first-order statement holds there iff it holds for “almost all” of them.',
    why: 'The transfer theorem (Thm 10.1 of [15]) turns a purely combinatorial tag test into certificates at all relevant primes at once.',
    analogy: 'Static analysis vs testing: prove a property once on an abstract model and get it for every concrete instance (prime) without running each.',
    body: String.raw`<p>Classic use: Ax–Kochen, and “char 0 statements ⇒ large char statements” (e.g. Lefschetz principle). In the paper the “virtual spectral algebras” play the role of the abstract model.</p>`,
    cites: [{ r: 'Scho', loc: 'Ch. 2' }, { r: 15, loc: 'Thm 10.1' }] },
  { id: 'bg-cat0', ch: 'cb', kind: 'concept', title: 'CAT(0) spaces and gluing', sec: 'background', outside: true,
    idea: 'A CAT(0) space is a metric space where triangles are at least as thin as in the flat plane (non-positive curvature). Gluing two CAT(0) spaces along a convex subset gives a CAT(0) space (Reshetnyak).',
    why: 'Used in the reflection step: two “pages” glued along the region where a permutation is known force a wire between mirror points to have full length.',
    analogy: 'Trees and flat planes glued along lines are CAT(0); a sphere is not. Geodesics are unique, so distances behave predictably after gluing.',
    body: String.raw`<p>In [14] the spectral space of positions is shown to have CAT(0) extensions; this lets geometric arguments (unfolding, reflecting) control $J$. Read §6.10 “reflection” with a picture of a book with two pages.</p>`,
    cites: [{ r: 'BH', loc: 'II.1, II.11' }, { r: 14 }] },
  { id: 'bg-lean', ch: 'cb', kind: 'concept', title: 'What a Lean proof check means', sec: 'background', outside: true,
    idea: 'Lean checks that every step of a formal proof follows from the axioms by the rules of logic. It cannot check that the formal statement means what humans intend.',
    why: 'Chapter 12 separates “the kernel accepts it” from “the statement is the real ERH”.',
    analogy: 'A compiler with a type checker: the code type-checks against the spec, but you must still review the spec.',
    body: String.raw`<p>Standard axioms: propositional extensionality, choice, quotient soundness. Independent re-checkers (lean4checker, lean4lean) replay the kernel. Comparator compares the proved theorem with an independently written “challenge” statement.</p>`,
    cites: [{ r: 16 }, { r: 18 }] },
];

// Prerequisite links from paper nodes to toolkit nodes (merged into deps).
export const PREREQS: Record<string, string[]> = {
  'bg-valuation': ['ba-prime', 'ba-log'], 'bg-finite-fields': ['ba-mod', 'ba-field'], 'bg-tensor': ['ba-rank', 'ba-kron'], 'bg-snf': ['ba-basischange'],
  'bg-convex': ['ba-convexity', 'ba-average', 'ba-dot'], 'bg-zeta-primes': ['ba-series', 'ba-analytic', 'ba-complex'], 'bg-functions-curve': ['ba-poly'],
  'bg-softmax': ['ba-log'], 'bg-entropy': ['ba-log', 'ba-asym'], 'def-params': ['ba-digits', 'ba-asym'], 'thm-contra': ['ba-contradiction'], 'ex-61': ['ba-poly'],
  'def-dedekind': ['ba-zeta', 'ba-functional', 'bg-zeta-primes', 'bg-numberfields'], 'eq-explicit': ['ba-psi', 'ba-perron', 'bg-zeta-primes', 'ba-complex'],
  'eq-cheb': ['ba-chebyshev', 'bg-valuation', 'bg-auxpoly'], 'demo-ledger': ['bg-product-formula'],
  'def-bomb-setup': ['bg-finite-fields', 'bg-functions-curve', 'ba-curve'], 'thm-bomb-vanish': ['bg-finite-fields', 'bg-auxpoly'], 'eq-bomb': ['bg-functions-curve'],
  'con-rank': ['ba-rank', 'bg-tensor', 'ba-info'], 'con-placed': ['bg-restriction'], 'def-meanwidth': ['bg-convex'], 'def-H': ['bg-softmax', 'bg-restriction', 'ba-kron'],
  'con-strassen': ['bg-spectrum'], 'thm-temp': ['bg-restriction'], 'def-P': ['bg-valuation'], 'ex-52': ['bg-snf'],
  'thm-pf': ['bg-product-formula', 'bg-heights'], 'thm-J': ['bg-softmax', 'ba-mod'], 'def-pressure': ['bg-entropy'], 'thm-dwork': ['bg-valuation'],
  'con-tagtest': ['bg-ultraproduct'], 'def-excess': ['ba-info'], 'def-Tplus': ['ba-dot'], 'con-reflection': ['bg-cat0'], 'eq-model': ['bg-entropy'], 'con-K': ['bg-numberfields'], 'con-audit': ['bg-lean'],
};

export const CHAPTER_STORY: Record<string, { story: string; prereq?: string[] }> = {
  c0: { story: 'The OpenAI proof is 145 pages, but its skeleton is short: assume a zero off the critical line, then show one number e(T) would have to be both tiny and large. The tiny side uses arithmetic (primes); the large side uses only plane geometry. Read the orientation cards, then follow the chapters; open the dictionary (Basics, Toolkit) only when a word stops you.' },
  cb: { story: 'These cards are not in Eto’s paper: they are the background a reader is assumed to know. Each one is short, with an example and an analogy, and the paper’s nodes link back to them as prerequisites (see “depends on” and the Trace view). Read them on demand, not in order.' },
  c1: { story: 'The Easy part spoke only of ζ. The paper proves something wider, so this chapter first climbs the ladder (Euler, Riemann, characters and Dirichlet, Dedekind) and then comes back down to ζ. After that: what exactly is being proved, and why a statement about complex zeros is really a statement about primes. Key takeaway: one zero with real part β > ½ would make prime counts deviate from their main term by about x^β instead of √x. The proof turns that deviation into a contradiction.', prereq: ['ba-complex', 'bg-zeta-primes', 'bg-numberfields'] },
  c2: { story: 'The engine of the whole subject is one line: a nonzero integer cannot be divisible by more than its size allows. Every proof in the paper is an elaborate version of this, built to satisfy three needs: divisibility, amplification, cost control. Balancing the last two is where ½ comes from.', prereq: ['ba-prime', 'ba-log', 'bg-valuation', 'bg-product-formula', 'bg-auxpoly'] },
  c3: { story: 'Before the hard proof, the model proof: Bombieri’s one-page argument for curves over finite fields. Every later ingredient has a counterpart here (Table 3 at the end of chapter 9). Work the 𝔽₉ example by hand: it is the whole argument in miniature.', prereq: ['ba-curve', 'ba-poly', 'ba-vector', 'bg-finite-fields', 'bg-functions-curve', 'bg-auxpoly'] },
  c4: { story: 'Why one integer is not enough: powering it multiplies gain and cost equally. The fix is a richer object, a tensor whose rank measures information, with its indices placed at points of the plane so that “known together” and “known separately” cost differently.', prereq: ['ba-info', 'ba-rank', 'ba-kron', 'bg-tensor', 'bg-restriction'] },
  c5: { story: 'The measuring stick H: a soft logarithm of rank whose temperature is the mean width of where the legs sit. Remember one formula from this chapter: copying a value to a new point costs only the part of that point sticking out of the convex hull of the current holders.', prereq: ['ba-convexity', 'ba-dot', 'ba-average', 'bg-convex', 'bg-softmax', 'bg-spectrum'] },
  c6: { story: 'Now add primes. At each prime p a local functional P sees divisibility, even hidden divisibility. The tensor product formula says the total savings at all primes are bounded by the archimedean size: Chebyshev’s principle for tensors. Then J (information mod q), reads (cost via support functions) and pressure (price per degree).', prereq: ['ba-basischange', 'ba-mod', 'bg-snf', 'bg-heights', 'bg-entropy'] },
  c7: { story: 'The arithmetic side. Assume a bad zero; get a surplus m^ξ in a weighted prime sum. Dwork’s series converts each prime into a “tag” (a local saving). Through pressure and the product formula, the surplus forbids outputs from carrying unpaid information modulo q: e(T) ≤ o(1).', prereq: ['ba-digits', 'ba-asym', 'bg-ultraproduct', 'bg-entropy'] },
  c8: { story: 'The geometric side, which never mentions primes. Place the extra digits on a thin triangle invisible in a cone of directions Ω; a final copy then sticks out in Ω and gains Δ log q per digit, while shares, slope filters, a reflection trick and an angular clock keep all the tags in place. Result: e(T) ≥ c₀A.', prereq: ['bg-convex', 'bg-cat0'] },
  c9: { story: 'Put the two bounds together: contradiction. Then see why the method proves exactly ½: gain grows like m, cost like m², budget like X.', prereq: ['ba-contradiction', 'ba-asym'] },
  c10: { story: 'For a general number field K almost nothing changes: count primes with Frobenius weights, use a degree-one prime above q for digits, measure sizes at every embedding.', prereq: ['bg-numberfields'] },
  c11: { story: 'How the OpenAI proof relates to the earlier Alpöge–Claude proof of RH: what survives, what is replaced, and the “inversion” of where the deep arithmetic sits. Proposition 9.1 is a one-paragraph abstract scheme covering all of them.', prereq: ['bg-auxpoly'] },
  c12: { story: 'What the Lean formalisation does and does not establish, and the remaining open questions.', prereq: ['bg-lean'] },
};

// ---------------------------------------------------------------------------
export const INTUITION: Record<string, Intu> = {
  'goal-erh': { idea: String.raw`All the “interesting” zeros of the zeta function of <i>every</i> number field lie exactly on the vertical line $\Re s=\frac12$.`, why: 'Everything in this lab exists to support this statement.', analogy: 'The top-level user requirement of the trace tree.' },
  'map-squeeze': { idea: 'Assume RH is false. Arithmetic then forces one number e(T) to be almost zero, while geometry builds a T where e(T) is large. Both cannot be true, so RH holds.', why: 'This is the skeleton; every later chapter feeds one of the two bounds.', analogy: 'Two independent checks on the same invariant: one proves “≤ ε”, the other “≥ c·A”. If both pass, the precondition that enabled them (a bad zero) must be impossible.' },
  'map-howto': { idea: 'Read the “in one sentence” line first, then the role and analogy, then the formal block. Use Trace to see why a node is needed and what it rests on.' },
  'def-dedekind': { idea: String.raw`$\zeta_K$ packs all the primes of $K$ into one function. For $K=\mathbb Q$ it is $\sum 1/n^s=\prod_p(1-p^{-s})^{-1}$.`, why: 'Its zeros are what ERH is about; the Euler product is the bridge from zeros to primes.', analogy: 'A generating function: primes are the source, ζ is the compiled signal.' },
  'thm-erh': { idea: 'The precise claim, with what follows for Hecke and Artin L-functions, and what is not covered.', why: 'Know the scope before reading the proof.' },
  'eq-explicit': { idea: String.raw`The error in counting primes is a sum of waves, one per zero; a zero with real part $\beta$ gives a wave of size $x^\beta$. RH means every wave has size about $\sqrt x$.`, why: 'An off-line zero ⇒ a measurable excess of primes: the only way the hypothesis enters the proof.', analogy: 'A Fourier series: one frequency with too large an amplitude shows up as a bias in the data.' },
  'demo-psi': { idea: 'See the √x envelope on real prime data and how one bad zero would break it.' },
  'rem-onesided': { idea: 'You only need one direction of the inequality to get a contradiction.', why: 'That is why the proof only ever produces a lower bound (an excess) for a prime sum.' },
  'eq-cheb': { idea: 'To bound how many primes lie in a band, build on purpose an integer that every prime of the band divides and whose size you know; then their logs must fit inside its log-size. The integer is the tool, the primes are the goal.', why: 'This budget inequality is the engine of every proof in the paper.', analogy: 'A memory budget: each prime factor p uses log p bytes; an integer of size n has only log n bytes.' },
  'demo-ledger': { idea: 'For a single integer the budget balances exactly: savings at the primes = log of its size.' },
  'con-three': { idea: 'Every proof of this kind must (1) create divisibility, (2) repeat the gain m times without repeating the cost, (3) keep the total cost inside the budget. Balancing (2) and (3) forces the exponent ½.', why: 'Use the three as a checklist when reading any of the proofs.', analogy: 'Gain per iteration is linear, cost is quadratic, so the best iteration count is √budget.' },
  'rem-ac': { idea: 'The earlier RH proof (Alpöge–Claude) fills the same three slots with CM elliptic curves and theta functions.', why: 'Context for what is new in the OpenAI proof.' },
  'def-bomb-setup': { idea: 'A curve over a finite field; we want its number of points up to an error √Q. We build an auxiliary function from two spaces of functions with bounded poles.', why: 'The model where every ingredient fits on one page.' },
  'thm-bomb-vanish': { idea: String.raw`Raising to the $Q$-th power changes nothing at a point with coordinates in $\mathbb F_Q$, so $\Phi$ and $\Psi$ agree on rational points. Choose $\Psi=0$ by linear algebra; then $\Phi$ vanishes at every rational point, and $r$ times because it is an $r$-th power.`, why: 'Divisibility (Frobenius) and amplification (the r-th power) at no cost.', analogy: 'A hash that collides exactly on the inputs you want to count.' },
  'thm-bomb-nonzero': { idea: 'The function built is not the zero function: its terms have pairwise different pole orders, so they cannot cancel.', why: 'Without this, “vanishes a lot” is empty. In the OpenAI proof this step becomes Theorem 6.3.', analogy: 'Packing (i, j) into one integer ri + Qj without overlapping fields: decodable ⇒ distinct ⇒ no cancellation.' },
  'eq-bomb': { idea: 'A nonzero function cannot have more zeros than poles. r zeros at each of N points ≤ total pole order ⇒ N ≤ Q + (2g+1)√Q.', why: 'Prototype of the final contradiction.' },
  'ex-f9': { idea: String.raw`All of Bombieri on one line: $f=-(x^9-x)^3$ on the projective line over $\mathbb F_9$.` },
  'demo-bomb': { idea: 'Move r and g; the Hermitian curve shows the √Q error is attained, so ½ is optimal.' },
  'rem-fourth': { idea: 'Besides divisibility, amplification and cost, you must prove the object is not zero.', why: 'The OpenAI proof spends half its length on this.' },
  'eq-vander': { idea: 'One Vandermonde determinant is very divisible at every prime simultaneously, because at each prime a different integral change of basis exposes it. Dividing by the budget gives Mertens’ theorem.', why: 'First example of “one object, all primes at once”: the template for tensors.', analogy: 'Same data, a different index for each query: every prime gets its own view.' },
  'demo-vander': { idea: 'Compare the divisibility certified by Fermat with the actual one, and watch Mertens appear.' },
  'rem-lessons': { idea: '(1) One object can show divisibility at all primes; (2) powering it does not help, so a richer object is needed.', why: 'Motivates tensors.' },
  'con-rank': { idea: 'The rank of a “label matrix” counts how many distinct values a function takes: rank = information.', why: 'Turns “how much do I learn by reading y?” into linear algebra.', analogy: 'COUNT(DISTINCT y) in SQL is a matrix rank.' },
  'ex-41': { idea: 'A toy where a residue c does or does not determine y. When it does not, reading y multiplies the rank by q. That extra factor q is the “fresh information” the proof measures.', why: 'Prototype of e(T).' },
  'con-placed': { idea: 'Put each leg of a tensor at a point of the plane; operations are free only when they act at one point. Now “stored together” and “stored apart” are different.', why: 'Prevents “knowing w and z separately” from giving w + z for free.', analogy: 'A distributed database: a join is free on a node holding both tables, costly across nodes.' },
  'def-meanwidth': { idea: 'The average width of a shape over all directions; in 2D, half the perimeter of its convex hull.', why: 'It is the temperature of H: how spread out the legs are.', analogy: 'Bounding-box width averaged over all rotations.' },
  'def-H': { idea: 'H measures the information in a placed tensor: scalars are free, it adds over ⊗, never increases under local operations, scales with distance, and for direct sums acts as a soft max at temperature W(S).', why: 'Every cost in the proof is an increase of H.', analogy: 'A cost model obeying composition laws, like entropy.' },
  'eq-shared': { idea: 'A label with N values shared by legs at positions S costs W(S)·log N: the bits, times how spread out the holders are.', why: 'The basic price list.' },
  'ex-matrix': { idea: 'A rank-r matrix with legs at distance ℓ has H = ℓ·log r.' },
  'con-strassen': { idea: 'Strassen classified the measurements of tensors compatible with ⊗, ⊕ and restriction; in logs, ⊕ becomes log-sum-exp. That explains the form of (H5) but not the temperature.', why: 'Places H inside a known theory.' },
  'thm-temp': { idea: 'For three legs on a unit triangle the temperature is squeezed between 1.07 and 1.5 by matrix-multiplication facts, and is proved to equal the mean width, 1.5.', why: 'So H is canonical, not an arbitrary choice.', analogy: 'Discovering that the only consistent cost model is “total wire length”.' },
  'eq-copy': { idea: 'Copying a value to a new point costs only the part of the point that sticks out of the hull of the current holders; points inside are free.', why: 'The construction puts copies where they are free except in the directions it wants to charge.', analogy: 'Only new directions cost bandwidth.' },
  'demo-width': { idea: 'Drag points and feel when a copy is free and when it costs.' },
  'ex-44': { idea: 'Two separately stored bits carry (1 − 1/√2)·log 2 of information about their sum: positions make “separately” quantitative.' },
  'def-P': { idea: 'A version of H at a prime p that rewards p-divisibility, including divisibility hidden behind an integral change of basis.', why: 'This is how tensors “see” primes.', analogy: 'The same data viewed through a p-adic lens.' },
  'ex-51': { idea: 'A matrix with no entry divisible by p but determinant p: P detects the hidden factor.' },
  'ex-52': { idea: String.raw`Over the $p$-adic integers every matrix becomes $\operatorname{diag}(p^{a_i})$; P sees all the exponents, but softly.`, why: 'Shows exactly what P measures.' },
  'thm-pf': { idea: 'Add the savings at all primes: the total cannot exceed the ordinary size of the tensor. “A nonzero integer is at least 1”, for tensors.', why: 'The one inequality the upper bound uses.', analogy: 'Double-entry bookkeeping: credits at all primes ≤ the debit at infinity.' },
  'ex-54': { idea: 'For one integer the tensor product formula is the classical product formula (equality); for matrices it is strict.' },
  'thm-J': { idea: 'Shrink all positions to zero: the soft max becomes a hard max, multiples of q drop out, and only T mod q remains.', why: 'J measures information modulo the auxiliary prime q.' },
  'def-read': { idea: 'To read a value you can split it into shares held on different shapes; the cost depends only on the minimum of their support functions.', why: 'Turns information costs into calculus with functions on a circle.', analogy: 'Secret sharing: the value is the sum of shares stored on different nodes.' },
  'def-pressure': { idea: 'Take many copies and allow a “degree” budget; pressure is the best rate of H per copy minus a price per degree. For a wire it is a Bose–Einstein formula.', why: 'Tags lower the price per degree; convexity turns that into a gain bounded by the product formula.', analogy: 'Free energy as a function of chemical potential.' },
  'rem-activation-link': { idea: 'Lowering the price per degree by β raises the pressure by at least β × (degree per copy). Summed over primes and capped by the product formula, this limits how much degree outputs can carry.' },
  'rem-layers': { idea: 'What is classical (Strassen, mean width) and what is new (positions, local functionals, product formula, J, tags).', why: 'Tells you what to treat as a black box.' },
  'def-params': { idea: String.raw`The knobs: primes near $X$, a large auxiliary prime $q$, multiplicity $m\approx X^{1/2-\delta}$ (a power of $q$), and $A\approx\sqrt{\log m}$ extra digits.`, why: 'Tuned so the extra digits are almost free while the gain from them grows.' },
  'eq-excess': { idea: String.raw`If RH fails, in many windows the weighted prime count beats its main term $\log q$ by $m^{-1+\xi}$; multiplied by $m$, that is a surplus of $m^\xi$.`, why: 'The only place where the hypothetical zero enters.' },
  'def-Tplus': { idea: 'T is the tensor of labels; T⁺ adds residue copies mod q (which supply tags) and exact copies of the outputs near the origin.', why: 'Defines what H and J are compared on.' },
  'def-angular': { idea: 'To earn m tags, each factor works at a frequency of about 1/m, and a source at such a low frequency weighs about m. Total: about m² per output. This is a different account from the size of the output.', why: 'It is what stops m from being arbitrarily large, and hence where ½ comes from.', analogy: 'Two independent limits on a shipment: volume (size) and weight (angular budget). Here volume breaks even; weight decides how much you can load.' },
  'def-excess': { idea: 'e(T) = information modulo q in the outputs that is not already paid for.', why: 'The single number the whole proof squeezes.', analogy: 'The surprise when a card is turned, minus what you knew and the hints you paid for (bridge card in the Easy part).' },
  'con-ledger': { idea: String.raw`$m$ tags save $m\log q$ and $m$ digits cost $m\log q$: break even. The zero adds $m^\xi$ of savings; the $A$ extra digits cost only $A\log q$. So arithmetic forbids unpaid information in the extra digits.`, why: 'The upper bound in one paragraph.' },
  'thm-dwork': { idea: String.raw`Dwork’s exponential series has the coefficient of $Z^k$ divisible by about $p^{k(p-1)/p^2}$: a “tag” certifies that degree-$k$ terms are $p$-adically small.`, why: 'Gives divisibility at every prime with weight ≈ 1/p, matching the prime sum.', analogy: 'A certificate that a value is small in the p-adic norm, without computing it.' },
  'ex-61': { idea: 'When multiplying, how divisible a coefficient is depends on how the degree is split among the factors; filtering by slope keeps only the even splits, which are the most divisible.' },
  'con-tagtest': { idea: 'Tags propagate through products like valuations of polynomial coefficients. The tag test checks combinatorially that every output gets m tags; a transfer theorem turns that into statements at all primes.', why: 'Lets the construction avoid primes entirely.', analogy: 'Static type checking: prove a property once symbolically instead of testing each prime at run time.' },
  'eq-model': { idea: 'Toy version: the surplus forces the share of degree carried by z to be exponentially small. “More zeros than poles” is impossible.' },
  'thm-activation': { idea: 'The real mechanism: tags ⇒ local pressure gains ⇒ the product formula applied to a nearly optimal sector ⇒ outputs carry almost no degree in z.', why: 'Core of the upper bound.' },
  'thm-upper': { idea: String.raw`If RH fails, every admissible tensor has $e(T)\le o(1)$.`, why: 'Arithmetic half of the squeeze.' },
  'thm-lower': { idea: String.raw`Plane geometry alone builds an admissible tensor with $e(T)\ge c_0A$, which grows without bound.`, why: 'The nonvanishing half (Bombieri’s f ≠ 0, grown up).' },
  'ex-zero-function': { idea: 'If outputs are stored at both ends of a segment, a copy in between is free and e = 0: multiplicity alone gives nothing.' },
  'eq-aperture': { idea: 'Hold the extra digits on a thin triangle that is invisible in a cone Ω of directions; a copy at vD then sticks out in Ω and costs at least vΔ log q per digit.', why: 'Source of the positive gain.', analogy: 'Hide the data from one set of viewing angles, then charge for revealing it there.' },
  'con-shares': { idea: 'Split w into three shares on segments so that reading costs only about Δ instead of 1, while every share still passes all the tags.' },
  'con-filters': { idea: 'Angular filters force each factor of a product to carry about 1/k of the momentum, so tags add up across factors.' },
  'con-reflection': { idea: 'A random permutation known on one side only behaves, for J, like a mirror; gluing two CAT(0) “pages” makes the mirrored copy cost a full wire.' },
  'con-clock': { idea: 'A direction-dependent “time” forces blocks that move far to contain many fast factors, each carrying a tag: multiplicity without extra width.' },
  'rem-assembly': { idea: 'The bookkeeping showing that the gain survives every loss.' },
  'thm-contra': { idea: String.raw`Apply the upper bound to the family from the lower bound: $c_0A\le o(1)$, which is false. So no zero lies off the line.` },
  'eq-half': { idea: String.raw`The gain $m\,X^{\beta-1}$ must beat $m^\xi$, and the cost $m^2$ must stay below $X$. Both are possible only when $\beta>\frac12$.`, why: 'Why the method proves exactly the critical line.' },
  'rem-table3': { idea: 'Dictionary between Bombieri’s proof and the OpenAI proof, row by row.' },
  'con-K': { idea: 'For a general number field: count primes with Frobenius weights, use a degree-one prime above q for digits, measure sizes at every embedding. The geometry is unchanged.' },
  'rem-uniform': { idea: 'The inputs (Hecke theory, Dwork’s congruence, the tensor product formula) all exist for every number field at once.' },
  'rem-corollaries': { idea: 'Hecke and Artin L-functions factor into pieces of Dedekind zetas, so their zeros inherit the result.' },
  'rem-survives': { idea: 'Shared with the earlier proof: one global object, divisibility after prime-dependent coordinate changes, a product-formula comparison, linear gain vs quadratic cost.' },
  'rem-replaced': { idea: 'Replaced: CM elliptic curves → Dwork exponentials (every prime, no CM); theta lifts → Frobenius at q; Galois cohomology → explicit geometric costs.' },
  'con-inversion': { idea: 'In the earlier proof the deep arithmetic is on the nonvanishing side; here nonvanishing is pure geometry and all the arithmetic sits in the upper bound.' },
  'thm-91': { idea: 'An abstract one-paragraph scheme: savings ≥ m·load·weights, savings ≤ size + entropy, size ≤ load·(mM + c). With one fixed load you get a contradiction directly; with entropy you only get “load exponentially small” and need a second argument.', why: 'Shows why the OpenAI proof needs Theorem 6.3.' },
  'rem-tradeoffs': { idea: 'A displacement of difficulty, not a simplification: wider reach (all number fields) at the cost of a new theory and a long construction.' },
  'con-lean-skeleton': { idea: 'The formal proof is four propositions: zero ⇒ prime excess; digit primes exist; arithmetic bound; geometric lower bound.' },
  'con-audit': { idea: 'Machine checks say the proof is derivable from three standard axioms and has the right type; whether the statement means ERH is human judgement, supported by audit lemmas.' },
  'rem-limits': { idea: 'Kernel checks do not show the Lean proof follows the paper step by step; several conceptual questions remain open.' },
};
