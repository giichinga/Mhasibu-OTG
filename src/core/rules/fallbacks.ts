/** Names used when no rule matches. All four are user-editable in Settings. */
export interface Fallbacks {
  till: string;
  pochi: string;
  person: string;
  received: string;
}

export const DEFAULT_FALLBACKS: Fallbacks = {
  till: 'Bills',
  pochi: 'Bills (Pochi)',
  person: 'Other transfers',
  received: 'Other received',
};
