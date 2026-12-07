import type { Transaction } from '../ledger/types';
import { directionOf } from './match';
import { normalizeName } from './normalize';
import type { Direction, MatchType, Rule } from './types';

export interface LabelRequest {
  name: string; // normalised, what a new rule would match
  display: string; // as shown on the SMS
  direction: 'in' | 'out';
  count: number;
  total: number;
  lastSeen: number;
}

interface RuleOptions {
  matchType?: MatchType;
  direction?: Direction;
}

/** Build a user rule, e.g. makeUserRule('IFORD ENTERPRISES', 'Entertainment', { matchType: 'contains' }). */
export function makeUserRule(name: string, category: string, opts: RuleOptions = {}): Rule {
  const matchType = opts.matchType ?? 'exact';
  const direction = opts.direction ?? 'any';
  const pattern = matchType === 'regex' ? name : normalizeName(name);
  return { id: `user:${direction}:${matchType}:${pattern}`, matchType, pattern, category, direction, source: 'user' };
}

/** Same id replaces the old rule, so relabelling a payee never creates duplicates. */
export function upsertRule(rules: readonly Rule[], rule: Rule): Rule[] {
  return [...rules.filter((r) => r.id !== rule.id), rule];
}

export function removeRule(rules: readonly Rule[], id: string): Rule[] {
  return rules.filter((r) => r.id !== id);
}

export function listCategories(rules: readonly Rule[]): string[] {
  return [...new Set(rules.map((r) => r.category))].sort();
}

export interface SuggestOptions {
  minCount?: number; // how many times a payee must repeat before we ask
  includeIncoming?: boolean; // also ask about people who send you money
}

function isLabelCandidate(tx: Transaction, includeIncoming: boolean): boolean {
  const wanted = includeIncoming || directionOf(tx.kind) === 'out';
  return tx.provisional && Boolean(tx.party) && wanted;
}

function addToGroup(groups: Map<string, LabelRequest>, tx: Transaction): void {
  const direction = directionOf(tx.kind);
  const name = normalizeName(tx.party ?? '');
  const key = `${direction}|${name}`;
  const prev = groups.get(key) ?? { name, display: tx.party ?? name, direction, count: 0, total: 0, lastSeen: 0 };
  groups.set(key, {
    ...prev,
    count: prev.count + 1,
    total: prev.total + tx.amount,
    lastSeen: Math.max(prev.lastSeen, tx.occurredAt),
  });
}

/** Unlabelled payees that keep coming back: these are the ones worth asking about. */
export function suggestLabels(txs: readonly Transaction[], opts: SuggestOptions = {}): LabelRequest[] {
  const { minCount = 2, includeIncoming = true } = opts;
  const groups = new Map<string, LabelRequest>();
  txs.filter((tx) => isLabelCandidate(tx, includeIncoming)).forEach((tx) => addToGroup(groups, tx));
  return [...groups.values()]
    .filter((g) => g.count >= minCount)
    .sort((a, b) => b.count - a.count || b.total - a.total);
}
