import type { Transaction } from '../ledger/types';
import type { Rule } from '../rules/types';
import type { KeyValueStore, RuleRepo, TransactionRepo, UnparsedRepo, UnparsedRow } from './interfaces';

export class MemoryKv implements KeyValueStore {
  private data = new Map<string, string>();
  async get(key: string) { return this.data.get(key) ?? null; }
  async set(key: string, value: string) { this.data.set(key, value); }
  async delete(key: string) { this.data.delete(key); }
}

export class MemoryTransactions implements TransactionRepo {
  private rows = new Map<string, Transaction>();
  async upsertMany(txs: readonly Transaction[]) {
    const fresh = txs.filter((t) => !this.rows.has(t.id)).length;
    txs.forEach((t) => this.rows.set(t.id, t));
    return fresh;
  }
  async all() { return [...this.rows.values()].sort((a, b) => a.occurredAt - b.occurredAt); }
  async count() { return this.rows.size; }
  async clear() { this.rows.clear(); }
}

export class MemoryRules implements RuleRepo {
  private rows = new Map<string, Rule>();
  async all() { return [...this.rows.values()]; }
  async upsert(rule: Rule) { this.rows.set(rule.id, rule); }
  async remove(id: string) { this.rows.delete(id); }
}

export class MemoryUnparsed implements UnparsedRepo {
  private rows = new Map<string, UnparsedRow>();
  async addMany(rows: readonly UnparsedRow[]) { rows.forEach((r) => this.rows.set(r.id, r)); }
  async all() { return [...this.rows.values()].sort((a, b) => b.receivedAt - a.receivedAt); }
  async clear() { this.rows.clear(); }
}
