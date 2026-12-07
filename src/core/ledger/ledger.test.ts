import { SMS } from '../__fixtures__/messages';
import { SEED_RULES } from '../rules/seed';
import { ingest, spendByCategory } from './ledger';

const sms = (body: string, date = 5_000) => ({ body, date });

describe('ingest', () => {
  it('skips junk and truncated messages', () => {
    expect(ingest([sms(SMS.notMpesa), sms(SMS.truncated)], SEED_RULES)).toEqual([]);
  });

  it('is safe to import the same inbox twice', () => {
    const once = ingest([sms(SMS.paid)], SEED_RULES);
    const twice = ingest([sms(SMS.paid), sms(SMS.paid)], SEED_RULES);
    expect(twice).toHaveLength(1);
    expect(twice).toEqual(once);
  });

  it('keeps a payment and its Fuliza fee message apart (same code, different kind)', () => {
    const txs = ingest([sms(SMS.sentRodney), sms(SMS.fulizaBorrow)], SEED_RULES);
    expect(txs.map((t) => t.id).sort()).toEqual(['UKUED3UAJW:fuliza_borrow', 'UKUED3UAJW:sent']);
  });

  it('falls back to the SMS arrival time when the message has no date', () => {
    const [tx] = ingest([sms(SMS.fulizaPartial, 123_456)], SEED_RULES);
    expect(tx?.occurredAt).toBe(123_456);
  });

  it('sorts oldest first', () => {
    const txs = ingest([sms(SMS.paid), sms(SMS.paybillSavings)], SEED_RULES);
    expect(txs.map((t) => t.kind)).toEqual(['paybill', 'paid']);
  });
});

describe('configurable fallback names', () => {
  it('uses the names you chose when nothing matches', () => {
    const fb = { till: 'Shops', pochi: 'Pochi', person: 'People', received: 'Income' };
    const [tx] = ingest([sms(SMS.sentRodney)], SEED_RULES, fb);
    expect(tx).toMatchObject({ category: 'Pochi', provisional: true });
  });
});

describe('spendByCategory', () => {
  it('counts only money that left as spending', () => {
    const txs = ingest(
      [sms(SMS.paybillSavings), sms(SMS.paid), sms(SMS.receivedDad), sms(SMS.fulizaPartial)],
      SEED_RULES,
    );
    expect(spendByCategory(txs)).toEqual({ Savings: 50, 'Internet & Airtime': 20 });
  });
});
