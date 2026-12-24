// From RH to ERH: the ladder Euler → Riemann → Dirichlet → Dedekind, the way back, and the two different clocks N and q.
import type { MathNode } from './content';

const PYH = 'import sympy as sp, math, warnings\nwarnings.filterwarnings("ignore", category=DeprecationWarning)\n';

export const EXT: Record<string, MathNode> = {
  'ext-ladder': { id: 'ext-ladder', ch: 'c1', kind: 'concept', title: String.raw`The ladder: Euler → Riemann → Dirichlet → the extended hypothesis`, sec: '§2.1, §7.3 (retold)', deps: ['e-riemann'], cites: [{ r: 'E', loc: '§2.1, §7.3' }],
    idea: String.raw`Four rungs, always the same idea: a function built from primes, whose zeros decide how regularly those primes are distributed. At each rung you ask a finer question about the primes. ζ is always the special case at the bottom.`,
    why: String.raw`It says what “extended” means in this paper, and why proving the top of the ladder gives the bottom too.`,
    analogy: String.raw`A test suite that starts from one case and becomes parametric: the first test is the one with the default parameter.`,
    body: String.raw`<table class="mt"><tr><th>Rung</th><th>Function</th><th>What it sees of the primes</th></tr>
<tr><td><b>Euler</b> 1737</td><td>$\zeta(s)$, real $s>1$</td><td>all of them, each with weight 1</td></tr>
<tr><td><b>Riemann</b> 1859</td><td>the same $\zeta(s)$, complex $s$</td><td>all, with the error written by the zeros. All zeros on $\frac12$: <b>RH</b></td></tr>
<tr><td><b>Dirichlet</b> 1837</td><td>$L(s,\chi)$: each $n$ gets a weight $\chi(n)$ (<a class="lk" data-go="ext-char">character</a>)</td><td>divided by remainder, on a clock of $N$ hours. All zeros on $\frac12$: <b>generalised</b> hypothesis, GRH</td></tr>
<tr><td><b>Dedekind</b></td><td>$\zeta_K(s)$, one for every number field $K$ (<a class="lk" data-go="def-dedekind">definition</a>)</td><td>divided by how they factor in $K$. All zeros on $\frac12$: <b>extended</b> hypothesis, ERH. This is the paper’s theorem</td></tr></table>
<p>(The order is that of the ideas: Dirichlet came before Riemann.)</p>
<p><b>Going up.</b> $\zeta$ is the $L$ with a clock of one hour, $N=1$: a single remainder, nothing is distinguished. And products of $L$’s give the $\zeta_K$ (<a class="lk" data-go="ext-product">here</a>).</p>
<p><b>Coming down.</b> Whoever proves ERH for <b>all</b> fields $K$ gets the rest as special cases:</p>
<ul><li>$K=\mathbb Q$ (the ordinary numbers) gives $\zeta$, that is RH;</li><li>$K=\mathbb Q(e^{2\pi i/N})$ gives all the $L$ of the clock with $N$ hours, that is GRH.</li></ul>
<p>Names change from book to book; here “extended” always means: for all number fields.</p>` },
  'ext-char': { id: 'ext-char', ch: 'c1', kind: 'definition', title: String.raw`The character χ(n): a weight that looks only at the remainder`, sec: 'background', deps: ['ext-ladder', 'ba-mod', 'ba-complex'], outside: true, demo: 'chars', cites: [{ r: 'Dir' }],
    idea: String.raw`A character of a clock with $N$ hours gives every integer a weight $\chi(n)$ that depends only on the remainder of $n$ modulo $N$, and that respects multiplication: $\chi(ab)=\chi(a)\chi(b)$.`,
    why: String.raw`It is the tool to tell apart the primes by remainder without breaking Euler’s product.`,
    analogy: String.raw`A coloured label on every book, decided by the remainder.`,
    body: String.raw`<p>Rules: $\chi(n)=0$ if $n$ has a factor in common with $N$; otherwise $\chi(n)$ is a number of size 1 ($1$, $-1$, $i$, …).</p>
<p><b>Clock with 4 hours.</b> There are two characters:</p>
<table class="mt"><tr><th>remainder mod 4</th><th>0</th><th>1</th><th>2</th><th>3</th></tr><tr><td>$\chi_0$ (principal)</td><td>0</td><td>1</td><td>0</td><td>1</td></tr><tr><td>$\chi_4$</td><td>0</td><td>1</td><td>0</td><td>$-1$</td></tr></table>
<p>Check: $\chi_4(3)\chi_4(7)=(-1)(-1)=1$, and indeed $21=5\cdot4+1$.</p>
<p><b>The filter.</b> The average $\frac12(\chi_0+\chi_4)$ is $1$ on the numbers with remainder 1 and $0$ on all the others. By combining characters you isolate any class of remainders: with $N$ hours you need all of its characters.</p>
<p><b>One-hour clock.</b> With $N=1$ there is only one character, always equal to $1$: no weight at all. We are back to $\zeta$.</p>
<p>(Books often call the number of hours $q$. Here it is $N$, because $q$ is something else in the proof: <a class="lk" data-go="ext-two-q">two clocks</a>.)</p>`, py: PYH + String.raw`chi = lambda n: {1: 1, 3: -1}.get(n % 4, 0)
print('multiplicative:', all(chi(a*b) == chi(a)*chi(b) for a in range(1, 60) for b in range(1, 60)))
ps = list(sp.primerange(3, 100))
print('odd primes below 100 with remainder 1 and 3 mod 4:', sum(p % 4 == 1 for p in ps), sum(p % 4 == 3 for p in ps))` },
  'ext-dirichlet': { id: 'ext-dirichlet', ch: 'c1', kind: 'definition', title: String.raw`Dirichlet’s L(s, χ): ζ with weights, and its ψ`, sec: 'background', deps: ['ext-char', 'eq-explicit'], outside: true, cites: [{ r: 'Dir' }],
    idea: String.raw`Put the weight $\chi(n)$ in front of each term of $\zeta$ and everything we did works again: Euler’s product, the $\log p$, a function $\psi(x,\chi)$, the zeros and their waves.`,
    why: String.raw`It is the same machine as in the Easy part, asked about the primes of one remainder at a time.`,
    analogy: String.raw`The same query with one more column in the WHERE.`,
    body: String.raw`<table class="mt"><tr><th></th><th>$\zeta$</th><th>$L(\cdot,\chi)$</th></tr>
<tr><td>sum</td><td>$\sum\frac1{n^s}$</td><td>$\sum\frac{\chi(n)}{n^s}$</td></tr>
<tr><td>product</td><td>$\prod\frac1{1-p^{-s}}$</td><td>$\prod\frac1{1-\chi(p)p^{-s}}$</td></tr>
<tr><td>books</td><td>$\log p$</td><td>$\chi(p)\log p$</td></tr>
<tr><td>count</td><td>$\psi(x)\approx x$</td><td>$\psi(x,\chi)$: only waves</td></tr></table>
<p><b>Why only waves.</b> The main term $x$ came from the point $s=1$, where $\zeta$ is infinite. If $\chi$ is not the principal character, $L(s,\chi)$ is finite there: for example $L(1,\chi_4)=1-\frac13+\frac15-\cdots=\frac\pi4$. The positive and negative weights balance.</p>
<p><b>Primes with remainder 1 modulo 4.</b> With the filter: $\frac12\bigl(\psi(x,\chi_0)+\psi(x,\chi_4)\bigr)\approx\frac x2$. Half on each side, up to the waves. That there are infinitely many primes in every admissible class is Dirichlet’s theorem of 1837.</p>
<p><b>The hypothesis.</b> GRH: all zeros of every $L(s,\chi)$ in the strip are on $\frac12$. For $\chi_4$ the first is at $\frac12+6.0209\,i$.</p>
<p><b>Back to $\zeta$.</b> With $N=1$, $L=\zeta$ exactly. With the principal character of any clock, $L(s,\chi_0)=\zeta(s)\prod_{p\mid N}(1-p^{-s})$: the additional factors have no zeros in the strip, so the zeros there are those of $\zeta$.</p>`, py: PYH + String.raw`import mpmath as mp
L4 = lambda s: mp.dirichlet(s, [0, 1, 0, -1])
print('L(1,chi4) =', L4(1), ' pi/4 =', mp.pi/4)
print('first zero of L(s,chi4):', mp.findroot(L4, 0.5+6j))` },
  'ext-product': { id: 'ext-product', ch: 'c1', kind: 'concept', title: String.raw`From Dirichlet to Dedekind: the L’s are the factors of the new ζ`, sec: '§7.3 (retold)', deps: ['def-dedekind', 'ext-dirichlet', 'bg-numberfields'], cites: [{ r: 'E', loc: '§7.3' }],
    idea: String.raw`Enlarge the integers, for example with $i=\sqrt{-1}$. Some primes split, others do not, and it is the remainder that decides. So the zeta of the enlarged numbers is the product of $\zeta$ and Dirichlet’s $L$.`,
    why: String.raw`It is the step that makes the extended hypothesis contain both the generalised and the classical one.`,
    analogy: String.raw`A container that holds several modules: testing the container for faults tests every module.`,
    body: String.raw`<p><b>Example: the numbers $a+bi$</b> ($K=\mathbb Q(i)$). What happens to an ordinary prime?</p>
<table class="mt"><tr><th>Prime</th><th>In $\mathbb Q(i)$</th><th>Factor in $\zeta_K$</th></tr>
<tr><td>remainder 1 mod 4: $5=(2+i)(2-i)$</td><td>splits in two</td><td>$\frac1{(1-p^{-s})^2}$</td></tr>
<tr><td>remainder 3 mod 4: $3$</td><td>stays whole, with size $p^2$</td><td>$\frac1{1-p^{-2s}}=\frac1{(1-p^{-s})(1+p^{-s})}$</td></tr>
<tr><td>$2$</td><td>special case</td><td>$\frac1{1-2^{-s}}$</td></tr></table>
<p>In all three cases the factor is $\frac1{1-p^{-s}}\cdot\frac1{1-\chi_4(p)p^{-s}}$. Multiplying over all primes:
$$\zeta_{\mathbb Q(i)}(s)=\zeta(s)\cdot L(s,\chi_4).$$</p>
<p><b>Consequence.</b> In the strip no factor is infinite, so a zero of one factor is a zero of the product. If all zeros of $\zeta_{\mathbb Q(i)}$ are on $\frac12$, so are those of $\zeta$ and of $L(s,\chi_4)$.</p>
<p><b>In general.</b> For $K=\mathbb Q(e^{2\pi i/N})$ the product contains one $L$ for each character of the clock with $N$ hours. So ERH for these fields gives GRH for all characters (<a class="lk" data-go="rem-corollaries">§7.3</a>).</p>`, py: PYH + String.raw`# ideals of Z[i] of norm n = (number of a+bi with a^2+b^2 = n)/4 = sum of chi4(d) over the divisors d of n
chi = lambda n: {1: 1, 3: -1}.get(n % 4, 0)
def ideals(n):
    r = int(n**0.5) + 1
    return sum(a*a + b*b == n for a in range(-r, r+1) for b in range(-r, r+1)) // 4
print('zeta_Q(i) = zeta * L(chi4), first 200 coefficients:', all(ideals(n) == sum(chi(d) for d in sp.divisors(n)) for n in range(1, 201)))` },
  'ext-back': { id: 'ext-back', ch: 'c1', kind: 'remark', title: String.raw`The way back: do we need the extended version to prove the classical one?`, sec: '§7 (retold)', deps: ['ext-ladder', 'ext-product', 'thm-erh', 'con-K'], cites: [{ r: 'E', loc: '§7.1–7.3' }],
    idea: String.raw`By logic, yes it comes down: ERH holds for every $K$, so it holds for $K=\mathbb Q$, which is $\zeta$. But the proof does not need the detour: run directly on $K=\mathbb Q$, it already proves RH. That is the version told in the nine steps.`,
    why: String.raw`It avoids a misunderstanding: we do not go up to the L functions in order to get the tools for ζ.`,
    analogy: String.raw`A generic function f[K](): you can call it with K = ℚ, and it does not call the other instances.`,
    body: String.raw`<p><b>Same machine, one field at a time.</b> For each $K$ the proof assumes a bad zero of $\zeta_K$ and finds a contradiction. For $K=\mathbb Q$ no other field is involved. (If $K$ is not symmetric enough, technically not Galois over $\mathbb Q$, one first moves to a larger field that is: a bad zero of the small one is also a zero of the large one.)</p>
<p><b>What changes with $K$</b> (<a class="lk" data-go="con-K">§7.1</a>): how the primes are weighted, the prime used for the digits, how sizes are measured. <b>What does not change:</b> the positions in the plane, the $m$ repetitions, the two-sided squeeze.</p>
<table class="mt"><tr><th></th><th>$K=\mathbb Q$</th><th>$K$ of degree $d$</th></tr>
<tr><td>books, normally</td><td>$\log q$</td><td>$\frac{\log q}d$</td></tr><tr><td>shelf, per output</td><td>$m\log q$</td><td>$m\frac{\log q}d$</td></tr><tr><td>surplus</td><td>$m^\xi$</td><td>$m^\xi$</td></tr></table>
<p>The break-even still holds and the surplus is the same: that is why the general case costs little more.</p>
<p><b>So why extend?</b> Because the theorem says much more: it covers the primes divided by remainder, and by how they factor in any field. With $K=\mathbb Q$ you get RH; with the fields $\mathbb Q(e^{2\pi i/N})$, GRH.</p>` },
  'ext-two-q': { id: 'ext-two-q', ch: 'c1', kind: 'remark', title: String.raw`Two clocks, not one: where the “modulo q” of Frobenius comes from`, sec: '§6.1–6.2 (retold)', deps: ['ext-char', 'e-breakeven', 'def-params', 'eq-excess'], cites: [{ r: 'E', loc: '§6.1–6.2' }],
    idea: String.raw`$\zeta$ and $\psi$ never speak of remainders modulo $q$. The clock $q$ is brought in by whoever builds the shelf: it is a tool of the proof, chosen freely. It has nothing to do with the clock $N$ of Dirichlet’s characters, which belongs to the question.`,
    why: String.raw`It is the jump between the first half of the story (ζ, ψ, waves) and the second (Frobenius, digits, table).`,
    analogy: String.raw`N is a parameter of the problem; q is an internal constant of the algorithm.`,
    body: String.raw`<table class="mt"><tr><th>Letter</th><th>What it is</th><th>Who decides it</th><th>For RH</th></tr>
<tr><td>$p$</td><td>the primes near $X$: the books we count</td><td>nature</td><td>many</td></tr>
<tr><td>$N$</td><td>hours of the clock of a character $\chi$</td><td>the question: which $L$ we study</td><td>$N=1$: there is none</td></tr>
<tr><td>$q$</td><td>one large prime, fixed: the base in which the outputs are written</td><td>whoever does the proof</td><td>it is there</td></tr></table>
<p>The last column is the clearest sign: for the classical $\zeta$ the clock $N$ disappears, but $q$ and Frobenius remain.</p>
<p><b>So how do we get from $\psi$ to “modulo $q$”?</b> There is a hand-over.</p>
<ul><li><b>$\psi$ does its part and stops.</b> It delivers one fact about the primes: near $X$ the books weigh a little more than they should.</li>
<li><b>Then we build an object</b> that those primes must divide, as Chebyshev built his. How it is made is up to us. We choose to make it of integers written in base $q$, because modulo $q$ a power $b^m$ with $m=q^u$ gives back $b$: we can repeat without changing the last digit (<a class="lk" data-go="e-breakeven">step 5</a>).</li></ul>
<p><b>Where the two halves touch.</b> In one choice: the window of primes near $X$ is taken of logarithmic length <b>exactly $\log q$</b>. So the books of a window normally weigh $\log q$, that is one digit of the shelf. This is the break-even, and it is arranged on purpose.</p>
<p>For a general field $K$, $q$ is replaced by a prime of $K$ above $q$ (<a class="lk" data-go="con-K">§7.1</a>): still a tool, still chosen.</p>` },
};

export const EXT_IT: Record<string, { t: string; i: string; w: string; a: string; b: string }> = {
  'ext-ladder': { t: String.raw`La scala: Eulero → Riemann → Dirichlet → l’ipotesi estesa`,
    i: String.raw`Quattro gradini, sempre la stessa idea: una funzione costruita con i primi, i cui zeri decidono quanto regolarmente quei primi sono distribuiti. A ogni gradino si fa una domanda più fine sui primi. ζ è sempre il caso particolare in fondo.`,
    w: String.raw`Dice cosa vuol dire “estesa” in questo paper, e perché dimostrare la cima della scala dà anche la base.`,
    a: String.raw`Una suite di test che parte da un caso e diventa parametrica: il primo test è quello con il parametro di default.`,
    b: String.raw`<table class="mt"><tr><th>Gradino</th><th>Funzione</th><th>Cosa vede dei primi</th></tr>
<tr><td><b>Eulero</b> 1737</td><td>$\zeta(s)$, $s>1$ reale</td><td>tutti, ognuno con peso 1</td></tr>
<tr><td><b>Riemann</b> 1859</td><td>la stessa $\zeta(s)$, $s$ complesso</td><td>tutti, con l’errore scritto dagli zeri. Tutti gli zeri su $\frac12$: <b>RH</b></td></tr>
<tr><td><b>Dirichlet</b> 1837</td><td>$L(s,\chi)$: ogni $n$ ha un peso $\chi(n)$ (<a class="lk" data-go="ext-char">carattere</a>)</td><td>divisi per resto, su un orologio di $N$ ore. Tutti gli zeri su $\frac12$: ipotesi <b>generalizzata</b>, GRH</td></tr>
<tr><td><b>Dedekind</b></td><td>$\zeta_K(s)$, una per ogni campo di numeri $K$ (<a class="lk" data-go="def-dedekind">definizione</a>)</td><td>divisi per come si fattorizzano in $K$. Tutti gli zeri su $\frac12$: ipotesi <b>estesa</b>, ERH. È il teorema del paper</td></tr></table>
<p>(L’ordine è quello delle idee: Dirichlet viene prima di Riemann.)</p>
<p><b>Salendo.</b> $\zeta$ è la $L$ con l’orologio di un’ora sola, $N=1$: un solo resto, non distingue niente. E i prodotti di $L$ danno le $\zeta_K$ (<a class="lk" data-go="ext-product">qui</a>).</p>
<p><b>Tornando giù.</b> Chi dimostra ERH per <b>tutti</b> i campi $K$ ottiene il resto come casi particolari:</p>
<ul><li>$K=\mathbb Q$ (i numeri normali) dà $\zeta$, cioè RH;</li><li>$K=\mathbb Q(e^{2\pi i/N})$ dà tutte le $L$ dell’orologio di $N$ ore, cioè GRH.</li></ul>
<p>I nomi cambiano da libro a libro; qui “estesa” vuol dire sempre: per tutti i campi di numeri.</p>` },
  'ext-char': { t: String.raw`Il carattere χ(n): un peso che guarda solo il resto`,
    i: String.raw`Un carattere di un orologio di $N$ ore dà a ogni intero un peso $\chi(n)$ che dipende solo dal resto di $n$ modulo $N$, e che rispetta la moltiplicazione: $\chi(ab)=\chi(a)\chi(b)$.`,
    w: String.raw`È l’attrezzo per distinguere i primi in base al resto senza rompere il prodotto di Eulero.`,
    a: String.raw`Un’etichetta colorata su ogni libro, decisa dal resto.`,
    b: String.raw`<p>Regole: $\chi(n)=0$ se $n$ ha un fattore in comune con $N$; altrimenti $\chi(n)$ è un numero di grandezza 1 ($1$, $-1$, $i$, …).</p>
<p><b>Orologio di 4 ore.</b> I caratteri sono due:</p>
<table class="mt"><tr><th>resto mod 4</th><th>0</th><th>1</th><th>2</th><th>3</th></tr><tr><td>$\chi_0$ (principale)</td><td>0</td><td>1</td><td>0</td><td>1</td></tr><tr><td>$\chi_4$</td><td>0</td><td>1</td><td>0</td><td>$-1$</td></tr></table>
<p>Verifica: $\chi_4(3)\chi_4(7)=(-1)(-1)=1$, e infatti $21=5\cdot4+1$.</p>
<p><b>Il filtro.</b> La media $\frac12(\chi_0+\chi_4)$ vale $1$ sui numeri con resto 1 e $0$ su tutti gli altri. Combinando i caratteri si isola una qualunque classe di resti: con $N$ ore servono tutti i suoi caratteri.</p>
<p><b>Orologio di un’ora.</b> Con $N=1$ c’è un solo carattere, sempre uguale a $1$: nessun peso. Siamo tornati a $\zeta$.</p>
<p>(Nei libri il numero di ore si chiama spesso $q$. Qui è $N$, perché $q$ nella prova è un’altra cosa: <a class="lk" data-go="ext-two-q">due orologi</a>.)</p>` },
  'ext-dirichlet': { t: String.raw`La L(s, χ) di Dirichlet: ζ con i pesi, e la sua ψ`,
    i: String.raw`Metti il peso $\chi(n)$ davanti a ogni termine di $\zeta$ e tutto quello che abbiamo fatto funziona ancora: il prodotto di Eulero, i $\log p$, una funzione $\psi(x,\chi)$, gli zeri e le loro onde.`,
    w: String.raw`È la stessa macchina della parte facile, interrogata sui primi di un resto alla volta.`,
    a: String.raw`La stessa query con una colonna in più nel WHERE.`,
    b: String.raw`<table class="mt"><tr><th></th><th>$\zeta$</th><th>$L(\cdot,\chi)$</th></tr>
<tr><td>somma</td><td>$\sum\frac1{n^s}$</td><td>$\sum\frac{\chi(n)}{n^s}$</td></tr>
<tr><td>prodotto</td><td>$\prod\frac1{1-p^{-s}}$</td><td>$\prod\frac1{1-\chi(p)p^{-s}}$</td></tr>
<tr><td>libri</td><td>$\log p$</td><td>$\chi(p)\log p$</td></tr>
<tr><td>conteggio</td><td>$\psi(x)\approx x$</td><td>$\psi(x,\chi)$: solo onde</td></tr></table>
<p><b>Perché solo onde.</b> Il termine principale $x$ veniva dal punto $s=1$, dove $\zeta$ è infinita. Se $\chi$ non è il carattere principale, lì $L(s,\chi)$ è finita: per esempio $L(1,\chi_4)=1-\frac13+\frac15-\cdots=\frac\pi4$. I pesi positivi e negativi si bilanciano.</p>
<p><b>I primi con resto 1 modulo 4.</b> Con il filtro: $\frac12\bigl(\psi(x,\chi_0)+\psi(x,\chi_4)\bigr)\approx\frac x2$. Metà per parte, a meno delle onde. Che ci siano infiniti primi in ogni classe ammissibile è il teorema di Dirichlet del 1837.</p>
<p><b>L’ipotesi.</b> GRH: tutti gli zeri di ogni $L(s,\chi)$ nella striscia stanno su $\frac12$. Per $\chi_4$ il primo è in $\frac12+6.0209\,i$.</p>
<p><b>Si torna a $\zeta$.</b> Con $N=1$, $L=\zeta$ esattamente. Con il carattere principale di un orologio qualsiasi, $L(s,\chi_0)=\zeta(s)\prod_{p\mid N}(1-p^{-s})$: i fattori in più non hanno zeri nella striscia, quindi lì gli zeri sono quelli di $\zeta$.</p>` },
  'ext-product': { t: String.raw`Da Dirichlet a Dedekind: le L sono i fattori della nuova ζ`,
    i: String.raw`Allarga gli interi, per esempio con $i=\sqrt{-1}$. Alcuni primi si spezzano, altri no, e a deciderlo è il resto. Quindi la zeta dei numeri allargati è il prodotto di $\zeta$ e della $L$ di Dirichlet.`,
    w: String.raw`È il passaggio che fa stare dentro l’ipotesi estesa sia quella generalizzata sia quella classica.`,
    a: String.raw`Un contenitore con dentro più moduli: se il contenitore non ha difetti, non li ha nessun modulo.`,
    b: String.raw`<p><b>Esempio: i numeri $a+bi$</b> ($K=\mathbb Q(i)$). Cosa succede a un primo normale?</p>
<table class="mt"><tr><th>Primo</th><th>In $\mathbb Q(i)$</th><th>Fattore in $\zeta_K$</th></tr>
<tr><td>resto 1 mod 4: $5=(2+i)(2-i)$</td><td>si spezza in due</td><td>$\frac1{(1-p^{-s})^2}$</td></tr>
<tr><td>resto 3 mod 4: $3$</td><td>resta intero, con taglia $p^2$</td><td>$\frac1{1-p^{-2s}}=\frac1{(1-p^{-s})(1+p^{-s})}$</td></tr>
<tr><td>$2$</td><td>caso speciale</td><td>$\frac1{1-2^{-s}}$</td></tr></table>
<p>In tutti e tre i casi il fattore è $\frac1{1-p^{-s}}\cdot\frac1{1-\chi_4(p)p^{-s}}$. Moltiplicando su tutti i primi:
$$\zeta_{\mathbb Q(i)}(s)=\zeta(s)\cdot L(s,\chi_4).$$</p>
<p><b>Conseguenza.</b> Nella striscia nessun fattore è infinito, quindi uno zero di un fattore è uno zero del prodotto. Se tutti gli zeri di $\zeta_{\mathbb Q(i)}$ stanno su $\frac12$, ci stanno anche quelli di $\zeta$ e di $L(s,\chi_4)$.</p>
<p><b>In generale.</b> Per $K=\mathbb Q(e^{2\pi i/N})$ il prodotto contiene una $L$ per ogni carattere dell’orologio di $N$ ore. Quindi ERH per questi campi dà GRH per tutti i caratteri (<a class="lk" data-go="rem-corollaries">§7.3</a>).</p>` },
  'ext-back': { t: String.raw`Il ritorno: serve la versione estesa per dimostrare quella classica?`,
    i: String.raw`Per logica si scende: ERH vale per ogni $K$, quindi vale per $K=\mathbb Q$, che è $\zeta$. Ma la prova non ha bisogno del giro: fatta girare direttamente su $K=\mathbb Q$, dimostra già RH. È la versione raccontata nei nove passi.`,
    w: String.raw`Evita un equivoco: non si sale alle funzioni L per procurarsi gli attrezzi per ζ.`,
    a: String.raw`Una funzione generica f[K](): la puoi chiamare con K = ℚ, e non chiama le altre istanze.`,
    b: String.raw`<p><b>Stessa macchina, un campo alla volta.</b> Per ogni $K$ la prova suppone uno zero cattivo di $\zeta_K$ e trova una contraddizione. Per $K=\mathbb Q$ non entra nessun altro campo. (Se $K$ non è abbastanza simmetrico, in termini tecnici non è di Galois su $\mathbb Q$, si passa prima a un campo più grande che lo è: uno zero cattivo del piccolo è anche uno zero del grande.)</p>
<p><b>Cosa cambia con $K$</b> (<a class="lk" data-go="con-K">§7.1</a>): come si pesano i primi, il primo usato per le cifre, come si misurano le taglie. <b>Cosa non cambia:</b> le posizioni nel piano, le $m$ ripetizioni, la doppia stretta.</p>
<table class="mt"><tr><th></th><th>$K=\mathbb Q$</th><th>$K$ di grado $d$</th></tr>
<tr><td>libri, normalmente</td><td>$\log q$</td><td>$\frac{\log q}d$</td></tr><tr><td>scaffale, per uscita</td><td>$m\log q$</td><td>$m\frac{\log q}d$</td></tr><tr><td>surplus</td><td>$m^\xi$</td><td>$m^\xi$</td></tr></table>
<p>Il pareggio vale ancora e il surplus è lo stesso: per questo il caso generale costa poco di più.</p>
<p><b>Allora perché estendere?</b> Perché il teorema dice molto di più: riguarda i primi divisi per resto, e per come si fattorizzano in un campo qualsiasi. Con $K=\mathbb Q$ si ottiene RH; con i campi $\mathbb Q(e^{2\pi i/N})$, GRH.</p>` },
  'ext-two-q': { t: String.raw`Due orologi, non uno: da dove viene il “modulo q” di Frobenius`,
    i: String.raw`$\zeta$ e $\psi$ non parlano mai di resti modulo $q$. L’orologio $q$ lo porta chi costruisce lo scaffale: è un attrezzo della prova, scelto liberamente. Non ha niente a che fare con l’orologio $N$ dei caratteri di Dirichlet, che appartiene alla domanda.`,
    w: String.raw`È il salto tra la prima metà della storia (ζ, ψ, onde) e la seconda (Frobenius, cifre, tabella).`,
    a: String.raw`N è un parametro del problema; q è una costante interna dell’algoritmo.`,
    b: String.raw`<table class="mt"><tr><th>Lettera</th><th>Cos’è</th><th>Chi la decide</th><th>Per RH</th></tr>
<tr><td>$p$</td><td>i primi vicino a $X$: i libri che contiamo</td><td>la natura</td><td>tanti</td></tr>
<tr><td>$N$</td><td>le ore dell’orologio di un carattere $\chi$</td><td>la domanda: quale $L$ si studia</td><td>$N=1$: non c’è</td></tr>
<tr><td>$q$</td><td>un solo primo grande, fissato: la base in cui si scrivono le uscite</td><td>chi fa la prova</td><td>c’è</td></tr></table>
<p>L’ultima colonna è il segno più chiaro: per la $\zeta$ classica l’orologio $N$ sparisce, ma $q$ e Frobenius restano.</p>
<p><b>Allora come si passa da $\psi$ al “modulo $q$”?</b> C’è un passaggio di consegne.</p>
<ul><li><b>$\psi$ fa la sua parte e si ferma.</b> Consegna un solo fatto sui primi: vicino a $X$ i libri pesano un po’ più del dovuto.</li>
<li><b>Poi si costruisce un oggetto</b> che quei primi devono dividere, come Chebyshev costruì il suo. Come farlo lo decidiamo noi. Lo scegliamo fatto di interi scritti in base $q$, perché modulo $q$ una potenza $b^m$ con $m=q^u$ ridà $b$: si può ripetere senza cambiare l’ultima cifra (<a class="lk" data-go="e-breakeven">passo 5</a>).</li></ul>
<p><b>Dove le due metà si toccano.</b> In una scelta: la finestra dei primi vicino a $X$ si prende di lunghezza logaritmica <b>esattamente $\log q$</b>. Così i libri di una finestra pesano normalmente $\log q$, cioè una cifra dello scaffale. È il pareggio, ed è combinato apposta.</p>
<p>Per un campo $K$ generale, $q$ è sostituito da un primo di $K$ sopra $q$ (<a class="lk" data-go="con-K">§7.1</a>): sempre un attrezzo, sempre scelto.</p>` },
};
