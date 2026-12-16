# ATG Lab — reading the OpenAI ERH proof as a trace graph

A single-file HTML study app for Tokuhiro Eto's introduction to the OpenAI proof of the extended Riemann hypothesis and to *arithmetic tensor geometry*.

## Features
- **Reading path**: 13 chapters (orientation → target → Chebyshev → Bombieri → tensors → H → ATG → upper bound → lower bound → ½ → number fields → comparison → Lean), each with a learning goal and progress bar.
- **Trace model for math**: 77 nodes (goal, definitions, theorems, equations, examples, demos, concepts, remarks) with *depends on* / *used by* links, Eto section + page, citations, Lean file + correspondence class (Eto App. B) and verification notes.
  - **Trace view**: ancestor/descendant cone of any node as a layered graph.
  - **Matrix view**: claims × examples/demos/checks coverage (like requirements × tests), gaps highlighted.
  - **Refs view**: every source with the nodes citing it.
- **16 interactive demos** with plots: ψ(x)−x with a fake off-line zero, integer product-formula ledger, Bombieri budget & Hermitian curve, Vandermonde→Mertens, Example 4.1 brute-force ranks, temperature window, draggable mean-width / copy-cost playground (presets: Ex 4.4, final copy, reflection, aperture), Smith-normal-form ledger, Bose pressure, §6.5 ledger, Dwork vs Lubin–Tate slopes, slope filters (Ex 6.1), aperture Δ, the ½ window, Proposition 9.1 regimes.
- **17 SymPy checks**: copy, download `.py`, run in-page (Pyodide, opt-in) or open in JupyterLite.
- **Export**: chapter / bookmarks / whole path → Jupyter notebook; all checks → `.py`; everything → Markdown; trace graph → JSON (nodes, edges, refs).
- **Bookmarks + notes + “understood” marks**, persisted in `localStorage`; search (`/`); deep links (`#n=<id>`, `#v=trace&n=<id>`); light/dark; responsive (phone drawer TOC).
- Encoding: **Base64 inline payload** (speed); KaTeX + fonts decoded lazily after first paint.

## Local usage
```
make test    # type-check + unit tests in Docker (33 tests, requirement IDs in titles)
make build   # tests, then writes dist/index.html
make dev     # rebuild and serve on http://localhost:3000
make clean
```

## Layout
`src/math.ts` numerics · `src/content.ts` node graph, chapters, references · `src/model.ts` trace derivations, search, export · `src/demos.ts` interactive demos · `src/plot.ts` canvas plots · `src/index.ts` app shell · `src/payload.ts` Base64 codec · `scripts/bundle.ts` single-file packager · `SPEC.md` requirements, test matrix, risks.

## Content note
Explanations are paraphrases written for study, with formulas restated from the paper; every node points to Eto's section and page and to the primary sources. The app reproduces numerical examples; it does not by itself verify the proof.

## Attributions & licensing
- **KaTeX** 0.16 (JS, auto-render, CSS, fonts) — MIT License, © 2013–2020 Khan Academy and other contributors. https://github.com/KaTeX/KaTeX — bundled inline. The KaTeX fonts are derived from Computer Modern / AMS fonts and distributed under the SIL Open Font License 1.1 as part of KaTeX.
- **Pyodide** (loaded on demand from cdn.jsdelivr.net, not bundled) — MPL 2.0. https://pyodide.org
- **SymPy** (in Pyodide / exported scripts) — BSD 3-Clause. https://sympy.org
- **JupyterLite** demo REPL (external link only) — BSD 3-Clause. https://jupyterlite.readthedocs.io
- **esbuild** (MIT), **TypeScript** (Apache 2.0), **tsx** (MIT) — build-time only.
- Color palette: reference categorical slots 1–3 of the data-viz guideline (validated light/dark).
- Mathematical content summarises: T. Eto, hexagon:2612.01637v1, and the works it cites (OpenAI preprints [12–15], Bombieri, Strassen, Dwork, …), credited per node.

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
