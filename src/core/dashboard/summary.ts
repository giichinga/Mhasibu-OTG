import { SPEND_KINDS } from '../ledger/ledger';
import type { Transaction } from '../ledger/types';
import type { SettingValues } from '../settings/types';
import type { Range } from './period';

export interface SummaryConfig {
  excludeSavingsFromSpending: boolean;
  feesAsSpending: boolean;
  excluded: readonly string[];
  ringMaxSlices: number;
}

export interface Slice {
  category: string;
  categories: string[];
  amount: number;
  share: number; // 0..1
}

export interface Summary {
  range: Range;
  spent: number;
  received: number;
  count: number; // payments + deposits, not Fuliza bookkeeping messages
  ring: Slice[];
  byCategory: Record<string, number>; // un-grouped, used for budgets
  incomeRing: Slice[]; // the Earn tab: deposits by category
}

export const FEES = 'Fees & charges';
const SAVINGS = 'Savings';
const SAVINGS_OUT = 'Savings withdrawal';

export function summaryConfig(v: SettingValues): SummaryConfig {
  return {
    excludeSavingsFromSpending: v['counting.excludeSavingsFromSpending'],
    feesAsSpending: v['counting.feesAsSpending'],
    excluded: v['counting.excludeCategories'],
    ringMaxSlices: v['display.ringMaxSlices'],
  };
}

function isAllowed(tx: Transaction, cfg: SummaryConfig): boolean {
  return !cfg.excluded.some((c) => c.toLowerCase() === tx.category.toLowerCase());
}

function isSavingsLeg(tx: Transaction): boolean {
  return tx.category === SAVINGS || tx.category === SAVINGS_OUT;
}

function countsAsSpend(tx: Transaction, cfg: SummaryConfig): boolean {
  return SPEND_KINDS.has(tx.kind) && isAllowed(tx, cfg) && (!cfg.excludeSavingsFromSpending || tx.category !== SAVINGS);
}

function countsAsReceived(tx: Transaction, cfg: SummaryConfig): boolean {
  return tx.kind === 'received' && isAllowed(tx, cfg) && (!cfg.excludeSavingsFromSpending || !isSavingsLeg(tx));
}

function sumBy(txs: readonly Transaction[]): Record<string, number> {
  const totals: Record<string, number> = {};
  txs.forEach((t) => {
    totals[t.category] = (totals[t.category] ?? 0) + t.amount;
  });
  return totals;
}

function feeTotal(txs: readonly Transaction[]): number {
  return txs.reduce((sum, t) => sum + (t.cost ?? 0) + (t.fee ?? 0), 0);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Biggest categories first; everything past the limit is folded into "Other". */
export function toSlices(byCategory: Record<string, number>, maxSlices: number): Slice[] {
  const sorted = Object.entries(byCategory).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((s, [, v]) => s + v, 0);
  const head = sorted.slice(0, Math.max(1, maxSlices - 1));
  const rest = sorted.slice(head.length);
  const grouped =
    rest.length > 1
      ? [
          ...head.map(([category, amount]) => ({category, amount, categories: [category]})),
          {
            category: 'Other',
            amount: rest.reduce((s, [, v]) => s + v, 0),
            categories: rest.map(([category]) => category),
          },
        ]
      : sorted.map(([category, amount]) => ({category, amount, categories: [category]}));
  return grouped.map(({category, amount, categories}) => ({
    category,
    categories,
    amount: round2(amount),
    share: total ? amount / total : 0,
  }));
}

function contributesFees(tx: Transaction): boolean {
  return (tx.cost ?? 0) + (tx.fee ?? 0) > 0;
}

function matchesFlow(tx: Transaction, flow: 'in' | 'out'): boolean {
  return flow === 'in' ? tx.kind === 'received' : SPEND_KINDS.has(tx.kind);
}

export function transactionsForSlice(
  txs: readonly Transaction[],
  range: Range,
  slice: Slice,
  flow: 'in' | 'out',
): Transaction[] {
  const feeSlice = flow === 'out' && slice.category === FEES;
  return txs.filter(tx => {
    const inRange = tx.occurredAt >= range.from && tx.occurredAt < range.to;
    const matchesSlice = feeSlice
      ? contributesFees(tx)
      : slice.categories.includes(tx.category) && matchesFlow(tx, flow);
    return inRange && matchesSlice;
  });
}

export function summarize(txs: readonly Transaction[], range: Range, cfg: SummaryConfig): Summary {
  const inRange = txs.filter((t) => t.occurredAt >= range.from && t.occurredAt < range.to);
  const spending = inRange.filter((t) => countsAsSpend(t, cfg));
  const byCategory = sumBy(spending);
  const fees = cfg.feesAsSpending ? feeTotal(inRange) : 0;
  if (fees > 0) byCategory[FEES] = round2(fees);
  const received = inRange.filter((t) => countsAsReceived(t, cfg));
  return {
    range,
    spent: round2(Object.values(byCategory).reduce((s, v) => s + v, 0)),
    received: round2(received.reduce((s, t) => s + t.amount, 0)),
    count: spending.length + received.length,
    ring: toSlices(byCategory, cfg.ringMaxSlices),
    byCategory,
    incomeRing: toSlices(sumBy(received), cfg.ringMaxSlices),
  };
}
