import { buildAlerts, latestBalance, moneyFormat, monthBudgetLines, type Alert } from './dashboard/alerts';
import { formatMoney } from './dashboard/format';
import { periodRange, type Period, type Range } from './dashboard/period';
import { summarize, summaryConfig, type Summary } from './dashboard/summary';
import type { BudgetLine } from './dashboard/budget';
import { runSync, type SyncReport } from './import/sync';
import type { SmsSource } from './import/sms';
import { recategorize } from './ledger/ledger';
import type { Transaction } from './ledger/types';
import type { Fallbacks } from './rules/fallbacks';
import { makeUserRule, suggestLabels, type LabelRequest } from './rules/labeling';
import { SEED_RULES } from './rules/seed';
import type { MatchType, Rule } from './rules/types';
import { SettingsStore } from './settings/store';
import type { SettingValues } from './settings/types';
import type { KeyValueStore, RuleRepo, TransactionRepo, UnparsedRepo, UnparsedRow } from './storage/interfaces';

export interface EngineDeps {
  kv: KeyValueStore;
  transactions: TransactionRepo;
  rules: RuleRepo;
  unparsed: UnparsedRepo;
  sms: SmsSource;
  clock?: () => number;
}

export interface Dashboard {
  summary: Summary;
  budgets: BudgetLine[];
  alerts: Alert[];
  balance?: number;
  recent: Transaction[];
  money: (n: number) => string;
}

export function fallbacksFrom(v: SettingValues): Fallbacks {
  return {
    till: v['fallback.till'],
    pochi: v['fallback.pochi'],
    person: v['fallback.person'],
    received: v['fallback.received'],
  };
}

export interface LabelOptions {
  matchType?: MatchType;
  direction?: 'in' | 'out' | 'any';
}

/** One object the UI talks to. Everything below it is plain, tested logic. */
export class FinanceEngine {
  readonly settings: SettingsStore;
  private txs: Transaction[] = [];
  private version = 0;
  private listeners = new Set<() => void>();
  private fallbackKey = '';
  private ruleCache: Rule[] = [];

  constructor(private readonly deps: EngineDeps) {
    this.settings = new SettingsStore(deps.kv);
  }

  async init(): Promise<void> {
    await this.settings.load();
    this.txs = await this.deps.transactions.all();
    this.ruleCache = await this.deps.rules.all();
    this.fallbackKey = JSON.stringify(this.fallbacks());
    this.settings.subscribe(() => void this.onSettingsChanged());
  }

  // React hooks: useSyncExternalStore(engine.subscribe, engine.getVersion)
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getVersion = (): number => this.version;

  private bump(): void {
    this.version += 1;
    this.listeners.forEach((l) => l());
  }

  private now(): number {
    return this.deps.clock ? this.deps.clock() : Date.now();
  }

  private values(): SettingValues {
    return this.settings.getSnapshot();
  }

  private fallbacks(): Fallbacks {
    return fallbacksFrom(this.values());
  }

  transactions(): readonly Transaction[] {
    return this.txs;
  }

  // ------------------------------------------------------------------ rules
  async userRules(): Promise<Rule[]> {
    return this.deps.rules.all();
  }

  async effectiveRules(): Promise<Rule[]> {
    const hidden = new Set(this.values()['data.hiddenSeedRules']);
    return [...SEED_RULES.filter((r) => !hidden.has(r.id)), ...(await this.userRules())];
  }

  /** Every category the user can pick from (for the category picker). */
  knownCategories(): string[] {
    const v = this.values();
    const names = [
      ...this.txs.map((t) => t.category),
      ...SEED_RULES.map((r) => r.category),
      ...this.ruleCache.map((r) => r.category),
      ...Object.values(fallbacksFrom(v)),
      ...Object.keys(v['budget.monthly']),
    ];
    return [...new Set(names)].filter((n) => !n.startsWith('Fuliza')).sort((a, b) => a.localeCompare(b));
  }

  unparsedMessages(): Promise<UnparsedRow[]> {
    return this.deps.unparsed.all();
  }

  async labelPayee(name: string, category: string, opts: LabelOptions = {}): Promise<void> {
    const matchType = opts.matchType ?? this.values()['labeling.defaultMatchType'];
    await this.deps.rules.upsert(makeUserRule(name, category, { matchType, direction: opts.direction }));
    await this.refreshRules();
    await this.recategorizeAll();
  }

  async removeUserRule(id: string): Promise<void> {
    await this.deps.rules.remove(id);
    await this.refreshRules();
    await this.recategorizeAll();
  }

  async hideSeedRule(id: string, hidden: boolean): Promise<void> {
    const current = this.values()['data.hiddenSeedRules'].filter((x) => x !== id);
    await this.settings.set('data.hiddenSeedRules', hidden ? [...current, id] : current);
    await this.recategorizeAll();
  }

  async hideAllSeedRules(): Promise<void> {
    await this.settings.set(
      'data.hiddenSeedRules',
      [...new Set([...this.values()['data.hiddenSeedRules'], ...SEED_RULES.map((r) => r.id)])],
    );
    await this.recategorizeAll();
  }

  private async refreshRules(): Promise<void> {
    this.ruleCache = await this.deps.rules.all();
  }

  async recategorizeAll(): Promise<void> {
    this.txs = recategorize(this.txs, await this.effectiveRules(), this.fallbacks());
    await this.deps.transactions.upsertMany(this.txs);
    this.bump();
  }

  private async onSettingsChanged(): Promise<void> {
    const key = JSON.stringify(this.fallbacks());
    if (key !== this.fallbackKey) {
      this.fallbackKey = key;
      await this.recategorizeAll();
    } else {
      this.bump();
    }
  }

  suggestions(): LabelRequest[] {
    const v = this.values();
    return suggestLabels(this.txs, { minCount: v['labeling.minRepeats'], includeIncoming: v['labeling.askForIncoming'] });
  }

  // ------------------------------------------------------------------- sync
  async sync(): Promise<SyncReport> {
    const report = await runSync({
      source: this.deps.sms,
      transactions: this.deps.transactions,
      unparsed: this.deps.unparsed,
      kv: this.deps.kv,
      rules: await this.effectiveRules(),
      fallbacks: this.fallbacks(),
      values: this.values(),
      now: this.now(),
    });
    this.txs = await this.deps.transactions.all();
    this.bump();
    return report;
  }

  // -------------------------------------------------------------- dashboard
  dashboard(period: Period = this.values()['general.defaultPeriod']): Dashboard {
    const v = this.values();
    const now = this.now();
    const range = periodRange(period, now, { weekStart: v['general.weekStart'], monthStartDay: v['general.monthStartDay'] });
    return this.dashboardForRangeAt(range, now, v);
  }

  dashboardForRange(range: Range): Dashboard {
    const v = this.values();
    return this.dashboardForRangeAt(range, this.now(), v);
  }

  private dashboardForRangeAt(range: Range, now: number, v: SettingValues): Dashboard {
    const fmt = moneyFormat(v);
    return {
      summary: summarize(this.txs, range, summaryConfig(v)),
      budgets: monthBudgetLines({ txs: this.txs, now, v }),
      alerts: buildAlerts(this.txs, now, v),
      balance: latestBalance(this.txs),
      recent: this.recent(v['display.recentCount']),
      money: (n) => formatMoney(n, fmt),
    };
  }

  private recent(count: number): Transaction[] {
    return this.txs.filter((t) => !t.kind.startsWith('fuliza')).slice(-count).reverse();
  }
}
