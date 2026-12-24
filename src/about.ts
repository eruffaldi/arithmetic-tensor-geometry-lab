// How and why this lab was built, and who did what. Plain facts from the work itself; keep it honest when the project changes.
import type { MathNode } from './content';
const lk = (i: string, t: string) => `<a class="lk" data-go="${i}">${t}</a>`;

export const ABOUT: MathNode = {
  id: 'about-lab', ch: 'c0', kind: 'remark', title: 'How and why this lab was built, and who did what', sec: 'about', outside: true, deps: [],
  idea: 'A software engineer wanted to understand a proof far from his field, and tried on mathematics the method he uses at work: traceability. Emanuele Ruffaldi asked, chose and judged whether it was clear; Claude, an AI by Anthropic, read, explained and wrote.',
  why: 'It tells you how much to trust these pages, and what to check elsewhere.',
  analogy: 'A client who knows what he needs to understand, and a fast author who sometimes gets it wrong.',
  body: `<p><b>Why.</b> In December 2026 Tokuhiro Eto published a guide to OpenAI’s proof of the extended Riemann hypothesis. Even the guide is hard for a non-mathematician. The goal here is not to check the proof: it is to <b>understand its architecture</b>.</p>
<p><b>The idea.</b> In regulated software every requirement is linked to the design, the tests and the risks. Here a theorem plays the part of a requirement, “depends on” is a trace link, and examples, demos and Python checks play the part of tests.</p>
<p><b>How it grew.</b> By conversation, in writing and by voice, starting on 16 December 2026. First the graph of the paper, then explanations in plain words, then one thread in nine steps, then the bridges where the thread broke. The version history on the first page records every stage.</p>
<table class="mt"><tr><th></th><th>Emanuele</th><th>Claude (AI)</th></tr>
<tr><td>Idea</td><td>chose the paper, the goal and the traceability model</td><td>proposed structure, metaphors and demos</td></tr>
<tr><td>Content</td><td>asked the questions, retold the steps in his own words, said where he got lost</td><td>read Eto’s paper; wrote texts, translations, demos and checks</td></tr>
<tr><td>Code</td><td>set the requirements and the format: a single page, with tests</td><td>wrote it and tested it</td></tr>
<tr><td>Decisions</td><td>what to change, what to publish</td><td>recommended, then carried out</td></tr></table>
<p><b>His questions became cards.</b> He asked how ζ is defined, compared with everything said before: that gave ${lk('e-riemann', 'From Euler to Riemann')}. How one goes from the metaphor to what the paper really uses: ${lk('e-bridge', 'the shelf bridge')}. Where the modulus comes from, if ψ never speaks of remainders: ${lk('ext-two-q', 'the two clocks')}.</p>
<p><b>Claude made mistakes, some of them serious.</b> Two examples:</p>
<ul><li>it said that the shelf “costs $m^2$”, mixing up two separate accounts. The error came out in a review Emanuele asked for (now ${lk('e-breakeven', 'step 5')} and ${lk('q3-why-half', 'step 6')});</li>
<li>it said that the prime $q$ of the amplification came from Dirichlet’s functions. It does not. The error came out by rereading the paper after one of his questions.</li></ul>
<p>Others may remain.</p>
<p><b>What nobody has done.</b> No mathematician has reviewed these pages. Neither Emanuele nor Claude has verified the proof. The automatic tests check numbers, examples and links, not theorems. The mathematics belongs to its authors: the proof to OpenAI, the guide to Eto, who have no part in this lab.</p>
<p><b>How to use it, then.</b> As a map for getting your bearings. When something matters, open the section of the paper shown under the title of each card.</p>`,
};
export const ABOUT_IT = {
  t: 'Come e perché è nato questo laboratorio, e chi ha fatto cosa',
  i: 'Un ingegnere del software voleva capire una prova lontana dal suo campo, e ha provato sulla matematica il metodo che usa al lavoro: la tracciabilità. Emanuele Ruffaldi ha chiesto, scelto e giudicato se era chiaro; Claude, un’AI di Anthropic, ha letto, spiegato e scritto.',
  w: 'Ti dice quanto fidarti di queste pagine, e cosa controllare altrove.',
  a: 'Un committente che sa cosa ha bisogno di capire, e un autore veloce che a volte sbaglia.',
  b: `<p><b>Perché.</b> A dicembre 2026 Tokuhiro Eto ha pubblicato una guida alla prova di OpenAI dell’ipotesi di Riemann estesa. Anche la guida è difficile per chi non è un matematico. Qui l’obiettivo non è controllare la prova: è <b>capirne l’architettura</b>.</p>
<p><b>L’idea.</b> Nel software regolamentato ogni requisito è collegato al progetto, ai test e ai rischi. Qui un teorema fa la parte di un requisito, “dipende da” è un legame di tracciabilità, ed esempi, demo e verifiche Python fanno la parte dei test.</p>
<p><b>Com’è cresciuto.</b> In conversazione, scritta e a voce, a partire dal 16 dicembre 2026. Prima il grafo del paper, poi le spiegazioni in parole semplici, poi un filo unico in nove passi, poi i ponti dove il filo si spezzava. La storia delle versioni, nella prima pagina, registra ogni tappa.</p>
<table class="mt"><tr><th></th><th>Emanuele</th><th>Claude (AI)</th></tr>
<tr><td>Idea</td><td>ha scelto il paper, l’obiettivo e il modello di tracciabilità</td><td>ha proposto struttura, metafore e demo</td></tr>
<tr><td>Contenuti</td><td>ha fatto le domande, ha ridetto i passaggi con parole sue, ha detto dove si perdeva</td><td>ha letto il paper di Eto; ha scritto testi, traduzioni, demo e verifiche</td></tr>
<tr><td>Codice</td><td>ha dato i requisiti e il formato: una pagina sola, con i test</td><td>l’ha scritto e provato</td></tr>
<tr><td>Decisioni</td><td>cosa cambiare, cosa pubblicare</td><td>ha consigliato, poi eseguito</td></tr></table>
<p><b>Le sue domande sono diventate schede.</b> Ha chiesto come è definita ζ, rispetto a tutto quello detto prima: ne è nata ${lk('e-riemann', 'Da Eulero a Riemann')}. Come si passa dalla metafora a quello che il paper usa davvero: ${lk('e-bridge', 'il ponte dello scaffale')}. Da dove arriva il modulo, se ψ non parla di resti: ${lk('ext-two-q', 'i due orologi')}.</p>
<p><b>Claude ha fatto errori, alcuni seri.</b> Due esempi:</p>
<ul><li>ha detto che lo scaffale “costa $m^2$”, confondendo due conti separati. L’errore è uscito in una revisione chiesta da Emanuele (ora ${lk('e-breakeven', 'passo 5')} e ${lk('q3-why-half', 'passo 6')});</li>
<li>ha detto che il primo $q$ dell’amplificazione veniva dalle funzioni di Dirichlet. Non è così. L’errore è uscito rileggendo il paper dopo una sua domanda.</li></ul>
<p>Altri possono essere rimasti.</p>
<p><b>Cosa non ha fatto nessuno.</b> Nessun matematico ha rivisto queste pagine. Né Emanuele né Claude hanno verificato la prova. I test automatici controllano numeri, esempi e legami, non i teoremi. La matematica è dei suoi autori: la prova di OpenAI, la guida di Eto, che non hanno parte in questo laboratorio.</p>
<p><b>Come usarlo, allora.</b> Come una mappa per orientarsi. Quando una cosa conta davvero, apri la sezione del paper indicata sotto il titolo di ogni scheda.</p>`,
};
