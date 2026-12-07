import { SMS } from '../__fixtures__/messages';
import { parseMessage } from './parse';

type Parts = [year: number, month: number, day: number, hour: number, minute: number];
const at = ([y, m, d, h, min]: Parts) => new Date(y, m - 1, d, h, min).getTime();

describe('parseMessage', () => {
  it.each([
    ['sent, no phone', SMS.sentNoPhone, { code: 'UL5IU4O3W7', kind: 'sent', amount: 200, party: 'NIMROD MINA', balance: 765.12, cost: 0 }],
    ['sent, with phone', SMS.sentWithPhone, { kind: 'sent', amount: 21, party: 'COLLINS KIPTOO', phone: '0707444791' }],
    ['sent, with cost', SMS.sentWithCost, { kind: 'sent', amount: 130, party: 'Aloise Ndungu', cost: 7, balance: 143.26 }],
    ['paid till', SMS.paid, { kind: 'paid', amount: 20, party: 'Churchill Mukire Mugure', balance: 745.12 }],
    ['paid, name ends with dot', SMS.paidIford, { kind: 'paid', amount: 120, party: 'IFORD ENTERPRISES' }],
    ['paybill, no dot after AM', SMS.paybillSavings, { kind: 'paybill', amount: 50, party: 'IM BANK C2B', account: '02407717546150', balance: 949.26 }],
    ['paybill gas', SMS.paybillGas, { kind: 'paybill', party: 'M-GAS LIMITED', account: '7983760' }],
    ['received, masked phone', SMS.receivedMasked, { kind: 'received', amount: 100, party: 'KENNETH MUTURI', phone: '0795***442' }],
    ['received from bank app', SMS.receivedBank, { kind: 'received', amount: 250, party: 'IM BANK LIMITED- APP', balance: 867.88 }],
    ['fuliza partial repay', SMS.fulizaPartial, { code: 'UKTED3OZPL', kind: 'fuliza_repay', amount: 100, balance: 0 }],
    ['fuliza full repay', SMS.fulizaFull, { kind: 'fuliza_repay', amount: 38.12, balance: 61.88 }],
    ['fuliza borrow', SMS.fulizaBorrow, { kind: 'fuliza_borrow', amount: 100, fee: 1, outstanding: 222.14 }],
  ])('%s', (_label, text, expected) => {
    expect(parseMessage(text)).toMatchObject(expected);
  });

  it('reads 12-hour times correctly around midnight and noon', () => {
    expect(parseMessage(SMS.paybillSavings)?.occurredAt).toBe(at([2026, 11, 29, 0, 3]));
    expect(parseMessage(SMS.receivedMasked)?.occurredAt).toBe(at([2026, 11, 29, 12, 55]));
    expect(parseMessage(SMS.paid)?.occurredAt).toBe(at([2026, 12, 5, 20, 6]));
  });

  it('reads the Fuliza due date and leaves repayment time empty', () => {
    expect(parseMessage(SMS.fulizaBorrow)?.dueAt).toBe(at([2026, 12, 11, 0, 0]));
    expect(parseMessage(SMS.fulizaPartial)?.occurredAt).toBeUndefined();
  });

  it('collapses the double spaces M-PESA puts inside names', () => {
    expect(parseMessage(SMS.receivedBrother)?.party).toBe('antonny njoroge');
  });

  it('returns null instead of throwing for junk and cut-off messages', () => {
    expect(parseMessage(SMS.truncated)).toBeNull();
    expect(parseMessage(SMS.notMpesa)).toBeNull();
    expect(parseMessage('')).toBeNull();
  });

  it('parses every fixture that should be parseable', () => {
    const skip = new Set(['truncated', 'notMpesa']);
    const entries = Object.entries(SMS).filter(([key]) => !skip.has(key));
    entries.forEach(([key, text]) => expect([key, parseMessage(text)]).not.toEqual([key, null]));
  });
});
