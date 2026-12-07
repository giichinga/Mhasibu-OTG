import type { ParsedMessage } from '../parser/types';
import type { Categorization } from '../rules/types';

export interface Transaction extends ParsedMessage, Categorization {
  id: string; // `${code}:${kind}`, so a payment and its Fuliza message never collide
  occurredAt: number; // always set here (falls back to when the SMS arrived)
  line?: string; // SIM/line that received the SMS, if known
}
