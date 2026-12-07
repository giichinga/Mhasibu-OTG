import type { Kind } from './types';

const MONEY = '[\\d,]+\\.\\d{2}';
const AMOUNT = `Ksh ?(?<amount>${MONEY})`;
const STAMP = '(?<date>\\d{1,2}/\\d{1,2}/\\d{2}) at (?<time>\\d{1,2}:\\d{2} [AP]M)';
const PHONE = '(?<phone>\\d{10}|\\d{4}\\*{3}\\d{3})';
const DAY = '\\d{1,2}/\\d{1,2}/\\d{2}';

export interface Matcher {
  kind: Kind;
  re: RegExp;
}

/**
 * Order matters: paybill must be tried before sent, because
 * "sent to X for account Y" would also satisfy the plain "sent to X" pattern.
 */
export const MATCHERS: Matcher[] = [
  {
    kind: 'paybill',
    re: new RegExp(`${AMOUNT} sent to (?<party>.+?) for account (?<account>\\S+) on ${STAMP}`),
  },
  {
    kind: 'sent',
    re: new RegExp(`${AMOUNT} sent to (?<party>.+?)(?: ${PHONE})? on ${STAMP}`),
  },
  {
    kind: 'paid',
    re: new RegExp(`${AMOUNT} paid to (?<party>.+?)\\.? on ${STAMP}`),
  },
  {
    kind: 'received',
    re: new RegExp(`received ${AMOUNT} from (?<party>.+?)(?: ${PHONE})? on ${STAMP}`),
  },
  {
    kind: 'fuliza_repay',
    re: new RegExp(`${AMOUNT} from your M-PESA has been used to (?<mode>fully|partially) pay your outstanding Fuliza`),
  },
  {
    kind: 'fuliza_borrow',
    re: new RegExp(
      `Fuliza M-PESA amount is ${AMOUNT}\\. Access Fee charged Ksh ?(?<fee>${MONEY})\\. ` +
        `Total Fuliza M-PESA outstanding amount is Ksh ?(?<outstanding>${MONEY}) due on (?<due>${DAY})`,
    ),
  },
];

export const CODE_RE = /^\s*([A-Z0-9]{10})\b/;
export const BALANCE_RE = new RegExp(`M-PESA balance is (?:Ksh ?)?(${MONEY})`);
export const COST_RE = new RegExp(`Transaction cost, Ksh ?(${MONEY})`);
