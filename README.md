# ATG Lab — reading the OpenAI ERH proof as a trace graph

**Live page:** https://eruffaldi.github.io/arithmetic-tensor-geometry-lab/ · **Version 1.9.0** (2026-12-24), see [CHANGELOG.md](CHANGELOG.md)

> ## Disclaimer — what this is, and why
>
> **What it is.** A personal study tool. It helps me read Tokuhiro Eto’s introduction to the OpenAI proof of the extended Riemann hypothesis (ERH) and to *arithmetic tensor geometry* (hexagon:2612.01637v1). It is a single HTML page that organises the paper’s definitions, theorems, equations and examples as a **traceability graph**, adds plain-language explanations, background definitions, interactive demos and small SymPy checks, in English and Italian.
>
> **What it is not.**
> - It is **not** a verification of the proof, a peer review, or an endorsement of any claim about ERH. Statements about what was proved, checked or formalised are reported from Eto’s paper and the sources it cites; I have not independently verified the proof.
> - It is **not** written by a number theorist. I am a software engineer (PhD in perceptual robotics, now working on medical-device software), and the proof is research-level mathematics well outside my field. The explanations, analogies and background cards are paraphrases written by Claude at my request, for learning purposes, and **may contain errors or oversimplifications**. Always defer to the original papers.
> - The numerical demos reproduce the paper’s worked examples and constants. They illustrate ideas; they prove nothing.
>
> **Why I am doing it.** Two reasons.
> 1. **To understand the architecture of the proof**, not to check it line by line: why a zero off the critical line would produce too many primes, why the proof needs tensors placed in the plane, and why the exponent is exactly ½. The app opens with these questions, told as one thread in nine steps.
> 2. **To try an idea from my day job on mathematics.** In regulated software (IEC 62304, ISO 14971) we keep requirements, design, tests and risks connected by traceability links. Here the same model is applied to a proof: theorems play the role of requirements, “depends on” links are trace links, and examples, demos and executable checks play the role of tests. A coverage matrix shows which claims are “tested” by an example. I want to see whether this makes a hard text easier to navigate and learn.
>
> **Who did what.** I chose the paper, the goal and the traceability model, asked the questions, said where the explanation lost me, and decided what to change and publish. Claude (an AI by Anthropic) read Eto’s paper and wrote the texts, translations, code, demos and checks. No mathematician has reviewed the result. The app has a card that tells the whole story, including two serious mistakes that were found and fixed. Mathematical content is credited to its authors node by node; see *Attributions* below.

## Features
- **Easy part first**: one thread in nine steps, each using only the previous ones: the goal and the shelf (Chebyshev’s budget; the bookshelf is this lab’s metaphor, not the paper’s) → where ζ comes from → (bridge card: from Euler to Riemann, where the zeros live) → why a bad zero gives too many primes → why powering fails → Frobenius and the break-even → (bridge card: each piece of the toy shelf traced to the paper’s object) → why ½ (the angular budget m² ≪ X, a constraint separate from size) → the table and its rank → positions in the plane → (bridge card: e(T) as the surprise when a card is turned) → the two-sided squeeze on e(T).
- **Two reading paths**, chosen at the start: the **brief version** (the nine steps, each ending with “Go deeper” links) and the **full version** (the nine steps, then chapters 0–12: orientation, target, Chebyshev, Bombieri, tensors, H, ATG, upper bound, lower bound, ½, number fields, comparison, Lean). Basics and Toolkit are a side **dictionary**, on neither path; details and dictionary lead back to where you were.
- **Plain-language layer on every card**: “In one sentence”, “Role in the proof”, “Think of it as”; an *Ideas only* switch hides the formal content.
- **From RH to ERH** (chapter 1): Euler → Riemann → characters → Dirichlet → Dedekind, how the extended hypothesis contains the classical one, and why the prime q of the amplification has nothing to do with the modulus N of the characters.
- **Basics** (25 definitions from scratch, each with extra worked examples) and **Toolkit** (18 background concepts from outside the paper: p-adics, product formula, auxiliary polynomials, Frobenius, Riemann–Roch, tensors and Strassen’s spectrum, log-sum-exp, convexity, Smith normal form, heights, entropy, ultraproducts, CAT(0), Lean), linked as prerequisites in the trace graph.
- **Trace model**: 141 nodes with *depends on* / *used by* links, Eto section + page, citations, Lean file + correspondence class, verification notes. **Trace** view (ancestor/descendant cone), **Matrix** view (claims × examples/demos/checks), **Glossary**, **References** (with reverse citations).
- **English / Italian** switch for the interface, all titles, the plain-language layer, Basics and Easy part (the paper’s formal blocks stay in English).
- **23 interactive demos** with plots (bookshelf metaphor, ψ(x)−x with a fake off-line zero, Bombieri’s budget, mean-width playground, Smith-normal-form ledger, Bose pressure, slope filters, aperture Δ, the ½ window, Proposition 9.1, …).
- **42 SymPy checks**: copy, download `.py`, run in the page (Pyodide, opt-in) or open in JupyterLite. All run cleanly with CPython + SymPy.
- **Export**: chapter / bookmarks / whole path → Jupyter notebook; checks → `.py`; everything → Markdown; trace graph → JSON. Bookmarks, notes and “understood” marks are kept in the browser.
- Single file, KaTeX and fonts inlined (Base64 payload, decoded after first paint).

## Local usage
```
make test    # type-check + 41 unit tests in Docker (requirement IDs in test titles)
make build   # tests, then writes dist/index.html
make dev     # rebuild and serve on http://localhost:3000
make clean
```
Without Docker: `npm ci && npm test && npm run package`.

## Layout
`src/math.ts` numerics · `src/content.ts` paper nodes, chapters, references · `src/easy.ts` the nine-step thread · `src/basics.ts`, `src/basics_more.ts` Basics · `src/intuition.ts` plain-language layer, Toolkit, chapter stories · `src/it.ts`, `src/i18n.ts` Italian and UI strings · `src/model.ts` trace derivations, search, export · `src/demos.ts`, `src/plot.ts` demos and plots · `src/index.ts` app shell · `scripts/bundle.ts` single-file packager · `SPEC.md` requirements, test traceability, risks.

## Attributions & licensing
- **Mathematical content** summarises T. Eto, hexagon:2612.01637v1, and the works it cites (OpenAI preprints, Bombieri, Strassen, Dwork, Schneider, Bombieri–Gubler, …); background cards cite standard textbooks (Koblitz, Neukirch, Bürgisser–Clausen–Shokrollahi, Bridson–Haefliger, Guth, Schoutens, Edwards, Schmidt). Credits are given per node in the app and in the References view.
- **KaTeX** 0.16 (JS, auto-render, CSS, fonts) — MIT License, © 2013–2020 Khan Academy and other contributors — bundled inline. KaTeX fonts: SIL Open Font License 1.1.
- **Pyodide** (loaded on demand from cdn.jsdelivr.net, not bundled) — MPL 2.0. **SymPy** — BSD 3-Clause. **JupyterLite** (external link only) — BSD 3-Clause.
- **esbuild** (MIT), **TypeScript** (Apache 2.0), **tsx** (MIT) — build-time only.

```
KaTeX — The MIT License (MIT)
Copyright (c) 2013-2020 Khan Academy and other contributors
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of
the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
