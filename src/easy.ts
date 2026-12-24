// "Easy part": one thread in nine steps, bilingual. Placed first in the reading path.
import type { MathNode } from './content';

const PYH = 'import sympy as sp, math, warnings\nwarnings.filterwarnings("ignore", category=DeprecationWarning)\n';

export const EASY: MathNode[] = [
  { id: 'q0-shelf', ch: 'ce', kind: 'concept', title: '1 · The goal and the shelf (start here)', sec: '§3.1 (retold)', demo: 'shelf',
    deps: ['eq-cheb'], cites: [{ r: 'Cheb' }, { r: 'ErB' }],
    idea: 'We want to know how many primes there can be in a band of numbers. The trick: build, on purpose, one number that all those primes must divide and whose size we know. The number is a shelf of known length; each prime is a book as thick as log p; all the books must fit.',
    why: 'The whole proof is this budget, made sharper and sharper: what divisibility “uses” cannot exceed the size available.',
    analogy: 'A bookshelf: fixed length, books of different thickness. If the books do not fit, some assumption was false. (The shelf is this lab’s metaphor, not the paper’s; the budget principle is Chebyshev’s.)',
    body: String.raw`<p><b>Goal.</b> How many primes are there from $N+1$ to $2N$?</p>
<p><b>Tool.</b> Take $M=\binom{2N}{N}=\dfrac{(N+1)(N+2)\cdots(2N)}{N!}$. The numerator contains exactly the numbers of the band, so every prime of the band is in it. The denominator only has numbers up to $N$, so it cannot cancel them.</p>
<p><b>Length of the shelf.</b> $M$ counts some of the $4^N$ subsets of $2N$ objects, so $M\le4^N$: the shelf is $N\log4$ long. Each prime of the band is a book of thickness $\log p$, and all of them must fit.</p>
<p><b>Example.</b> Band $6..10$: $M=\binom{10}{5}=\frac{6\cdot7\cdot8\cdot9\cdot10}{120}=252=2^2\cdot3^2\cdot7$. The only prime of the band is $7$, and it is there.</p>
<p><b>One book too many.</b> If RH were false, there would be slightly too many primes somewhere: one extra, very thin book. On this shelf nobody would notice. The primes of the band fill only about 72% of it for large $N$; the rest is smaller primes and free space. (Second tab of the demo.)</p>
<p><b>What changes in the real proof.</b> The paper does not use this shelf. It counts primes near a large $X$, each with weight $d_p\log p$ where $d_p=\frac{p-1}{p^2}\approx\frac1p$, and builds a far richer object. The principle stays the same: savings at the primes $\le$ size. After step 5 a bridge card matches the two, piece by piece.</p>
<p><b>History.</b> The budget idea is Chebyshev’s: in his memoir on primes (presented in 1850, published in 1852) he used it to prove Bertrand’s 1845 conjecture that there is always a prime between $n$ and $2n$. He worked with a more elaborate combination of factorials; the simple version with $\binom{2N}{N}$ was made famous by Erdős in 1932. (<a class="lk" data-go="ba-chebyshev">More in the dictionary</a>.)</p>` },

  { id: 'e-zeta', ch: 'ce', kind: 'concept', title: '2 · Where ζ comes from: the same books, packed in one function', sec: '§2.1, §3.2 (retold)',
    deps: ['q0-shelf', 'def-dedekind', 'eq-explicit', 'bg-zeta-primes'],
    idea: String.raw`$\zeta(s)=1+\frac1{2^s}+\frac1{3^s}+\cdots$ is a sum over <b>all</b> integers, but it can also be written as a product over <b>primes only</b>. So it contains exactly the information “which numbers are prime”, and its zeros give that information back.`,
    why: 'It is the bridge between the shelf (primes and their thickness log p) and the Riemann hypothesis (where the zeros of ζ are).',
    analogy: 'A song and its spectrum: the primes are the song, the zeros of ζ are the notes it is made of. Same information, two descriptions.',
    body: String.raw`<p><b>Step 1: sum = product.</b> Every integer is a product of primes in exactly one way. Therefore, multiplying out
$$\begin{gathered}\bigl(1+\tfrac1{2^s}+\tfrac1{4^s}+\cdots\bigr)\\ \times\bigl(1+\tfrac1{3^s}+\tfrac1{9^s}+\cdots\bigr)\\ \times\bigl(1+\tfrac1{5^s}+\cdots\bigr)\times\cdots\end{gathered}$$
each integer appears once. For example $\frac1{12^s}$ comes from $\frac1{4^s}\cdot\frac1{3^s}$, and from nowhere else. The result is $\zeta(s)$ (for $\Re s>1$).</p>
<p><b>Step 2: the books appear.</b> The logarithm turns the product into a sum, but there is no $\log p$ in it yet. It appears with the derivative: deriving $p^{-s}$ with respect to $s$ brings down $-\log p$. The result is
$$-\frac{\zeta'(s)}{\zeta(s)}=\sum_n\frac{\Lambda(n)}{n^s}.$$
Here $\Lambda(n)=\log p$ if $n$ is a power of a prime $p$, and $0$ otherwise. That $\log p$ is <b>the same thickness as the books on the shelf</b>.</p>
<p><b>Step 3: lay the books in a row.</b> $\psi(x)=\sum_{n\le x}\Lambda(n)$ is the total thickness up to $x$: Chebyshev’s function (<a class="lk" data-go="ba-psi">definition</a>). Up to 10: the numbers $2,4,8$ give three times $\log2$; $3,9$ give twice $\log3$; then $\log5$ and $\log7$. Total $\log(8\cdot9\cdot5\cdot7)=\log2520\approx7.83$. For large $x$, $\psi(x)\approx x$.</p>
<p><b>Step 4: why the zeros matter.</b> In $\zeta'/\zeta$ we divide by $\zeta$: wherever $\zeta$ is zero, the fraction blows up. Those points decide the error in $\psi(x)\approx x$: each zero $\rho$ contributes a term $x^\rho/\rho$, and nothing else of that size does.</p>
<p><b>One caveat.</b> The zeros we care about have $0<\Re s<1$, where the sum above does not converge. How ζ gets there is the next card.</p>`,
    py: PYH + String.raw`# books up to 10: psi(10) = log(lcm(1..10))
print(math.log(2520), math.log(sp.ilcm(*range(1, 11))))
# -zeta'/zeta(2) against the sum of Lambda(n)/n^2
s = 2
lam = 0.0
for p in sp.primerange(2, 200000):
    lam += math.log(p) / (p**s - 1)      # sum over all powers p, p^2, p^3, ...
import mpmath as mp
print(lam, -mp.zeta(s, derivative=1)/mp.zeta(s))` },

  { id: 'e-riemann', ch: 'ce', kind: 'concept', title: 'Bridge · From Euler to Riemann: where the zeros live', sec: '§2.1, §3.2 (retold)', demo: 'zetaLine',
    deps: ['e-zeta', 'def-dedekind', 'eq-explicit'], cites: [{ r: 'Rie' }, { r: 'PT' }],
    idea: 'Euler’s sum works only for s larger than 1, but the zeros are between 0 and 1. Riemann extended the same function to complex numbers; there we can see the zeros, and from them rebuild ψ.',
    why: 'The whole proof is about zeros that sit where the starting formula does not work. Without this passage the zeros seem to come from nowhere.',
    analogy: 'A road map that stops at the border: the territory goes on, you need another map of the same country.',
    body: String.raw`<p><b>Euler’s ζ and Riemann’s ζ are the same function.</b> Euler (1737) used it for real $s$. Riemann (1859) let $s$ be a <b>complex</b> number, $s=\sigma+it$, and extended it to the whole plane except the point $s=1$. When people say “the Riemann function”, they mean this extended ζ.</p>
<p><b>The problem.</b> The sum $1+\frac1{2^s}+\frac1{3^s}+\cdots$ gives a number only for $\sigma>1$. There ζ is <b>never zero</b>. All the zeros we care about are in the strip $0\lt\sigma\lt1$, exactly where the sum fails.</p>
<p><b>The way in: alternate the signs.</b> Take away twice the even terms:
$$1-\tfrac1{2^s}+\tfrac1{3^s}-\tfrac1{4^s}+\cdots=\Bigl(1-\tfrac2{2^s}\Bigr)\zeta(s) .$$
The left side converges for every $\sigma>0$. So we can divide and <b>obtain ζ inside the strip</b>:
$$\zeta(s)=\frac{1-\frac1{2^s}+\frac1{3^s}-\cdots}{1-2^{1-s}} .$$
Where the old sum works the two agree; and an extension of this kind can only be made in one way (<a class="lk" data-go="ba-analytic">analytic continuation</a>).</p>
<p><b>An example.</b> At $s=\frac12$ the plain sum $1+\frac1{\sqrt2}+\frac1{\sqrt3}+\cdots$ grows without limit. The alternating one gives $0.6049$; dividing by $1-\sqrt2=-0.4142$ we get $\zeta(\tfrac12)=-1.4604$.</p>
<p><b>Where the zeros are.</b></p>
<ul><li><b>Trivial ones:</b> $-2,-4,-6,\dots$ They are known and harmless.</li>
<li><b>The others:</b> all in the strip. <b>No formula lists them</b>: they are found by computing. The first is $\frac12+14.1347\,i$, then $\frac12+21.022\,i$, $\frac12+25.011\,i$. More than ten thousand billion have been checked, all on the line $\frac12$. Checking is not proving.</li></ul>
<p><b>The mirror.</b> Riemann also found a symmetry between $s$ and $1-s$ (<a class="lk" data-go="ba-functional">functional equation</a>). So if $\beta+i\gamma$ is a zero, there is one at $1-\beta+i\gamma$ too, at the same height on the other side of $\frac12$. A zero below $\frac12$ always has a twin above it: ruling out those above is enough.</p>
<p><b>From ζ back to ψ: the switch.</b> $-\zeta'/\zeta$ contains the books of <b>all</b> primes; $\psi(x)$ wants only those up to $x$. An integral found by Perron acts as a switch: it is worth $1$ for the terms with $n\lt x$ and $0$ for those with $n>x$ (<a class="lk" data-go="ba-perron">Perron’s formula</a>). Computing it, only the points where $-\zeta'/\zeta$ blows up matter:</p>
<ul><li>at $s=1$, where ζ is infinite: it gives $x$;</li><li>at every zero $\rho$: it gives the wave $-x^\rho/\rho$.</li></ul>
<p>Hence $\psi(x)=x-\sum_\rho x^\rho/\rho+\text{(small)}$: main term minus the waves. The next step looks at one of these waves.</p>
<p><b>In the demo.</b> The curve is the size of ζ along a vertical line. With $\sigma=0.5$ it touches zero at $14.13$, $21.02$, $25.01$… Move $\sigma$ away: it no longer touches it.</p>`,
    py: PYH + String.raw`import mpmath as mp
eta = lambda s: mp.nsum(lambda n: (-1)**(int(n)-1)/mp.mpf(n)**s, [1, mp.inf])
print('alternating sum at 1/2:', eta(0.5), ' -> zeta(1/2) =', eta(0.5)/(1-mp.mpf(2)**0.5), mp.zeta(0.5))
print('first zeros:', [mp.nstr(mp.zetazero(k), 8) for k in (1, 2, 3)])
print('trivial zeros:', [mp.zeta(-2*k) for k in (1, 2, 3)])
xi = lambda s: mp.pi**(-s/2)*mp.gamma(s/2)*mp.zeta(s)
print('mirror:', mp.chop(xi(0.3+5j) - xi(0.7-5j)))` },

  { id: 'q1-zero-primes', ch: 'ce', kind: 'concept', title: '3 · Key question: why would a bad zero give too many primes?', sec: '§3.2, §6.2 (retold)', demo: 'psi',
    deps: ['e-zeta', 'e-riemann', 'eq-explicit', 'eq-excess'],
    idea: String.raw`Prime counts are “main term + waves”, one wave per zero. A zero with real part $\beta$ makes a wave whose height grows like $x^\beta$. If $\beta>\frac12$ that wave eventually rises above the normal $\sqrt x$ noise; by looking in the right windows we catch it while it pushes the count <b>up</b>.`,
    why: 'This is the only place where the hypothetical zero enters the proof. Everything after it turns this small surplus into a contradiction.',
    analogy: 'Many notes played together, one of which gets louder faster than all the others: far enough along, it is the one you hear. What counts is how its volume grows, not whether it is high or low.',
    body: String.raw`<p><b>The formula.</b> Riemann’s explicit formula says
$$\psi(x)-x=-\sum_\rho\frac{x^\rho}{\rho}+\text{(small)} .$$
A zero $\rho=\beta+i\gamma$ and its mirror $\beta-i\gamma$ together give an oscillation of height about $2x^\beta/|\rho|$.</p>
<p><b>A number.</b> Take $x=10^{12}$ and height $\gamma\approx14$. With $\beta=0.5$ the wave is about $1.4\cdot10^5$ high; with $\beta=0.7$ about $3.5\cdot10^7$: the same wave, 250 times higher.</p>
<p><b>Why “too many” and not “too few”?</b> A wave goes up and down. The proof smooths and <i>chooses</i> windows where it pushes up. It only needs that one-sided surplus: in the paper, $S(X,s;E)\ge\log q+m^{-1+\xi}$, where $\log q$ is the normal value.</p>
<p><b>How big is the surplus?</b> Relative to the main term, about $X^{\beta-1}$: tiny. With $X=10^{12}$ and $\beta=0.7$ it is about $2.5$ parts in ten thousand. It has to be amplified: next step.</p>
<p><b>Try it.</b> In the demo switch on “inject off-line pair” and move $\beta$. On this short range the wave leaves the $\pm\sqrt x$ band only from about $\beta=0.67$, because of the factor $2/|\rho|$; for larger $x$ a smaller $\beta$ is enough, and in the limit any $\beta>\frac12$.</p>` },

  { id: 'e-power', ch: 'ce', kind: 'concept', title: '4 · Why simply repeating does not work', sec: '§1.2 of [15], §4.1 (retold)', demo: 'shelfPower',
    deps: ['q0-shelf', 'q1-zero-primes', 'rem-lessons'],
    idea: String.raw`To make the thin book visible we want to count it $m$ times. The obvious idea, replacing $M$ by $M^m$, makes <b>everything</b> $m$ times bigger: the books, the shelf and also the free space that hides the extra book. It is a zoom.`,
    why: 'It says what the real proof must do: multiply the surplus by m without multiplying the free space by m.',
    analogy: 'Enlarging a blurred photo: more pixels, no new detail.',
    body: String.raw`<p>$\log(M^m)=m\log M$. In $252^2=63504=2^4\cdot3^4\cdot7^2$ the book “7” appears twice, but the shelf is twice as long.</p>
<p>Write one line of accounts: the books occupy $(\text{main part})+(\text{surplus})$ and the shelf measures $(\text{main part})+(\text{slack})$. To get a contradiction we need surplus $>$ slack.</p>
<ul><li><b>With the power:</b> $m\cdot\text{surplus}$ against $m\cdot\text{slack}$. Same comparison as before.</li>
<li><b>What we need:</b> $m\cdot\text{surplus}$ against a slack that <b>does not grow with $m$</b>. Then a large enough $m$ always wins, however thin the book.</li></ul>` },

  { id: 'e-breakeven', ch: 'ce', kind: 'concept', title: '5 · Frobenius and the break-even', sec: '§6.1–6.5 (retold)', demo: 'breakeven',
    deps: ['e-power', 'thm-bomb-vanish', 'con-ledger', 'thm-dwork'],
    idea: String.raw`Modulo a prime $q$, raising a number to the power $q$ gives the number back. So a value can be written as an $m$-th power <b>without changing its last digit</b>, and be certified $m$ times. Books and shelf then grow by the same main amount, which cancels; only the surplus is left, multiplied by $m$.`,
    why: 'This is the amplification: gain counted m times, fixed cost paid once.',
    analogy: 'A clock with q hours on which “to the power q” is a full turn: the hand is back where it was, but the turn has been made.',
    body: String.raw`<p><b>The clock.</b> With $q=5$: $2^5=32$, which ends the turn at $2$ again ($32=6\cdot5+2$). Repeating, $2^{25}\equiv2$ too. In general $b^m\equiv b\pmod q$ whenever $m$ is a power of $q$.</p>
<p><b>Two different primes, two different jobs.</b> The primes $p$ near $X$ are the ones we count. The prime $q$ is a single auxiliary prime, fixed once: it only serves to repeat. Neither ζ nor ψ mentions it: whoever builds the object chooses it (<a class="lk" data-go="ext-two-q">where q comes from</a>).</p>
<p><b>The accounts, per output.</b> An output is an integer with $m$ ordinary digits in base $q$, plus a few extra ones.</p>
<ul><li><b>Shelf (size):</b> $m$ digits, each worth $\log q$, plus the extra digits: $m\log q+(\text{slack})$.</li>
<li><b>Books (savings):</b> $m$ certificates, called <b>tags</b>. The window of primes is chosen so that each tag normally saves exactly one digit, $\log q$; the bad zero adds a little: $m\log q+m\cdot(\text{surplus})$.</li></ul>
<p><b>Break-even.</b> The two $m\log q$ cancel <b>exactly</b>. So the shelf does grow, by as much as the books: what matters is that the slack does not get multiplied by $m$. What remains is $m\cdot\text{surplus}\approx m^\xi$ against $A\log q$ plus an entropy term, which are much smaller for large $m$.</p>
<p><b>What is hidden here.</b> Writing $b^m$ is not enough: one factor could do all the work and collect a single tag. Making each of the $m$ factors really earn its own tag is the hard part of the construction (slope filters, reflection, angular clock).</p>` },

  { id: 'e-bridge', ch: 'ce', kind: 'concept', title: 'Bridge · From the toy shelf to the paper’s object', sec: '§3.1, §4.1, §5.2, §6.5 (retold)',
    deps: ['q0-shelf', 'e-breakeven', 'eq-vander', 'thm-pf', 'con-tagtest'],
    idea: 'The toy shelf is one number; the paper’s shelf is a table of numbers. With a table of a single cell the paper’s formula becomes exactly the toy. So the metaphor is not left behind: it grows.',
    why: 'It is the traceability link between the metaphor and the formal objects: each piece of the shelf has its counterpart in the paper, with a link.',
    analogy: 'A unit test and the full system: same requirement, checked first on the smallest input.',
    body: String.raw`<p><b>Why believe the shelf at all?</b> Because it is not just a picture: it is the smallest case of the paper’s theorem. The road has three shelves.</p>
<p><b>Shelf 1: one number.</b> $n=\binom{2N}{N}$. Each prime of the band divides it once and takes $\log p$.</p>
<p><b>Shelf 2: many differences.</b> Take <i>any</i> 6 different integers and multiply their 15 differences. Two numbers with the same remainder modulo $p$ have a difference divisible by $p$. With 6 numbers and only 3 remainders, at least 3 of the 15 differences are divisible by 3; at least 6 are even; at least 1 is divisible by 5. So every prime is there, whatever numbers you picked, with a share of about $\frac1p$ of the differences. <b>This is where the weight $\frac{\log p}p$ comes from</b>, instead of $\log p$. (It is the paper’s first example, <a class="lk" data-go="eq-vander">eq. 2</a>.)</p>
<p><b>Shelf 3: a table.</b> Instead of one number $n$, a table $T$ full of numbers. The paper’s formula (<a class="lk" data-go="thm-pf">Thm 5.3</a>) says
$$\sum_p\bigl(H(T)-B_p(T)\bigr)\le\log\|T\| .$$
If the table has <b>a single cell</b> containing $n$, then $H=0$, $B_p=-v_p\log p$, $\|T\|=|n|$, and the formula becomes
$$\sum_p v_p\log p\le\log|n| ,$$
which is the shelf of step 1, exactly. The paper’s object is the same shelf with more than one cell.</p>
<p><b>Piece by piece.</b></p>
<table class="mt"><tr><th>Piece</th><th>Toy shelf</th><th>In the paper</th></tr>
<tr><td>Where we count</td><td>primes from $N+1$ to $2N$</td><td>primes near a large $X$, in a chosen window. $X$ plays the role of $N$: it is a <b>place</b>, not the length of the shelf (<a class="lk" data-go="eq-excess">eq. 7–8</a>)</td></tr>
<tr><td>Thickness of a book</td><td>$\log p$</td><td>$d_p\log p$, with $d_p=\frac1p-\frac1{p^2}$ (<a class="lk" data-go="thm-dwork">§6.6</a>)</td></tr>
<tr><td>All the books</td><td>$\sum\log p$</td><td>$S=\sum d_p\log p$, normally $\log q$: one digit</td></tr>
<tr><td>Length of the shelf</td><td>$\log\binom{2N}{N}\le N\log4$</td><td>$m\log q$ plus a little: the size of an output with $m$ digits (<a class="lk" data-go="con-ledger">§6.5</a>)</td></tr>
<tr><td>One book too many</td><td>a thin extra book</td><td>$S\ge\log q+m^{-1+\xi}$ (<a class="lk" data-go="eq-excess">eq. 7–8</a>)</td></tr>
<tr><td>Counting it $m$ times</td><td>$M^m$: useless</td><td>$m$ tags, thanks to Frobenius (<a class="lk" data-go="con-tagtest">§6.6</a>)</td></tr>
<tr><td>“The books must fit”</td><td>$\sum v_p\log p\le\log|n|$</td><td>the tensor product formula (<a class="lk" data-go="thm-pf">Thm 5.3</a>)</td></tr>
<tr><td>The shelf really exists</td><td>obvious: $M\ne0$</td><td>the hard part: it must be measured, with $e(T)$ (<a class="lk" data-go="def-excess">eq. 9</a>)</td></tr></table>
<p><b>Where the metaphor stops.</b> Two things have no counterpart on the toy shelf: the <b>angular budget</b> $m^2\ll X$ (step 6) and the <b>positions</b> of the columns (step 8). And in the paper the formula is not applied to one table but to a chosen block of many copies of it (<a class="lk" data-go="thm-activation">Thm 11.2</a>).</p>`,
    py: PYH + String.raw`import itertools, random
# shelf 2: ANY 6 distinct integers; the forced number of differences divisible by p
def forced(k, p): return sum((k//p + (r < k % p))*(k//p + (r < k % p) - 1)//2 for r in range(p))
print('forced (p=2,3,5):', [forced(6, p) for p in (2, 3, 5)])
for _ in range(3):
    y = random.sample(range(-500, 500), 6)
    d = [b - a for a, b in itertools.combinations(y, 2)]
    print(y, [sum(x % p == 0 for x in d) for p in (2, 3, 5)])
# shelf 3 with one cell: sum v_p log p = log|n|
n = 252
print(sum(e*math.log(p) for p, e in sp.factorint(n).items()), math.log(n))` },

  { id: 'q3-why-half', ch: 'ce', kind: 'concept', title: '6 · Key question: why exactly ½?', sec: '§6.11 (retold)', demo: 'shelfHalf',
    deps: ['e-breakeven', 'eq-half', 'con-three', 'eq-bomb'],
    idea: String.raw`$m$ cannot be as large as we like. It must be <b>large enough</b> for the surplus to show, $m\gg X^{1-\beta}$, and <b>small enough</b> to respect a second, separate limit, $m^2\ll X$. Both are possible exactly when $\beta>\frac12$.`,
    why: 'It explains where the critical line comes from in this proof: a gain that grows like m, a cost that grows like m², a budget X.',
    analogy: 'A weight limit on the truck, not on the shelf: the accounts of step 5 balance, but you can only load so much.',
    body: String.raw`<p><b>Lower limit on $m$.</b> Each tag carries a relative surplus $X^{\beta-1}$; $m$ of them give $m\,X^{\beta-1}$, which must beat a small threshold $m^\xi$. So $m$ must be at least about $X^{1-\beta}$.</p>
<p><b>Upper limit on $m$: the angular budget.</b> This is <b>not the length of the shelf</b>. To collect $m$ tags, each of the $m$ factors may carry only about $\frac1m$ of the “momentum”; a source working at such a low frequency weighs about $m$. With $m$ factors: about $m\cdot m=m^2$ per output. That total must stay below $X$, so $m$ is at most about $X^{1/2}$.</p>
<p><b>Example.</b> $X=10^{12}$. If $\beta=0.7$, $m$ must lie between $10^{3.6}\approx4000$ and $10^6$: plenty of room. If $\beta=0.5$, it must be above $10^6$ and below $10^6$: no room.</p>
<p><b>Why that settles everything.</b> Zeros come in mirror pairs $\beta$ and $1-\beta$, by Riemann’s <a class="lk" data-go="ba-functional">functional equation</a>. Excluding every zero with $\beta>\frac12$ also excludes those with $\beta<\frac12$: all of them lie on $\Re s=\frac12$.</p>
<p><b>Same pattern in the model proof.</b> In Bombieri’s argument for curves, multiplicity $r$ comes with $r\cdot r=Q$, and the error in the count is about $\sqrt Q$. Eto stresses that this is an analogy of type: it does not show that every method must pay a quadratic cost.</p>` },

  { id: 'q2-why-tensors', ch: 'ce', kind: 'concept', title: '7 · Key question: why tensors? The table and its rank', sec: '§4.1–4.2 (retold)',
    deps: ['e-breakeven', 'thm-bomb-nonzero', 'con-rank', 'ex-41'],
    idea: 'Here a tensor is a table of zeros and ones that says “this goes with that”. Its rank counts how many different things the table can tell apart. We need it because the accounts of step 5 are worthless if the object is empty: rank measures how far from empty it is.',
    why: 'The repetition comes from Frobenius, not from tensors. Tensors are there to measure that something real is being repeated.',
    analogy: 'A database table: the rank of a column is SELECT COUNT(DISTINCT …).',
    body: String.raw`<p><b>The trap.</b> The number $0$ is divisible by every prime, any number of times. An “object” that is secretly zero passes every divisibility check and proves nothing. So one must show it is not zero, and here by a <b>measured amount</b>.</p>
<p><b>The table.</b> Each <b>row</b> of the data is a case $i$; each <b>column</b> is something computed from $i$: a digit, a remainder, an output. Example with $q=3$, $i=0,\dots,8$ (printed sideways, cases from left to right):</p>
<table class="mt"><tr><th>case $i$</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr>
<tr><td>$a=i\bmod3$</td><td>0</td><td>1</td><td>2</td><td>0</td><td>1</td><td>2</td><td>0</td><td>1</td><td>2</td></tr>
<tr><td>$b=\lfloor i/3\rfloor$</td><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td><td>1</td><td>2</td><td>2</td><td>2</td></tr>
<tr><td>$c=(a+b)\bmod3$</td><td>0</td><td>1</td><td>2</td><td>1</td><td>2</td><td>0</td><td>2</td><td>0</td><td>1</td></tr></table>
<p><b>Rank = number of different values.</b></p>
<ul><li>Reading only $a$: nine cases, three different values. Rank 3.</li>
<li>Reading $a$ and $b$: nine different pairs. Rank 9, three times as much: $b$ was <b>new</b> information.</li>
<li>Adding $c$ to $a$ and $b$: still nine. Rank 9: $c$ was already known, it tells nothing new.</li>
<li>Adding $c$ to $a$ alone: nine. Here $c$ <b>is</b> new.</li></ul>
<p>The factor by which the rank grows is what we learn from a new column. A factor $q$ means one full new digit: the prototype of the quantity the proof squeezes (step 9).</p>
<p><b>Why “tensor” and not “matrix”.</b> With one axis for the cases and one for the label, this is a matrix and has one rank. If every column gets its <b>own axis</b> there are more than two axes, each with its own size, and no single notion of rank is enough: the paper uses a softer measure, $H$.</p>`,
    py: PYH + String.raw`rows = [(i % 3, i // 3, (i % 3 + i // 3) % 3) for i in range(9)]
def rank(cols):
    labels = sorted({tuple(r[c] for c in cols) for r in rows})
    A = sp.zeros(len(rows), len(labels))
    for i, r in enumerate(rows): A[i, labels.index(tuple(r[c] for c in cols))] = 1
    return A.rank()
print('a:', rank([0]), ' a,b:', rank([0,1]), ' a,b,c:', rank([0,1,2]), ' a,c:', rank([0,2]))` },

  { id: 'e-positions', ch: 'ce', kind: 'concept', title: '8 · Why the columns are placed in the plane', sec: '§4.3–4.5 (retold)', demo: 'width',
    deps: ['q2-why-tensors', 'con-placed', 'eq-copy', 'ex-44'],
    idea: 'In step 7, once a and b are known, their sum is free. But that is true only if they are known in the same place. So every column gets a point of the plane: what sits together can be combined for free, what sits apart cannot. Information becomes geometry.',
    why: 'It lets the construction keep the extra digits independent while their ingredients are being certified: “known separately” becomes a measurable quantity.',
    analogy: 'A distributed database: a join is free on a server that holds both tables; between two servers you must first copy the data.',
    body: String.raw`<p><b>The price list.</b> A label with $N$ values, held at a set of points $S$, is worth
$$W(S)\cdot\log N,$$
where $W(S)$ is <b>half the perimeter</b> of the shape spanned by the points. For two points it is simply their distance.</p>
<p><b>Copying.</b> Copying a label to a new point costs at most what sticks out of that shape. A point <b>inside</b> it is free: from the two ends of a segment, a copy in the middle costs nothing.</p>
<p><b>Two bits kept apart.</b> Put a bit $w$ at $(1,0)$, a bit $z$ at $(0,1)$, and the full label at the origin.</p>
<ul><li>Independent bits: worth $2\log2$.</li><li>Bits forced to be equal, so that the sum $w+z$ is always $0$: worth $(1+\frac1{\sqrt2})\log2$.</li></ul>
<p>The difference, $(1-\frac1{\sqrt2})\log2\approx0.20$, is <b>the information that the two separated bits carry about their sum</b>. It is not a price for computing the sum; it is a quantity that exists only because the bits are in different places.</p>
<p><b>What the proof does with it.</b> It decides where to put things: a copy is free where it does not matter, and it sticks out exactly in the directions where the proof wants to see new information.</p>` },

  { id: 'e-surprise', ch: 'ce', kind: 'concept', title: 'Bridge · e(T): the surprise when you turn the card', sec: '§4.2, §6.4, §6.8–6.9 (retold)', demo: 'surprise',
    deps: ['q2-why-tensors', 'e-breakeven', 'e-positions', 'ex-41', 'def-excess'],
    idea: '$e(T)$ measures a surprise: how much you learn when a card is turned, minus what you already knew, minus what you had paid to know.',
    why: 'It is the number the whole proof squeezes. Arithmetic says the surprise is almost zero, geometry says it is as large as you like.',
    analogy: 'A card game with hints for sale. (The game is this lab’s metaphor; the count behind it is Example 4.1 of the paper.)',
    body: String.raw`<p><b>The game.</b> There is a face-down card with a digit from 0 to 4 (here $q=5$). You have your <b>notes</b>, which say nothing about that card. You may buy a <b>hint</b>. Then the card is <b>turned</b>. The question is one: how much did turning it teach you?</p>
<p><b>Three hands.</b></p>
<ul><li><b>Card already face up.</b> You knew it. Turning it teaches nothing: surprise $0$.</li>
<li><b>Honest hint.</b> The hint says “it is a 3”. You paid for it, and now you know. Turning the card teaches nothing: surprise $0$.</li>
<li><b>Scrambled hint.</b> The dealer secretly draws a number $b$ and tells you only card minus $b$, modulo 5. It costs the same as the honest one, but the card can still be any of the five. Turning it teaches you <b>a whole digit</b>.</li></ul>
<p><b>The count.</b> Count how many cases you can tell apart, that is the rank of step 7. Starting from notes that distinguish 5 cases:</p>
<table class="mt"><tr><th></th><th>notes</th><th>+ hint</th><th>+ card</th><th>surprise</th></tr>
<tr><td>honest</td><td>5</td><td>25</td><td>25</td><td>$\times1$: none</td></tr>
<tr><td>scrambled</td><td>5</td><td>25</td><td>125</td><td>$\times5$: one digit</td></tr></table>
<p>With logarithms, multiplications become sums and we get the definition of the paper (<a class="lk" data-go="def-excess">eq. 9</a>):</p>
$$e(T)=\underbrace{\text{after}}_{J(T^+)}-\underbrace{\text{before}}_{H(T)}-\underbrace{\text{paid}}_{B_{\rm low}}$$
<p>divided by the number of cards. The example is in the paper, without the cards (<a class="lk" data-go="ex-41">Example 4.1</a>).</p>
<p><b>Why buy hints at all?</b> Because in the proof they do a job: they are the remainders modulo $q$ that supply the <b>tags</b> of step 5. They must be there and they must be paid for; that is why their price is subtracted.</p>
<p><b>Why does surprise matter?</b> It is the proof that the object is <b>not empty</b>. A card already face up passes every divisibility check, like the number $0$, and is worth nothing. Surprise greater than zero means: there is really something here.</p>
<p><b>The two players of the final step.</b></p>
<ul><li><b>The cashier (arithmetic).</b> If there is a bad zero, the books already overfill the shelf. There is no room for unpaid surprises: the cashier declares that they are almost zero.</li>
<li><b>The dealer (geometry).</b> Without knowing anything about zeros, he arranges the table so that every card keeps some surprise. The real cards carry not one hidden digit but $A$ of them. Each is well hidden only from a thin range of directions, between about 63° and 72°, so what is left of its surprise is a crumb: about $0.0003$ of a digit. But $A$ grows without limit, and so does the sum of the crumbs on every single card.</li></ul>
<p>Same table, same cards: the cashier says “almost nothing”, the dealer “as much as you like”. That is the next step.</p>
<p><b>Where the metaphor stops.</b> In the paper nobody plays and nothing is random: cases are counted. Rank is replaced by two softer measures, $H$ before and $J$ after, where $J$ sees only remainders modulo $q$. And “hidden from some directions” is the geometry of step 8 (<a class="lk" data-go="eq-aperture">the aperture</a>).</p>`,
    py: PYH + String.raw`q = 5
rows = [(u, v, b) for u in range(q) for v in range(q) for b in range(q)]   # notes u, card v, secret number b
def cases(f): return len({f(*r) for r in rows})
for name, hint in (('honest', lambda v, b: v), ('scrambled', lambda v, b: (v - b) % q)):
    before = cases(lambda u, v, b: u); paid = cases(lambda u, v, b: (u, hint(v, b))); after = cases(lambda u, v, b: (u, hint(v, b), v))
    print(name, before, paid, after, ' surprise in digits:', round(math.log(after / paid, q), 6))
delta = (3/math.sqrt(10) - 2/math.sqrt(5)) / 2
print('crumb per hidden digit:', delta/100, ' directions:', math.degrees(math.atan(2)), math.degrees(math.atan(3)))` },

  { id: 'e-squeeze', ch: 'ce', kind: 'concept', title: '9 · The squeeze: one number, two incompatible answers', sec: '§6.4–6.11 (retold)', demo: 'roadmap',
    deps: ['q1-zero-primes', 'q3-why-half', 'e-surprise', 'thm-upper', 'thm-lower', 'thm-contra'],
    idea: String.raw`Everything meets in one number, $e(T)$: the surprise of the turned card, that is the new information per output that nobody has paid for. Arithmetic, using the bad zero, says it is almost zero. Geometry, without ever looking at primes, builds a case where it is large. So the bad zero cannot exist.`,
    why: 'This is the architecture of the whole paper. If you can tell it aloud, you have understood the proof’s plan.',
    analogy: 'Two independent audits of the same account: one says “nothing missing”, the other finds the money. The assumption behind the first audit was false.',
    body: String.raw`<p><b>What $e(T)$ is.</b> The outputs have $m$ ordinary digits and $A$ extra ones. $e(T)$ measures the information modulo $q$ in the exact outputs, beyond what the table already contained and what has been paid for. In the game: each output is a card, and its $A$ extra digits are what is hidden on it.</p>
<p><b>From above: the cashier (uses the bad zero).</b> By step 5 the savings exceed the size of the ordinary digits by $m^\xi$. That surplus leaves no room for the extra digits to carry unpaid information:
$$e(T)\le\text{something that tends to }0 .$$</p>
<p><b>From below: the dealer (never uses the zero).</b> A construction in the plane keeps the extra digits invisible in a narrow cone of directions; a final copy reveals them there. Each extra digit gains at least a fixed $c_0>0$:
$$e(T)\ge c_0A-\text{(smaller terms)}.$$
And the number of extra digits, $A=\lfloor\sqrt{\log m}\rfloor$, grows without limit.</p>
<p><b>Contradiction.</b> A number cannot tend to $0$ and grow without limit. The lower bound is unconditional, so the assumption used in the upper one is false: there is no zero with $\beta>\frac12$.</p>
<p><b>A sanity check.</b> If all zeros are on the line there is no surplus, the bound from above disappears, and nothing contradicts anything. Good: the argument attacks only bad zeros.</p>
<p>In the map, the left column is the bound from above, the right column the one from below. The full version starts by retelling this plan in seven steps, with links to the details. It also explains the <b>extended</b> hypothesis, the one the paper proves (<a class="lk" data-go="ext-ladder">the ladder</a>); here we followed the case of ζ.</p>` },
];

export const EASY_IT: Record<string, { t: string; i: string; w: string; a: string; b: string }> = {
  'q0-shelf': { t: '1 · L’obiettivo e lo scaffale (parti da qui)',
    i: 'Vogliamo sapere quanti primi possono stare in una fascia di numeri. Il trucco: costruire apposta un numero che tutti quei primi devono dividere e di cui conosciamo la grandezza. Il numero è uno scaffale di lunghezza nota; ogni primo è un libro spesso log p; tutti i libri devono starci.',
    w: 'Tutta la prova è questo bilancio, reso sempre più preciso: quello che la divisibilità “occupa” non può superare la grandezza disponibile.',
    a: 'Uno scaffale: lunghezza fissa, libri di spessore diverso. Se i libri non ci stanno, qualche ipotesi era falsa. (Lo scaffale è una metafora di questo laboratorio, non del paper; il principio del bilancio è di Chebyshev.)',
    b: String.raw`<p><b>Obiettivo.</b> Quanti primi ci sono da $N+1$ a $2N$?</p>
<p><b>Strumento.</b> Si prende $M=\binom{2N}{N}=\dfrac{(N+1)(N+2)\cdots(2N)}{N!}$. Il numeratore contiene esattamente i numeri della fascia, quindi ogni primo della fascia c’è. Il denominatore ha solo numeri fino a $N$, quindi non li può cancellare.</p>
<p><b>Lunghezza dello scaffale.</b> $M$ conta una parte dei $4^N$ sottoinsiemi di $2N$ oggetti, quindi $M\le4^N$: lo scaffale è lungo $N\log4$. Ogni primo della fascia è un libro spesso $\log p$, e devono starci tutti.</p>
<p><b>Esempio.</b> Fascia $6..10$: $M=\binom{10}{5}=\frac{6\cdot7\cdot8\cdot9\cdot10}{120}=252=2^2\cdot3^2\cdot7$. L’unico primo della fascia è $7$, e c’è.</p>
<p><b>Un libro di troppo.</b> Se RH fosse falsa, da qualche parte ci sarebbero un po’ troppi primi: un libro in più, sottilissimo. Su questo scaffale nessuno se ne accorgerebbe. I primi della fascia ne riempiono solo circa il 72% per $N$ grande; il resto sono primi più piccoli e spazio libero. (Seconda scheda della demo.)</p>
<p><b>Cosa cambia nella prova vera.</b> Il paper non usa questo scaffale. Conta i primi vicino a un $X$ grande, ciascuno con peso $d_p\log p$ dove $d_p=\frac{p-1}{p^2}\approx\frac1p$, e costruisce un oggetto molto più ricco. Il principio resta lo stesso: risparmi nei primi $\le$ taglia. Dopo il passo 5 una scheda ponte li confronta pezzo per pezzo.</p>
<p><b>Storia.</b> L’idea del bilancio è di Chebyshev: nella sua memoria sui numeri primi (presentata nel 1850, pubblicata nel 1852) la usò per dimostrare la congettura di Bertrand del 1845, cioè che tra $n$ e $2n$ c’è sempre un primo. Lui usava una combinazione di fattoriali più elaborata; la versione semplice con $\binom{2N}{N}$ l’ha resa celebre Erdős nel 1932. (<a class="lk" data-go="ba-chebyshev">Di più nel dizionario</a>.)</p>` },
  'e-zeta': { t: '2 · Da dove viene ζ: gli stessi libri, chiusi in una funzione',
    i: String.raw`$\zeta(s)=1+\frac1{2^s}+\frac1{3^s}+\cdots$ è una somma su <b>tutti</b> gli interi, ma si può scrivere anche come prodotto sui <b>soli primi</b>. Contiene quindi esattamente l’informazione “quali numeri sono primi”, e i suoi zeri la restituiscono.`,
    w: 'È il ponte tra lo scaffale (i primi e il loro spessore log p) e l’ipotesi di Riemann (dove stanno gli zeri di ζ).',
    a: 'Un brano e il suo spettro: i primi sono il brano, gli zeri di ζ sono le note di cui è fatto. Stessa informazione, due descrizioni.',
    b: String.raw`<p><b>Passo 1: somma = prodotto.</b> Ogni intero è un prodotto di primi in un solo modo. Quindi, svolgendo
$$\begin{gathered}\bigl(1+\tfrac1{2^s}+\tfrac1{4^s}+\cdots\bigr)\\ \times\bigl(1+\tfrac1{3^s}+\tfrac1{9^s}+\cdots\bigr)\\ \times\bigl(1+\tfrac1{5^s}+\cdots\bigr)\times\cdots\end{gathered}$$
ogni intero compare una volta sola. Per esempio $\frac1{12^s}$ viene da $\frac1{4^s}\cdot\frac1{3^s}$, e da nessun’altra parte. Il risultato è $\zeta(s)$ (per $\Re s>1$).</p>
<p><b>Passo 2: compaiono i libri.</b> Il logaritmo trasforma il prodotto in somma, ma lì dentro non c’è ancora nessun $\log p$. Compare con la derivata: derivando $p^{-s}$ rispetto a $s$ scende un $-\log p$. Il risultato è
$$-\frac{\zeta'(s)}{\zeta(s)}=\sum_n\frac{\Lambda(n)}{n^s}.$$
Qui $\Lambda(n)=\log p$ se $n$ è potenza di un primo $p$, e $0$ altrimenti. Quel $\log p$ è <b>lo stesso spessore dei libri sullo scaffale</b>.</p>
<p><b>Passo 3: i libri in fila.</b> $\psi(x)=\sum_{n\le x}\Lambda(n)$ è lo spessore totale fino a $x$: la funzione di Chebyshev (<a class="lk" data-go="ba-psi">definizione</a>). Fino a 10: i numeri $2,4,8$ danno tre volte $\log2$; $3,9$ danno due volte $\log3$; poi $\log5$ e $\log7$. Totale $\log(8\cdot9\cdot5\cdot7)=\log2520\approx7.83$. Per $x$ grande, $\psi(x)\approx x$.</p>
<p><b>Passo 4: perché contano gli zeri.</b> In $\zeta'/\zeta$ si divide per $\zeta$: dove $\zeta$ vale zero, la frazione esplode. Quei punti decidono l’errore in $\psi(x)\approx x$: ogni zero $\rho$ contribuisce con un termine $x^\rho/\rho$, e nient’altro di quella grandezza lo fa.</p>
<p><b>Un’avvertenza.</b> Gli zeri che ci interessano hanno $0<\Re s<1$, dove la somma qui sopra non converge. Come ζ ci arriva è la prossima scheda.</p>` },
  'e-riemann': { t: 'Ponte · Da Eulero a Riemann: dove vivono gli zeri',
    i: 'La somma di Eulero funziona solo per s maggiore di 1, ma gli zeri stanno tra 0 e 1. Riemann estese la stessa funzione ai numeri complessi: lì gli zeri si vedono, e da loro si ricostruisce ψ.',
    w: 'Tutta la prova parla di zeri che stanno dove la formula di partenza non funziona. Senza questo passaggio gli zeri sembrano spuntare dal nulla.',
    a: 'Una mappa stradale che si ferma al confine: il territorio continua, serve un’altra mappa dello stesso paese.',
    b: String.raw`<p><b>La ζ di Eulero e quella di Riemann sono la stessa funzione.</b> Eulero (1737) la usava con $s$ reale. Riemann (1859) prese $s$ <b>complesso</b>, $s=\sigma+it$, e la estese a tutto il piano tranne il punto $s=1$. Quando si dice “la funzione di Riemann” si intende questa ζ estesa.</p>
<p><b>Il problema.</b> La somma $1+\frac1{2^s}+\frac1{3^s}+\cdots$ dà un numero solo per $\sigma>1$. Lì ζ <b>non è mai zero</b>. Tutti gli zeri che ci interessano stanno nella striscia $0\lt\sigma\lt1$, proprio dove la somma non funziona.</p>
<p><b>Come si entra: segni alterni.</b> Si toglie due volte ogni termine pari:
$$1-\tfrac1{2^s}+\tfrac1{3^s}-\tfrac1{4^s}+\cdots=\Bigl(1-\tfrac2{2^s}\Bigr)\zeta(s) .$$
Il lato sinistro converge per ogni $\sigma>0$. Quindi si può dividere e <b>ottenere ζ dentro la striscia</b>:
$$\zeta(s)=\frac{1-\frac1{2^s}+\frac1{3^s}-\cdots}{1-2^{1-s}} .$$
Dove la vecchia somma funziona le due coincidono; e un’estensione di questo tipo si può fare in un solo modo (<a class="lk" data-go="ba-analytic">prolungamento analitico</a>).</p>
<p><b>Un esempio.</b> In $s=\frac12$ la somma semplice $1+\frac1{\sqrt2}+\frac1{\sqrt3}+\cdots$ cresce senza limite. Quella alterna dà $0.6049$; dividendo per $1-\sqrt2=-0.4142$ si ottiene $\zeta(\tfrac12)=-1.4604$.</p>
<p><b>Dove stanno gli zeri.</b></p>
<ul><li><b>Quelli banali:</b> $-2,-4,-6,\dots$ Si conoscono e non danno fastidio.</li>
<li><b>Gli altri:</b> tutti nella striscia. <b>Nessuna formula li elenca</b>: si trovano calcolando. Il primo è $\frac12+14.1347\,i$, poi $\frac12+21.022\,i$, $\frac12+25.011\,i$. Ne sono stati controllati più di diecimila miliardi, tutti sulla retta $\frac12$. Controllare non è dimostrare.</li></ul>
<p><b>Lo specchio.</b> Riemann trovò anche una simmetria tra $s$ e $1-s$ (<a class="lk" data-go="ba-functional">equazione funzionale</a>). Quindi se $\beta+i\gamma$ è uno zero, ce n’è uno anche in $1-\beta+i\gamma$, alla stessa altezza dall’altra parte di $\frac12$. Uno zero sotto $\frac12$ ha sempre un gemello sopra: basta escludere quelli sopra.</p>
<p><b>Da ζ si torna a ψ: l’interruttore.</b> $-\zeta'/\zeta$ contiene i libri di <b>tutti</b> i primi; $\psi(x)$ vuole solo quelli fino a $x$. Un integrale trovato da Perron fa da interruttore: vale $1$ per i termini con $n\lt x$ e $0$ per quelli con $n>x$ (<a class="lk" data-go="ba-perron">formula di Perron</a>). Nel calcolarlo contano solo i punti dove $-\zeta'/\zeta$ esplode:</p>
<ul><li>in $s=1$, dove ζ è infinita: dà $x$;</li><li>in ogni zero $\rho$: dà l’onda $-x^\rho/\rho$.</li></ul>
<p>Quindi $\psi(x)=x-\sum_\rho x^\rho/\rho+\text{(piccolo)}$: termine principale meno le onde. Il prossimo passo ne guarda una.</p>
<p><b>Nella demo.</b> La curva è la grandezza di ζ lungo una retta verticale. Con $\sigma=0.5$ tocca lo zero a $14.13$, $21.02$, $25.01$… Sposta $\sigma$: non lo tocca più.</p>` },
  'q1-zero-primes': { t: '3 · Domanda chiave: perché uno zero cattivo darebbe troppi primi?',
    i: String.raw`I conteggi dei primi sono “termine principale + onde”, un’onda per ogni zero. Uno zero con parte reale $\beta$ produce un’onda la cui altezza cresce come $x^\beta$. Se $\beta>\frac12$ quell’onda prima o poi supera il normale rumore $\sqrt x$; guardando nelle finestre giuste la si coglie mentre spinge il conteggio <b>verso l’alto</b>.`,
    w: 'È l’unico punto in cui lo zero ipotetico entra nella prova. Tutto il resto trasforma questo piccolo surplus in una contraddizione.',
    a: 'Tante note suonate insieme, una delle quali aumenta di volume più in fretta delle altre: abbastanza avanti, è quella che senti. Conta come cresce il volume, non se la nota è alta o bassa.',
    b: String.raw`<p><b>La formula.</b> La formula esplicita di Riemann dice
$$\psi(x)-x=-\sum_\rho\frac{x^\rho}{\rho}+\text{(piccolo)} .$$
Uno zero $\rho=\beta+i\gamma$ e il suo speculare $\beta-i\gamma$ danno insieme un’oscillazione alta circa $2x^\beta/|\rho|$.</p>
<p><b>Un numero.</b> Prendi $x=10^{12}$ e $\gamma\approx14$. Con $\beta=0.5$ l’onda è alta circa $1.4\cdot10^5$; con $\beta=0.7$ circa $3.5\cdot10^7$: la stessa onda, 250 volte più alta.</p>
<p><b>Perché “troppi” e non “troppo pochi”?</b> Un’onda sale e scende. La prova liscia e <i>sceglie</i> le finestre in cui spinge verso l’alto. Le basta quel surplus unilaterale: nel paper, $S(X,s;E)\ge\log q+m^{-1+\xi}$, dove $\log q$ è il valore normale.</p>
<p><b>Quanto è grande il surplus?</b> Rispetto al termine principale, circa $X^{\beta-1}$: minuscolo. Con $X=10^{12}$ e $\beta=0.7$ sono circa $2.5$ parti su diecimila. Va amplificato: prossimo passo.</p>
<p><b>Provalo.</b> Nella demo attiva “inject off-line pair” e muovi $\beta$. In questo intervallo corto l’onda esce dalla fascia $\pm\sqrt x$ solo da circa $\beta=0.67$, per via del fattore $2/|\rho|$; con $x$ più grande basta un $\beta$ più piccolo, e al limite qualunque $\beta>\frac12$.</p>` },
  'e-power': { t: '4 · Perché ripetere e basta non funziona',
    i: String.raw`Per rendere visibile il libro sottile vogliamo contarlo $m$ volte. L’idea ovvia, sostituire $M$ con $M^m$, ingrandisce <b>tutto</b> di $m$ volte: i libri, lo scaffale e anche lo spazio libero che nasconde il libro in più. È uno zoom.`,
    w: 'Dice cosa deve fare la prova vera: moltiplicare per m il surplus senza moltiplicare per m lo spazio libero.',
    a: 'Ingrandire una foto sfocata: più pixel, nessun dettaglio nuovo.',
    b: String.raw`<p>$\log(M^m)=m\log M$. In $252^2=63504=2^4\cdot3^4\cdot7^2$ il libro “7” compare due volte, ma lo scaffale è lungo il doppio.</p>
<p>Scriviamo una riga di conti: i libri occupano $(\text{parte principale})+(\text{surplus})$ e lo scaffale misura $(\text{parte principale})+(\text{margine})$. Per avere una contraddizione serve surplus $>$ margine.</p>
<ul><li><b>Con la potenza:</b> $m\cdot\text{surplus}$ contro $m\cdot\text{margine}$. Lo stesso confronto di prima.</li>
<li><b>Quello che serve:</b> $m\cdot\text{surplus}$ contro un margine che <b>non cresce con $m$</b>. Allora un $m$ abbastanza grande vince sempre, per quanto sottile sia il libro.</li></ul>` },
  'e-breakeven': { t: '5 · Frobenius e il pareggio',
    i: String.raw`Modulo un primo $q$, elevare un numero alla $q$ restituisce il numero stesso. Un valore si può quindi scrivere come potenza $m$-esima <b>senza cambiarne l’ultima cifra</b>, e certificare $m$ volte. Libri e scaffale crescono allora della stessa quantità principale, che si cancella; resta solo il surplus, moltiplicato per $m$.`,
    w: 'È l’amplificazione: guadagno contato m volte, costo fisso pagato una volta sola.',
    a: 'Un orologio con q ore in cui “alla q” è un giro completo: la lancetta è di nuovo dov’era, ma il giro è stato fatto.',
    b: String.raw`<p><b>L’orologio.</b> Con $q=5$: $2^5=32$, che a fine giro è di nuovo sul $2$ ($32=6\cdot5+2$). Ripetendo, anche $2^{25}\equiv2$. In generale $b^m\equiv b\pmod q$ ogni volta che $m$ è una potenza di $q$.</p>
<p><b>Due primi diversi, due mestieri diversi.</b> I primi $p$ vicino a $X$ sono quelli che contiamo. Il primo $q$ è un solo primo ausiliario, fissato una volta per tutte: serve solo a ripetere. Né ζ né ψ ne parlano: lo sceglie chi costruisce l’oggetto (<a class="lk" data-go="ext-two-q">da dove viene q</a>).</p>
<p><b>I conti, per ogni uscita.</b> Un’uscita è un intero con $m$ cifre ordinarie in base $q$, più qualche cifra extra.</p>
<ul><li><b>Scaffale (taglia):</b> $m$ cifre, ognuna vale $\log q$, più le cifre extra: $m\log q+(\text{margine})$.</li>
<li><b>Libri (risparmi):</b> $m$ certificati, chiamati <b>tag</b>. La finestra dei primi è scelta in modo che ogni tag risparmi normalmente esattamente una cifra, $\log q$; lo zero cattivo aggiunge un pochino: $m\log q+m\cdot(\text{surplus})$.</li></ul>
<p><b>Pareggio.</b> I due $m\log q$ si cancellano <b>esattamente</b>. Quindi lo scaffale cresce, e tanto quanto i libri: ciò che conta è che il margine non venga moltiplicato per $m$. Resta $m\cdot\text{surplus}\approx m^\xi$ contro $A\log q$ più un termine di entropia, molto più piccoli per $m$ grande.</p>
<p><b>Cosa c’è di nascosto.</b> Scrivere $b^m$ non basta: un solo fattore potrebbe fare tutto il lavoro e incassare un tag solo. Fare in modo che ognuno degli $m$ fattori si guadagni davvero il suo è la parte difficile della costruzione (filtri di pendenza, riflessione, orologio angolare).</p>` },
  'e-bridge': { t: 'Ponte · Dallo scaffale giocattolo all’oggetto del paper',
    i: 'Lo scaffale giocattolo è un numero; lo scaffale del paper è una tabella di numeri. Con una tabella di una sola casella la formula del paper diventa esattamente il giocattolo. Quindi la metafora non viene abbandonata: cresce.',
    w: 'È il collegamento di tracciabilità tra la metafora e gli oggetti formali: ogni pezzo dello scaffale ha il suo corrispondente nel paper, con il link.',
    a: 'Un test unitario e il sistema completo: stesso requisito, verificato prima sull’ingresso più piccolo.',
    b: String.raw`<p><b>Perché fidarsi dello scaffale?</b> Perché non è solo un’immagine: è il caso più piccolo del teorema del paper. La strada passa per tre scaffali.</p>
<p><b>Scaffale 1: un numero.</b> $n=\binom{2N}{N}$. Ogni primo della fascia lo divide una volta e occupa $\log p$.</p>
<p><b>Scaffale 2: tante differenze.</b> Prendi 6 interi diversi <i>qualsiasi</i> e moltiplica le loro 15 differenze. Due numeri con lo stesso resto modulo $p$ hanno differenza divisibile per $p$. Con 6 numeri e solo 3 resti, almeno 3 delle 15 differenze sono divisibili per 3; almeno 6 sono pari; almeno 1 è divisibile per 5. Quindi ogni primo c’è, qualunque numero tu abbia scelto, con una quota di circa $\frac1p$ delle differenze. <b>È da qui che viene il peso $\frac{\log p}p$</b>, al posto di $\log p$. (È il primo esempio del paper, <a class="lk" data-go="eq-vander">eq. 2</a>.)</p>
<p><b>Scaffale 3: una tabella.</b> Al posto di un numero $n$, una tabella $T$ piena di numeri. La formula del paper (<a class="lk" data-go="thm-pf">Thm 5.3</a>) dice
$$\sum_p\bigl(H(T)-B_p(T)\bigr)\le\log\|T\| .$$
Se la tabella ha <b>una sola casella</b> con dentro $n$, allora $H=0$, $B_p=-v_p\log p$, $\|T\|=|n|$, e la formula diventa
$$\sum_p v_p\log p\le\log|n| ,$$
cioè esattamente lo scaffale del passo 1. L’oggetto del paper è lo stesso scaffale con più di una casella.</p>
<p><b>Pezzo per pezzo.</b></p>
<table class="mt"><tr><th>Pezzo</th><th>Scaffale giocattolo</th><th>Nel paper</th></tr>
<tr><td>Dove si conta</td><td>primi da $N+1$ a $2N$</td><td>primi vicino a un $X$ grande, in una finestra scelta. $X$ fa la parte di $N$: è un <b>luogo</b>, non la lunghezza dello scaffale (<a class="lk" data-go="eq-excess">eq. 7–8</a>)</td></tr>
<tr><td>Spessore di un libro</td><td>$\log p$</td><td>$d_p\log p$, con $d_p=\frac1p-\frac1{p^2}$ (<a class="lk" data-go="thm-dwork">§6.6</a>)</td></tr>
<tr><td>Tutti i libri</td><td>$\sum\log p$</td><td>$S=\sum d_p\log p$, normalmente $\log q$: una cifra</td></tr>
<tr><td>Lunghezza dello scaffale</td><td>$\log\binom{2N}{N}\le N\log4$</td><td>$m\log q$ più qualcosina: la taglia di un’uscita con $m$ cifre (<a class="lk" data-go="con-ledger">§6.5</a>)</td></tr>
<tr><td>Un libro di troppo</td><td>un libro in più, sottile</td><td>$S\ge\log q+m^{-1+\xi}$ (<a class="lk" data-go="eq-excess">eq. 7–8</a>)</td></tr>
<tr><td>Contarlo $m$ volte</td><td>$M^m$: inutile</td><td>$m$ tag, grazie a Frobenius (<a class="lk" data-go="con-tagtest">§6.6</a>)</td></tr>
<tr><td>“I libri devono starci”</td><td>$\sum v_p\log p\le\log|n|$</td><td>la formula del prodotto tensoriale (<a class="lk" data-go="thm-pf">Thm 5.3</a>)</td></tr>
<tr><td>Lo scaffale esiste davvero</td><td>ovvio: $M\ne0$</td><td>la parte difficile: va misurato, con $e(T)$ (<a class="lk" data-go="def-excess">eq. 9</a>)</td></tr></table>
<p><b>Dove la metafora si ferma.</b> Due cose non hanno un corrispondente sullo scaffale giocattolo: il <b>budget angolare</b> $m^2\ll X$ (passo 6) e le <b>posizioni</b> delle colonne (passo 8). E nel paper la formula non si applica a una tabella sola, ma a un blocco scelto di tante sue copie (<a class="lk" data-go="thm-activation">Thm 11.2</a>).</p>` },
  'q3-why-half': { t: '6 · Domanda chiave: perché proprio ½?',
    i: String.raw`$m$ non può essere grande a piacere. Deve essere <b>abbastanza grande</b> da far emergere il surplus, $m\gg X^{1-\beta}$, e <b>abbastanza piccolo</b> da rispettare un secondo limite, separato, $m^2\ll X$. Le due cose sono possibili insieme esattamente quando $\beta>\frac12$.`,
    w: 'Spiega da dove viene la retta critica in questa prova: un guadagno che cresce come m, un costo che cresce come m², un budget X.',
    a: 'Un limite di peso sul camion, non sullo scaffale: i conti del passo 5 tornano, ma si può caricare solo fino a un certo punto.',
    b: String.raw`<p><b>Limite inferiore per $m$.</b> Ogni tag porta un surplus relativo $X^{\beta-1}$; $m$ tag danno $m\,X^{\beta-1}$, che deve battere una piccola soglia $m^\xi$. Quindi $m$ deve essere almeno circa $X^{1-\beta}$.</p>
<p><b>Limite superiore per $m$: il budget angolare.</b> <b>Non è la lunghezza dello scaffale.</b> Per raccogliere $m$ tag, ognuno degli $m$ fattori può portare solo circa $\frac1m$ del “momento”; una sorgente che lavora a frequenza così bassa pesa circa $m$. Con $m$ fattori: circa $m\cdot m=m^2$ per uscita. Quel totale deve restare sotto $X$, quindi $m$ è al massimo circa $X^{1/2}$.</p>
<p><b>Esempio.</b> $X=10^{12}$. Se $\beta=0.7$, $m$ deve stare tra $10^{3.6}\approx4000$ e $10^6$: c’è molto spazio. Se $\beta=0.5$, deve stare sopra $10^6$ e sotto $10^6$: non c’è spazio.</p>
<p><b>Perché questo chiude la questione.</b> Gli zeri vengono a coppie speculari $\beta$ e $1-\beta$, per l’<a class="lk" data-go="ba-functional">equazione funzionale</a> di Riemann. Escludere ogni zero con $\beta>\frac12$ esclude anche quelli con $\beta<\frac12$: stanno tutti su $\Re s=\frac12$.</p>
<p><b>Stesso schema nella prova modello.</b> Nell’argomento di Bombieri per le curve, la molteplicità $r$ viene con $r\cdot r=Q$, e l’errore nel conteggio è circa $\sqrt Q$. Eto sottolinea che è un’analogia di tipo: non dimostra che ogni metodo debba pagare un costo quadratico.</p>` },
  'q2-why-tensors': { t: '7 · Domanda chiave: perché i tensori? La tabella e il suo rango',
    i: 'Qui un tensore è una tabella di zeri e uni che dice “questo va con quello”. Il suo rango conta quante cose diverse la tabella sa distinguere. Serve perché i conti del passo 5 non valgono niente se l’oggetto è vuoto: il rango misura quanto è lontano dall’essere vuoto.',
    w: 'La ripetizione viene da Frobenius, non dai tensori. I tensori servono a misurare che si stia ripetendo qualcosa di reale.',
    a: 'Una tabella di database: il rango di una colonna è SELECT COUNT(DISTINCT …).',
    b: String.raw`<p><b>La trappola.</b> Il numero $0$ è divisibile per ogni primo, quante volte vuoi. Un “oggetto” che di nascosto è zero supera ogni controllo di divisibilità e non dimostra niente. Bisogna quindi mostrare che non è zero, e qui <b>di quanto</b> non lo è.</p>
<p><b>La tabella.</b> Ogni <b>riga</b> dei dati è un caso $i$; ogni <b>colonna</b> è qualcosa che si calcola da $i$: una cifra, un resto, un’uscita. Esempio con $q=3$, $i=0,\dots,8$ (stampata di lato, con i casi da sinistra a destra):</p>
<table class="mt"><tr><th>caso $i$</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr>
<tr><td>$a=i\bmod3$</td><td>0</td><td>1</td><td>2</td><td>0</td><td>1</td><td>2</td><td>0</td><td>1</td><td>2</td></tr>
<tr><td>$b=\lfloor i/3\rfloor$</td><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td><td>1</td><td>2</td><td>2</td><td>2</td></tr>
<tr><td>$c=(a+b)\bmod3$</td><td>0</td><td>1</td><td>2</td><td>1</td><td>2</td><td>0</td><td>2</td><td>0</td><td>1</td></tr></table>
<p><b>Rango = numero di valori diversi.</b></p>
<ul><li>Leggendo solo $a$: nove casi, tre valori diversi. Rango 3.</li>
<li>Leggendo $a$ e $b$: nove coppie diverse. Rango 9, il triplo: $b$ era informazione <b>nuova</b>.</li>
<li>Aggiungendo $c$ ad $a$ e $b$: ancora nove. Rango 9: $c$ si sapeva già, non dice niente di nuovo.</li>
<li>Aggiungendo $c$ alla sola $a$: nove. Qui $c$ <b>è</b> nuova.</li></ul>
<p>Il fattore di cui cresce il rango è quello che impariamo da una colonna in più. Un fattore $q$ vuol dire una cifra nuova intera: è il prototipo della quantità che la prova stringe (passo 9).</p>
<p><b>Perché “tensore” e non “matrice”.</b> Con un asse per i casi e uno per l’etichetta è una matrice, e ha un solo rango. Se ogni colonna ha un <b>asse suo</b>, gli assi sono più di due, ognuno con la propria dimensione, e un’unica nozione di rango non basta: il paper usa una misura più morbida, $H$.</p>` },
  'e-positions': { t: '8 · Perché le colonne stanno nel piano',
    i: 'Nel passo 7, noti a e b, la loro somma è gratis. Ma questo vale solo se sono noti nello stesso posto. Per questo ogni colonna riceve un punto del piano: quello che sta insieme si combina gratis, quello che sta separato no. L’informazione diventa geometria.',
    w: 'Permette alla costruzione di tenere indipendenti le cifre extra mentre si certificano i loro ingredienti: “noto separatamente” diventa una quantità misurabile.',
    a: 'Un database distribuito: un join è gratis su un server che ha entrambe le tabelle; tra due server bisogna prima copiare i dati.',
    b: String.raw`<p><b>Il listino.</b> Un’etichetta con $N$ valori, tenuta su un insieme di punti $S$, vale
$$W(S)\cdot\log N,$$
dove $W(S)$ è <b>metà del perimetro</b> della figura formata dai punti. Per due punti è semplicemente la loro distanza.</p>
<p><b>Copiare.</b> Copiare un’etichetta in un punto nuovo costa al massimo quanto sporge da quella figura. Un punto <b>interno</b> è gratis: dai due estremi di un segmento, una copia nel mezzo non costa niente.</p>
<p><b>Due bit tenuti separati.</b> Metti un bit $w$ in $(1,0)$, un bit $z$ in $(0,1)$ e l’etichetta completa nell’origine.</p>
<ul><li>Bit indipendenti: valore $2\log2$.</li><li>Bit obbligati a essere uguali, così che la somma $w+z$ sia sempre $0$: valore $(1+\frac1{\sqrt2})\log2$.</li></ul>
<p>La differenza, $(1-\frac1{\sqrt2})\log2\approx0.20$, è <b>l’informazione che i due bit separati portano sulla loro somma</b>. Non è il prezzo per calcolare la somma: è una quantità che esiste solo perché i bit stanno in posti diversi.</p>
<p><b>Cosa ne fa la prova.</b> Decide dove mettere le cose: una copia è gratis dove non interessa, e sporge esattamente nelle direzioni in cui la prova vuole vedere informazione nuova.</p>` },
  'e-surprise': { t: 'Ponte · e(T): la sorpresa quando giri la carta',
    i: '$e(T)$ misura una sorpresa: quanto impari quando una carta viene girata, meno quello che sapevi già, meno quello che avevi pagato per sapere.',
    w: 'È il numero che tutta la prova stringe. L’aritmetica dice che la sorpresa è quasi zero, la geometria che è grande quanto vuoi.',
    a: 'Un gioco di carte con indizi in vendita. (Il gioco è una metafora di questo laboratorio; il conto che c’è dietro è l’Esempio 4.1 del paper.)',
    b: String.raw`<p><b>Il gioco.</b> C’è una carta coperta con una cifra da 0 a 4 (qui $q=5$). Hai i tuoi <b>appunti</b>, che di quella carta non dicono niente. Puoi comprare un <b>indizio</b>. Poi la carta viene <b>girata</b>. La domanda è una sola: quanto ti ha insegnato girarla?</p>
<p><b>Tre mani.</b></p>
<ul><li><b>Carta già scoperta.</b> La sapevi. Girarla non insegna niente: sorpresa $0$.</li>
<li><b>Indizio sincero.</b> L’indizio dice “è un 3”. L’hai pagato, e ora lo sai. Girare la carta non insegna niente: sorpresa $0$.</li>
<li><b>Indizio mescolato.</b> Il mazziere pesca in segreto un numero $b$ e ti dice solo carta meno $b$, modulo 5. Costa quanto quello sincero, ma la carta può ancora essere una qualsiasi delle cinque. Girarla ti insegna <b>una cifra intera</b>.</li></ul>
<p><b>Il conto.</b> Conta quanti casi sai distinguere, cioè il rango del passo 7. Partendo da appunti che distinguono 5 casi:</p>
<table class="mt"><tr><th></th><th>appunti</th><th>+ indizio</th><th>+ carta</th><th>sorpresa</th></tr>
<tr><td>sincero</td><td>5</td><td>25</td><td>25</td><td>$\times1$: nessuna</td></tr>
<tr><td>mescolato</td><td>5</td><td>25</td><td>125</td><td>$\times5$: una cifra</td></tr></table>
<p>Con i logaritmi le moltiplicazioni diventano somme, e si ottiene la definizione del paper (<a class="lk" data-go="def-excess">eq. 9</a>):</p>
$$e(T)=\underbrace{\text{dopo}}_{J(T^+)}-\underbrace{\text{prima}}_{H(T)}-\underbrace{\text{pagato}}_{B_{\rm low}}$$
<p>divisa per il numero di carte. L’esempio è nel paper, senza le carte (<a class="lk" data-go="ex-41">Esempio 4.1</a>).</p>
<p><b>Ma perché comprare indizi?</b> Perché nella prova fanno un lavoro: sono i resti modulo $q$ che forniscono i <b>tag</b> del passo 5. Devono esserci e vanno pagati; per questo il loro prezzo si toglie.</p>
<p><b>Perché conta la sorpresa?</b> È la prova che l’oggetto <b>non è vuoto</b>. Una carta già scoperta supera ogni controllo di divisibilità, come il numero $0$, e non vale niente. Sorpresa maggiore di zero vuol dire: qui c’è davvero qualcosa.</p>
<p><b>I due giocatori del passo finale.</b></p>
<ul><li><b>Il cassiere (aritmetica).</b> Se c’è uno zero cattivo, i libri riempiono già lo scaffale oltre il bordo. Non c’è posto per sorprese non pagate: il cassiere dichiara che sono quasi zero.</li>
<li><b>Il mazziere (geometria).</b> Senza sapere niente di zeri, dispone il tavolo in modo che ogni carta conservi un po’ di sorpresa. Le carte vere non hanno una sola cifra nascosta, ne hanno $A$. Ognuna è nascosta bene solo a chi guarda da una fascia sottile di direzioni, tra circa 63° e 72°, quindi della sua sorpresa resta una briciola: circa $0.0003$ di cifra. Ma $A$ cresce senza limite, e con lui la somma delle briciole su ogni singola carta.</li></ul>
<p>Stesso tavolo, stesse carte: il cassiere dice “quasi niente”, il mazziere “quanto ne vuoi”. È il prossimo passo.</p>
<p><b>Dove la metafora si ferma.</b> Nel paper nessuno gioca e niente è casuale: si contano casi. Al posto del rango ci sono due misure più morbide, $H$ prima e $J$ dopo, e $J$ vede solo i resti modulo $q$. E “nascosta da certe direzioni” è la geometria del passo 8 (<a class="lk" data-go="eq-aperture">l’apertura</a>).</p>` },
  'e-squeeze': { t: '9 · La doppia stretta: un numero, due risposte incompatibili',
    i: String.raw`Tutto si incontra in un numero, $e(T)$: la sorpresa della carta girata, cioè l’informazione nuova per uscita che nessuno ha pagato. L’aritmetica, usando lo zero cattivo, dice che è quasi zero. La geometria, senza mai guardare i primi, costruisce un caso in cui è grande. Quindi lo zero cattivo non può esistere.`,
    w: 'È l’architettura di tutto il paper. Se sai raccontarla a voce, hai capito il piano della prova.',
    a: 'Due revisioni indipendenti dello stesso conto: una dice “non manca niente”, l’altra trova i soldi. L’ipotesi dietro la prima revisione era falsa.',
    b: String.raw`<p><b>Che cos’è $e(T)$.</b> Le uscite hanno $m$ cifre ordinarie e $A$ cifre extra. $e(T)$ misura l’informazione modulo $q$ nelle uscite esatte, oltre a quella che la tabella conteneva già e a quella già pagata. Nel gioco: ogni uscita è una carta, e le sue $A$ cifre extra sono quello che c’è nascosto sopra.</p>
<p><b>Dall’alto: il cassiere (usa lo zero cattivo).</b> Per il passo 5 i risparmi superano la taglia delle cifre ordinarie di $m^\xi$. Quel surplus non lascia posto a informazione non pagata nelle cifre extra:
$$e(T)\le\text{qualcosa che tende a }0 .$$</p>
<p><b>Dal basso: il mazziere (non usa mai lo zero).</b> Una costruzione nel piano tiene le cifre extra invisibili in un cono stretto di direzioni; una copia finale le rivela proprio lì. Ogni cifra extra guadagna almeno un $c_0>0$ fisso:
$$e(T)\ge c_0A-\text{(termini più piccoli)}.$$
E il numero di cifre extra, $A=\lfloor\sqrt{\log m}\rfloor$, cresce senza limite.</p>
<p><b>Contraddizione.</b> Un numero non può tendere a $0$ e insieme crescere senza limite. Il limite dal basso vale sempre, quindi è falsa l’ipotesi usata in quello dall’alto: nessuno zero ha $\beta>\frac12$.</p>
<p><b>Una prova del nove.</b> Se tutti gli zeri stanno sulla retta non c’è surplus, il limite dall’alto sparisce e niente contraddice niente. Bene: l’argomento colpisce solo gli zeri cattivi.</p>
<p>Nella mappa, la colonna sinistra è il limite dall’alto, la destra quello dal basso. La versione completa comincia riraccontando questo piano in sette passi, con i collegamenti ai dettagli. Spiega anche l’ipotesi <b>estesa</b>, quella che il paper dimostra (<a class="lk" data-go="ext-ladder">la scala</a>); qui abbiamo seguito il caso di ζ.</p>` },
};

export const EASY_CH = {
  en: { id: 'ce', title: 'Easy part · one thread in nine steps', goal: 'Read the nine steps in order: goal, ζ, bad zero, why repeating fails, break-even, ½, the table and its rank, positions, the squeeze. Three bridge cards join the pieces: from Euler to Riemann, from the shelf to the paper, and what e(T) is.',
    story: 'This is research-level mathematics: checking the proof line by line needs years of background, and its central theory (arithmetic tensor geometry) is brand new. A realistic goal is to understand its architecture, and these nine steps are that architecture. Each step uses only the ones before it. The full version starts from here and adds the details, chapter by chapter.' },
  it: { t: 'Parte facile · un filo in nove passi', g: 'Leggere i nove passi in ordine: obiettivo, ζ, zero cattivo, perché ripetere non basta, pareggio, ½, la tabella e il rango, posizioni, la doppia stretta. Tre schede ponte uniscono i pezzi: da Eulero a Riemann, dallo scaffale al paper, e che cos’è e(T).',
    s: 'È matematica di livello ricerca: verificare la prova riga per riga richiede anni di preparazione, e la teoria centrale (la geometria aritmetica dei tensori) è nuova di zecca. Un obiettivo realistico è capirne l’architettura, e questi nove passi sono quell’architettura. Ogni passo usa solo i precedenti. La versione completa parte da qui e aggiunge i dettagli, capitolo per capitolo.' },
};
