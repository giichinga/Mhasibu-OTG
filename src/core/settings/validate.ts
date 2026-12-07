import type { SettingDef, Validation } from './types';

type Check = (def: never, value: unknown) => Validation;

const ok = (value: unknown): Validation => ({ ok: true, value });
const fail = (reason: string): Validation => ({ ok: false, reason });

function checkBoolean(_def: unknown, v: unknown): Validation {
  return typeof v === 'boolean' ? ok(v) : fail('Must be on or off.');
}

function checkNumber(def: { min: number; max: number }, v: unknown): Validation {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fail('Must be a number.');
  return v >= def.min && v <= def.max ? ok(v) : fail(`Must be between ${def.min} and ${def.max}.`);
}

function checkChoice(def: { options: readonly { value: string }[] }, v: unknown): Validation {
  const known = def.options.some((o) => o.value === v);
  return known ? ok(v) : fail('Not one of the available options.');
}

function checkText(def: { maxLength: number }, v: unknown): Validation {
  if (typeof v !== 'string') return fail('Must be text.');
  const trimmed = v.trim();
  if (trimmed.length === 0) return fail('Cannot be empty.');
  return trimmed.length <= def.maxLength ? ok(trimmed) : fail(`At most ${def.maxLength} characters.`);
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  return items.filter((item) => !seen.has(item.toLowerCase()) && seen.add(item.toLowerCase()));
}

function checkList(_def: unknown, v: unknown): Validation {
  if (!Array.isArray(v) || !v.every((x) => typeof x === 'string')) return fail('Must be a list of text.');
  const cleaned = dedupe(v.map((x: string) => x.trim()).filter(Boolean));
  return cleaned.length <= 50 ? ok(cleaned) : fail('At most 50 items.');
}

function isAmount(n: unknown): boolean {
  return typeof n === 'number' && Number.isFinite(n) && n >= 0;
}

function checkAmounts(_def: unknown, v: unknown): Validation {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return fail('Must be a list of amounts.');
  const entries = Object.entries(v);
  return entries.every(([name, n]) => name.trim() && isAmount(n)) ? ok(v) : fail('Amounts must be 0 or more.');
}

const CHECKS: Record<SettingDef['kind'], Check> = {
  boolean: checkBoolean as Check,
  number: checkNumber as Check,
  choice: checkChoice as Check,
  text: checkText as Check,
  list: checkList as Check,
  amounts: checkAmounts as Check,
};

/** Returns the cleaned value (trimmed text, de-duplicated lists) or the reason it was rejected. */
export function validate(def: SettingDef, value: unknown): Validation {
  return CHECKS[def.kind](def as never, value);
}
