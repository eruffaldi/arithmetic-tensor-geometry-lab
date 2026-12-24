// Release history. Sizes of past releases were measured on their git commits; the last row is pinned to the live graph by a test.
export interface Release { v: string; date: string; en: string; it: string; cards: number; links: number; demos: number; checks: number; tests: number }
export const RELEASES: Release[] = [
  { v: '1.0.0', date: '2026-12-16', cards: 77, links: 137, demos: 15, checks: 17, tests: 33, en: 'The paper as a traceability graph, English only.', it: 'Il paper come grafo di tracciabilità, solo in inglese.' },
  { v: '1.1.0', date: '2026-12-17', cards: 119, links: 234, demos: 16, checks: 32, tests: 40, en: 'Plain-language layer, Basics, Toolkit, first Easy part, Italian.', it: 'Spiegazioni semplici, Basi, Strumenti, prima parte facile, italiano.' },
  { v: '1.2.0', date: '2026-12-18', cards: 120, links: 238, demos: 17, checks: 32, tests: 41, en: 'The bookshelf metaphor, interactive.', it: 'La metafora dello scaffale, interattiva.' },
  { v: '1.3.0', date: '2026-12-22', cards: 126, links: 265, demos: 20, checks: 34, tests: 45, en: 'Review of the mathematics; the Easy part becomes one thread in nine steps.', it: 'Revisione della matematica; la parte facile diventa un filo unico in nove passi.' },
  { v: '1.4.0', date: '2026-12-23', cards: 126, links: 265, demos: 20, checks: 34, tests: 47, en: 'Brief and full reading paths; Basics and Toolkit become a side dictionary.', it: 'Versione breve e versione completa; Basi e Strumenti diventano un dizionario a lato.' },
  { v: '1.5.0', date: '2026-12-24', cards: 128, links: 273, demos: 20, checks: 36, tests: 49, en: 'Bridge from the toy shelf to the paper’s object, note on Chebyshev, version history.', it: 'Ponte dallo scaffale giocattolo all’oggetto del paper, nota su Chebyshev, storia delle versioni.' },
  { v: '1.6.0', date: '2026-12-24', cards: 133, links: 290, demos: 21, checks: 38, tests: 50, en: 'From Euler to Riemann: how ζ enters the strip, the zeros, the mirror, Perron’s switch; four new dictionary entries.', it: 'Da Eulero a Riemann: come ζ entra nella striscia, gli zeri, lo specchio, l’interruttore di Perron; quattro voci nuove nel dizionario.' },
  { v: '1.7.0', date: '2026-12-24', cards: 139, links: 307, demos: 22, checks: 41, tests: 52, en: 'From RH to ERH: characters, Dirichlet, Dedekind, the way back to ζ; the two clocks N and q kept apart.', it: 'Da RH a ERH: caratteri, Dirichlet, Dedekind, il ritorno a ζ; i due orologi N e q tenuti separati.' },
  { v: '1.8.0', date: '2026-12-24', cards: 140, links: 307, demos: 22, checks: 41, tests: 53, en: 'A card on how and why the lab was built, and who did what.', it: 'Una scheda su come e perché è nato il laboratorio, e chi ha fatto cosa.' },
];
export const CURRENT = RELEASES[RELEASES.length - 1];
export const shortDate = (iso: string, lang: string) => new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
