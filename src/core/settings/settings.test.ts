import { MemoryKv } from '../storage/memory';
import { SCHEMA } from './schema';
import { searchSettings, settingsInSection } from './search';
import { DEFAULTS, SettingsStore } from './store';

async function fresh(kv = new MemoryKv()) {
  const store = new SettingsStore(kv);
  await store.load();
  return { store, kv };
}

describe('schema sanity', () => {
  it('has unique keys', () => {
    const keys = SCHEMA.map((d) => d.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('every default passes its own validation', async () => {
    const { store } = await fresh();
    for (const def of SCHEMA) {
      expect(await store.setRaw(def.key, def.default)).toMatchObject({ ok: true });
    }
  });

  it.each(['safaricom', 'airtel'])('accepts %s as a colour mode', async (mode) => {
    const { store } = await fresh();
    expect(await store.setRaw('display.theme', mode)).toMatchObject({ ok: true });
    expect(store.get('display.theme')).toBe(mode);
    expect(await store.setRaw('display.palette', mode)).toMatchObject({ ok: false });
  });

  it('only accepts listed banks for the onboarding bank choice', async () => {
    const { store } = await fresh();
    expect(await store.setRaw('profile.savingsBank', 'Equity Bank Kenya')).toMatchObject({ ok: true });
    expect(await store.setRaw('profile.savingsBank', 'My custom bank')).toMatchObject({ ok: false });
  });
});

describe('SettingsStore', () => {
  it('starts on defaults and reads typed values', async () => {
    const { store } = await fresh();
    expect(store.get('general.currency')).toBe('Ksh');
    expect(store.get('labeling.minRepeats')).toBe(2);
    expect(store.getSnapshot()).toEqual(DEFAULTS);
  });

  it('persists changes and reloads them', async () => {
    const { store, kv } = await fresh();
    await store.set('general.currency', 'KES');
    await store.set('display.ringMaxSlices', 5);
    const { store: reloaded } = await fresh(kv);
    expect(reloaded.get('general.currency')).toBe('KES');
    expect(reloaded.get('display.ringMaxSlices')).toBe(5);
  });

  it('rejects invalid values and leaves the old one', async () => {
    const { store } = await fresh();
    expect(await store.setRaw('display.ringMaxSlices', 99)).toMatchObject({ ok: false });
    expect(await store.setRaw('general.weekStart', 'friday')).toMatchObject({ ok: false });
    expect(await store.setRaw('general.currency', '   ')).toMatchObject({ ok: false });
    expect(await store.setRaw('nope.nothing', 1)).toMatchObject({ ok: false });
    expect(store.get('display.ringMaxSlices')).toBe(7);
  });

  it('cleans text and lists', async () => {
    const { store } = await fresh();
    await store.set('general.currency', '  KES ');
    await store.set('counting.excludeCategories', [' Brother ', 'brother', '', 'Savings']);
    expect(store.get('general.currency')).toBe('KES');
    expect(store.get('counting.excludeCategories')).toEqual(['Brother', 'Savings']);
  });

  it('stores only what differs from the default', async () => {
    const { store } = await fresh();
    await store.set('general.currency', 'KES');
    await store.set('general.currency', 'Ksh');
    expect(store.exportJson()).toBe('{}');
    expect(store.isModified('general.currency')).toBe(false);
  });

  it('resets one setting, one section, or everything', async () => {
    const { store } = await fresh();
    await store.set('general.currency', 'KES');
    await store.set('general.decimals', 0);
    await store.set('alerts.dailyLimit', 500);
    expect(store.modifiedCount()).toBe(3);
    await store.reset('general.currency');
    expect(store.get('general.currency')).toBe('Ksh');
    await store.resetSection('general');
    expect(store.get('general.decimals')).toBe(2);
    expect(store.get('alerts.dailyLimit')).toBe(500);
    await store.resetAll();
    expect(store.modifiedCount()).toBe(0);
  });

  it('notifies subscribers with a new snapshot object', async () => {
    const { store } = await fresh();
    const seen: unknown[] = [];
    const off = store.subscribe(() => seen.push(store.getSnapshot()));
    const before = store.getSnapshot();
    await store.set('general.decimals', 1);
    off();
    await store.set('general.decimals', 0);
    expect(seen).toHaveLength(1);
    expect(seen[0]).not.toBe(before);
  });

  it('survives corrupt storage and drops unknown or invalid saved keys', async () => {
    const kv = new MemoryKv();
    await kv.set('settings.v1', '{not json');
    expect((await fresh(kv)).store.getSnapshot()).toEqual(DEFAULTS);
    await kv.set('settings.v1', JSON.stringify({ 'general.currency': 'KES', 'old.removed': 1, 'general.decimals': 50 }));
    const { store } = await fresh(kv);
    expect(store.get('general.currency')).toBe('KES');
    expect(store.get('general.decimals')).toBe(2);
  });

  it('migrates the old savings setting while preserving its behavior', async () => {
    const kv = new MemoryKv();
    await kv.set('settings.v1', JSON.stringify({ 'counting.savingsAsSpending': true }));
    const { store } = await fresh(kv);
    expect(store.get('counting.excludeSavingsFromSpending')).toBe(false);
    expect(JSON.parse((await kv.get('settings.v1')) ?? '{}')).toEqual({
      'counting.excludeSavingsFromSpending': false,
    });

    await kv.set('settings.v1', JSON.stringify({ 'counting.savingsAsSpending': false }));
    const reloaded = await fresh(kv);
    expect(reloaded.store.get('counting.excludeSavingsFromSpending')).toBe(true);
  });

  it('exports and imports, reporting what it could not apply', async () => {
    const { store } = await fresh();
    await store.set('general.currency', 'KES');
    const json = store.exportJson();
    const { store: other } = await fresh();
    expect((await other.importJson(json)).applied).toEqual(['general.currency']);
    const report = await other.importJson('{"display.ringMaxSlices": 500, "ghost": 1}');
    expect(report.rejected.map((r) => r.key)).toEqual(['display.ringMaxSlices', 'ghost']);
  });

  it('validates budgets', async () => {
    const { store } = await fresh();
    expect(await store.set('budget.monthly', { Bills: 2000 })).toMatchObject({ ok: true });
    expect(await store.set('budget.monthly', { Bills: -5 })).toMatchObject({ ok: false });
  });
});

describe('searchSettings', () => {
  const names = (q: string) => searchSettings(q).map((d) => d.key);

  it('finds by label, keyword and description', () => {
    expect(names('currency')[0]).toBe('general.currency');
    expect(names('payday')).toContain('general.monthStartDay');
    expect(names('secret')).toContain('privacy.hideAmounts');
  });

  it('requires every word to match', () => {
    expect(names('fuliza reminder')).toEqual(['alerts.fulizaDueDays']);
    expect(names('zzzz')).toEqual([]);
  });

  it('hides internal settings but returns all visible ones for an empty query', () => {
    expect(names('')).not.toContain('data.hiddenSeedRules');
    expect(names('').length).toBe(SCHEMA.filter(def => !def.hidden).length);
  });

  it('groups by section', () => {
    expect(settingsInSection('fallbacks').map((d) => d.key)).toHaveLength(4);
  });
});

describe('describeValue', () => {
  const def = (key: string) => SCHEMA.find((d) => d.key === key)!;
  it('gives a readable one-liner for each kind', () => {
    const { describeValue } = jest.requireActual('./describe');
    expect(describeValue(def('privacy.hideAmounts'), true)).toBe('On');
    expect(describeValue(def('alerts.fulizaDueDays'), 3)).toBe('3 days');
    expect(describeValue(def('general.weekStart'), 'sunday')).toBe('Sunday');
    expect(describeValue(def('general.currency'), 'KES')).toBe('KES');
    expect(describeValue(def('counting.excludeCategories'), [])).toBe('None');
    expect(describeValue(def('counting.excludeCategories'), ['A', 'B', 'C', 'D'])).toBe('A, B +2');
    expect(describeValue(def('budget.monthly'), { Bills: 1 })).toBe('1 set');
  });
});
