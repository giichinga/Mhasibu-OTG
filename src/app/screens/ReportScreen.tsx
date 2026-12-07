import React, {useMemo, useState} from 'react';
import {Modal, Pressable, RefreshControl, ScrollView, View} from 'react-native';
import {colorFor} from '../../core/dashboard/colors';
import type {Alert} from '../../core/dashboard/alerts';
import type {Period} from '../../core/dashboard/period';
import type {Slice} from '../../core/dashboard/summary';
import type {Dashboard} from '../../core/engine';
import type {SyncReport} from '../../core/import/sync';
import {useEngine, useEngineVersion, useSettings} from '../engineContext';
import type {Go} from '../nav';
import {Icon, type IconName} from '../ui/icons';
import {Card, Chip, T} from '../ui/kit';
import {MoreMenu} from '../ui/MoreMenu';
import {Ring} from '../ui/Ring';
import {space, useTheme} from '../ui/theme';
import {TransactionRow} from '../ui/TransactionRow';

type Tab = 'expense' | 'earn';

const PERIODS: {id: Period; label: string}[] = [
  {id: 'today', label: 'Today'},
  {id: 'week', label: 'This week'},
  {id: 'month', label: 'This month'},
];

// ------------------------------------------------------------------ header
function PeriodMenu(props: {
  visible: boolean;
  value: Period;
  onPick: (p: Period) => void;
  onClose: () => void;
}) {
  const t = useTheme();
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
        <View
          style={[
            {backgroundColor: t.card, borderRadius: 24, padding: space.lg},
            t.shadow,
          ]}>
          {PERIODS.map(p => (
            <Chip
              key={p.id}
              label={p.label}
              selected={p.id === props.value}
              onPress={() => props.onPick(p.id)}
            />
          ))}
        </View>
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
      <Icon name={props.icon} size={20} color={t.text} />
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
          <Icon name="chevron" size={16} color={t.text} />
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
        label="Expense"
        value={spent}
        max={max}
        color={t.expense}
        money={data.money}
      />
      <CompareBar
        label="Earn"
        value={received}
        max={max}
        color={t.earn}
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
              {id === 'expense' ? 'Expense' : 'Earn'}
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
}) {
  const t = useTheme();
  const color = colorFor(props.slice.category);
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
            backgroundColor: color,
          }}
        />
      </View>
      <T size={12} sub style={{minWidth: 76, textAlign: 'right'}}>
        {props.money(props.slice.amount)}
      </T>
    </View>
  );
}

function Breakdown({data, tab}: {data: Dashboard; tab: Tab}) {
  const slices =
    tab === 'expense' ? data.summary.ring : data.summary.incomeRing;
  const total = tab === 'expense' ? data.summary.spent : data.summary.received;
  const top = Math.max(0.0001, ...slices.map(s => s.share));
  const count = slices.length;
  return (
    <>
      <Ring
        slices={slices}
        size={230}
        value={data.money(total)}
        caption={`in ${count} categor${count === 1 ? 'y' : 'ies'}`}
      />
      <View style={{marginTop: space.xl}}>
        {slices.map(s => (
          <LegendRow key={s.category} slice={s} top={top} money={data.money} />
        ))}
      </View>
    </>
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
  const [period, setPeriod] = useState<Period>(
    useSettings()['general.defaultPeriod'],
  );
  const [tab, setTab] = useState<Tab>('expense');
  const [menu, setMenu] = useState<'period' | 'more' | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [note, setNote] = useState('');
  const data = useMemo(
    () => engine.dashboard(period),
    [engine, version, period],
  );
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
      <T size={30} bold style={{marginTop: space.md}}>
        {data.summary.range.label}
      </T>
      {note ? (
        <T sub size={12}>
          {note}
        </T>
      ) : null}
      <Compare data={data} />
      <Tabs value={tab} onChange={setTab} />
      <Breakdown data={data} tab={tab} />
      <View style={{height: space.xl}} />

      <T bold size={18} style={{marginVertical: space.sm}}>
        Recent
      </T>
      <Card>
        {data.recent.map(tx => (
          <TransactionRow key={tx.id} tx={tx} money={data.money} />
        ))}
      </Card>
      {data.alerts.map(a => (
        <AlertCard key={a.id} alert={a} />
      ))}
      <LabelNudge go={go} />

      <PeriodMenu
        visible={menu === 'period'}
        value={period}
        onPick={p => {
          setPeriod(p);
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
