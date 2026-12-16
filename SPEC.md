# ATG Lab — Specification

Single-file study application for T. Eto, *Reading OpenAI's proof of the extended Riemann hypothesis: an introduction to arithmetic tensor geometry*. The mathematics is organised as a **trace graph**: goals, definitions, theorems, equations, examples, demos and remarks are nodes; "depends on" links are upstream trace links; examples, demos and executable SymPy checks play the role of tests.

Encoding strategy: **Option A, Base64** (decoding speed). The KaTeX payload (JS, auto-render, CSS with woff2 fonts as data URIs) is stored in a `<script type="text/plain">` container and hydrated in `requestIdleCallback` after the shell is interactive.

## 1. User requirements

| ID | Requirement |
|---|---|
| UR-001 | Study the proof along a guided reading path, chapter by chapter, with a learning goal per chapter. |
| UR-002 | See, for any mathematical statement, what it depends on and what depends on it (traceability). |
| UR-003 | Explore key statements through interactive examples and plots. |
| UR-004 | Jump from any statement to its sources (Eto section/page, cited papers with links) and its Lean counterpart. |
| UR-005 | Bookmark nodes, write personal notes, mark nodes as understood and see progress. |
| UR-006 | Search across titles, statements, sections and Lean paths. |
| UR-007 | Export checks and notes to Python/SymPy, Jupyter notebooks, Markdown and a machine-readable trace graph. |
| UR-008 | Work as one portable HTML file, offline for reading, on desktop and phone, light and dark. |

## 2. System requirements

| ID | Requirement | Traces to |
|---|---|---|
| SR-001 | The content graph has unique ids, valid chapter/dependency/reference links, and no cycles. | UR-001, UR-002 |
| SR-002 | Derived "used by", ancestor and descendant cones are exact inverses/closures of "depends on". | UR-002 |
| SR-003 | A coverage matrix lists every claim (definition/theorem/equation) with the nodes that exercise it. | UR-002, UR-003 |
| SR-004 | Search is accent/case-insensitive, AND over terms, title matches ranked first. | UR-006 |
| SR-005 | Notebook export is valid nbformat 4 with one markdown cell per node and one code cell per Python check. | UR-007 |
| SR-006 | Python export wraps each check in a callable `check_<id>()`; JupyterLite link carries the code. | UR-007 |
| SR-007 | All demo numerics reproduce the values stated in the paper (see test list). | UR-003 |
| SR-008 | The Base64 payload codec round-trips UTF-8. | UR-008 |
| SR-009 | Mean width computed as half-perimeter equals the support-function integral. | UR-003 |
| SR-010 | Every node body has balanced TeX delimiters, so KaTeX renders every formula. | UR-001 |
| SR-011 | Every demo id referenced by a node is implemented. | UR-003 |
| SR-012 | Bookmarks, notes, progress, last position and theme persist in `localStorage`, degrading to memory if unavailable. | UR-005 |
| SR-013 | URL hash encodes view + node/chapter (deep links, back/forward). | UR-002, UR-004 |

## 3. Subsystem requirements

| ID | Requirement | Module |
|---|---|---|
| SSR-001 | Smith normal form over ℤ (BigInt) returns the elementary-divisor chain. | `math.ts` |
| SSR-002 | `softW` is log-sum-exp with temperature W and a hard max at W = 0. | `math.ts` |
| SSR-003 | Legendre's formula for v_p(a!). | `math.ts` |
| SSR-004 | Chebyshev ψ via sieve. | `math.ts` |
| SSR-005 | Dwork slope d_p and Lubin–Tate slope γ_p agree to first order, d_p < γ_p. | `math.ts` |
| SSR-006 | Demos mount lazily (IntersectionObserver) and never throw into the shell (errors shown inline). | `index.ts` |
| SSR-007 | Pyodide is fetched only on explicit "Run here"; failure falls back to Copy/Download/JupyterLite. | `index.ts` |

## 4. Unit test traceability matrix (`src/tests/app.test.ts`)

| Requirement | Test |
|---|---|
| SR-001 | `SR-001 content graph: unique ids, valid deps/chapters/refs`; `SR-001 content graph is acyclic`; `SR-001 every chapter has at least one node` |
| SR-002 | `SR-002 usedBy is the exact inverse of deps`; `SR-002 trace cones …` |
| SR-003 | `SR-003 coverage lists every claim exactly once` |
| SR-004 | `SR-004 search ranks title matches first` |
| SR-005 | `SR-005 notebook export is valid nbformat 4 …` |
| SR-006 | `SR-006 python export wraps each check …` |
| SR-007 | `SR-007 mean width …`, `copy cost …`, `aperture constant Δ …`, `pressure …`, `Example 4.1 rank table …`, `Example 5.1 …`, `Example 5.2 …`, `tensor product formula holds …`, `Example 6.1 …`, `Bombieri …`, `F9 worked example …`, `temperature lower bound …`, `Vandermonde/Mertens …`, `integer ledger balances …`, `§6.11 window …`, `Proposition 9.1 …` |
| SR-008 | `SR-008 Base64 payload round-trips unicode` |
| SR-009 | `SR-007 mean width: … matches integral (SR-009)` |
| SR-010 | `SR-010 every node body has balanced TeX delimiters` |
| SR-011 | `SR-011 every demo referenced by a node exists` |
| SSR-001…005 | `SSR-001 Smith normal form …` … `SSR-005 Dwork slope …` |
| SR-012, SR-013, SSR-006, SSR-007 | Verified by headless-browser smoke test (Playwright: render all chapters, mount all demos, bookmark → reload → persisted, notebook download). Not in the Node unit suite (DOM). |

All 17 embedded Python checks were additionally executed with CPython + SymPy 1.13 and reproduce the paper's values (e.g. Δ = 0.027128…, best rates 0.4553 / 0.6575, v₃ = 1 + p³X³ + X⁶).

## 5. Risk analysis & mitigations

| Req | Risk | Mitigation |
|---|---|---|
| UR-008 | ~0.9 MB inline payload blocks parsing | Non-executable `text/plain` container; decode in idle callback; shell + raw TeX visible first. |
| SR-007 | Demo numerics diverge from paper (misreading) | Paper values pinned in unit tests; Python checks cross-check independently. |
| SR-012 | `localStorage` blocked (private mode, sandboxed iframe) | All access in try/catch; state kept in memory for the session. |
| SSR-006 | Heavy demos (ψ sieve to 2·10⁵, brute-force rank tables) stall the main thread | Lazy mount on visibility; brute force capped at q^(m+2) ≤ 4·10⁵; sieve once per mount. |
| SSR-007 | Pyodide CDN unreachable / blocked | Explicit opt-in, clear message, three alternative export routes. |
| SR-010 | KaTeX parse errors hide content | `throwOnError:false`; delimiter balance test. |
| Content | Paraphrase misrepresents the mathematics | Every node cites Eto §/page and primary source; "status" lines restrict to what Eto states he verified; the app does not claim independent verification of the proof. |
| Trust | Reader mistakes the lab for a verification of ERH | Formalization chapter separates kernel checks, statement audit and paper↔Lean correspondence (which rests on reading). |
