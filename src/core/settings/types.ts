import type { SCHEMA } from './schema';

export type SettingDef = (typeof SCHEMA)[number];
export type SettingKey = SettingDef['key'];

/** { 'general.currency': string, 'budget.alertPercent': number, ... } derived from the schema. */
export type SettingValues = { [D in SettingDef as D['key']]: D['default'] };

export type Validation<T = unknown> = { ok: true; value: T } | { ok: false; reason: string };
