import React, {useState} from 'react';
import {ScrollView} from 'react-native';
import type {LabelRequest} from '../../core/rules/labeling';
import {useEngine, useEngineVersion} from '../engineContext';
import {CategoryPicker} from '../ui/CategoryPicker';
import {Button, Card, Header, T} from '../ui/kit';
import {space} from '../ui/theme';

function RequestCard(props: {
  req: LabelRequest;
  money: (n: number) => string;
  onLabel: () => void;
}) {
  const {req} = props;
  const who = req.direction === 'in' ? 'sent you' : 'you paid';
  return (
    <Card>
      <T bold>{req.display}</T>
      <T sub size={13} style={{marginBottom: space.md}}>{`${who} ${
        req.count
      } times, ${props.money(req.total)} in total`}</T>
      <Button title="Label this" onPress={props.onLabel} />
    </Card>
  );
}

export function LabelsScreen({back}: {back: () => void}) {
  const engine = useEngine();
  useEngineVersion();
  const [target, setTarget] = useState<LabelRequest | null>(null);
  const money = engine.dashboard().money;
  const requests = engine.suggestions();
  const pick = (category: string) => {
    const req = target;
    setTarget(null);
    if (req)
      void engine.labelPayee(req.display, category, {direction: req.direction});
  };
  return (
    <ScrollView contentContainerStyle={{padding: space.lg}}>
      <Header title="Label payees" onBack={back} />
      <T sub style={{marginBottom: space.md}}>
        These keep coming up and the app is not sure what they are.
      </T>
      {requests.length === 0 ? (
        <Card>
          <T>Nothing to label right now.</T>
        </Card>
      ) : null}
      {requests.map(r => (
        <RequestCard
          key={`${r.direction}|${r.name}`}
          req={r}
          money={money}
          onLabel={() => setTarget(r)}
        />
      ))}
      <CategoryPicker
        visible={target !== null}
        title={`What is ${target?.display ?? 'this'}?`}
        onPick={pick}
        onClose={() => setTarget(null)}
      />
    </ScrollView>
  );
}
