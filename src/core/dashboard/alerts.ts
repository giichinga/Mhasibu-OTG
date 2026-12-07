import type { Transaction } from '../ledger/types';
import type { SettingValues } from '../settings/types';
import { budgetLines } from './budget';
import { formatMoney, type MoneyFormat } from './format';
import { periodRange } from './period';
import { summarize, summaryConfig } from './summary';

export interface Alert {
  id: string;
  level: 'info' | 'warn' | 'danger';
  title: string;
  detail: string;
}

interface Ctx {
  txs: readonly Transaction[];
  now: number;
  v: SettingValues;
  money: (n: number) => string;
}

const DAY = 86_400_000;
const SPENDING = new Set(['sent', 'paid', 'paybill']);

export function moneyFormat(v: SettingValues): MoneyFormat {
  return {
    currency: v['general.currency'],
    decimals: v['general.decimals'],
    compact: v['display.compactNumbers'],
    hide: v['privacy.hideAmounts'],
  };
}

/** The latest Fuliza message for each distinct due date (one per loan). */
function latestLoans(txs: readonly Transaction[]): Transaction[] {
  const byDue = new Map<number, Transaction>();
  txs.filter((t) => t.kind === 'fuliza_borrow' && t.dueAt !== undefined).forEach((t) => {
    byDue.set(t.dueAt as number, t);
  });
  return [...byDue.values()];
}

function fulizaAlerts(c: Ctx): Alert[] {
  const window = c.v['alerts.fulizaDueDays'];
  if (window === 0) return [];
  return latestLoans(c.txs).flatMap((t) => {
    const days = Math.ceil(((t.dueAt as number) - c.now) / DAY);
    if (days > window) return [];
    const when = days < 0 ? `overdue by ${-days} day(s)` : `due in ${days} day(s)`;
    return [{
      id: `fuliza:${t.dueAt}`,
      level: days < 0 ? 'danger' : 'warn',
      title: `Fuliza ${when}`,
      detail: `${c.money(t.outstanding ?? t.amount)} outstanding per your last Fuliza message.`,
    } as Alert];
  });
}

export function latestBalance(txs: readonly Transaction[]): number | undefined {
  return [...txs].reverse().find((t) => t.balance !== undefined)?.balance;
}

function lowBalanceAlerts(c: Ctx): Alert[] {
  const limit = c.v['alerts.lowBalance'];
  const balance = latestBalance(c.txs);
  if (limit === 0 || balance === undefined || balance >= limit) return [];
  return [{ id: 'balance:low', level: 'warn', title: 'Low balance', detail: `Your last message shows ${c.money(balance)}.` }];
}

function largePaymentAlerts(c: Ctx): Alert[] {
  const limit = c.v['alerts.largePayment'];
  if (limit === 0) return [];
  const big = c.txs.filter((t) => SPENDING.has(t.kind) && t.amount >= limit && c.now - t.occurredAt <= DAY);
  return big.map((t) => ({
    id: `large:${t.id}`, level: 'info' as const,
    title: `Large payment: ${c.money(t.amount)}`, detail: `To ${t.party ?? 'unknown'} (${t.category}).`,
  }));
}

function summaryFor(c: Ctx, period: 'today' | 'month') {
  const range = periodRange(period, c.now, { weekStart: c.v['general.weekStart'], monthStartDay: c.v['general.monthStartDay'] });
  return summarize(c.txs, range, summaryConfig(c.v));
}

function dailyLimitAlerts(c: Ctx): Alert[] {
  const limit = c.v['alerts.dailyLimit'];
  const today = summaryFor(c, 'today');
  if (limit === 0 || today.spent < limit) return [];
  return [{ id: 'daily:limit', level: 'warn', title: 'Daily limit reached', detail: `${c.money(today.spent)} spent of ${c.money(limit)} today.` }];
}

export function monthBudgetLines(c: Pick<Ctx, 'txs' | 'now' | 'v'>) {
  const month = summaryFor(c as Ctx, 'month');
  return budgetLines({
    byCategory: month.byCategory,
    spentTotal: month.spent,
    categoryBudgets: c.v['budget.monthly'],
    totalBudget: c.v['budget.totalMonthly'],
    alertPercent: c.v['budget.alertPercent'],
  });
}

function budgetAlerts(c: Ctx): Alert[] {
  return monthBudgetLines(c).filter((l) => l.level !== 'ok').map((l) => ({
    id: `budget:${l.category}`,
    level: l.level === 'over' ? ('danger' as const) : ('warn' as const),
    title: `${l.category} budget ${l.level === 'over' ? 'exceeded' : `at ${l.percent}%`}`,
    detail: `${c.money(l.spent)} of ${c.money(l.budget)} this month.`,
  }));
}

export function buildAlerts(txs: readonly Transaction[], now: number, v: SettingValues): Alert[] {
  const c: Ctx = { txs, now, v, money: (n) => formatMoney(n, moneyFormat(v)) };
  return [fulizaAlerts, lowBalanceAlerts, dailyLimitAlerts, budgetAlerts, largePaymentAlerts].flatMap((f) => f(c));
}
