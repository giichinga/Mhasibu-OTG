import { normalizeName } from './normalize';
import type { Direction, MatchType, Rule } from './types';

function seed(pattern: string, category: string, matchType: MatchType = 'exact', direction: Direction = 'out'): Rule {
  const norm = normalizeName(pattern);
  return { id: `seed:${direction}:${matchType}:${norm}`, matchType, pattern: norm, category, direction, source: 'seed' };
}

/** Starter rules taken from your own labelling. Users can override any of them. */
export const SEED_RULES: Rule[] = [
  seed('im bank c2b', 'Savings'),
  seed('antonny njoroge', 'Brother'),
  seed('iford', 'Entertainment', 'contains'),
  seed('eunice muhia', 'Shopping'),
  seed('aduor', 'Groceries', 'contains'),
  seed('poline njue', 'Groceries'),
  seed('churchill', 'Internet & Airtime', 'contains'),
  seed('collins kiptoo', 'Internet & Airtime'),
  seed('novia', 'Internet & Airtime', 'contains'),
  seed('safaricom', 'Internet & Airtime', 'contains'),
  seed('^(sm|lt)\\d+$', 'Bus Fare', 'regex'),
  seed('trans trum', 'Bus Fare', 'contains'),
  seed('david kariuki', 'Upkeep (Dad)', 'exact', 'in'),
  seed('khalil', 'Friends', 'contains', 'in'),
  seed('kenneth muturi', 'Friends', 'exact', 'in'),
  seed('im bank', 'Savings withdrawal', 'contains', 'in'),
  seed('antonny njoroge', 'Brother (received)', 'exact', 'in'),
];
