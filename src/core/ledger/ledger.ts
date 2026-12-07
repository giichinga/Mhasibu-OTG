import { parseMessage } from '../parser/parse';
import type { ParsedMessage, RawSms } from '../parser/types';
import { categorize } from '../rules/categorize';
import { DEFAULT_FALLBACKS, type Fallbacks } from '../rules/fallbacks';
import { prepareRules } from '../rules/match';
import type { Rule } from '../rules/types';
import type { Transaction } from './types';

export const SPEND_KINDS = new Set(['sent', 'paid', 'paybill']);

export function toTransaction(
  msg: ParsedMessage,
  sms: RawSms,
  rules: readonly Rule[],
  fallbacks: Fallbacks = DEFAULT_FALLBACKS,
): Transaction {
  return {
    ...msg,
    ...categorize(msg, rules, fallbacks),
    id: `${msg.code}:${msg.kind}`,
    occurredAt: msg.occurredAt ?? sms.date,
    line: sms.line,
  };
}

function parseOne(sms: RawSms, rules: readonly Rule[], fb: Fallbacks): Transaction[] {
  const msg = parseMessage(sms.body);
  return msg ? [toTransaction(msg, sms, rules, fb)] : [];
}

/** Parse + categorise an inbox. Re-importing the same SMS is harmless (id is the key). */
export function ingest(
  inbox: readonly RawSms[],
  rules: readonly Rule[],
  fallbacks: Fallbacks = DEFAULT_FALLBACKS,
): Transaction[] {
  const prepared = prepareRules(rules);
  const byId = new Map<string, Transaction>();
  inbox.flatMap((sms) => parseOne(sms, prepared, fallbacks)).forEach((tx) => byId.set(tx.id, tx));
  return [...byId.values()].sort((a, b) => a.occurredAt - b.occurredAt);
}

/** Call after the user labels a payee or edits a fallback name: history updates instantly. */
export function recategorize(
  txs: readonly Transaction[],
  rules: readonly Rule[],
  fallbacks: Fallbacks = DEFAULT_FALLBACKS,
): Transaction[] {
  const prepared = prepareRules(rules);
  return txs.map((tx) => ({ ...tx, ...categorize(tx, prepared, fallbacks) }));
}

export function spendByCategory(txs: readonly Transaction[]): Record<string, number> {
  const totals: Record<string, number> = {};
  txs.filter((t) => SPEND_KINDS.has(t.kind)).forEach((t) => {
    totals[t.category] = (totals[t.category] ?? 0) + t.amount;
  });
  return totals;
}
