import type { SettingDef } from './types';

type Described = (def: never, value: unknown) => string;

function joinList(items: string[]): string {
  if (items.length === 0) return 'None';
  return items.length <= 2 ? items.join(', ') : `${items.slice(0, 2).join(', ')} +${items.length - 2}`;
}

const DESCRIBERS: Record<SettingDef['kind'], Described> = {
  boolean: ((_d: unknown, v: boolean) => (v ? 'On' : 'Off')) as Described,
  number: ((d: { unit?: string }, v: number) => (d.unit ? `${v.toLocaleString('en-US')} ${d.unit}` : v.toLocaleString('en-US'))) as Described,
  choice: ((d: { options: { value: string; label: string }[] }, v: string) => d.options.find((o) => o.value === v)?.label ?? v) as Described,
  text: ((_d: unknown, v: string) => v) as Described,
  list: ((_d: unknown, v: string[]) => joinList(v)) as Described,
  amounts: ((_d: unknown, v: Record<string, number>) => `${Object.keys(v).length} set`) as Described,
};

/** One-line summary shown under a setting's name: "On", "7 days", "Monday", "Bills, Brother +1". */
export function describeValue(def: SettingDef, value: unknown): string {
  return DESCRIBERS[def.kind](def as never, value);
}
