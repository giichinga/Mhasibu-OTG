import type { Transaction } from '../ledger/types';
import { DEFAULTS } from '../settings/store';
import type { SettingValues } from '../settings/types';
import { buildAlerts } from './alerts';
import { budgetLines, levelFor } from './budget';
import { colorFor } from './colors';
import { formatMoney } from './format';
import { periodRange } from './period';
import { FEES, summarize, summaryConfig, toSlices } from './summary';

const D = (m: number, d: number, h = 12) => new Date(2026, m - 1, d, h, 0).getTime();
const NOW = D(12, 5, 21); // Saturday 5 Dec 2026, 21:00
const values = (o: Partial<SettingValues> = {}): SettingValues => ({ ...DEFAULTS, ...o });

let n = 0;
function tx(kind: Transaction['kind'], category: string, amount: number, at: number, extra: Partial<Transaction> = {}): Transaction {
  n += 1;
  return { id: `t${n}:${kind}`, code: `T${n}`, kind, amount, category, occurredAt: at, provisional: false, ...extra };
}

describe('formatMoney', () => {
  const base = { currency: 'Ksh', decimals: 2, compact: false, hide: false };
  it('formats, compacts, hides and handles negatives', () => {
    expect(formatMoney(1234.5, base)).toBe('Ksh 1,234.50');
    expect(formatMoney(1234.5, { ...base, decimals: 0 })).toBe('Ksh 1,235');
    expect(formatMoney(12400, { ...base, compact: true })).toBe('Ksh 12.4k');
    expect(formatMoney(2_500_000, { ...base, compact: true })).toBe('Ksh 2.5M');
    expect(formatMoney(-254.14, base)).toBe('-Ksh 254.14');
    expect(formatMoney(99, { ...base, hide: true })).toBe('Ksh \u2022\u2022\u2022\u2022');
  });
});

describe('periodRange', () => {
  const opts = { weekStart: 'monday' as const, monthStartDay: 1 };
  it('today covers exactly one calendar day', () => {
    const r = periodRange('today', NOW, opts);
    expect(r).toMatchObject({ from: D(12, 5, 0), to: D(12, 6, 0), label: 'Today' });
  });
  it('week respects the chosen first day', () => {
    expect(periodRange('week', NOW, opts).from).toBe(D(11, 30, 0)); // Monday
    expect(periodRange('week', NOW, { ...opts, weekStart: 'sunday' }).from).toBe(D(11, 29, 0));
    expect(periodRange('week', NOW, { ...opts, weekStart: 'saturday' }).from).toBe(D(12, 5, 0));
  });
  it('month can start on payday, looking back to last month if needed', () => {
    expect(periodRange('month', NOW, opts).from).toBe(D(12, 1, 0));
    expect(periodRange('month', NOW, { ...opts, monthStartDay: 25 })).toMatchObject({ from: D(11, 25, 0), to: D(12, 25, 0) });
  });
});

describe('summarize', () => {
  const range = periodRange('week', NOW, { weekStart: 'monday', monthStartDay: 1 });
  const txs = [
    tx('paid', 'Bills', 100, D(12, 1)),
    tx('sent', 'Brother', 50, D(12, 2)),
    tx('paybill', 'Savings', 200, D(12, 2)),
    tx('received', 'Upkeep (Dad)', 500, D(12, 3)),
    tx('received', 'Savings withdrawal', 250, D(12, 3)),
    tx('sent', 'Bills', 999, D(11, 20)), // outside the week
    tx('sent', 'Bills (Pochi)', 40, D(12, 4), { cost: 7, fee: 0.5 }),
    tx('fuliza_repay', 'Fuliza repayment', 80, D(12, 4)),
  ];
  const cfg = (o: Partial<SettingValues> = {}) => summaryConfig(values(o));

  it('counts spending, deposits and payments inside the range only', () => {
    const s = summarize(txs, range, cfg());
    expect(s.spent).toBe(197.5); // 100 + 50 + 40 + fees 7.5, savings excluded
    expect(s.received).toBe(500); // savings withdrawal excluded too
    expect(s.count).toBe(4);
    expect(s.byCategory[FEES]).toBe(7.5);
  });

  it('breaks deposits down by category for the Earn tab', () => {
    const s = summarize(txs, range, cfg());
    expect(s.incomeRing).toEqual([{ category: 'Upkeep (Dad)', amount: 500, share: 1 }]);
    const withSavings = summarize(txs, range, cfg({ 'counting.savingsAsSpending': true }));
    expect(withSavings.incomeRing.map((x) => x.category)).toEqual(['Upkeep (Dad)', 'Savings withdrawal']);
  });

  it('can count savings as spending', () => {
    const s = summarize(txs, range, cfg({ 'counting.savingsAsSpending': true }));
    expect(s.spent).toBe(397.5);
    expect(s.received).toBe(750);
  });

  it('can leave fees out and ignore whole categories', () => {
    const s = summarize(txs, range, cfg({ 'counting.feesAsSpending': false, 'counting.excludeCategories': ['brother'] }));
    expect(s.spent).toBe(140);
    expect(s.byCategory.Brother).toBeUndefined();
  });

  it('builds ring slices that sum to 100% and fold the tail into Other', () => {
    const slices = toSlices({ A: 50, B: 30, C: 10, D: 6, E: 4 }, 3);
    expect(slices.map((x) => x.category)).toEqual(['A', 'B', 'Other']);
    expect(slices.reduce((a, b) => a + b.share, 0)).toBeCloseTo(1);
    expect(toSlices({ A: 1, B: 1 }, 3)).toHaveLength(2);
  });
});

describe('budgets', () => {
  it('assigns levels and sorts the worst first', () => {
    expect(levelFor(79, 80)).toBe('ok');
    expect(levelFor(80, 80)).toBe('warn');
    expect(levelFor(100, 80)).toBe('over');
    const lines = budgetLines({
      byCategory: { Bills: 900, Fun: 50 }, spentTotal: 950,
      categoryBudgets: { Bills: 1000, Fun: 500, Unused: 0 }, totalBudget: 2000, alertPercent: 80,
    });
    expect(lines.map((l) => [l.category, l.percent, l.level])).toEqual([['Bills', 90, 'warn'], ['Total', 48, 'ok'], ['Fun', 10, 'ok']]);
  });
});

describe('buildAlerts', () => {
  const loan = tx('fuliza_borrow', 'Fuliza fee', 100, D(12, 2), { dueAt: D(12, 11, 0), outstanding: 603 });
  const titles = (txs: Transaction[], o: Partial<SettingValues> = {}) => buildAlerts(txs, NOW, values(o)).map((a) => a.title);

  it('warns about Fuliza only inside your reminder window', () => {
    expect(titles([loan])).toEqual([]); // due in 6 days, default window 3
    expect(titles([loan], { 'alerts.fulizaDueDays': 7 })).toEqual(['Fuliza due in 6 day(s)']);
    expect(titles([loan], { 'alerts.fulizaDueDays': 0 })).toEqual([]);
    const overdue = { ...loan, dueAt: D(12, 3, 0) };
    expect(buildAlerts([overdue], NOW, values())[0]).toMatchObject({ level: 'danger' });
  });

  it('flags low balance, large payments and the daily limit when enabled', () => {
    const txs = [tx('paid', 'Bills', 600, D(12, 5, 18), { balance: 40 })];
    expect(titles(txs)).toEqual([]);
    const all = titles(txs, { 'alerts.lowBalance': 100, 'alerts.largePayment': 500, 'alerts.dailyLimit': 500 });
    expect(all).toEqual(expect.arrayContaining(['Low balance', 'Daily limit reached', 'Large payment: Ksh 600.00']));
  });

  it('warns when a monthly budget is nearly or fully used', () => {
    const txs = [tx('paid', 'Bills', 1500, D(12, 2))];
    expect(titles(txs, { 'budget.monthly': { Bills: 1600 } })).toEqual(['Bills budget at 94%']);
    expect(titles(txs, { 'budget.monthly': { Bills: 1000 } })).toEqual(['Bills budget exceeded']);
  });

  it('respects the hide-amounts privacy setting in alert text', () => {
    const [alert] = buildAlerts([loan], NOW, values({ 'alerts.fulizaDueDays': 7, 'privacy.hideAmounts': true }));
    expect(alert?.detail).not.toMatch(/603/);
  });
});

describe('colorFor', () => {
  it('is stable for known and custom categories', () => {
    expect(colorFor('Savings')).toBe('#34CFD4');
    expect(colorFor('Barber')).toBe(colorFor('Barber'));
    expect(colorFor('Barber')).toMatch(/^#[0-9A-F]{6}$/i);
  });
});
