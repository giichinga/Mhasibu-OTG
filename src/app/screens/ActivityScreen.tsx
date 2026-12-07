import React, { useState } from 'react';
import { FlatList, TextInput } from 'react-native';
import type { Transaction } from '../../core/ledger/types';
import { useEngine, useEngineVersion } from '../engineContext';
import { CategoryPicker } from '../ui/CategoryPicker';
import { Header, T } from '../ui/kit';
import { space, useTheme } from '../ui/theme';
import { TransactionRow } from '../ui/TransactionRow';

function matches(tx: Transaction, query: string): boolean {
  const hay = `${tx.party ?? ''} ${tx.category} ${tx.amount}`.toLowerCase();
  return query.split(/\s+/).every((word) => hay.includes(word));
}

export function ActivityScreen({ back }: { back: () => void }) {
  const engine = useEngine();
  useEngineVersion();
  const t = useTheme();
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<Transaction | null>(null);
  const money = engine.dashboard().money;
  const rows = engine.transactions().filter((x) => !x.kind.startsWith('fuliza') && matches(x, query.toLowerCase().trim())).reverse();
  const label = (category: string) => {
    const tx = target;
    setTarget(null);
    if (tx?.party) void engine.labelPayee(tx.party, category, { direction: tx.kind === 'received' ? 'in' : 'out' });
  };
  return (
    <>
      <FlatList
        data={rows} keyExtractor={(x) => x.id} contentContainerStyle={{ padding: space.lg }}
        ListHeaderComponent={
          <>
            <Header title="Activity" onBack={back} />
            <TextInput
              value={query} onChangeText={setQuery} placeholder="Search name, category or amount" placeholderTextColor={t.sub}
              style={{ color: t.text, backgroundColor: t.card, borderRadius: 999, paddingHorizontal: space.lg, paddingVertical: space.md, marginBottom: space.md }}
            />
            <T sub size={12} style={{ marginBottom: space.sm }}>Tap a payment to choose its category. Every payment to that name follows.</T>
          </>
        }
        renderItem={({ item }) => <TransactionRow tx={item} money={money} onPress={() => setTarget(item)} />}
      />
      <CategoryPicker visible={target !== null} title={`What is ${target?.party ?? 'this'}?`} onPick={label} onClose={() => setTarget(null)} />
    </>
  );
}
