import { SMS } from './__fixtures__/messages';
import { FinanceEngine } from './engine';
import type { SmsQuery, SmsSource } from './import/sms';
import { parseMessage } from './parser/parse';
import type { RawSms } from './parser/types';
import { migrate, SqlKv, SqlRules, SqlTransactions, SqlUnparsed } from './storage/sql';
import { openTestDb } from './storage/sqljs.testkit';

const NOW = new Date(2026, 11, 5, 21, 0).getTime(); // Sat 5 Dec 2026, 21:00

// Fuliza texts carry no date of their own; in real life they arrive together with the payment they fund.
const UNDATED_ARRIVAL = new Date(2026, 10, 30, 15, 0).getTime();

function inboxFromFixtures(): RawSms[] {
  return Object.values(SMS).map((body) => ({ body, address: 'MPESA', date: parseMessage(body)?.occurredAt ?? UNDATED_ARRIVAL }));
}

class FakeSms implements SmsSource {
  queries: SmsQuery[] = [];
  constructor(public inbox: RawSms[], public allowed = true) {}
  async hasPermission() { return this.allowed; }
  async requestPermission() { return this.allowed; }
  async read(q: SmsQuery) {
    this.queries.push(q);
    return this.inbox.filter((m) => m.date >= q.sinceMs);
  }
}

async function build(sms: FakeSms, db?: Awaited<ReturnType<typeof openTestDb>>) {
  const conn = db ?? (await openTestDb());
  await migrate(conn);
  const engine = new FinanceEngine({
    kv: new SqlKv(conn), transactions: new SqlTransactions(conn), rules: new SqlRules(conn),
    unparsed: new SqlUnparsed(conn), sms, clock: () => NOW,
  });
  await engine.init();
  return { engine, conn };
}

describe('FinanceEngine end to end', () => {
  it('imports the inbox, categorises it, and builds the dashboard', async () => {
    const { engine } = await build(new FakeSms(inboxFromFixtures()));
    const report = await engine.sync();
    expect(report).toMatchObject({ status: 'ok' });
    expect(report.added).toBeGreaterThan(20);
    const today = engine.dashboard('today');
    expect(today.summary.spent).toBe(220); // 200 to Nimrod + 20 airtime
    expect(today.summary.count).toBe(2);
    expect(today.money(220)).toBe('Ksh 220.00');
    expect(today.balance).toBe(745.12);
    expect(today.recent[0]?.party).toBe('Churchill Mukire Mugure');
  });

  it('only reads new messages on the next sync', async () => {
    const sms = new FakeSms(inboxFromFixtures());
    const { engine } = await build(sms);
    await engine.sync();
    const second = await engine.sync();
    expect(second.added).toBe(0);
    expect(sms.queries[1]!.sinceMs).toBeGreaterThan(sms.queries[0]!.sinceMs);
  });

  it('ignores other senders, keeps unreadable M-PESA texts, and skips OTPs', async () => {
    const inbox = [...inboxFromFixtures(), { body: SMS.paid.replace('UL5IU4PA6X', 'ZZ12345678'), address: 'SOMEONE', date: NOW }];
    const { engine, conn } = await build(new FakeSms(inbox));
    const report = await engine.sync();
    expect(report.unparsed).toBe(1); // the truncated Novia message, not the OTP
    expect((await new SqlUnparsed(conn).all())[0]?.body).toMatch(/Novia/);
    expect(engine.transactions().some((t) => t.code === 'ZZ12345678')).toBe(false);
  });

  it('reports a missing permission instead of failing', async () => {
    const { engine } = await build(new FakeSms(inboxFromFixtures(), false));
    expect(await engine.sync()).toMatchObject({ status: 'no-permission', read: 0 });
  });

  it('labelling a payee updates history, suggestions and notifies the UI', async () => {
    const { engine } = await build(new FakeSms(inboxFromFixtures()));
    await engine.sync();
    expect(engine.suggestions().map((s) => s.name)).toContain('patrick mwakalu');
    const seen: number[] = [];
    engine.subscribe(() => seen.push(engine.getVersion()));
    await engine.labelPayee('Patrick Mwakalu', 'Rent');
    const patrick = engine.transactions().filter((t) => t.party === 'patrick mwakalu');
    expect(patrick.every((t) => t.category === 'Rent')).toBe(true);
    expect(engine.suggestions().map((s) => s.name)).not.toContain('patrick mwakalu');
    expect(seen.length).toBeGreaterThan(0);
  });

  it('custom billers survive a restart', async () => {
    const sms = new FakeSms(inboxFromFixtures());
    const first = await build(sms);
    await first.engine.sync();
    await first.engine.labelPayee('rodney', 'Barber', { matchType: 'contains' });
    await first.engine.settings.set('general.currency', 'KES');
    const { engine } = await build(sms, first.conn);
    expect(engine.settings.get('general.currency')).toBe('KES');
    expect(engine.transactions().find((t) => t.party === 'RODNEY AMUDAVI')?.category).toBe('Barber');
    expect(await engine.userRules()).toHaveLength(1);
  });

  it('renaming a default category in settings renames it across history', async () => {
    const { engine } = await build(new FakeSms(inboxFromFixtures()));
    await engine.sync();
    await engine.settings.set('fallback.pochi', 'Informal payments');
    await new Promise((r) => setTimeout(r, 20));
    const rodney = engine.transactions().find((t) => t.party === 'RODNEY AMUDAVI');
    expect(rodney).toMatchObject({ category: 'Informal payments', provisional: true });
  });

  it('lets you switch off a starter rule', async () => {
    const { engine } = await build(new FakeSms(inboxFromFixtures()));
    await engine.sync();
    const iford = () => engine.transactions().find((t) => t.party === 'IFORD ENTERPRISES');
    expect(iford()?.category).toBe('Entertainment');
    await engine.hideSeedRule('seed:out:contains:iford', true);
    expect(iford()).toMatchObject({ category: 'Bills', provisional: true });
    await engine.hideSeedRule('seed:out:contains:iford', false);
    expect(iford()?.category).toBe('Entertainment');
  });

  it('can disable all starter rules at once', async () => {
    const { engine } = await build(new FakeSms(inboxFromFixtures()));
    await engine.sync();
    await engine.hideAllSeedRules();
    expect(await engine.effectiveRules()).toHaveLength(0);
    expect(engine.transactions().find((t) => t.party === 'IFORD ENTERPRISES')).toMatchObject({
      category: 'Bills',
      provisional: true,
    });
  });
});

describe('FinanceEngine helpers for the UI', () => {
  it('lists known categories, including custom ones, without Fuliza bookkeeping', async () => {
    const { engine } = await build(new FakeSms(inboxFromFixtures()));
    await engine.sync();
    await engine.labelPayee('nobody yet', 'Gym');
    const names = engine.knownCategories();
    expect(names).toEqual(expect.arrayContaining(['Gym', 'Savings', 'Bills (Pochi)', 'Entertainment']));
    expect(names.some((n) => n.startsWith('Fuliza'))).toBe(false);
  });
});
