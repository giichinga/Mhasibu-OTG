import React from 'react';
import { Pressable, View } from 'react-native';
import { colorFor } from '../../core/dashboard/colors';
import type { Transaction } from '../../core/ledger/types';
import { Dot, T } from './kit';
import { space } from './theme';

function clock(ms: number): string {
  const d = new Date(ms);
  return `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function details(tx: Transaction, showFlow: boolean): string {
  const incoming = tx.kind === 'received';
  return [
    showFlow ? (incoming ? 'Money in' : 'Money out') : null,
    tx.category,
    tx.provisional ? '(unconfirmed)' : null,
    clock(tx.occurredAt),
  ].filter(Boolean).join(' · ');
}

export function TransactionRow(props: { tx: Transaction; money: (n: number) => string; onPress?: () => void; showFlow?: boolean }) {
  const { tx } = props;
  const incoming = tx.kind === 'received';
  return (
    <Pressable onPress={props.onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm }}>
      <Dot color={colorFor(tx.category)} />
      <View style={{ flex: 1 }}>
        <T>{tx.party ?? 'Unknown'}</T>
        <T sub size={12}>{details(tx, props.showFlow ?? false)}</T>
      </View>
      <T bold>{`${incoming ? '+' : '-'}${props.money(tx.amount)}`}</T>
    </Pressable>
  );
}
