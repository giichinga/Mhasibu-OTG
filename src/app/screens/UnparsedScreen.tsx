import React, {useEffect, useState} from 'react';
import {ScrollView} from 'react-native';
import type {UnparsedRow} from '../../core/storage/interfaces';
import {useEngine} from '../engineContext';
import {Button, Card, Header, T} from '../ui/kit';
import {space} from '../ui/theme';

export function UnparsedScreen({back}: {back: () => void}) {
  const engine = useEngine();
  const [rows, setRows] = useState<UnparsedRow[]>([]);
  useEffect(() => {
    void engine.unparsedMessages().then(setRows);
  }, [engine]);
  return (
    <ScrollView contentContainerStyle={{padding: space.lg}}>
      <Header title="Unread messages" onBack={back} />
      <T sub style={{marginBottom: space.md}}>
        M-PESA texts the app could not understand. Share these to improve the
        parser.
      </T>
      {rows.length === 0 ? (
        <Card>
          <T>Everything was understood.</T>
        </Card>
      ) : null}
      {rows.map(r => (
        <Card key={r.id}>
          <T size={13}>{r.body}</T>
        </Card>
      ))}
      <Button title="Back" ghost onPress={back} />
    </ScrollView>
  );
}
