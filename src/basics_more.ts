// Extra examples for Basics (bilingual) and four more "hook" definitions.
import type { MathNode } from './content';

type Ex = { en: string[]; it: string[] };
export const BASICS_EX: Record<string, Ex> = {
  'ba-prime': {
    en: [String.raw`$2,3,5,7,11,13$ are prime; $1$ is not (by convention), $91=7\cdot13$ is not.`,
      String.raw`$v_p$ of a product adds: $v_2(12\cdot10)=v_2(12)+v_2(10)=2+1=3$.`,
      String.raw`$\binom{2N}{N}$ is divisible by every prime $N\lt p\le2N$ exactly once: that is the toy shelf of step 1.`],
    it: [String.raw`$2,3,5,7,11,13$ sono primi; $1$ no (per convenzione), $91=7\cdot13$ no.`,
      String.raw`$v_p$ di un prodotto si somma: $v_2(12\cdot10)=v_2(12)+v_2(10)=2+1=3$.`,
      String.raw`$\binom{2N}{N}$ è divisibile esattamente una volta per ogni primo $N\lt p\le2N$: è lo scaffale giocattolo del passo 1.`] },
  'ba-log': {
    en: [String.raw`$\log 1000=3\log10\approx6.91$: a 4-digit number has size about $6.9$ “nats” ($\approx10$ bits).`,
      String.raw`A set with $N$ elements needs $\log N$ to name one element: $\log2$ for a bit, $\log q$ for a base-$q$ digit.`,
      String.raw`$\log(n^m)=m\log n$: powering multiplies the size by $m$ — why “take $n^m$” gains nothing.`],
    it: [String.raw`$\log 1000=3\log10\approx6.91$: un numero di 4 cifre ha taglia circa $6.9$ “nat” ($\approx10$ bit).`,
      String.raw`Un insieme di $N$ elementi richiede $\log N$ per nominarne uno: $\log2$ per un bit, $\log q$ per una cifra in base $q$.`,
      String.raw`$\log(n^m)=m\log n$: elevare a potenza moltiplica la taglia per $m$ — ecco perché “prendere $n^m$” non serve.`] },
  'ba-complex': {
    en: [String.raw`$s=0.7+20i$: real part $0.7$, imaginary part $20$, $|x^{s}|=x^{0.7}$.`,
      String.raw`$x^{it}=e^{it\log x}$ has absolute value 1: it only rotates. So only the real part changes size.`,
      String.raw`Zeros are symmetric: if $\beta+i\gamma$ is a zero, so are $\beta-i\gamma$, $1-\beta+i\gamma$, $1-\beta-i\gamma$.`],
    it: [String.raw`$s=0.7+20i$: parte reale $0.7$, parte immaginaria $20$, $|x^{s}|=x^{0.7}$.`,
      String.raw`$x^{it}=e^{it\log x}$ ha modulo 1: ruota soltanto. Solo la parte reale cambia la grandezza.`,
      String.raw`Gli zeri sono simmetrici: se $\beta+i\gamma$ è uno zero, lo sono anche $\beta-i\gamma$, $1-\beta+i\gamma$, $1-\beta-i\gamma$.`] },
  'ba-asym': {
    en: [String.raw`$3x^2+5x=O(x^2)$; $\log x=o(x^{0.01})$; $\frac1x=o(1)$.`,
      String.raw`$f\asymp g$: $\frac x{\log x}$ and $\pi(x)$ (number of primes $\le x$) are $\asymp$, in fact asymptotic.`,
      String.raw`The paper’s “$e(T)\le o(1)$” means: as $X\to\infty$, the bound on $e(T)$ tends to 0.`],
    it: [String.raw`$3x^2+5x=O(x^2)$; $\log x=o(x^{0.01})$; $\frac1x=o(1)$.`,
      String.raw`$f\asymp g$: $\frac x{\log x}$ e $\pi(x)$ (numero di primi $\le x$) sono $\asymp$, anzi asintotici.`,
      String.raw`Il “$e(T)\le o(1)$” del paper significa: per $X\to\infty$ il limite su $e(T)$ tende a 0.`] },
  'ba-mod': {
    en: [String.raw`Mod 7: $3+5=1$, $3\cdot5=1$ (so $5$ is the inverse of $3$).`,
      String.raw`$10\equiv0\pmod 5$: the residue forgets everything except the remainder; $10$ and $0$ look identical.`,
      String.raw`$2^7=128\equiv2\pmod7$ (Fermat); $2^{49}\equiv2$ too: a power of $q$ in the exponent changes nothing mod $q$.`],
    it: [String.raw`Mod 7: $3+5=1$, $3\cdot5=1$ (quindi $5$ è l’inverso di $3$).`,
      String.raw`$10\equiv0\pmod 5$: il residuo dimentica tutto tranne il resto; $10$ e $0$ sembrano identici.`,
      String.raw`$2^7=128\equiv2\pmod7$ (Fermat); anche $2^{49}\equiv2$: una potenza di $q$ all’esponente non cambia nulla mod $q$.`] },
  'ba-digits': {
    en: [String.raw`$2026$ in base 7 is $(5,6,2,3)$: $5\cdot343+6\cdot49+2\cdot7+3$.`,
      String.raw`Carry: in base 10, $59+1=60$ changes two digits; a single carry can ripple through many digits.`,
      String.raw`With $q=5$, $m=3$, $A=2$: outputs are $y\lt5^5=3125$, i.e. 3 ordinary digits + 2 extra digits.`],
    it: [String.raw`$2026$ in base 7 è $(5,6,2,3)$: $5\cdot343+6\cdot49+2\cdot7+3$.`,
      String.raw`Riporto: in base 10, $59+1=60$ cambia due cifre; un riporto può propagarsi su molte cifre.`,
      String.raw`Con $q=5$, $m=3$, $A=2$: le uscite sono $y\lt5^5=3125$, cioè 3 cifre ordinarie + 2 cifre extra.`] },
  'ba-field': {
    en: [String.raw`$\mathbb Z/6$ is a ring but not a field: $2\cdot3=0$ and $2$ has no inverse.`,
      String.raw`$\mathbb F_4=\{0,1,a,a+1\}$ with $a^2=a+1$: a field with 4 elements that is <i>not</i> $\mathbb Z/4$.`,
      String.raw`In $\mathbb Z_3$: $\frac12=2+3+3^2+3^3+\dots$ exists ($2$ is a unit), but $\frac13$ does not.`],
    it: [String.raw`$\mathbb Z/6$ è un anello ma non un campo: $2\cdot3=0$ e $2$ non ha inverso.`,
      String.raw`$\mathbb F_4=\{0,1,a,a+1\}$ con $a^2=a+1$: un campo con 4 elementi che <i>non</i> è $\mathbb Z/4$.`,
      String.raw`In $\mathbb Z_3$: $\frac12=2+3+3^2+3^3+\dots$ esiste ($2$ è un’unità), ma $\frac13$ no.`] },
  'ba-vector': {
    en: [String.raw`Polynomials of degree $\le3$: basis $1,x,x^2,x^3$, dimension 4.`,
      String.raw`3 equations in 5 unknowns (homogeneous) always have a nonzero solution: $5-3=2$ free directions.`,
      String.raw`Bombieri’s $L_j$ on the projective line: polynomials of degree $\le j$, dimension $j+1$.`],
    it: [String.raw`Polinomi di grado $\le3$: base $1,x,x^2,x^3$, dimensione 4.`,
      String.raw`3 equazioni in 5 incognite (omogenee) hanno sempre una soluzione non nulla: $5-3=2$ direzioni libere.`,
      String.raw`Gli $L_j$ di Bombieri sulla retta proiettiva: polinomi di grado $\le j$, dimensione $j+1$.`] },
  'ba-rank': {
    en: [String.raw`Identity $I_r$: rank $r$. All-ones $r\times r$ matrix: rank 1.`,
      String.raw`Label matrix of $y(i)=i\bmod3$ for $i=0..8$: 9 rows, only 3 distinct ⇒ rank 3.`,
      String.raw`Vandermonde of $0,1,2$: $\det=(1-0)(2-0)(2-1)=2$.`],
    it: [String.raw`Identità $I_r$: rango $r$. Matrice $r\times r$ di tutti uno: rango 1.`,
      String.raw`Matrice di etichette di $y(i)=i\bmod3$ per $i=0..8$: 9 righe, solo 3 distinte ⇒ rango 3.`,
      String.raw`Vandermonde di $0,1,2$: $\det=(1-0)(2-0)(2-1)=2$.`] },
  'ba-basischange': {
    en: [String.raw`$\begin{pmatrix}1&1\\0&1\end{pmatrix}$ has determinant 1: an allowed integral change over every $\mathbb Z_p$.`,
      String.raw`$\begin{pmatrix}2&0\\0&1\end{pmatrix}$ is allowed at $p=3$ (2 is a unit in $\mathbb Z_3$) but <i>not</i> at $p=2$.`,
      String.raw`Vandermonde trick: replace column $Y^{kp+s}$ by $Y^s(Y^p-Y)^k$ — monic, so the determinant is unchanged.`],
    it: [String.raw`$\begin{pmatrix}1&1\\0&1\end{pmatrix}$ ha determinante 1: un cambio intero ammesso su ogni $\mathbb Z_p$.`,
      String.raw`$\begin{pmatrix}2&0\\0&1\end{pmatrix}$ è ammesso in $p=3$ (2 è un’unità in $\mathbb Z_3$) ma <i>non</i> in $p=2$.`,
      String.raw`Trucco di Vandermonde: si sostituisce la colonna $Y^{kp+s}$ con $Y^s(Y^p-Y)^k$ — monica, quindi il determinante non cambia.`] },
  'ba-poly': {
    en: [String.raw`$x^2+1$ has no real roots but two complex ones ($\pm i$), and two roots in $\mathbb F_5$ ($2,3$).`,
      String.raw`Multiplicity via derivatives: $a$ is a root of multiplicity $\ge2$ iff $f(a)=f'(a)=0$.`,
      String.raw`In characteristic $p$, $(x+1)^p=x^p+1$: the “freshman’s dream” is true.`],
    it: [String.raw`$x^2+1$ non ha radici reali ma due complesse ($\pm i$), e due radici in $\mathbb F_5$ ($2,3$).`,
      String.raw`Molteplicità via derivate: $a$ è radice di molteplicità $\ge2$ se e solo se $f(a)=f'(a)=0$.`,
      String.raw`In caratteristica $p$, $(x+1)^p=x^p+1$: il “sogno della matricola” è vero.`] },
  'ba-series': {
    en: [String.raw`$\zeta(2)=1+\frac14+\frac19+\dots=\frac{\pi^2}6\approx1.645$.`,
      String.raw`Geometric series: $1+r+r^2+\dots=\frac1{1-r}$ for $|r|\lt1$; each Euler factor is one of these.`,
      String.raw`$\sum_p\frac1p$ diverges (slowly, like $\log\log x$): there are “many” primes.`],
    it: [String.raw`$\zeta(2)=1+\frac14+\frac19+\dots=\frac{\pi^2}6\approx1.645$.`,
      String.raw`Serie geometrica: $1+r+r^2+\dots=\frac1{1-r}$ per $|r|\lt1$; ogni fattore di Eulero è una di queste.`,
      String.raw`$\sum_p\frac1p$ diverge (lentamente, come $\log\log x$): i primi sono “tanti”.`] },
  'ba-analytic': {
    en: [String.raw`$\frac1{s-1}$ has a pole at $s=1$; $\zeta(s)-\frac1{s-1}$ is finite there.`,
      String.raw`Trivial zeros of $\zeta$: $-2,-4,-6,\dots$ Nontrivial: in $0\lt\Re s\lt1$.`,
      String.raw`$\zeta(0)=-\frac12$ and “$1+2+3+\dots=-\frac1{12}$” are values of the continuation, not of the series.`],
    it: [String.raw`$\frac1{s-1}$ ha un polo in $s=1$; $\zeta(s)-\frac1{s-1}$ lì è finita.`,
      String.raw`Zeri banali di $\zeta$: $-2,-4,-6,\dots$ Non banali: in $0\lt\Re s\lt1$.`,
      String.raw`$\zeta(0)=-\frac12$ e “$1+2+3+\dots=-\frac1{12}$” sono valori del prolungamento, non della serie.`] },
  'ba-convexity': {
    en: [String.raw`A disc, a triangle, a segment are convex; an annulus or an L-shape is not.`,
      String.raw`$x^2$, $e^x$, $-\log x$ are convex functions; $\sin x$ is not.`,
      String.raw`The convex hull of $(0,0),(1,0),(0,1),(0.2,0.2)$ is the triangle: the inner point adds nothing.`],
    it: [String.raw`Un disco, un triangolo, un segmento sono convessi; una corona circolare o una forma a L no.`,
      String.raw`$x^2$, $e^x$, $-\log x$ sono funzioni convesse; $\sin x$ no.`,
      String.raw`L’inviluppo convesso di $(0,0),(1,0),(0,1),(0.2,0.2)$ è il triangolo: il punto interno non aggiunge nulla.`] },
  'ba-average': {
    en: [String.raw`Unit disc: support function $h=1$ in every direction, mean width $\int1\,d\mu=\pi$ = half the perimeter $2\pi$.`,
      String.raw`Unit square: half-perimeter $2$; its width varies between 1 and $\sqrt2$, averaging $4/\pi\approx1.27$ in the usual sense.`,
      String.raw`A cone of directions between angles $\theta_1,\theta_2$ has measure $(\theta_2-\theta_1)/2$.`],
    it: [String.raw`Disco unitario: funzione di supporto $h=1$ in ogni direzione, larghezza media $\int1\,d\mu=\pi$ = metà del perimetro $2\pi$.`,
      String.raw`Quadrato unitario: semiperimetro $2$; la sua larghezza varia tra 1 e $\sqrt2$, con media $4/\pi\approx1.27$ nel senso usuale.`,
      String.raw`Un cono di direzioni tra gli angoli $\theta_1,\theta_2$ ha misura $(\theta_2-\theta_1)/2$.`] },
  'ba-contradiction': {
    en: [String.raw`Classic: $\sqrt2$ irrational — assume $\sqrt2=a/b$ in lowest terms, deduce both even.`,
      String.raw`Euclid: assume finitely many primes, multiply them, add 1: a new prime factor appears.`,
      String.raw`$\sup\{1-\frac1n\}=1$ (never reached); $\limsup(-1)^n=1$.`],
    it: [String.raw`Classico: $\sqrt2$ irrazionale — si assume $\sqrt2=a/b$ ridotta e si deduce che sono entrambi pari.`,
      String.raw`Euclide: si assumono finiti i primi, li si moltiplica e si aggiunge 1: compare un nuovo fattore primo.`,
      String.raw`$\sup\{1-\frac1n\}=1$ (mai raggiunto); $\limsup(-1)^n=1$.`] },
};

const PYH = 'import sympy as sp, math, warnings\nwarnings.filterwarnings("ignore", category=DeprecationWarning)\n';
export const BASICS_NEW: MathNode[] = [
  { id: 'ba-info', ch: 'ca', kind: 'definition', title: 'Information = log of the number of possibilities', sec: 'basics', outside: true, deps: ['ba-log'],
    idea: String.raw`Choosing one of $N$ equally likely options carries $\log N$ of information. Two independent choices add; if one determines the other, the second is free.`,
    why: 'H, J and e(T) are all “amounts of information”; rank is the linear-algebra way to count possibilities.',
    analogy: 'Bits in a message; a database column that is a function of another column adds no information.',
    body: String.raw`<p>A digit in base $q$: $\log q$. $m$ independent digits: $m\log q$. If $c=y\bmod q$ is already known, reading $y$ adds only the information in the other digits. In Example 4.1, rank jumps by a factor $q$ exactly when the residue copy does <i>not</i> determine $y$.</p>` },
  { id: 'ba-kron', ch: 'ca', kind: 'definition', title: 'Direct sum ⊕ and tensor (Kronecker) product ⊗', sec: 'basics', outside: true, deps: ['ba-rank'],
    idea: String.raw`$A\oplus B$ puts two matrices in separate diagonal blocks (alternatives: “either A or B”); $A\otimes B$ makes all pairs of entries (both at once: “A and B”). Ranks add under $\oplus$ and multiply under $\otimes$.`,
    why: 'Axioms (H2) and (H5): H adds over ⊗ and is a soft max over ⊕.',
    analogy: '⊕ is a union of disjoint tables; ⊗ is a cross join.',
    body: String.raw`<p>$\operatorname{rank}(I_2\oplus I_3)=5$, $\operatorname{rank}(I_2\otimes I_3)=6$. In logs: $\log6=\log2+\log3$ (additive), while for $\oplus$ the $\log$ of a sum is a log-sum-exp.</p>`,
    py: PYH + "A=sp.eye(2); B=sp.eye(3)\nprint(sp.diag(A,B).rank(), sp.kronecker_product(A,B).rank())" },
  { id: 'ba-dot', ch: 'ca', kind: 'definition', title: 'Dot product, directions and the dual plane', sec: 'basics', outside: true, deps: ['ba-convexity'],
    idea: String.raw`$x\cdot P=x_1P_1+x_2P_2$ measures how far point $x$ reaches in direction $P$. Positions $x$ live in one plane, directions (“momenta”) $P$ in a second, dual plane.`,
    why: String.raw`Support functions, tags (“$V\cdot P>\frac34$”), the aperture cone Ω and slope filters are all stated with dot products.`,
    analogy: 'Projecting a point onto an axis: a shadow length.',
    body: String.raw`<p>$x=(1,0)$, $P=(\cos\theta,\sin\theta)$: $x\cdot P=\cos\theta$, largest when $P$ points along $x$. In the paper a momentum is written $P=(s,r)$; $s(P)$ is its horizontal part, and the cone $\Omega$ is $2\le r/s\le3$.</p>` },
  { id: 'ba-curve', ch: 'ca', kind: 'definition', title: 'Curves over finite fields and rational points', sec: 'basics', outside: true, deps: ['ba-field', 'ba-poly'],
    idea: String.raw`A curve is the set of solutions of a polynomial equation like $y^2=x^3+x+1$. Over $\mathbb F_Q$ there are finitely many solutions (“rational points”); about $Q$ of them, with error at most $2g\sqrt Q$ (Weil).`,
    why: 'Bombieri’s model proof counts exactly these points; it is the finite-field version of RH.',
    analogy: 'Counting how many pairs (x, y) in a finite grid satisfy an equation.',
    body: String.raw`<p>Over $\mathbb F_5$, $y^2=x^3+x+1$ has 8 affine solutions plus 1 point at infinity: $N=9$, $Q=5$, $g=1$, and $|9-6|\le2\sqrt5\approx4.47$ ✓. The genus $g$ measures complexity (lines and conics: 0; cubics: 1).</p>`,
    py: PYH + "p=5\nN=1+sum(1 for x in range(p) for y in range(p) if (y*y-(x**3+x+1))%p==0)\nprint('N =', N, ' bound Q+1±2g√Q:', p+1-2*math.sqrt(p), p+1+2*math.sqrt(p))" },
  { id: 'ba-chebyshev', ch: 'ca', kind: 'definition', title: 'Chebyshev and the “budget of primes”: who, when, why', sec: 'history', outside: true, deps: ['ba-prime', 'ba-log'],
    idea: String.raw`In 1850 (published 1852) Pafnuty Chebyshev found the first good bounds on how many primes there are, using a budget: the primes dividing a number cannot weigh more than the number itself. The toy shelf of this lab, with $\binom{2N}{N}$, is a later simplification of his argument.`,
    why: 'It is the principle behind the shelf of step 1 and equation (1) of the paper.',
    analogy: 'The original prototype and the classroom model: same principle, fewer parts.',
    body: String.raw`<p><b>The problem of the time.</b> Gauss and Legendre had guessed from tables that there are about $x/\log x$ primes up to $x$, but nobody could prove anything close. In 1845 Joseph Bertrand, working on permutations, had conjectured that there is always a prime between $n$ and $2n$.</p>
<p><b>What Chebyshev did.</b> In the memoir <i>Mémoire sur les nombres premiers</i> he introduced $\psi(x)$, the same function as in step 2, compared it with the logarithms of factorials, and proved that for large $x$
$$0.921\,\frac x{\log x}\le\pi(x)\le1.106\,\frac x{\log x}.$$
Bertrand’s conjecture follows from this. He did it without ζ’s zeros: Riemann’s paper came later, in 1859.</p>
<p><b>His object was not $\binom{2N}{N}$.</b> He used a combination of factorials equivalent to the integer $\dfrac{(30n)!\,n!}{(15n)!\,(10n)!\,(6n)!}$, whose budget is tighter. The version with $\binom{2N}{N}$ became famous with Paul Erdős’s proof of 1932. It is simpler but looser: its shelf is $\log4\approx1.386$ per unit instead of $1.106$.</p>
<p><b>What was missing.</b> A budget of this kind gives the right order of magnitude, not the exact count. The prime number theorem, $\pi(x)\sim x/\log x$, was proved in 1896 by Hadamard and de la Vallée Poussin, using ζ.</p>`,
    cites: [{ r: 'Cheb' }, { r: 'ErB' }],
    py: PYH + String.raw`c1 = math.log(2)/2 + math.log(3)/3 + math.log(5)/5 - math.log(30)/30
print('Chebyshev constants:', c1, 6*c1/5, ' toy shelf:', math.log(4))
f = math.factorial
print('always an integer:', all(f(30*n)*f(n) % (f(15*n)*f(10*n)*f(6*n)) == 0 for n in range(1, 30)))
x = 10**6
print('pi(x) log x / x =', int(sp.primepi(x))*math.log(x)/x)` },
];

export const BASICS_NEW_IT: Record<string, { t: string; i: string; w: string; a: string; b: string }> = {
  'ba-info': { t: 'Informazione = log del numero di possibilità', i: String.raw`Scegliere una tra $N$ opzioni equiprobabili porta $\log N$ di informazione. Due scelte indipendenti si sommano; se una determina l’altra, la seconda è gratis.`,
    w: 'H, J ed e(T) sono tutte “quantità di informazione”; il rango è il modo dell’algebra lineare di contare le possibilità.', a: 'I bit di un messaggio; una colonna di database funzione di un’altra non aggiunge informazione.',
    b: String.raw`<p>Una cifra in base $q$: $\log q$. $m$ cifre indipendenti: $m\log q$. Se $c=y\bmod q$ è già noto, leggere $y$ aggiunge solo l’informazione delle altre cifre. Nell’Esempio 4.1 il rango salta di un fattore $q$ esattamente quando la copia del residuo <i>non</i> determina $y$.</p>` },
  'ba-kron': { t: 'Somma diretta ⊕ e prodotto tensoriale (di Kronecker) ⊗', i: String.raw`$A\oplus B$ mette due matrici in blocchi diagonali separati (alternative: “o A o B”); $A\otimes B$ forma tutte le coppie di entrate (entrambe: “A e B”). I ranghi si sommano con $\oplus$ e si moltiplicano con $\otimes$.`,
    w: 'Assiomi (H2) e (H5): H si somma su ⊗ ed è un massimo morbido su ⊕.', a: '⊕ è un’unione di tabelle disgiunte; ⊗ è un cross join.',
    b: String.raw`<p>$\operatorname{rank}(I_2\oplus I_3)=5$, $\operatorname{rank}(I_2\otimes I_3)=6$. In logaritmi: $\log6=\log2+\log3$ (additivo), mentre per $\oplus$ il $\log$ di una somma è un log-sum-exp.</p>` },
  'ba-dot': { t: 'Prodotto scalare, direzioni e piano duale', i: String.raw`$x\cdot P=x_1P_1+x_2P_2$ misura quanto il punto $x$ arriva lontano nella direzione $P$. Le posizioni $x$ stanno in un piano, le direzioni (“momenti”) $P$ in un secondo piano, duale.`,
    w: String.raw`Funzioni di supporto, tag (“$V\cdot P>\frac34$”), il cono di apertura Ω e i filtri di pendenza sono tutti scritti con prodotti scalari.`, a: 'Proiettare un punto su un asse: la lunghezza di un’ombra.',
    b: String.raw`<p>$x=(1,0)$, $P=(\cos\theta,\sin\theta)$: $x\cdot P=\cos\theta$, massimo quando $P$ punta lungo $x$. Nel paper un momento si scrive $P=(s,r)$; $s(P)$ è la parte orizzontale, e il cono $\Omega$ è $2\le r/s\le3$.</p>` },
  'ba-curve': { t: 'Curve su campi finiti e punti razionali', i: String.raw`Una curva è l’insieme delle soluzioni di un’equazione polinomiale come $y^2=x^3+x+1$. Su $\mathbb F_Q$ le soluzioni (“punti razionali”) sono finite; circa $Q$, con errore al più $2g\sqrt Q$ (Weil).`,
    w: 'La prova modello di Bombieri conta esattamente questi punti; è la versione su campi finiti di RH.', a: 'Contare quante coppie (x, y) di una griglia finita soddisfano un’equazione.',
    b: String.raw`<p>Su $\mathbb F_5$, $y^2=x^3+x+1$ ha 8 soluzioni affini più 1 punto all’infinito: $N=9$, $Q=5$, $g=1$, e $|9-6|\le2\sqrt5\approx4.47$ ✓. Il genere $g$ misura la complessità (rette e coniche: 0; cubiche: 1).</p>` },
  'ba-chebyshev': { t: 'Chebyshev e il “bilancio dei primi”: chi, quando, perché', i: String.raw`Nel 1850 (pubblicato nel 1852) Pafnutij Chebyshev trovò le prime buone stime su quanti primi ci sono, con un bilancio: i primi che dividono un numero non possono pesare più del numero stesso. Lo scaffale giocattolo di questo laboratorio, con $\binom{2N}{N}$, è una semplificazione successiva del suo argomento.`,
    w: 'È il principio dietro lo scaffale del passo 1 e l’equazione (1) del paper.', a: 'Il prototipo originale e il modello da aula: stesso principio, meno pezzi.',
    b: String.raw`<p><b>Il problema dell’epoca.</b> Gauss e Legendre avevano intuito dalle tavole che i primi fino a $x$ sono circa $x/\log x$, ma nessuno sapeva dimostrare niente di simile. Nel 1845 Joseph Bertrand, che lavorava sulle permutazioni, aveva congetturato che tra $n$ e $2n$ c’è sempre un primo.</p>
<p><b>Cosa fece Chebyshev.</b> Nella memoria <i>Mémoire sur les nombres premiers</i> introdusse $\psi(x)$, la stessa funzione del passo 2, la confrontò con i logaritmi dei fattoriali e dimostrò che per $x$ grande
$$0.921\,\frac x{\log x}\le\pi(x)\le1.106\,\frac x{\log x}.$$
Da qui segue la congettura di Bertrand. Lo fece senza gli zeri di ζ: l’articolo di Riemann è successivo, del 1859.</p>
<p><b>Il suo oggetto non era $\binom{2N}{N}$.</b> Usava una combinazione di fattoriali equivalente all’intero $\dfrac{(30n)!\,n!}{(15n)!\,(10n)!\,(6n)!}$, che dà un bilancio più stretto. La versione con $\binom{2N}{N}$ è diventata celebre con la dimostrazione di Paul Erdős del 1932. È più semplice ma più larga: il suo scaffale è $\log4\approx1.386$ per unità invece di $1.106$.</p>
<p><b>Cosa mancava.</b> Un bilancio così dà l’ordine di grandezza giusto, non il conteggio esatto. Il teorema dei numeri primi, $\pi(x)\sim x/\log x$, è stato dimostrato nel 1896 da Hadamard e de la Vallée Poussin, usando ζ.</p>` },
};

export function withExamples(body: string, ex: string[] | undefined, label: string): string {
  return ex?.length ? `${body}<p class="exh">${label}</p><ul class="exl">${ex.map((e) => `<li>${e}</li>`).join('')}</ul>` : body;
}
