import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { describeValue, type SettingDef } from '../../core/settings';
import { useEngine, useSettings } from '../engineContext';
import { Card, T } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { AmountsEditor, BooleanEditor, ChoiceEditor, ListEditor, NumberEditor, TextEditor, type EditorProps } from './editors';

type Editor = React.ComponentType<EditorProps<SettingDef['kind']>>;
const as_ = (c: unknown) => c as Editor;

const EDITORS: Record<SettingDef['kind'], Editor> = {
  boolean: as_(BooleanEditor),
  number: as_(NumberEditor),
  choice: as_(ChoiceEditor),
  text: as_(TextEditor),
  list: as_(ListEditor),
  amounts: as_(AmountsEditor),
};

function useCommit(def: SettingDef) {
  const engine = useEngine();
  const [error, setError] = useState<string | null>(null);
  const commit = async (value: unknown) => {
    const result = await engine.settings.setRaw(def.key, value);
    setError(result.ok ? null : result.reason);
  };
  return { commit, error };
}

interface RowProps {
  def: SettingDef;
  value: unknown;
  commit: (value: unknown) => void;
}

function Expanded({ def, value, commit }: RowProps) {
  const engine = useEngine();
  const t = useTheme();
  const Edit = EDITORS[def.kind];
  const editable = def.kind !== 'boolean'; // switches live in the header
  return (
    <View style={{ marginTop: 8 }}>
      <T sub size={13}>{def.description}</T>
      {editable ? <View style={{ marginTop: 12 }}><Edit def={def} value={value} commit={commit} /></View> : null}
      {engine.settings.isModified(def.key) ? (
        <Pressable onPress={() => engine.settings.reset(def.key)}><T style={{ color: t.accent, marginTop: 10 }}>Reset to default</T></Pressable>
      ) : null}
    </View>
  );
}

/** One generic row for every setting. Tap to edit; "Reset" appears only when you changed it. */
export function SettingRow({ def, section }: { def: SettingDef; section?: string }) {
  const t = useTheme();
  const value = useSettings()[def.key] as unknown;
  const [open, setOpen] = useState(false);
  const { commit, error } = useCommit(def);
  const Edit = EDITORS[def.kind];
  const summary = describeValue(def, value);
  return (
    <Card>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <T bold>{def.label}</T>
          <T sub size={12}>{section ? `${section} \u00B7 ${summary}` : summary}</T>
        </View>
        {def.kind === 'boolean' ? <Edit def={def} value={value} commit={commit} /> : null}
      </Pressable>
      {open ? <Expanded def={def} value={value} commit={commit} /> : null}
      {error ? <T style={{ color: t.danger, marginTop: 8 }}>{error}</T> : null}
    </Card>
  );
}
