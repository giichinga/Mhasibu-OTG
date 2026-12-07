import type { Transaction } from '../ledger/types';
import { ingest } from '../ledger/ledger';
import { parseMessage } from '../parser/parse';
import type { RawSms } from '../parser/types';
import type { Fallbacks } from '../rules/fallbacks';
import type { Rule } from '../rules/types';
import type { SettingValues } from '../settings/types';
import type { KeyValueStore, TransactionRepo, UnparsedRepo, UnparsedRow } from '../storage/interfaces';
import type { SmsSource } from './sms';

export const CURSOR_KEY = 'import.cursor';
const OVERLAP_MS = 2 * 3_600_000; // re-read a little history; duplicates are harmless
const DAY_MS = 86_400_000;

export interface SyncReport {
  status: 'ok' | 'no-permission';
  read: number;
  added: number;
  unparsed: number;
  since: number;
}

export interface SyncDeps {
  source: SmsSource;
  transactions: TransactionRepo;
  unparsed: UnparsedRepo;
  kv: KeyValueStore;
  rules: readonly Rule[];
  fallbacks: Fallbacks;
  values: SettingValues;
  now: number;
}

export function sinceFor(cursor: string | null, firstImportDays: number, now: number): number {
  const saved = Number(cursor);
  return saved > 0 ? Math.max(0, saved - OVERLAP_MS) : now - firstImportDays * DAY_MS;
}

export function senderAllowed(sms: RawSms, senders: readonly string[]): boolean {
  if (!sms.address) return true; // some phones hide it; the parser is strict anyway
  return senders.some((s) => s.toLowerCase() === sms.address?.toLowerCase());
}

function djb2(text: string): string {
  return [...text].reduce((h, ch) => ((h << 5) + h + ch.charCodeAt(0)) >>> 0, 5381).toString(36);
}

function looksLikeMpesa(body: string): boolean {
  return /m-pesa|ksh/i.test(body);
}

export function unparsedRows(messages: readonly RawSms[]): UnparsedRow[] {
  return messages
    .filter((m) => looksLikeMpesa(m.body) && parseMessage(m.body) === null)
    .map((m) => ({ id: `${m.date}:${djb2(m.body)}`, body: m.body, receivedAt: m.date }));
}

async function fetchMessages(deps: SyncDeps, since: number): Promise<RawSms[]> {
  const senders = deps.values['import.senders'];
  const all = await deps.source.read({ sinceMs: since, senders });
  return all.filter((m) => senderAllowed(m, senders));
}

async function store(deps: SyncDeps, messages: readonly RawSms[]): Promise<{ added: number; unparsed: number }> {
  const txs: Transaction[] = ingest(messages, deps.rules, deps.fallbacks);
  const added = await deps.transactions.upsertMany(txs);
  const bad = deps.values['import.keepUnparsed'] ? unparsedRows(messages) : [];
  await deps.unparsed.addMany(bad);
  return { added, unparsed: bad.length };
}

async function granted(source: SmsSource): Promise<boolean> {
  return (await source.hasPermission()) || (await source.requestPermission());
}

export async function runSync(deps: SyncDeps): Promise<SyncReport> {
  const since = sinceFor(await deps.kv.get(CURSOR_KEY), deps.values['import.firstImportDays'], deps.now);
  if (!(await granted(deps.source))) return { status: 'no-permission', read: 0, added: 0, unparsed: 0, since };
  const messages = await fetchMessages(deps, since);
  const result = await store(deps, messages);
  const newest = Math.max(0, ...messages.map((m) => m.date));
  if (newest > 0) await deps.kv.set(CURSOR_KEY, String(newest));
  return { status: 'ok', read: messages.length, since, ...result };
}
