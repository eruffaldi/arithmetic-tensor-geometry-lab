// Two reading paths over the same graph, plus a side dictionary that belongs to neither.
import { CHAPTERS } from './content';

export type PathId = 'brief' | 'full';
export const DICTIONARY = ['ca', 'cb'];
export const BRIEF = ['ce'];
export const FULL = CHAPTERS.map((c) => c.id).filter((c) => !DICTIONARY.includes(c));
export const chaptersOf = (p: PathId): string[] => (p === 'brief' ? BRIEF : FULL);
export const onPath = (p: PathId, ch: string) => chaptersOf(p).includes(ch);

/** Where each step of the brief version is developed in full, grouped by chapter when shown. */
export const DEEPER: Record<string, string[]> = {
  'q0-shelf': ['eq-cheb', 'demo-ledger'],
  'e-zeta': ['def-dedekind', 'eq-explicit'],
  'e-riemann': ['def-dedekind', 'eq-explicit', 'demo-psi'],
  'q1-zero-primes': ['eq-explicit', 'demo-psi', 'eq-excess'],
  'e-power': ['eq-vander', 'rem-lessons'],
  'e-breakeven': ['ext-two-q', 'thm-bomb-vanish', 'con-ledger', 'thm-dwork'],
  'e-bridge': ['eq-vander', 'thm-pf', 'demo-ledger', 'thm-activation'],
  'q3-why-half': ['eq-half', 'def-angular', 'eq-bomb'],
  'q2-why-tensors': ['con-rank', 'ex-41', 'thm-bomb-nonzero'],
  'e-positions': ['con-placed', 'eq-copy', 'ex-44'],
  'e-surprise': ['ex-41', 'def-excess', 'eq-aperture', 'thm-lower'],
  'e-squeeze': ['map-story', 'ext-ladder', 'thm-upper', 'thm-lower', 'thm-contra'],
};
