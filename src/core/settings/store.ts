import { SCHEMA } from './schema';
import type { SectionId } from './builders';
import type { SettingDef, SettingKey, SettingValues, Validation } from './types';
import { validate } from './validate';
import type { KeyValueStore } from '../storage/interfaces';

const STORAGE_KEY = 'settings.v1';
const LEGACY_SAVINGS_SETTING = 'counting.savingsAsSpending';
const SAVINGS_SETTING = 'counting.excludeSavingsFromSpending';
const BY_KEY = new Map<string, SettingDef>(SCHEMA.map((d) => [d.key, d]));

export const DEFAULTS = Object.fromEntries(SCHEMA.map((d) => [d.key, d.default])) as SettingValues;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function without(source: Record<string, unknown>, drop: ReadonlySet<string>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(source).filter(([k]) => !drop.has(k)));
}

function migrateSettings(source: Record<string, unknown>): Record<string, unknown> {
  if (!(LEGACY_SAVINGS_SETTING in source)) return source;
  const migrated = without(source, new Set([LEGACY_SAVINGS_SETTING]));
  if (!(SAVINGS_SETTING in migrated) && typeof source[LEGACY_SAVINGS_SETTING] === 'boolean') {
    migrated[SAVINGS_SETTING] = !source[LEGACY_SAVINGS_SETTING];
  }
  return migrated;
}

function parseJson(raw: string | null): Record<string, unknown> {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Keep only entries that exist in the schema and pass validation (bad ones silently fall back). */
function acceptValid(source: Record<string, unknown>): Record<string, unknown> {
  const kept: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    const def = BY_KEY.get(key);
    const result = def ? validate(def, value) : null;
    if (result?.ok) kept[key] = result.value;
  }
  return kept;
}

export interface ImportReport {
  applied: string[];
  rejected: { key: string; reason: string }[];
}

export class SettingsStore {
  private overrides: Record<string, unknown> = {};
  private values: SettingValues = DEFAULTS;
  private listeners = new Set<() => void>();

  constructor(private readonly kv: KeyValueStore) {}

  async load(): Promise<void> {
    const stored = parseJson(await this.kv.get(STORAGE_KEY));
    this.overrides = acceptValid(migrateSettings(stored));
    if (LEGACY_SAVINGS_SETTING in stored) {
      await this.kv.set(STORAGE_KEY, JSON.stringify(this.overrides));
    }
    this.publish();
  }

  // Arrow functions so they can be passed straight to React's useSyncExternalStore.
  getSnapshot = (): SettingValues => this.values;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  get<K extends SettingKey>(key: K): SettingValues[K] {
    return this.values[key];
  }

  isModified(key: SettingKey): boolean {
    return key in this.overrides;
  }

  modifiedCount(section?: SectionId): number {
    const inScope = SCHEMA.filter((d) => !section || d.section === section);
    return inScope.filter((d) => this.isModified(d.key)).length;
  }

  /** Typed setter for code; the UI uses setRaw because it only knows the definition. */
  set<K extends SettingKey>(key: K, value: SettingValues[K]): Promise<Validation> {
    return this.setRaw(key, value);
  }

  async setRaw(key: string, value: unknown): Promise<Validation> {
    const def = BY_KEY.get(key);
    if (!def) return { ok: false, reason: `Unknown setting ${key}.` };
    const result = validate(def, value);
    if (result.ok) await this.commit(key, result.value, def.default);
    return result;
  }

  async reset(key: SettingKey): Promise<void> {
    this.overrides = without(this.overrides, new Set([key]));
    await this.save();
  }

  async resetSection(section: SectionId): Promise<void> {
    const keys = new Set<string>(SCHEMA.filter((d) => d.section === section).map((d) => d.key));
    this.overrides = without(this.overrides, keys);
    await this.save();
  }

  async resetAll(): Promise<void> {
    this.overrides = {};
    await this.save();
  }

  /** Only the settings you changed, so exports stay small and survive new defaults. */
  exportJson(): string {
    return JSON.stringify(this.overrides, null, 2);
  }

  async importJson(json: string): Promise<ImportReport> {
    const incoming = parseJson(json);
    const report: ImportReport = { applied: [], rejected: [] };
    for (const [key, value] of Object.entries(incoming)) {
      const result = await this.setRaw(key, value);
      if (result.ok) report.applied.push(key);
      else report.rejected.push({ key, reason: result.reason });
    }
    return report;
  }

  private async commit(key: string, value: unknown, fallback: unknown): Promise<void> {
    const kept = without(this.overrides, new Set([key]));
    this.overrides = same(value, fallback) ? kept : { ...kept, [key]: value };
    await this.save();
  }

  private async save(): Promise<void> {
    await this.kv.set(STORAGE_KEY, JSON.stringify(this.overrides));
    this.publish();
  }

  private publish(): void {
    this.values = { ...DEFAULTS, ...this.overrides } as SettingValues;
    this.listeners.forEach((l) => l());
  }
}
