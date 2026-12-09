import React, {useState} from 'react';
import {Pressable, Switch, View} from 'react-native';
import type {SettingDef} from '../../core/settings';
import {CategoryPicker} from '../ui/CategoryPicker';
import {AppTextInput, Button, Chip, T} from '../ui/kit';
import {fontFamilyFor} from '../ui/fontFamily';
import {space, useTheme} from '../ui/theme';

export interface EditorProps<K extends SettingDef['kind']> {
  def: Extract<SettingDef, {kind: K}>;
  value: unknown;
  commit: (value: unknown) => void;
}

export function BooleanEditor({value, commit}: EditorProps<'boolean'>) {
  const t = useTheme();
  return (
    <Switch
      value={value === true}
      onValueChange={commit}
      trackColor={{true: t.accent, false: t.border}}
    />
  );
}

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

export function NumberEditor({def, value, commit}: EditorProps<'number'>) {
  const t = useTheme();
  const current = Number(value);
  const [draft, setDraft] = useState(String(current));
  const apply = (n: number) => {
    const next = clamp(Math.round(n / def.step) * def.step, def.min, def.max);
    setDraft(String(next));
    commit(next);
  };
  return (
    <View style={{flexDirection: 'row', alignItems: 'center'}}>
      <Chip label="-" onPress={() => apply(current - def.step)} />
      <AppTextInput
        value={draft}
        onChangeText={setDraft}
        onEndEditing={() => apply(Number(draft))}
        keyboardType="numeric"
        style={{
          color: t.text,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 10,
          minWidth: 90,
          textAlign: 'center',
          padding: 8,
          marginBottom: 8,
          marginRight: 8,
        }}
      />
      <Chip label="+" onPress={() => apply(current + def.step)} />
      <T sub size={12}>{`${def.min}-${def.max}`}</T>
    </View>
  );
}

export function ChoiceEditor({def, value, commit}: EditorProps<'choice'>) {
  return (
    <View>
      <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
        {def.options.map(o => (
          <Chip
            key={o.value}
            label={o.label}
            selected={o.value === value}
            onPress={() => commit(o.value)}
          />
        ))}
      </View>
    </View>
  );
}

export function TextEditor({def, value, commit}: EditorProps<'text'>) {
  const t = useTheme();
  const [draft, setDraft] = useState(String(value));
  return (
    <View>
      <AppTextInput
        value={draft}
        onChangeText={setDraft}
        maxLength={def.maxLength}
        style={{
          color: t.text,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 12,
          padding: space.md,
          marginBottom: space.sm,
        }}
      />
      <Button title="Save" onPress={() => commit(draft)} />
    </View>
  );
}

export function ListEditor({def, value, commit}: EditorProps<'list'>) {
  const t = useTheme();
  const items = value as string[];
  const [draft, setDraft] = useState('');
  const add = () => {
    commit([...items, draft]);
    setDraft('');
  };
  return (
    <View>
      <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
        {items.map(item => (
          <Chip
            key={item}
            label={`${item}  \u2715`}
            onPress={() => commit(items.filter(i => i !== item))}
          />
        ))}
      </View>
      <AppTextInput
        value={draft}
        onChangeText={setDraft}
        placeholder={def.placeholder}
        placeholderTextColor={t.sub}
        onSubmitEditing={add}
        style={{
          color: t.text,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 12,
          padding: space.md,
          marginVertical: space.sm,
        }}
      />
      <Button title="Add" onPress={add} />
    </View>
  );
}

function AmountRow(props: {
  name: string;
  amount: number;
  onChange: (n: number) => void;
  onRemove: () => void;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: space.sm,
      }}>
      <View style={{flex: 1}}>
        <T>{props.name}</T>
      </View>
      <AppTextInput
        defaultValue={String(props.amount)}
        keyboardType="numeric"
        onEndEditing={e => props.onChange(Number(e.nativeEvent.text))}
        style={{
          color: t.text,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 10,
          minWidth: 100,
          textAlign: 'right',
          padding: 8,
          marginRight: 8,
        }}
      />
      <Pressable
        onPress={props.onRemove}
        accessibilityLabel={`Remove ${props.name}`}>
        <T sub>{'\u2715'}</T>
      </Pressable>
    </View>
  );
}

export function AmountsEditor({value, commit}: EditorProps<'amounts'>) {
  const map = value as Record<string, number>;
  const [picking, setPicking] = useState(false);
  const without = (name: string) =>
    Object.fromEntries(Object.entries(map).filter(([k]) => k !== name));
  return (
    <View>
      {Object.entries(map).map(([name, amount]) => (
        <AmountRow
          key={name}
          name={name}
          amount={amount}
          onChange={n => commit({...map, [name]: n})}
          onRemove={() => commit(without(name))}
        />
      ))}
      <Button
        title="Add category budget"
        ghost
        onPress={() => setPicking(true)}
      />
      <CategoryPicker
        visible={picking}
        title="Budget for which category?"
        onClose={() => setPicking(false)}
        onPick={name => {
          setPicking(false);
          commit({...map, [name]: map[name] ?? 1000});
        }}
      />
    </View>
  );
}
