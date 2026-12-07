import type { Transaction } from '../ledger/types';
import type { Rule } from '../rules/types';

export interface KeyValueStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface TransactionRepo {
  /** Insert or update by id. Returns how many were new. */
  upsertMany(txs: readonly Transaction[]): Promise<number>;
  all(): Promise<Transaction[]>;
  count(): Promise<number>;
  clear(): Promise<void>;
}

/** Only the user's own rules are stored; starter rules live in code. */
export interface RuleRepo {
  all(): Promise<Rule[]>;
  upsert(rule: Rule): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface UnparsedRow {
  id: string;
  body: string;
  receivedAt: number;
}

export interface UnparsedRepo {
  addMany(rows: readonly UnparsedRow[]): Promise<void>;
  all(): Promise<UnparsedRow[]>;
  clear(): Promise<void>;
}
