export type MatchType = 'exact' | 'contains' | 'regex';
export type Direction = 'in' | 'out' | 'any';

/** "If the name is X, the category is Y". Users create these when they label a payment. */
export interface Rule {
  id: string;
  matchType: MatchType;
  pattern: string; // always stored normalised (lowercase, single spaces)
  category: string;
  direction: Direction;
  source: 'seed' | 'user';
}

export interface Categorization {
  category: string;
  ruleId?: string;
  provisional: boolean; // true = guessed from structure, ask the user to confirm
}
