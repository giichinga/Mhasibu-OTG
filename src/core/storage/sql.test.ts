import { SMS } from '../__fixtures__/messages';
import { ingest } from '../ledger/ledger';
import { makeUserRule } from '../rules/labeling';
import { SEED_RULES } from '../rules/seed';
import { MIGRATIONS, migrate, SqlKv, SqlRules, SqlTransactions, SqlUnparsed } from './sql';
import { openTestDb } from './sqljs.testkit';

const sample = () => ingest(Object.values(SMS).map((body, i) => ({ body, date: 9_000 + i, line: 'sim1' })), SEED_RULES);

describe('SQLite storage', () => {
  it('migrates once and is safe to run again', async () => {
    const db = await openTestDb();
    await migrate(db);
    await migrate(db);
    const [row] = await db.all<{ user_version: number }>('PRAGMA user_version');
    expect(row?.user_version).toBe(MIGRATIONS.length);
  });

  it('round-trips every transaction field exactly', async () => {
    const db = await openTestDb();
    await migrate(db);
    const repo = new SqlTransactions(db);
    const txs = sample();
    expect(await repo.upsertMany(txs)).toBe(txs.length);
    expect(await repo.all()).toEqual(txs);
  });

  it('upserts instead of duplicating, and reports only new rows', async () => {
    const db = await openTestDb();
    await migrate(db);
    const repo = new SqlTransactions(db);
    const txs = sample();
    await repo.upsertMany(txs);
    const changed = txs.map((t, i) => (i === 0 ? { ...t, category: 'Renamed' } : t));
    expect(await repo.upsertMany(changed)).toBe(0);
    expect(await repo.count()).toBe(txs.length);
    expect((await repo.all()).some((t) => t.category === 'Renamed')).toBe(true);
  });

  it('keeps and removes user rules', async () => {
    const db = await openTestDb();
    await migrate(db);
    const repo = new SqlRules(db);
    const rule = makeUserRule('Rodney', 'Barber', { matchType: 'contains', direction: 'out' });
    await repo.upsert(rule);
    await repo.upsert({ ...rule, category: 'Haircut' });
    expect(await repo.all()).toEqual([{ ...rule, category: 'Haircut' }]);
    await repo.remove(rule.id);
    expect(await repo.all()).toEqual([]);
  });

  it('stores key-values and unparsed messages', async () => {
    const db = await openTestDb();
    await migrate(db);
    const kv = new SqlKv(db);
    await kv.set('a', '1');
    await kv.set('a', '2');
    expect(await kv.get('a')).toBe('2');
    await kv.delete('a');
    expect(await kv.get('a')).toBeNull();
    const unparsed = new SqlUnparsed(db);
    await unparsed.addMany([{ id: 'x', body: 'odd sms', receivedAt: 5 }]);
    await unparsed.addMany([{ id: 'x', body: 'odd sms', receivedAt: 5 }]);
    expect(await unparsed.all()).toHaveLength(1);
  });
});
