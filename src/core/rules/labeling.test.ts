import { SMS } from '../__fixtures__/messages';
import { ingest, recategorize } from '../ledger/ledger';
import { listCategories, makeUserRule, removeRule, suggestLabels, upsertRule } from './labeling';
import { SEED_RULES } from './seed';

const inbox = Object.values(SMS).map((body, i) => ({ body, date: 1_000 + i }));

describe('suggestLabels', () => {
  const txs = ingest(inbox, SEED_RULES);

  it('asks about payees that repeat and are still unlabelled', () => {
    const names = suggestLabels(txs).map((s) => s.name);
    expect(names).toEqual(expect.arrayContaining(['patrick mwakalu', 'swaleh asnan']));
  });

  it('summarises how often and how much', () => {
    const patrick = suggestLabels(txs).find((s) => s.name === 'patrick mwakalu');
    expect(patrick).toMatchObject({ count: 2, total: 300, direction: 'out' });
  });

  it('does not ask about labelled payees or one-offs', () => {
    const names = suggestLabels(txs).map((s) => s.name);
    expect(names).not.toContain('iford enterprises');
    expect(names).not.toContain('rodney amudavi');
  });

  it('can skip people who send you money', () => {
    const names = suggestLabels(txs, { includeIncoming: false }).map((s) => s.name);
    expect(names).not.toContain('swaleh asnan');
    expect(names).toContain('patrick mwakalu');
  });

  it('can be made more eager', () => {
    expect(suggestLabels(txs, { minCount: 1 }).map((s) => s.name)).toContain('rodney amudavi');
  });
});

describe('labelling flow', () => {
  it('re-categorises history as soon as the user labels a payee', () => {
    const before = ingest(inbox, SEED_RULES);
    const rules = upsertRule(SEED_RULES, makeUserRule('Patrick Mwakalu', 'Rent'));
    const after = recategorize(before, rules);
    const patrick = after.filter((t) => t.party === 'patrick mwakalu');
    expect(patrick).toHaveLength(2);
    expect(patrick.every((t) => t.category === 'Rent' && !t.provisional)).toBe(true);
    expect(suggestLabels(after).map((s) => s.name)).not.toContain('patrick mwakalu');
  });

  it('relabelling replaces the old rule instead of duplicating it', () => {
    const first = upsertRule([], makeUserRule('Patrick Mwakalu', 'Rent'));
    const second = upsertRule(first, makeUserRule('patrick  mwakalu', 'Loans'));
    expect(second).toHaveLength(1);
    expect(second[0]?.category).toBe('Loans');
  });

  it('removes rules and lists categories for the picker', () => {
    const rule = makeUserRule('Rodney', 'Barber', { matchType: 'contains' });
    const rules = upsertRule(SEED_RULES, rule);
    expect(listCategories(rules)).toContain('Barber');
    expect(listCategories(removeRule(rules, rule.id))).not.toContain('Barber');
  });
});
