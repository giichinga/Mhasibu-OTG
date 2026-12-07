import { SCHEMA } from './schema';
import { SECTIONS, type SectionId } from './builders';
import type { SettingDef } from './types';

export const VISIBLE: SettingDef[] = SCHEMA.filter((d) => !('hidden' in d && d.hidden));

const SECTION_TITLE = new Map<string, string>(SECTIONS.map((s) => [s.id, s.title.toLowerCase()]));

function keywordsOf(def: SettingDef): string {
  return ('keywords' in def && def.keywords ? def.keywords : []).join(' ').toLowerCase();
}

/** Higher = better match; 0 = the term is nowhere in this setting. */
function termScore(def: SettingDef, term: string): number {
  const fields: [number, string][] = [
    [5, def.label],
    [3, keywordsOf(def)],
    [2, SECTION_TITLE.get(def.section) ?? ''],
    [1, def.description],
  ];
  return fields.find(([, text]) => text.toLowerCase().includes(term))?.[0] ?? 0;
}

function score(def: SettingDef, terms: string[]): number {
  const scores = terms.map((t) => termScore(def, t));
  return scores.every((s) => s > 0) ? scores.reduce((a, b) => a + b, 0) : 0;
}

/** Every word must match somewhere; label hits rank above keyword, section and description hits. */
export function searchSettings(query: string, defs: readonly SettingDef[] = VISIBLE): SettingDef[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...defs];
  return defs
    .map((def) => ({ def, s: score(def, terms) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.def);
}

export function settingsInSection(section: SectionId): SettingDef[] {
  return VISIBLE.filter((d) => d.section === section);
}
