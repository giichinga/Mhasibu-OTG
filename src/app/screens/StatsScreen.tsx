import React from 'react';
import {ScrollView, View} from 'react-native';
import {lifetimeStats, type LifetimeStats} from '../../core/dashboard/stats';
import type {Transaction} from '../../core/ledger/types';
import {useEngine, useEngineVersion, useSettings} from '../engineContext';
import {Card, Header, T} from '../ui/kit';
import {space, useTheme} from '../ui/theme';

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

interface Metric {
  label: string;
  entries: MetricEntry[];
}

interface MetricEntry {
  value: string;
  detail?: string;
}

function dayLabel(timestamp: number): string {
  const date = new Date(timestamp);
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${
    MONTHS[date.getMonth()]
  } ${date.getFullYear()}`;
}

function monthLabel(timestamp: number): string {
  const date = new Date(timestamp);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function transactionDetail(
  transaction: Transaction | undefined,
  direction: string,
): string | undefined {
  if (!transaction) return undefined;
  const recipient = transaction.party || transaction.category;
  return `${direction} ${recipient} · ${dayLabel(transaction.occurredAt)}`;
}

function metricItems(
  stats: LifetimeStats,
  money: (amount: number) => string,
): {title: string; metrics: Metric[]}[] {
  return [
    {
      title: 'People',
      metrics: [
        {
          label: 'Most frequent recipient',
          entries: stats.mostFrequentRecipients.map(recipient => ({
            value: recipient.name,
            detail: `${recipient.count} transfers · ${money(
              recipient.total,
            )} sent`,
          })),
        },
        {
          label: 'Top sender by total received',
          entries: stats.topSenders.map(sender => ({
            value: sender.name,
            detail: `${money(sender.total)} received · ${
              sender.count
            } transfers`,
          })),
        },
      ],
    },
    {
      title: 'Largest transfers',
      metrics: [
        {
          label: 'Largest amount sent',
          entries: stats.largestSent.map(transaction => ({
            value: money(transaction.amount),
            detail: transactionDetail(transaction, 'To'),
          })),
        },
        {
          label: 'Largest amount received',
          entries: stats.largestReceived.map(transaction => ({
            value: money(transaction.amount),
            detail: transactionDetail(transaction, 'From'),
          })),
        },
      ],
    },
    {
      title: 'Spending peaks',
      metrics: [
        {
          label: 'Highest-spend day',
          entries: stats.highestSpendDays.map(day => ({
            value: dayLabel(day.startAt),
            detail: money(day.total),
          })),
        },
        {
          label: 'Highest-spend month',
          entries: stats.highestSpendMonths.map(month => ({
            value: monthLabel(month.startAt),
            detail: money(month.total),
          })),
        },
      ],
    },
    {
      title: 'Bills',
      metrics: [
        {
          label: 'Most frequent bill payment',
          entries: stats.mostFrequentBills.map(bill => ({
            value: bill.name,
            detail: `${bill.count} bill payments · ${money(bill.total)} total`,
          })),
        },
        {
          label: 'Largest bill payment',
          entries: stats.largestBills.map(bill => ({
            value: money(bill.amount),
            detail: `${bill.party || bill.category} · ${dayLabel(
              bill.occurredAt,
            )}`,
          })),
        },
      ],
    },
  ];
}

function MetricCard({title, metrics}: {title: string; metrics: Metric[]}) {
  const t = useTheme();
  return (
    <Card>
      <T bold size={14} style={{color: t.accent, marginBottom: space.xs}}>
        {title}
      </T>
      {metrics.map((metric, index) => (
        <View
          key={metric.label}
          style={{
            paddingVertical: space.sm,
            borderBottomWidth: index === metrics.length - 1 ? 0 : 1,
            borderBottomColor: t.border,
          }}>
          <T sub bold size={12}>
            {metric.label}
          </T>
          {metric.entries.length > 0 ? (
            metric.entries.map((entry, rank) => (
              <View
                key={`${metric.label}-${rank}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  marginTop: space.sm,
                }}>
                <T
                  bold
                  size={12}
                  style={{width: 22, color: t.accent, paddingTop: 2}}>
                  {rank + 1}.
                </T>
                <View style={{flex: 1}}>
                  <T bold size={15}>
                    {entry.value}
                  </T>
                  {entry.detail ? (
                    <T sub size={12} style={{marginTop: 2}}>
                      {entry.detail}
                    </T>
                  ) : null}
                </View>
              </View>
            ))
          ) : (
            <T sub size={13} style={{marginTop: space.sm}}>
              Not enough data yet
            </T>
          )}
        </View>
      ))}
    </Card>
  );
}

export function StatsScreen({back}: {back: () => void}) {
  const engine = useEngine();
  useEngineVersion();
  const settings = useSettings();
  const transactions = engine.transactions();
  const stats = lifetimeStats(transactions, settings);
  const money = engine.dashboard().money;

  return (
    <ScrollView contentContainerStyle={{padding: space.lg}}>
      <Header title="Stats" onBack={back} />
      <T sub size={12} style={{marginBottom: space.md}}>
        All-time insights from your imported transaction history. Bill insights
        include Paybill, till and Pochi payments.
      </T>
      {metricItems(stats, money).map(group => (
        <MetricCard
          key={group.title}
          title={group.title}
          metrics={group.metrics}
        />
      ))}
    </ScrollView>
  );
}
