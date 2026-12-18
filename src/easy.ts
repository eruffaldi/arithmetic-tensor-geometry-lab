// "Easy part": three key questions, bilingual. Placed first in the reading path.
import type { MathNode } from './content';

export const EASY: MathNode[] = [
  { id: 'q0-shelf', ch: 'ce', kind: 'concept', title: 'The bookshelf metaphor (start here)', sec: '§3.1, §3.4, §6.11 (retold)', demo: 'shelf',
    deps: ['eq-cheb', 'rem-lessons', 'thm-bomb-vanish', 'eq-half'],
    idea: 'The goal is the primes in a band from N+1 to 2N; to count them we build, on purpose, a number of known size: a shelf of fixed length; each prime that divides it is a book as thick as log p. All the books must fit. If RH were false there would be one extra book, too thin to see; the whole proof is a way to make that book thicker without lengthening the shelf as much.',
    why: 'One picture for all three key questions: the budget (question 1), the need for a smarter object than powering (question 2), and the price m² that gives ½ (question 3).',
    analogy: 'A bookshelf: fixed length, books of different thickness. Overflow means contradiction.',
    body: String.raw`<ol>
<li><b>The shelf.</b> <i>Goal first:</i> how many primes are there in the band from $N+1$ to $2N$? <i>Then the tool:</i> we build a number on purpose, $M=\binom{2N}{N}=\dfrac{(N+1)(N+2)\cdots(2N)}{N!}$. The numerator is exactly the numbers of the band, so every prime of the band is in it; the denominator $N!$ only has numbers up to $N$, so it cannot cancel them. Dividing by $N!$ “cleans up” the product and gives a number whose size we know: $M\le4^N$, because it counts some of the $2^{2N}=4^N$ subsets of $2N$ objects. So the shelf is $N\log4$ long and each prime of the band is a book of thickness $\log p$ that must fit. The number $M$ is not the goal: it is a ruler of known length, made to measure for the band. Example: band $6..10$, $M=\binom{10}{5}=\frac{6\cdot7\cdot8\cdot9\cdot10}{120}=252=7\cdot36$.</li>
<li><b>One book too many.</b> A zero off the line would add a tiny surplus of primes: an extra book that disappears into the free space at the end of the shelf.</li>
<li><b>Powering is a zoom.</b> Replacing $M$ by $M^m$ multiplies the shelf <i>and</i> every book by $m$. The proportions do not change, the extra book stays invisible.</li>
<li><b>Frobenius.</b> Modulo $q$, raising to the power $q$ is a full turn of the clock: values do not move, so on the counted points the power is free, but every book becomes $m$ times thicker. The price is about $m$ per tag, $m^2$ in all, inside a budget $X$. The extra book overflows only if $X^{1-\beta}\ll m\ll X^{1/2}$: possible exactly when $\beta>\frac12$.</li></ol>
<p>Use the four tabs of the demo below, one per step.</p>` },
  { id: 'q1-zero-primes', ch: 'ce', kind: 'concept', title: 'Key question 1: why would a bad zero give too many primes?', sec: '§3.2, §6.2 (retold)', demo: 'psi',
    deps: ['eq-explicit', 'eq-excess'],
    idea: String.raw`Prime counts are “main term + waves”, one wave per zero. A zero with real part $\beta$ makes a wave of size $x^\beta$. If $\beta>\frac12$, that wave is bigger than the normal $\sqrt x$ noise and, in suitable windows, pushes the count of primes persistently <b>up</b>.`,
    why: 'This is the only place where the hypothetical zero enters the proof. Everything after it turns this small surplus into a contradiction.',
    analogy: 'A signal with a hidden low-frequency component that is too strong: averaged in the right windows, it shows up as a steady bias.',
    body: String.raw`<p><b>In 30 seconds.</b> Riemann’s explicit formula says
$$\psi(x)-x=-\sum_\rho\frac{x^\rho}{\rho}+\text{(tiny)} .$$
Each zero $\rho=\beta+i\gamma$ adds an oscillation of size about $x^\beta/|\rho|$. If every $\beta=\frac12$, the total error is about $\sqrt x$.</p>
<p><b>A number.</b> At $x=10^{12}$: $\sqrt x=10^6$, but $x^{0.7}\approx2.5\cdot10^{8}$. A zero at $\beta=0.7$ would be 250 times louder than the normal noise.</p>
<p><b>Why “too many” and not “too few”?</b> A wave goes up and down. The proof smooths and selects windows (positive dilations, a Gaussian filter, random translates) where the wave pushes up. It only needs that one-sided surplus: in the paper, $S(X,s;E)\ge\log q+m^{-1+\xi}$.</p>
<p><b>Try it:</b> in the demo below, switch on “inject off-line pair” and move $\beta$ above 0.5: the curve leaves the $\pm\sqrt x$ band.</p>` },
  { id: 'q2-why-tensors', ch: 'ce', kind: 'concept', title: 'Key question 2: why tensors, and why put them in the plane?', sec: '§4 (retold)',
    deps: ['eq-cheb', 'rem-lessons', 'con-placed', 'eq-copy'],
    idea: 'An integer can show that primes divide it, but repeating the trick (taking powers) multiplies gain and cost equally. A tensor is a richer object: its rank measures information, and placing its indices in the plane makes “known together” cheaper than “known separately”, so repetition can be made cheaper than the gain.',
    why: 'The surplus from question 1 is tiny; it must be amplified m times. Tensors with positions are the device that makes amplification possible.',
    analogy: 'From a single checksum to a distributed database with a cost model: what matters is which node holds which data, and moving data costs bandwidth.',
    body: String.raw`<ol>
<li><b>Chebyshev’s budget.</b> A nonzero integer $n$ satisfies $\sum_p v_p(n)\log p\le\log|n|$: savings from divisibility cannot exceed size. So an object divisible by many primes limits how many primes there are.</li>
<li><b>The problem.</b> The surplus of primes is tiny; you must count it $m$ times. With $n^m$ both sides of the budget get multiplied by $m$: nothing gained.</li>
<li><b>The fix: a table.</b> A tensor here is not the tensor of physics or neural networks: it is a <b>0/1 table of “this goes with that”</b>, like a database table. Each <b>row</b> is a case $i$ from the range being studied; each <b>column</b> is a function of $i$ (a base-$q$ digit, a residue mod $q$, an output $y$). Every column is an <b>axis</b>, plus one axis for the row: so there are usually more than two axes, each with its own size ($q$ values for a residue, $q^{m+A}$ for an output). Each row lights up <b>exactly one cell</b>, because every column is determined by $i$; all other cells are 0.
<br><i>Example</i> ($q=3$, $i=0..8$): column 1 = $i\bmod3$, column 2 = $\lfloor i/3\rfloor$. Row $i=5$ lights the cell $(5,2,1)$. Nine rows, nine lit cells.
<br>The <b>rank</b> does not count rows: it counts how many different combinations of values actually occur. If a thousand cases land on the same few combinations, the rank is low: little information. Divisibility at each prime becomes a statement about this table. (The picture of a grid of polynomial coefficients is the classical auxiliary-polynomial idea, not the paper’s object.)</li>
<li><b>Positions.</b> Each column (leg) sits at a point of the plane. Operations are free only where data sit together. If $w$ and $z$ are held at the same point, $w+z$ is free; held at different points, it costs. With two bits: together the sum costs $0$, apart it costs $(1-\frac1{\sqrt2})\log2$.</li>
<li><b>Costs become geometry.</b> The cost of a label held on a set of points $S$ is (width of $S$) × (bits); copying to a new point costs only what sticks out of the convex hull. Now the proof can design where things sit so that repetition is cheap except where it wants to charge.</li></ol>` },
  { id: 'q3-why-half', ch: 'ce', kind: 'concept', title: 'Key question 3: why exactly ½?', sec: '§6.11 (retold)', demo: 'half',
    deps: ['eq-half', 'con-three', 'eq-bomb'],
    idea: String.raw`Repeating the surplus $m$ times gains about $m\,X^{\beta-1}$; keeping $m$ repetitions costs about $m^2$, which must fit inside a budget about $X$. Gain wins only if $m\gtrsim X^{1-\beta}$, cost fits only if $m\lesssim X^{1/2}$: both are possible exactly when $\beta>\frac12$.`,
    why: 'It explains why the method proves the critical line and nothing weaker or stronger: linear gain against quadratic cost always lands on the square root.',
    analogy: 'An optimisation with linear benefit and quadratic overhead: the best batch size is √budget.',
    body: String.raw`<p><b>Gain.</b> Each repetition (a “tag”) carries the relative surplus $X^{\beta-1}$; $m$ of them give $m\,X^{\beta-1}$, which must beat a small threshold $m^\xi$. So $m$ must be at least about $X^{1-\beta}$.</p>
<p><b>Cost.</b> To get $m$ tags, each factor must carry about $1/m$ of the “momentum”, which costs about $m$ each: total about $m^2$. That must stay below $X$, so $m$ is at most about $X^{1/2}$.</p>
<p><b>Window.</b> $X^{1-\beta}\ll m\ll X^{1/2}$ is possible iff $1-\beta<\frac12$, i.e. $\beta>\frac12$. The paper takes $m\asymp X^{1/2-\delta}$. In the demo below, move $\beta^*$ down to 0.5 and watch the window close.</p>
<p><b>Why that settles everything.</b> Zeros come in mirror pairs $\beta$ and $1-\beta$ (functional equation). Excluding every zero with $\beta>\frac12$ therefore excludes $\beta<\frac12$ too: all zeros lie on $\Re s=\frac12$.</p>
<p><b>Same pattern in the model proof.</b> In Bombieri’s argument for curves, multiplicity $r$ costs $r\cdot r$ inside a budget $Q$, so $r\approx\sqrt Q$ and the error is $\sqrt Q$.</p>` },
];

export const EASY_IT: Record<string, { t: string; i: string; w: string; a: string; b: string }> = {
  'q0-shelf': { t: 'La metafora dello scaffale (parti da qui)',
    i: 'L’obiettivo sono i primi in una fascia da N+1 a 2N; per contarli si costruisce apposta un numero di grandezza nota: uno scaffale di lunghezza fissa; ogni primo che lo divide è un libro spesso log p. Tutti i libri devono starci. Se RH fosse falsa ci sarebbe un libro in più, troppo sottile per vederlo; tutta la prova è un modo per ingrossare quel libro senza allungare altrettanto lo scaffale.',
    w: 'Un’unica immagine per le tre domande chiave: il budget (domanda 1), la necessità di un oggetto più furbo della potenza (domanda 2) e il prezzo m² che dà ½ (domanda 3).',
    a: 'Uno scaffale: lunghezza fissa, libri di spessore diverso. Se trabocca, è una contraddizione.',
    b: String.raw`<ol>
<li><b>Lo scaffale.</b> <i>Prima l’obiettivo:</i> quanti primi ci sono nella fascia da $N+1$ a $2N$? <i>Poi lo strumento:</i> si costruisce apposta un numero, $M=\binom{2N}{N}=\dfrac{(N+1)(N+2)\cdots(2N)}{N!}$. Il numeratore è esattamente i numeri della fascia, quindi ogni primo della fascia c’è; il denominatore $N!$ ha solo numeri fino a $N$, quindi non li può cancellare. Dividere per $N!$ “ripulisce” il prodotto e dà un numero di cui conosciamo la grandezza: $M\le4^N$, perché conta una parte dei $2^{2N}=4^N$ sottoinsiemi di $2N$ oggetti. Quindi lo scaffale è lungo $N\log4$ e ogni primo della fascia è un libro di spessore $\log p$ che deve starci. Il numero $M$ non è l’obiettivo: è un righello di lunghezza nota, fatto su misura per la fascia. Esempio: fascia $6..10$, $M=\binom{10}{5}=\frac{6\cdot7\cdot8\cdot9\cdot10}{120}=252=7\cdot36$.</li>
<li><b>Un libro di troppo.</b> Uno zero fuori dalla retta aggiungerebbe un piccolissimo surplus di primi: un libro in più che sparisce nello spazio libero in fondo allo scaffale.</li>
<li><b>La potenza è uno zoom.</b> Sostituire $M$ con $M^m$ moltiplica per $m$ lo scaffale <i>e</i> ogni libro. Le proporzioni non cambiano, il libro in più resta invisibile.</li>
<li><b>Frobenius.</b> Modulo $q$, elevare alla $q$ è un giro intero dell’orologio: i valori non si muovono, quindi sui punti contati la potenza è gratis, ma ogni libro diventa $m$ volte più spesso. Il prezzo è circa $m$ per tag, $m^2$ in tutto, dentro un budget $X$. Il libro in più trabocca solo se $X^{1-\beta}\ll m\ll X^{1/2}$: possibile esattamente quando $\beta>\frac12$.</li></ol>
<p>Usa le quattro schede della demo qui sotto, una per passo.</p>` },
  'q1-zero-primes': { t: 'Domanda chiave 1: perché uno zero cattivo darebbe troppi primi?',
    i: String.raw`I conteggi dei primi sono “termine principale + onde”, un’onda per ogni zero. Uno zero con parte reale $\beta$ produce un’onda di ampiezza $x^\beta$. Se $\beta>\frac12$ quell’onda è più grande del normale rumore $\sqrt x$ e, nelle finestre giuste, spinge il conteggio dei primi stabilmente <b>verso l’alto</b>.`,
    w: 'È l’unico punto in cui lo zero ipotetico entra nella prova. Tutto il resto trasforma questo piccolo surplus in una contraddizione.',
    a: 'Un segnale con una componente a bassa frequenza nascosta e troppo forte: mediato nelle finestre giuste, si vede come uno sbilanciamento costante.',
    b: String.raw`<p><b>In 30 secondi.</b> La formula esplicita di Riemann dice
$$\psi(x)-x=-\sum_\rho\frac{x^\rho}{\rho}+\text{(trascurabile)} .$$
Ogni zero $\rho=\beta+i\gamma$ aggiunge un’oscillazione di ampiezza circa $x^\beta/|\rho|$. Se ogni $\beta=\frac12$, l’errore totale è circa $\sqrt x$.</p>
<p><b>Un numero.</b> Per $x=10^{12}$: $\sqrt x=10^6$, ma $x^{0.7}\approx2.5\cdot10^{8}$. Uno zero con $\beta=0.7$ sarebbe 250 volte più forte del rumore normale.</p>
<p><b>Perché “troppi” e non “troppo pochi”?</b> Un’onda sale e scende. La prova liscia e seleziona finestre (dilatazioni positive, un filtro gaussiano, traslazioni casuali) in cui l’onda spinge verso l’alto. Le basta quel surplus unilaterale: nel paper, $S(X,s;E)\ge\log q+m^{-1+\xi}$.</p>
<p><b>Provalo:</b> nella demo qui sotto attiva “inject off-line pair” e porta $\beta$ sopra 0.5: la curva esce dalla fascia $\pm\sqrt x$.</p>` },
  'q2-why-tensors': { t: 'Domanda chiave 2: perché i tensori, e perché metterli nel piano?',
    i: 'Un intero può mostrare che dei primi lo dividono, ma ripetere il trucco (elevare a potenza) moltiplica allo stesso modo guadagno e costo. Un tensore è un oggetto più ricco: il suo rango misura l’informazione, e mettere i suoi indici nel piano rende “noto insieme” più economico di “noto separatamente”, così la ripetizione può costare meno del guadagno.',
    w: 'Il surplus della domanda 1 è minuscolo: va amplificato m volte. I tensori con posizioni sono il dispositivo che rende possibile l’amplificazione.',
    a: 'Da un singolo checksum a un database distribuito con un modello di costo: conta quale nodo tiene quali dati, e spostare dati costa banda.',
    b: String.raw`<ol>
<li><b>Il budget di Chebyshev.</b> Un intero non nullo $n$ soddisfa $\sum_p v_p(n)\log p\le\log|n|$: i risparmi da divisibilità non superano la taglia. Un oggetto divisibile per molti primi limita quanti primi ci sono.</li>
<li><b>Il problema.</b> Il surplus di primi è minuscolo; va contato $m$ volte. Con $n^m$ entrambi i lati del budget si moltiplicano per $m$: nessun guadagno.</li>
<li><b>La soluzione: una tabella.</b> Qui un tensore non è quello della fisica o delle reti neurali: è una <b>tabella di zeri e uni del tipo “questo va con quello”</b>, come una tabella di database. Ogni <b>riga</b> è un caso $i$ preso dall’intervallo che si studia; ogni <b>colonna</b> è una funzione di $i$ (una cifra in base $q$, un resto mod $q$, un’uscita $y$). Ogni colonna è un <b>asse</b>, più un asse per la riga: quindi gli assi sono di solito più di due, ognuno con la sua dimensione ($q$ valori per un resto, $q^{m+A}$ per un’uscita). Ogni riga accende <b>esattamente una casella</b>, perché ogni colonna è determinata da $i$; tutte le altre caselle valgono 0.
<br><i>Esempio</i> ($q=3$, $i=0..8$): colonna 1 = $i\bmod3$, colonna 2 = $\lfloor i/3\rfloor$. La riga $i=5$ accende la casella $(5,2,1)$. Nove righe, nove caselle accese.
<br>Il <b>rango</b> non conta le righe: conta quante combinazioni di valori diverse compaiono davvero. Se mille casi finiscono sulle stesse poche combinazioni, il rango è basso: poca informazione. La divisibilità in ogni primo diventa un’affermazione su questa tabella. (L’immagine della griglia dei coefficienti di un polinomio è l’idea classica dei polinomi ausiliari, non l’oggetto del paper.)</li>
<li><b>Posizioni.</b> Ogni colonna (gamba) sta in un punto del piano. Le operazioni sono gratuite solo dove i dati stanno insieme. Se $w$ e $z$ sono nello stesso punto, $w+z$ è gratis; in punti diversi, costa. Con due bit: insieme la somma costa $0$, separati costa $(1-\frac1{\sqrt2})\log2$.</li>
<li><b>I costi diventano geometria.</b> Il costo di un’etichetta tenuta su un insieme di punti $S$ è (larghezza di $S$) × (bit); copiare in un nuovo punto costa solo ciò che sporge dall’inviluppo convesso. Ora la prova può progettare dove mettere le cose perché la ripetizione costi poco, tranne dove vuole far pagare.</li></ol>` },
  'q3-why-half': { t: 'Domanda chiave 3: perché proprio ½?',
    i: String.raw`Ripetere il surplus $m$ volte guadagna circa $m\,X^{\beta-1}$; mantenere $m$ ripetizioni costa circa $m^2$, che deve stare in un budget circa $X$. Il guadagno vince solo se $m\gtrsim X^{1-\beta}$, il costo ci sta solo se $m\lesssim X^{1/2}$: entrambe sono possibili esattamente quando $\beta>\frac12$.`,
    w: 'Spiega perché il metodo dimostra la retta critica e niente di più debole o più forte: guadagno lineare contro costo quadratico finisce sempre sulla radice quadrata.',
    a: 'Un’ottimizzazione con beneficio lineare e overhead quadratico: la dimensione ottima del batch è √budget.',
    b: String.raw`<p><b>Guadagno.</b> Ogni ripetizione (un “tag”) porta il surplus relativo $X^{\beta-1}$; $m$ ripetizioni danno $m\,X^{\beta-1}$, che deve superare una piccola soglia $m^\xi$. Quindi $m$ deve essere almeno circa $X^{1-\beta}$.</p>
<p><b>Costo.</b> Per avere $m$ tag ogni fattore deve portare circa $1/m$ del “momento”, e questo costa circa $m$ ciascuno: in totale circa $m^2$. Deve restare sotto $X$, quindi $m$ è al massimo circa $X^{1/2}$.</p>
<p><b>Finestra.</b> $X^{1-\beta}\ll m\ll X^{1/2}$ è possibile se e solo se $1-\beta<\frac12$, cioè $\beta>\frac12$. Il paper prende $m\asymp X^{1/2-\delta}$. Nella demo qui sotto porta $\beta^*$ a 0.5 e guarda la finestra chiudersi.</p>
<p><b>Perché questo chiude la questione.</b> Gli zeri vengono a coppie speculari $\beta$ e $1-\beta$ (equazione funzionale). Escludere ogni zero con $\beta>\frac12$ esclude quindi anche $\beta<\frac12$: tutti gli zeri stanno su $\Re s=\frac12$.</p>
<p><b>Stesso schema nella prova modello.</b> Nell’argomento di Bombieri per le curve, la molteplicità $r$ costa $r\cdot r$ dentro un budget $Q$, quindi $r\approx\sqrt Q$ e l’errore è $\sqrt Q$.</p>` },
};

export const EASY_CH = {
  en: { id: 'ce', title: 'Easy part · three key questions', goal: 'Start from the bookshelf picture, then answer in your own words: why a bad zero gives too many primes, why tensors, why exactly ½.',
    story: 'This is research-level mathematics: checking the proof line by line needs analytic and algebraic number theory, p-adic analysis, tensor theory and convex geometry, and the central theory (arithmetic tensor geometry) is brand new. A realistic goal is to understand its architecture. These three questions are that architecture. If you can answer them aloud in your own words, you have the core; everything else in the lab is detail you can open on demand.' },
  it: { t: 'Parte facile · tre domande chiave', g: 'Partire dall’immagine dello scaffale, poi rispondere con parole tue: perché uno zero cattivo dà troppi primi, perché i tensori, perché proprio ½.',
    s: 'È matematica di livello ricerca: verificare la prova riga per riga richiede teoria analitica e algebrica dei numeri, analisi p-adica, teoria dei tensori e geometria convessa, e la teoria centrale (la geometria aritmetica dei tensori) è nuova di zecca. Un obiettivo realistico è capirne l’architettura. Queste tre domande sono quell’architettura. Se sai rispondere a voce con parole tue, hai il nucleo; tutto il resto del laboratorio è dettaglio da aprire al bisogno.' },
};
