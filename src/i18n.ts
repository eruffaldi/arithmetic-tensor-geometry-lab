// Language state and localisation helpers.
import type { MathNode, Chapter } from './content';
import { ABOUT_IT } from './about';
import { EXT_IT } from './extended';
import { IT_NODES, IT_CH, UI, UiKey } from './it';
import { BASICS_IT } from './basics';
import { EASY_IT, EASY_CH } from './easy';
import { BASICS_EX, BASICS_NEW_IT, withExamples } from './basics_more';

export type Lang = 'en' | 'it';
let lang: Lang = 'en';
export const getLang = () => lang;
export const setLang = (l: Lang) => { lang = l; };

export function t(k: UiKey, vars: Record<string, string | number> = {}): string {
  let s = UI[lang][k] ?? UI.en[k] ?? k;
  for (const [a, b] of Object.entries(vars)) s = s.split(`{${a}}`).join(String(b));
  return s;
}

export interface LNode { title: string; idea?: string; why?: string; analogy?: string; body: string; bodyLocal: boolean }
export function L(n: MathNode, l: Lang = lang): LNode {
  if (l === 'en') return { title: n.title, idea: n.idea, why: n.why, analogy: n.analogy, body: n.body, bodyLocal: true };
  const b = BASICS_IT[n.id] ?? BASICS_NEW_IT[n.id] ?? EASY_IT[n.id] ?? EXT_IT[n.id] ?? (n.id === 'about-lab' ? ABOUT_IT : undefined);
  const it = b ? { t: b.t, i: b.i, w: b.w, a: b.a, b: withExamples(b.b, BASICS_EX[n.id]?.it, 'Altri esempi') } : IT_NODES[n.id];
  if (!it) return { title: n.title, idea: n.idea, why: n.why, analogy: n.analogy, body: n.body, bodyLocal: false };
  return { title: it.t, idea: it.i ?? n.idea, why: it.w ?? n.why, analogy: it.a ?? n.analogy, body: it.b ?? n.body, bodyLocal: !!it.b };
}
export function LC(c: Chapter, l: Lang = lang): Chapter {
  if (l === 'en') return c;
  const it = c.id === 'ce' ? EASY_CH.it : IT_CH[c.id];
  return it ? { ...c, title: it.t, goal: it.g, story: it.s ?? c.story } : c;
}

const KIND_IT: Record<string, string> = { goal: 'obiettivo', concept: 'concetto', definition: 'definizione', theorem: 'teorema', equation: 'equazione', example: 'esempio', demo: 'demo', remark: 'osservazione' };
export const kindName = (k: string) => (lang === 'it' ? KIND_IT[k] ?? k : k);
