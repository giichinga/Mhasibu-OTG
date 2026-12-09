import type { Transaction } from '../ledger/types';
import { DEFAULTS } from '../settings/store';
import type { SettingValues } from '../settings/types';
import { buildAlerts } from './alerts';
import { budgetLines, levelFor } from './budget';
import { colorFor, paletteColorFor, ringCategoryColor } from './colors';
import { formatMoney } from './format';
import { customDateRange, periodRange } from './period';
import { FEES, summarize, summaryConfig, toSlices, transactionsForSlice } from './summary';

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
  it('covers yesterday, previous week, previous month and previous year', () => {
    expect(periodRange('yesterday', NOW, opts)).toMatchObject({ from: D(12, 4, 0), to: D(12, 5, 0), label: 'Yesterday' });
    expect(periodRange('lastWeek', NOW, opts)).toMatchObject({ from: D(11, 23, 0), to: D(11, 30, 0), label: 'Last week' });
    expect(periodRange('lastMonth', NOW, opts)).toMatchObject({ from: D(11, 1, 0), to: D(12, 1, 0), label: 'Last month' });
    expect(periodRange('lastYear', NOW, opts)).toMatchObject({
      from: new Date(2025, 0, 1).getTime(),
      to: new Date(2026, 0, 1).getTime(),
      label: 'Last year',
    });
  });
  it('validates custom date ranges and includes the end date', () => {
    const range = customDateRange('2026-02-28', '2026-03-01');
    expect(range).toMatchObject({
      from: new Date(2026, 1, 28).getTime(),
      to: new Date(2026, 2, 2).getTime(),
    });
    expect(customDateRange('2026-02-29', '2026-03-01')).toBeNull();
    expect(customDateRange('2026-03-02', '2026-03-01')).toBeNull();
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

  it('counts savings as spending by default and includes deposits and payments inside the range only', () => {
    const s = summarize(txs, range, cfg());
    expect(s.spent).toBe(397.5); // includes the 200 savings transfer
    expect(s.received).toBe(750); // includes the 250 savings withdrawal
    expect(s.count).toBe(6);
    expect(s.byCategory[FEES]).toBe(7.5);
  });

  it('can exclude savings transfers and withdrawals from the totals', () => {
    const s = summarize(txs, range, cfg({ 'counting.excludeSavingsFromSpending': true }));
    expect(s.spent).toBe(197.5);
    expect(s.received).toBe(500);
  });

  it('breaks deposits down by category for the Money in tab', () => {
    const s = summarize(txs, range, cfg());
    expect(s.incomeRing.map((x) => x.category)).toEqual(['Upkeep (Dad)', 'Savings withdrawal']);
    const withoutSavings = summarize(txs, range, cfg({ 'counting.excludeSavingsFromSpending': true }));
    expect(withoutSavings.incomeRing.map((x) => x.category)).toEqual(['Upkeep (Dad)']);
  });

  it('can leave fees out and ignore whole categories', () => {
    const s = summarize(txs, range, cfg({ 'counting.feesAsSpending': false, 'counting.excludeCategories': ['brother'] }));
    expect(s.spent).toBe(340); // includes savings by default
    expect(s.byCategory.Brother).toBeUndefined();
  });

  it('builds ring slices that sum to 100% and fold the tail into Other', () => {
    const slices = toSlices({ A: 50, B: 30, C: 10, D: 6, E: 4 }, 3);
    expect(slices.map((x) => x.category)).toEqual(['A', 'B', 'Other']);
    expect(slices[2]?.categories).toEqual(['C', 'D', 'E']);
    expect(slices.reduce((a, b) => a + b.share, 0)).toBeCloseTo(1);
    expect(toSlices({ A: 1, B: 1 }, 3)).toHaveLength(2);
  });

  it('finds transactions for a category slice within the selected period and flow', () => {
    const slice = toSlices({ A: 40, B: 30, C: 20, D: 10 }, 3)[2]!;
    const selected = tx('sent', 'C', 20, D(12, 1));
    const other = tx('sent', 'D', 10, D(12, 2));
    const outside = tx('sent', 'C', 40, D(11, 20));
    const incoming = tx('received', 'C', 50, D(12, 1));
    expect(
      transactionsForSlice([selected, other, outside, incoming], range, slice, 'out'),
    ).toEqual([selected, other]);
    expect(
      transactionsForSlice([selected, incoming], range, slice, 'in'),
    ).toEqual([incoming]);
  });

  it('finds transactions that contribute to the fees ring slice', () => {
    const feeTx = tx('sent', 'Bills', 100, D(12, 1), { cost: 1.5, fee: 0.5 });
    const noFeeTx = tx('sent', 'Bills', 50, D(12, 2));
    const slice = toSlices({ [FEES]: 2 }, 3)[0]!;
    expect(transactionsForSlice([feeTx, noFeeTx], range, slice, 'out')).toEqual([feeTx]);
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

  it('uses stable selected-palette shades for ring categories when enabled', () => {
    const lightShade = paletteColorFor('Barber', '#5B7FE8', false);
    expect(lightShade).toMatch(/^#[0-9A-F]{6}$/i);
    expect(lightShade).toBe(paletteColorFor('Barber', '#5B7FE8', false));
    expect(paletteColorFor('Barber', '#D477A0', false)).not.toBe(lightShade);
    expect(paletteColorFor('Barber', '#5B7FE8', true)).not.toBe(lightShade);
    expect(ringCategoryColor('Savings', false, '#5B7FE8', false)).toBe(
      colorFor('Savings'),
    );
    expect(ringCategoryColor('Savings', true, '#5B7FE8', false)).toBe(
      paletteColorFor('Savings', '#5B7FE8', false),
    );
  });

  it('uses the supplied theme ring colours consistently', () => {
    const ringColors = ['#35A839', '#E62634', '#18B7D0'];
    const color = ringCategoryColor(
      'Groceries',
      true,
      '#35A839',
      false,
      ringColors,
    );

    expect(ringColors).toContain(color);
    expect(
      ringCategoryColor('Groceries', true, '#35A839', false, ringColors),
    ).toBe(color);
    expect(
      ringCategoryColor('Groceries', false, '#35A839', false, ringColors),
    ).toBe(colorFor('Groceries'));
  });
});
