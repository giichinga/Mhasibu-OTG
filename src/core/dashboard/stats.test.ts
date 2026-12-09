import type {Transaction} from '../ledger/types';
import {DEFAULTS} from '../settings/store';
import {lifetimeStats} from './stats';

const at = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day, 12).getTime();

function tx(
  kind: Transaction['kind'],
  party: string,
  category: string,
  amount: number,
  occurredAt: number,
): Transaction {
  return {
    id: `${kind}-${party}-${occurredAt}`,
    code: `${kind}-${party}-${occurredAt}`,
    kind,
    party,
    category,
    amount,
    occurredAt,
    provisional: false,
  };
}

describe('lifetimeStats', () => {
  it('ranks three recipients, senders, and largest direct transfers', () => {
    const stats = lifetimeStats(
      [
        tx('sent', 'Amina', 'Other transfers', 200, at(2026, 1, 1)),
        tx('sent', 'Amina', 'Other transfers', 100, at(2026, 1, 2)),
        tx('sent', 'Brian', 'Other transfers', 900, at(2026, 1, 3)),
        tx('sent', 'Chao', 'Other transfers', 750, at(2026, 1, 4)),
        tx('sent', 'Dee', 'Other transfers', 600, at(2026, 1, 5)),
        tx('paybill', 'Power', 'Bills', 3000, at(2026, 1, 6)),
        tx('paid', 'Shop', 'Bills', 4000, at(2026, 1, 7)),
        tx('sent', 'Pochi Shop', 'Bills (Pochi)', 5000, at(2026, 1, 8)),
        tx('received', 'Brian', 'Other received', 400, at(2026, 1, 4)),
        tx('received', 'Brian', 'Other received', 200, at(2026, 1, 5)),
        tx('received', 'Amina', 'Other received', 700, at(2026, 1, 6)),
        tx('received', 'Chao', 'Other received', 500, at(2026, 1, 7)),
        tx('received', 'Dee', 'Other received', 300, at(2026, 1, 8)),
        tx('received', 'Eve', 'Other received', 100, at(2026, 1, 9)),
      ],
      DEFAULTS,
    );

    expect(stats.mostFrequentRecipients).toMatchObject([
      {name: 'Amina', count: 2, total: 300},
      {name: 'Brian', count: 1, total: 900},
      {name: 'Chao', count: 1, total: 750},
    ]);
    expect(stats.topSenders).toMatchObject([
      {name: 'Amina', count: 1, total: 700},
      {name: 'Brian', count: 2, total: 600},
      {name: 'Chao', count: 1, total: 500},
    ]);
    expect(stats.largestSent.map(transaction => transaction.amount)).toEqual([
      900, 750, 600,
    ]);
    expect(stats.largestReceived.map(transaction => transaction.amount)).toEqual([
      700, 500, 400,
    ]);
    expect(
      stats.largestSent.some(transaction => transaction.party === 'Pochi Shop'),
    ).toBe(false);
    expect(
      stats.largestSent.some(transaction => transaction.kind === 'paybill'),
    ).toBe(false);
    expect(
      stats.largestSent.some(transaction => transaction.kind === 'paid'),
    ).toBe(false);
  });

  it('ranks three highest-spend days and months using spending preferences', () => {
    const settings = {
      ...DEFAULTS,
      'counting.excludeSavingsFromSpending': true,
      'counting.feesAsSpending': false,
    };
    const stats = lifetimeStats(
      [
        tx('sent', 'Amina', 'Other transfers', 150, at(2026, 1, 1)),
        tx('paid', 'Shop', 'Bills', 100, at(2026, 1, 1)),
        tx('sent', 'Amina', 'Other transfers', 500, at(2026, 2, 1)),
        tx('sent', 'Amina', 'Other transfers', 350, at(2026, 3, 1)),
        tx('sent', 'Amina', 'Other transfers', 250, at(2026, 3, 2)),
        tx('paybill', 'Bank', 'Savings', 900, at(2026, 1, 1)),
      ],
      settings,
    );

    expect(stats.highestSpendDays.map(day => day.total)).toEqual([
      500, 350, 250,
    ]);
    expect(stats.highestSpendMonths.map(month => month.total)).toEqual([
      600, 500, 250,
    ]);
  });

  it('includes Pochi in bill stats and ranks the top three', () => {
    const stats = lifetimeStats(
      [
        tx('paybill', 'KPLC', 'Bills', 500, at(2026, 1, 1)),
        tx('paid', 'Rent', 'Bills', 1000, at(2026, 1, 2)),
        tx('paybill', 'KPLC', 'Bills', 300, at(2026, 2, 1)),
        tx('paybill', 'Bank', 'Savings', 5000, at(2026, 2, 2)),
        tx('sent', 'Pochi Shop', 'Bills (Pochi)', 7500, at(2026, 2, 3)),
      ],
      DEFAULTS,
    );

    expect(stats.mostFrequentBills).toMatchObject([
      {name: 'KPLC', count: 2, total: 800},
      {name: 'Pochi Shop', count: 1, total: 7500},
      {name: 'Rent', count: 1, total: 1000},
    ]);
    expect(stats.largestBills.map(transaction => transaction.amount)).toEqual([
      7500, 1000, 500,
    ]);
  });
});
