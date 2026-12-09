import {SPEND_KINDS} from '../ledger/ledger';
import type {Transaction} from '../ledger/types';
import type {SettingValues} from '../settings/types';

export interface PartyStats {
  name: string;
  count: number;
  total: number;
}

export interface PeriodStats {
  startAt: number;
  total: number;
}

export interface LifetimeStats {
  mostFrequentRecipients: PartyStats[];
  topSenders: PartyStats[];
  largestSent: Transaction[];
  largestReceived: Transaction[];
  highestSpendDays: PeriodStats[];
  highestSpendMonths: PeriodStats[];
  mostFrequentBills: PartyStats[];
  largestBills: Transaction[];
}

function partyName(tx: Transaction): string {
  return (tx.party ?? '').trim().replace(/\s+/g, ' ');
}

function addParty(
  parties: Map<string, PartyStats>,
  name: string,
  amount: number,
): void {
  const key = name.toLowerCase();
  const current = parties.get(key) ?? {name, count: 0, total: 0};
  current.count += 1;
  current.total += amount;
  parties.set(key, current);
}

function rankedParties(
  parties: Map<string, PartyStats>,
  metric: 'count' | 'total',
): PartyStats[] {
  return [...parties.values()].sort(
    (a, b) =>
      b[metric] - a[metric] ||
      b[metric === 'count' ? 'total' : 'count'] -
        a[metric === 'count' ? 'total' : 'count'] ||
      a.name.localeCompare(b.name),
  ).slice(0, 3);
}

function largestTransactions(
  transactions: readonly Transaction[],
  matches: (tx: Transaction) => boolean,
): Transaction[] {
  return transactions
    .filter(matches)
    .sort((a, b) => b.amount - a.amount || a.occurredAt - b.occurredAt)
    .slice(0, 3);
}

function addPeriodTotal(
  totals: Map<number, number>,
  startAt: number,
  amount: number,
): void {
  if (amount <= 0) return;
  totals.set(startAt, (totals.get(startAt) ?? 0) + amount);
}

function highestPeriods(totals: Map<number, number>): PeriodStats[] {
  return [...totals.entries()]
    .map(([startAt, total]) => ({startAt, total}))
    .sort((a, b) => b.total - a.total || a.startAt - b.startAt)
    .slice(0, 3);
}

function isCountedSpend(tx: Transaction, settings: SettingValues): boolean {
  if (!SPEND_KINDS.has(tx.kind)) return false;
  if (
    settings['counting.excludeSavingsFromSpending'] &&
    tx.category === 'Savings'
  ) {
    return false;
  }
  return !settings['counting.excludeCategories'].some(
    category => category.toLowerCase() === tx.category.toLowerCase(),
  );
}

function isPochiPayment(tx: Transaction, settings: SettingValues): boolean {
  const category = tx.category.trim().toLowerCase();
  return (
    tx.kind === 'sent' &&
    (category === 'bills (pochi)' ||
      category === settings['fallback.pochi'].trim().toLowerCase())
  );
}

function isBillPayment(tx: Transaction, settings: SettingValues): boolean {
  return (
    (tx.kind === 'paybill' ||
      tx.kind === 'paid' ||
      isPochiPayment(tx, settings)) &&
    tx.category.toLowerCase() !== 'savings' &&
    tx.category.toLowerCase() !== 'savings withdrawal'
  );
}

export function lifetimeStats(
  transactions: readonly Transaction[],
  settings: SettingValues,
): LifetimeStats {
  const recipients = new Map<string, PartyStats>();
  const senders = new Map<string, PartyStats>();
  const bills = new Map<string, PartyStats>();
  const dailySpend = new Map<number, number>();
  const monthlySpend = new Map<number, number>();

  for (const tx of transactions) {
    const party = partyName(tx);
    if (party && tx.kind === 'sent' && !isPochiPayment(tx, settings)) {
      addParty(recipients, party, tx.amount);
    }
    if (party && tx.kind === 'received') addParty(senders, party, tx.amount);
    if (isBillPayment(tx, settings)) {
      addParty(bills, party || tx.category, tx.amount);
    }

    const spend =
      (isCountedSpend(tx, settings) ? tx.amount : 0) +
      (settings['counting.feesAsSpending']
        ? (tx.cost ?? 0) + (tx.fee ?? 0)
        : 0);
    if (spend <= 0) continue;

    const date = new Date(tx.occurredAt);
    const dayStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    ).getTime();
    const monthStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      1,
    ).getTime();
    addPeriodTotal(dailySpend, dayStart, spend);
    addPeriodTotal(monthlySpend, monthStart, spend);
  }

  return {
    mostFrequentRecipients: rankedParties(recipients, 'count'),
    topSenders: rankedParties(senders, 'total'),
    largestSent: largestTransactions(
      transactions,
      tx => tx.kind === 'sent' && !isPochiPayment(tx, settings),
    ),
    largestReceived: largestTransactions(
      transactions,
      tx => tx.kind === 'received',
    ),
    highestSpendDays: highestPeriods(dailySpend),
    highestSpendMonths: highestPeriods(monthlySpend),
    mostFrequentBills: rankedParties(bills, 'count'),
    largestBills: largestTransactions(
      transactions,
      tx => isBillPayment(tx, settings),
    ),
  };
}
