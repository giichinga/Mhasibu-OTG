import React, {useMemo, useState} from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import {ringCategoryColor} from '../../core/dashboard/colors';
import type {Alert} from '../../core/dashboard/alerts';
import {
  customDateRange,
  type Period,
  type Range,
} from '../../core/dashboard/period';
import {
  FEES,
  transactionsForSlice,
  type Slice,
} from '../../core/dashboard/summary';
import type {Dashboard} from '../../core/engine';
import type {SyncReport} from '../../core/import/sync';
import type {Transaction} from '../../core/ledger/types';
import {SPEND_KINDS} from '../../core/ledger/ledger';
import {useEngine, useEngineVersion, useSettings} from '../engineContext';
import type {Go} from '../nav';
import {Icon, type IconName} from '../ui/icons';
import {AppTextInput, Button, Card, Chip, T} from '../ui/kit';
import {MoreMenu} from '../ui/MoreMenu';
import {Ring} from '../ui/Ring';
import {getThemeAccent, space, useTheme} from '../ui/theme';
import {TransactionRow} from '../ui/TransactionRow';

type Tab = 'expense' | 'earn';
type ReportPeriod = Period | 'custom';

const PERIODS: {id: ReportPeriod; label: string}[] = [
  {id: 'today', label: 'Today'},
  {id: 'yesterday', label: 'Yesterday'},
  {id: 'week', label: 'This week'},
  {id: 'lastWeek', label: 'Last week'},
  {id: 'month', label: 'This month'},
  {id: 'lastMonth', label: 'Last month'},
  {id: 'lastYear', label: 'Last year'},
  {id: 'custom', label: 'Custom'},
];

function dateInput(ms: number): string {
  const date = new Date(ms);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`;
}

// ------------------------------------------------------------------ header
function PeriodChoices(props: {
  value: ReportPeriod;
  onPick: (p: Period) => void;
  onCustom: () => void;
}) {
  return (
    <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
      {PERIODS.map(p => (
        <Chip
          key={p.id}
          label={p.label}
          selected={p.id === props.value}
          onPress={() =>
            p.id === 'custom' ? props.onCustom() : props.onPick(p.id)
          }
        />
      ))}
    </View>
  );
}

function DateInputField(props: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  const t = useTheme();
  return (
    <>
      <T sub size={13}>
        {props.label}
      </T>
      <AppTextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={t.sub}
        keyboardType="numbers-and-punctuation"
        style={{
          color: t.text,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 12,
          padding: space.md,
          marginVertical: space.sm,
        }}
      />
    </>
  );
}

function CustomRangeForm(props: {
  visible: boolean;
  initialRange: Range;
  onApply: (range: Range) => void;
}) {
  const t = useTheme();
  const [from, setFrom] = useState(dateInput(props.initialRange.from));
  const [to, setTo] = useState(dateInput(props.initialRange.to - 1));
  const [error, setError] = useState('');
  const apply = () => {
    const range = customDateRange(from, to);
    if (!range) {
      setError(
        'Enter valid dates in YYYY-MM-DD format, with the start on or before the end.',
      );
      return;
    }
    props.onApply(range);
  };
  if (!props.visible) return null;
  return (
    <View style={{marginTop: space.sm}}>
      <DateInputField
        label="Start date"
        value={from}
        onChangeText={value => {
          setFrom(value);
          setError('');
        }}
      />
      <DateInputField
        label="End date"
        value={to}
        onChangeText={value => {
          setTo(value);
          setError('');
        }}
      />
      {error ? (
        <T size={12} style={{color: t.danger, marginBottom: space.sm}}>
          {error}
        </T>
      ) : null}
      <Button title="Apply date range" onPress={apply} />
    </View>
  );
}

type PeriodMenuProps = {
  visible: boolean;
  value: ReportPeriod;
  customRange: Range;
  onPick: (p: Period) => void;
  onCustomRange: (range: Range) => void;
  onClose: () => void;
};

function PeriodMenuBody(props: Omit<PeriodMenuProps, 'visible'>) {
  const t = useTheme();
  const [customOpen, setCustomOpen] = useState(false);
  return (
    <View
      style={[
        {backgroundColor: t.card, borderRadius: 24, padding: space.lg},
        t.shadow,
      ]}>
      <PeriodChoices
        value={props.value}
        onPick={period => {
          setCustomOpen(false);
          props.onPick(period);
        }}
        onCustom={() => setCustomOpen(true)}
      />
      <CustomRangeForm
        visible={customOpen}
        initialRange={props.customRange}
        onApply={range => {
          setCustomOpen(false);
          props.onCustomRange(range);
          props.onClose();
        }}
      />
    </View>
  );
}

function PeriodMenu(props: PeriodMenuProps) {
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="fade"
      onRequestClose={props.onClose}>
      <Pressable
        onPress={props.onClose}
        style={{
          flex: 1,
          backgroundColor: '#0006',
          justifyContent: 'center',
          padding: space.xl,
        }}>
        <PeriodMenuBody
          value={props.value}
          customRange={props.customRange}
          onPick={props.onPick}
          onCustomRange={props.onCustomRange}
          onClose={props.onClose}
        />
      </Pressable>
    </Modal>
  );
}

function ActionButton(props: {
  icon: IconName;
  label: string;
  onPress: () => void;
  badge?: number;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      style={[
        {
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: t.card,
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: space.sm,
        },
        t.shadow,
      ]}>
      <Icon
        name={props.icon}
        size={20}
        color={t.icon}
        detail={t.highlight}
      />
      {props.badge ? (
        <View
          style={{
            position: 'absolute',
            top: -4,
            right: -4,
            backgroundColor: t.danger,
            borderRadius: 9,
            minWidth: 18,
            alignItems: 'center',
          }}>
          <T size={11} bold style={{color: '#FFFFFF'}}>
            {String(props.badge)}
          </T>
        </View>
      ) : null}
    </Pressable>
  );
}

/** Left: period picker. Right: Settings, Rules, More. */
function TopBar(props: {
  onPeriod: () => void;
  go: Go;
  onMore: () => void;
  waiting: number;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: space.sm,
      }}>
      <Pressable
        onPress={props.onPeriod}
        accessibilityRole="button"
        accessibilityLabel="Choose period"
        style={{flexDirection: 'row', alignItems: 'center'}}>
        <T bold size={14}>
          Report
        </T>
        <View style={{marginLeft: 4}}>
          <Icon
            name="chevron"
            size={16}
            color={t.icon}
            detail={t.highlight}
          />
        </View>
      </Pressable>
      <View style={{flexDirection: 'row'}}>
        <ActionButton
          icon="settings"
          label="Settings"
          onPress={() => props.go({name: 'settings'})}
        />
        <ActionButton
          icon="rules"
          label="Rules"
          onPress={() => props.go({name: 'rules'})}
        />
        <ActionButton
          icon="more"
          label="More"
          onPress={props.onMore}
          badge={props.waiting}
        />
      </View>
    </View>
  );
}

// ------------------------------------------------------- expense vs earn
function CompareBar(props: {
  label: string;
  value: number;
  max: number;
  color: string;
  money: (n: number) => string;
}) {
  const t = useTheme();
  const width =
    props.max > 0 ? `${Math.max(2, (props.value / props.max) * 100)}%` : '2%';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: space.sm,
      }}>
      <View style={{width: 62}}>
        <T bold size={13}>
          {props.label}
        </T>
      </View>
      <View
        style={{
          flex: 1,
          height: 6,
          borderRadius: 3,
          backgroundColor: t.faint,
          marginHorizontal: space.sm,
        }}>
        <View
          style={{
            width: width as `${number}%`,
            height: 6,
            borderRadius: 3,
            backgroundColor: props.color,
          }}
        />
      </View>
      <T
        bold
        size={13}
        style={{color: props.color, minWidth: 84, textAlign: 'right'}}>
        {props.money(props.value)}
      </T>
    </View>
  );
}

function Compare({data}: {data: Dashboard}) {
  const t = useTheme();
  const {spent, received} = data.summary;
  const max = Math.max(spent, received);
  return (
    <View style={{marginTop: space.sm}}>
      <CompareBar
        label="Money out"
        value={spent}
        max={max}
        color={t.moneyOut}
        money={data.money}
      />
      <CompareBar
        label="Money in"
        value={received}
        max={max}
        color={t.moneyIn}
        money={data.money}
      />
    </View>
  );
}

// ---------------------------------------------------------- tabs + legend
function Tabs(props: {value: Tab; onChange: (t: Tab) => void}) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        marginTop: space.xl,
        marginBottom: space.lg,
      }}>
      {(['expense', 'earn'] as Tab[]).map(id => {
        const active = id === props.value;
        return (
          <Pressable
            key={id}
            onPress={() => props.onChange(id)}
            accessibilityRole="tab"
            style={{marginRight: space.xl}}>
            <T bold size={14} style={{color: active ? t.text : t.faint}}>
              {id === 'expense' ? 'Money out' : 'Money in'}
            </T>
            <View
              style={{
                height: 2,
                marginTop: 4,
                backgroundColor: active ? t.text : 'transparent',
              }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function LegendRow(props: {
  slice: Slice;
  top: number;
  money: (n: number) => string;
  getCategoryColor: (category: string) => string;
  barColor?: string;
}) {
  const t = useTheme();
  const color = props.getCategoryColor(props.slice.category);
  const fill = Math.max(4, (props.slice.share / props.top) * 100);
  return (
    <View
      style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 7}}>
      <T size={11} bold style={{color, width: 34}}>{`${Math.round(
        props.slice.share * 100,
      )}%`}</T>
      <View style={{width: 118}}>
        <T size={12} bold>
          {props.slice.category}
        </T>
      </View>
      <View
        style={{
          flex: 1,
          height: 5,
          borderRadius: 3,
          backgroundColor: t.faint,
          marginHorizontal: space.sm,
        }}>
        <View
          style={{
            width: `${fill}%`,
            height: 5,
            borderRadius: 3,
            backgroundColor: props.barColor ?? color,
          }}
        />
      </View>
      <T size={12} sub style={{minWidth: 76, textAlign: 'right'}}>
        {props.money(props.slice.amount)}
      </T>
    </View>
  );
}

function Breakdown(props: {
  data: Dashboard;
  tab: Tab;
  onSlicePress: (slice: Slice) => void;
}) {
  const {data, tab} = props;
  const settings = useSettings();
  const t = useTheme();
  const slices =
    tab === 'expense' ? data.summary.ring : data.summary.incomeRing;
  const total = tab === 'expense' ? data.summary.spent : data.summary.received;
  const top = Math.max(0.0001, ...slices.map(s => s.share));
  const accent = getThemeAccent(settings['display.theme'], settings['display.palette'], t.dark);
  const useThemeRingColors =
    t.ringColors.length > 0 || settings['display.ringFollowsPalette'];
  const getCategoryColor = (category: string) =>
    ringCategoryColor(
      category,
      useThemeRingColors,
      accent,
      t.dark,
      t.ringColors,
    );
  return (
    <>
      <Ring
        slices={slices}
        size={230}
        value={data.money(total)}
        caption={tab === 'expense' ? 'Money out' : 'Money in'}
        getCategoryColor={getCategoryColor}
        onSlicePress={props.onSlicePress}
      />
      <View style={{marginTop: space.xl}}>
        {slices.map(s => (
          <LegendRow
            key={s.category}
            slice={s}
            top={top}
            money={data.money}
            getCategoryColor={getCategoryColor}
            barColor={t.barColor}
          />
        ))}
      </View>
    </>
  );
}

function CategoryTransactionList(props: {
  transactions: Transaction[];
  fees: boolean;
  money: (n: number) => string;
}) {
  return (
    <ScrollView style={{maxHeight: 460, marginVertical: space.md}}>
      {props.transactions.length === 0 ? (
        <T sub>No transactions in this category for the selected period.</T>
      ) : (
        props.transactions.map(tx => (
          <TransactionRow
            key={tx.id}
            tx={tx}
            money={props.money}
            showFlow
            amountOverride={
              props.fees ? (tx.cost ?? 0) + (tx.fee ?? 0) : undefined
            }
            amountDirection={props.fees ? 'out' : undefined}
          />
        ))
      )}
    </ScrollView>
  );
}

function CategoryTransactionsModal(props: {
  category: string;
  periodLabel: string;
  flow: 'in' | 'out';
  transactions: Transaction[];
  fees: boolean;
  money: (n: number) => string;
  onClose: () => void;
}) {
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={props.onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: '#0009',
          justifyContent: 'center',
          padding: space.xl,
        }}>
        <Card style={{maxHeight: '85%'}}>
          <T bold size={18}>
            {props.category}
          </T>
          <T sub size={12} style={{marginTop: space.xs}}>{`${
            props.periodLabel
          } · Money ${props.flow} · ${props.transactions.length} transaction${
            props.transactions.length === 1 ? '' : 's'
          }`}</T>
          {props.fees ? (
            <T sub size={12} style={{marginTop: space.sm}}>
              Amounts show the fees and charges for each transaction.
            </T>
          ) : null}
          <CategoryTransactionList
            transactions={props.transactions}
            fees={props.fees}
            money={props.money}
          />
          <Button title="Close" onPress={props.onClose} />
        </Card>
      </View>
    </Modal>
  );
}

// ----------------------------------------------------------- extras below
function AlertCard({alert}: {alert: Alert}) {
  const t = useTheme();
  const colour = {info: t.accent, warn: t.warn, danger: t.danger}[alert.level];
  return (
    <Card style={{borderLeftWidth: 0, borderLeftColor: colour}}>
      <T bold>{alert.title}</T>
      <T sub size={13} style={{marginTop: space.sm}}>
        {alert.detail}
      </T>
    </Card>
  );
}

function LabelNudge({go}: {go: Go}) {
  const engine = useEngine();
  const t = useTheme();
  const waiting = engine.suggestions().length;
  if (waiting === 0) return null;
  return (
    <Pressable onPress={() => go({name: 'labels'})}>
      <Card style={{borderColor: t.accent, borderWidth: 1.5}}>
        <T bold>{`${waiting} payee${waiting === 1 ? '' : 's'} to label`}</T>
        <T sub size={13}>
          Tell the app what these are and it will sort the rest for you.
        </T>
      </Card>
    </Pressable>
  );
}

// ------------------------------------------------------------------ screen
function statusText(report: SyncReport): string {
  if (report.status === 'no-permission')
    return 'Allow SMS access to import your M-PESA messages.';
  return report.added > 0 ? `Synced: ${report.added} new` : 'Up to date';
}

export function ReportScreen({go}: {go: Go}) {
  const engine = useEngine();
  const version = useEngineVersion();
  const settings = useSettings();
  const [period, setPeriod] = useState<ReportPeriod>(
    settings['general.defaultPeriod'],
  );
  const [customRange, setCustomRange] = useState<Range>(
    () => engine.dashboard(settings['general.defaultPeriod']).summary.range,
  );
  const [tab, setTab] = useState<Tab>('expense');
  const [menu, setMenu] = useState<'period' | 'more' | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [note, setNote] = useState('');
  const [activeSlice, setActiveSlice] = useState<Slice | null>(null);
  const [categorySelection, setCategorySelection] = useState<{
    slice: Slice;
    transactions: Transaction[];
    flow: 'in' | 'out';
    fees: boolean;
  } | null>(null);
  const data = useMemo(
    () =>
      period === 'custom'
        ? engine.dashboardForRange(customRange)
        : engine.dashboard(period),
    [engine, version, period, customRange],
  );
  const selectCategory = (slice: Slice) => {
    const flow = tab === 'earn' ? 'in' : 'out';
    setActiveSlice(slice);
    setCategorySelection({
      slice,
      flow,
      transactions: transactionsForSlice(
        engine.transactions(),
        data.summary.range,
        slice,
        flow,
      ).sort((a, b) => b.occurredAt - a.occurredAt),
      fees: flow === 'out' && slice.category === FEES,
    });
  };
  const transactions = useMemo(() => {
    const flow = tab === 'earn' ? 'in' : 'out';
    if (activeSlice) {
      return transactionsForSlice(
        engine.transactions(),
        data.summary.range,
        activeSlice,
        flow,
      ).sort((a, b) => b.occurredAt - a.occurredAt);
    }
    return engine
      .transactions()
      .filter(tx =>
        tx.occurredAt >= data.summary.range.from &&
        tx.occurredAt < data.summary.range.to &&
        !tx.kind.startsWith('fuliza') &&
        (flow === 'in'
          ? tx.kind === 'received'
          : SPEND_KINDS.has(tx.kind)),
      )
      .sort((a, b) => b.occurredAt - a.occurredAt)
      .slice(0, settings['display.recentCount']);
  }, [engine, version, tab, activeSlice, data.summary.range, settings]);
  const refresh = async () => {
    setSyncing(true);
    try {
      setNote(statusText(await engine.sync()));
    } finally {
      setSyncing(false);
    }
  };
  return (
    <ScrollView
      contentContainerStyle={{padding: space.xl}}
      refreshControl={
        <RefreshControl refreshing={syncing} onRefresh={refresh} />
      }>
      <TopBar
        onPeriod={() => setMenu('period')}
        onMore={() => setMenu('more')}
        go={go}
        waiting={engine.suggestions().length}
      />
      <T size={24} bold style={{marginTop: space.md}}>
        {data.summary.range.label}
      </T>
      {note ? (
        <T sub size={12}>
          {note}
        </T>
      ) : null}
      <Compare data={data} />
      <Tabs
        value={tab}
        onChange={nextTab => {
          setTab(nextTab);
          setActiveSlice(null);
        }}
      />
      <Breakdown data={data} tab={tab} onSlicePress={selectCategory} />
      <View style={{height: space.xl}} />

      <T bold size={18} style={{marginVertical: space.sm}}>
        Transactions
      </T>
      <Card>
        {transactions.length === 0 ? (
          <T sub size={13} style={{paddingVertical: space.sm}}>
            No transactions for this selection and period.
          </T>
        ) : transactions.map(tx => (
          <TransactionRow key={tx.id} tx={tx} money={data.money} showFlow />
        ))}
      </Card>
      {data.alerts.map(a => (
        <AlertCard key={a.id} alert={a} />
      ))}
      <LabelNudge go={go} />

      {categorySelection ? (
        <CategoryTransactionsModal
          category={categorySelection.slice.category}
          periodLabel={data.summary.range.label}
          flow={categorySelection.flow}
          transactions={categorySelection.transactions}
          fees={categorySelection.fees}
          money={data.money}
          onClose={() => setCategorySelection(null)}
        />
      ) : null}
      <PeriodMenu
        visible={menu === 'period'}
        value={period}
        customRange={customRange}
        onPick={p => {
          setPeriod(p);
          setMenu(null);
        }}
        onCustomRange={range => {
          setCustomRange(range);
          setPeriod('custom');
          setMenu(null);
        }}
        onClose={() => setMenu(null)}
      />
      <MoreMenu
        visible={menu === 'more'}
        onClose={() => setMenu(null)}
        go={go}
        onSync={refresh}
        waiting={engine.suggestions().length}
      />
    </ScrollView>
  );
}
