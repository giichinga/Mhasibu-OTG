/**
 * Tiny builders for setting definitions. They keep the key and default as literal
 * types, so `settings.get('budget.alertPercent')` is typed as `number` everywhere.
 */
export const SECTIONS = [
  {
    id: 'general',
    title: 'General',
    blurb: 'Currency, week and month boundaries',
  },
  {id: 'display', title: 'Display', blurb: 'Theme, ring and list appearance'},
  {id: 'privacy', title: 'Privacy', blurb: 'Hide amounts on screen'},
  {
    id: 'import',
    title: 'SMS import',
    blurb: 'Which messages are read and when',
  },
  {
    id: 'counting',
    title: 'Savings',
    blurb: 'Savings, fees and excluded categories',
  },
  {
    id: 'labeling',
    title: 'Labelling',
    blurb: 'How and when the app asks about payees',
  },
  {
    id: 'fallbacks',
    title: 'Default categories',
    blurb: 'Names used before you label a payee',
  },
  {id: 'budget', title: 'Budgets', blurb: 'Monthly limits and warnings'},
  {
    id: 'alerts',
    title: 'Alerts',
    blurb: 'Fuliza due dates, low balance, big payments',
  },
  {id: 'data', title: 'Data', blurb: 'Hidden starter rules and housekeeping'},
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

interface Common {
  section: SectionId;
  label: string;
  description: string;
  keywords?: readonly string[];
  hidden?: boolean; // stored like any setting but not shown in the generic UI
}

export function bool<T extends string>(key: T, o: Common & {default: boolean}) {
  return {kind: 'boolean' as const, key, ...o};
}

export function num<T extends string>(
  key: T,
  o: Common & {
    default: number;
    min: number;
    max: number;
    step: number;
    unit?: string;
  },
) {
  return {kind: 'number' as const, key, ...o};
}

export function choice<T extends string, V extends string>(
  key: T,
  o: Common & {default: V; options: readonly {value: V; label: string}[]},
) {
  return {kind: 'choice' as const, key, ...o};
}

export function text<T extends string>(
  key: T,
  o: Common & {default: string; maxLength: number},
) {
  return {kind: 'text' as const, key, ...o};
}

export function list<T extends string>(
  key: T,
  o: Common & {default: string[]; placeholder?: string},
) {
  return {kind: 'list' as const, key, ...o};
}

/** category name -> amount (budgets). */
export function amounts<T extends string>(
  key: T,
  o: Common & {default: Record<string, number>},
) {
  return {kind: 'amounts' as const, key, ...o};
}
