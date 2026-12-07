import type { Transaction } from '../ledger/types';
import type { Kind } from '../parser/types';
import type { Direction, MatchType, Rule } from '../rules/types';
import type { KeyValueStore, RuleRepo, TransactionRepo, UnparsedRepo, UnparsedRow } from './interfaces';

/** The only thing the app has to provide: a tiny async SQLite wrapper (op-sqlite in RN, sql.js in tests). */
export interface SqlDb {
  run(sql: string, params?: readonly (string | number | null)[]): Promise<void>;
  all<T>(sql: string, params?: readonly (string | number | null)[]): Promise<T[]>;
}

/** Append new migrations to the end; never edit an old one. */
export const MIGRATIONS: string[][] = [
  [
    `CREATE TABLE transactions (
       id TEXT PRIMARY KEY, code TEXT NOT NULL, kind TEXT NOT NULL, amount REAL NOT NULL,
       party TEXT, phone TEXT, account TEXT, occurred_at INTEGER NOT NULL, balance REAL,
       cost REAL, fee REAL, outstanding REAL, due_at INTEGER, line TEXT,
       category TEXT NOT NULL, rule_id TEXT, provisional INTEGER NOT NULL)`,
    'CREATE INDEX idx_tx_time ON transactions(occurred_at)',
    `CREATE TABLE rules (
       id TEXT PRIMARY KEY, match_type TEXT NOT NULL, pattern TEXT NOT NULL,
       category TEXT NOT NULL, direction TEXT NOT NULL, source TEXT NOT NULL)`,
    'CREATE TABLE kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
    'CREATE TABLE unparsed (id TEXT PRIMARY KEY, body TEXT NOT NULL, received_at INTEGER NOT NULL)',
  ],
];

async function currentVersion(db: SqlDb): Promise<number> {
  const rows = await db.all<{ user_version: number }>('PRAGMA user_version');
  return rows[0]?.user_version ?? 0;
}

async function applyMigration(db: SqlDb, statements: string[], version: number): Promise<void> {
  await db.run('BEGIN');
  try {
    for (const sql of statements) await db.run(sql);
    await db.run(`PRAGMA user_version = ${version}`);
    await db.run('COMMIT');
  } catch (error) {
    await db.run('ROLLBACK');
    throw error;
  }
}

export async function migrate(db: SqlDb): Promise<void> {
  const done = await currentVersion(db);
  for (let i = done; i < MIGRATIONS.length; i++) {
    await applyMigration(db, MIGRATIONS[i] ?? [], i + 1);
  }
}

// ------------------------------------------------------------------ key-value
export class SqlKv implements KeyValueStore {
  constructor(private readonly db: SqlDb) {}

  async get(key: string) {
    const rows = await this.db.all<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key]);
    return rows[0]?.value ?? null;
  }

  async set(key: string, value: string) {
    await this.db.run('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, value]);
  }

  async delete(key: string) {
    await this.db.run('DELETE FROM kv WHERE key = ?', [key]);
  }
}

// --------------------------------------------------------------- transactions
const COLS = [
  'id', 'code', 'kind', 'amount', 'party', 'phone', 'account', 'occurred_at', 'balance',
  'cost', 'fee', 'outstanding', 'due_at', 'line', 'category', 'rule_id', 'provisional',
] as const;

const UPSERT_SQL =
  `INSERT INTO transactions (${COLS.join(',')}) VALUES (${COLS.map(() => '?').join(',')}) ` +
  `ON CONFLICT(id) DO UPDATE SET ${COLS.filter((c) => c !== 'id').map((c) => `${c}=excluded.${c}`).join(',')}`;

const nul = <T>(v: T | undefined): T | null => (v === undefined ? null : v);
const opt = <T>(v: T | null): T | undefined => (v === null ? undefined : v);

function toParams(t: Transaction): (string | number | null)[] {
  return [
    t.id, t.code, t.kind, t.amount, nul(t.party), nul(t.phone), nul(t.account), t.occurredAt,
    nul(t.balance), nul(t.cost), nul(t.fee), nul(t.outstanding), nul(t.dueAt), nul(t.line),
    t.category, nul(t.ruleId), t.provisional ? 1 : 0,
  ];
}

type Row = Record<(typeof COLS)[number], string | number | null>;

function fromRow(r: Row): Transaction {
  return {
    id: r.id as string, code: r.code as string, kind: r.kind as Kind, amount: r.amount as number,
    party: opt(r.party as string | null), phone: opt(r.phone as string | null), account: opt(r.account as string | null),
    occurredAt: r.occurred_at as number, balance: opt(r.balance as number | null), cost: opt(r.cost as number | null),
    fee: opt(r.fee as number | null), outstanding: opt(r.outstanding as number | null), dueAt: opt(r.due_at as number | null),
    line: opt(r.line as string | null), category: r.category as string, ruleId: opt(r.rule_id as string | null),
    provisional: r.provisional === 1,
  };
}

export class SqlTransactions implements TransactionRepo {
  constructor(private readonly db: SqlDb) {}

  async count() {
    const rows = await this.db.all<{ n: number }>('SELECT COUNT(*) AS n FROM transactions');
    return rows[0]?.n ?? 0;
  }

  async upsertMany(txs: readonly Transaction[]) {
    const before = await this.count();
    await this.db.run('BEGIN');
    try {
      for (const t of txs) await this.db.run(UPSERT_SQL, toParams(t));
      await this.db.run('COMMIT');
    } catch (error) {
      await this.db.run('ROLLBACK');
      throw error;
    }
    return (await this.count()) - before;
  }

  async all() {
    const rows = await this.db.all<Row>('SELECT * FROM transactions ORDER BY occurred_at, id');
    return rows.map(fromRow);
  }

  async clear() {
    await this.db.run('DELETE FROM transactions');
  }
}

// ---------------------------------------------------------------------- rules
interface RuleRow { id: string; match_type: string; pattern: string; category: string; direction: string; source: string }

export class SqlRules implements RuleRepo {
  constructor(private readonly db: SqlDb) {}

  async all(): Promise<Rule[]> {
    const rows = await this.db.all<RuleRow>('SELECT * FROM rules');
    return rows.map((r) => ({
      id: r.id, matchType: r.match_type as MatchType, pattern: r.pattern,
      category: r.category, direction: r.direction as Direction, source: r.source as Rule['source'],
    }));
  }

  async upsert(rule: Rule) {
    await this.db.run(
      `INSERT INTO rules (id, match_type, pattern, category, direction, source) VALUES (?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET category = excluded.category`,
      [rule.id, rule.matchType, rule.pattern, rule.category, rule.direction, rule.source],
    );
  }

  async remove(id: string) {
    await this.db.run('DELETE FROM rules WHERE id = ?', [id]);
  }
}

// ------------------------------------------------------------------- unparsed
export class SqlUnparsed implements UnparsedRepo {
  constructor(private readonly db: SqlDb) {}

  async addMany(rows: readonly UnparsedRow[]) {
    for (const r of rows) {
      await this.db.run('INSERT OR IGNORE INTO unparsed (id, body, received_at) VALUES (?,?,?)', [r.id, r.body, r.receivedAt]);
    }
  }

  async all(): Promise<UnparsedRow[]> {
    const rows = await this.db.all<{ id: string; body: string; received_at: number }>('SELECT * FROM unparsed ORDER BY received_at DESC');
    return rows.map((r) => ({ id: r.id, body: r.body, receivedAt: r.received_at }));
  }

  async clear() {
    await this.db.run('DELETE FROM unparsed');
  }
}
