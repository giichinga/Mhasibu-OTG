import type { Kind, ParsedMessage } from '../parser/types';
import { DEFAULT_FALLBACKS, type Fallbacks } from './fallbacks';
import { directionOf, ruleMatches } from './match';
import { normalizeName } from './normalize';
import type { Categorization, Rule } from './types';

const FIXED: Partial<Record<Kind, string>> = {
  fuliza_repay: 'Fuliza repayment',
  fuliza_borrow: 'Fuliza fee',
};

/** What we guess when no rule matches. The result is flagged provisional. */
export function fallbackCategory(msg: ParsedMessage, fb: Fallbacks): string {
  if (msg.kind === 'received') return fb.received;
  if (msg.kind === 'paid' || msg.kind === 'paybill') return fb.till;
  return msg.phone ? fb.person : fb.pochi;
}

/** `rules` must come from prepareRules(). */
export function categorize(
  msg: ParsedMessage,
  rules: readonly Rule[],
  fallbacks: Fallbacks = DEFAULT_FALLBACKS,
): Categorization {
  const fixed = FIXED[msg.kind];
  if (fixed) return { category: fixed, provisional: false };
  const name = normalizeName(msg.party ?? '');
  const hit = rules.find((r) => ruleMatches(r, name, directionOf(msg.kind)));
  if (hit) return { category: hit.category, ruleId: hit.id, provisional: false };
  return { category: fallbackCategory(msg, fallbacks), provisional: true };
}
