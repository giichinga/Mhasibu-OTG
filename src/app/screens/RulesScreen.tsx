import React, {useEffect, useState} from 'react';
import {Alert, ScrollView, Switch, View} from 'react-native';
import type {MatchType, Rule} from '../../core/rules/types';
import {SEED_RULES} from '../../core/rules/seed';
import {useEngine, useEngineVersion, useSettings} from '../engineContext';
import {CategoryPicker} from '../ui/CategoryPicker';
import {AppTextInput, Button, Card, Chip, Header, T} from '../ui/kit';
import {space, useTheme} from '../ui/theme';

type Dir = 'any' | 'out' | 'in';

function describe(rule: Rule): string {
  const how = {exact: 'is exactly', contains: 'contains', regex: 'matches'}[
    rule.matchType
  ];
  const dir = {any: '', out: ' (money out)', in: ' (money in)'}[rule.direction];
  return `Name ${how} "${rule.pattern}"${dir}`;
}

function NewBiller() {
  const engine = useEngine();
  const t = useTheme();
  const [name, setName] = useState('');
  const [match, setMatch] = useState<MatchType>('contains');
  const [dir, setDir] = useState<Dir>('out');
  const [picking, setPicking] = useState(false);
  const save = (category: string) => {
    setPicking(false);
    void engine.labelPayee(name, category, {matchType: match, direction: dir});
    setName('');
  };
  return (
    <Card>
      <T bold style={{marginBottom: space.sm}}>
        Add a custom biller
      </T>
      <AppTextInput
        value={name}
        onChangeText={setName}
        placeholder="Name on the SMS, e.g. John Owino, Dukamart"
        placeholderTextColor={t.sub}
        style={{
          color: t.text,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 12,
          padding: space.md,
          marginBottom: space.sm,
        }}
      />
      <View style={{flexDirection: 'row'}}>
        <Chip
          label="Contains"
          selected={match === 'contains'}
          onPress={() => setMatch('contains')}
        />
        <Chip
          label="Exact"
          selected={match === 'exact'}
          onPress={() => setMatch('exact')}
        />
      </View>
      <View style={{flexDirection: 'row'}}>
        {(['out', 'in', 'any'] as Dir[]).map(d => (
          <Chip
            key={d}
            label={{out: 'Paid', in: 'Received', any: 'Both'}[d]}
            selected={dir === d}
            onPress={() => setDir(d)}
          />
        ))}
      </View>
      <Button title="Choose category" onPress={() => setPicking(true)} />
      <CategoryPicker
        visible={picking}
        title={`Category for "${name}"`}
        onPick={save}
        onClose={() => setPicking(false)}
      />
    </Card>
  );
}

function UserRules({rules}: {rules: Rule[]}) {
  const engine = useEngine();
  return (
    <>
      <T bold size={18} style={{marginVertical: space.sm}}>
        Your rules
      </T>
      {rules.length === 0 ? (
        <Card>
          <T sub>None yet. Label a payee and it appears here.</T>
        </Card>
      ) : null}
      {rules.map(r => (
        <Card key={r.id}>
          <T bold>{r.category}</T>
          <T sub size={13}>
            {describe(r)}
          </T>
          <View style={{height: space.sm}} />
          <Button
            title="Delete rule"
            ghost
            danger
            onPress={() => void engine.removeUserRule(r.id)}
          />
        </Card>
      ))}
    </>
  );
}

function StarterRules() {
  const engine = useEngine();
  const hidden = useSettings()['data.hiddenSeedRules'];
  const disableAll = () =>
    Alert.alert(
      'Disable all starter rules?',
      'Starter rules are built in. This hides them from matching; you can turn individual rules back on here.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Disable all',
          style: 'destructive',
          onPress: () => void engine.hideAllSeedRules(),
        },
      ],
    );
  return (
    <>
      <T bold size={18} style={{marginVertical: space.sm}}>
        Starter rules
      </T>
      {SEED_RULES.some(r => !hidden.includes(r.id)) ? (
        <Button
          title="Disable all starter rules"
          ghost
          danger
          onPress={disableAll}
        />
      ) : null}
      {SEED_RULES.map(r => (
        <Card key={r.id} style={{flexDirection: 'row', alignItems: 'center'}}>
          <View style={{flex: 1}}>
            <T bold>{r.category}</T>
            <T sub size={13}>
              {describe(r)}
            </T>
          </View>
          <Switch
            value={!hidden.includes(r.id)}
            onValueChange={on => void engine.hideSeedRule(r.id, !on)}
          />
        </Card>
      ))}
    </>
  );
}

export function RulesScreen({back}: {back: () => void}) {
  const engine = useEngine();
  const version = useEngineVersion();
  const [rules, setRules] = useState<Rule[]>([]);
  useEffect(() => {
    void engine.userRules().then(setRules);
  }, [engine, version]);
  return (
    <ScrollView contentContainerStyle={{padding: space.lg}}>
      <Header title="Rules and billers" onBack={back} />
      <NewBiller />
      <UserRules rules={rules} />
      <StarterRules />
    </ScrollView>
  );
}
