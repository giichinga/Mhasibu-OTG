import React, {useState} from 'react';
import {Alert, Modal, ScrollView, Share, View} from 'react-native';
import {useEngine} from '../engineContext';
import {AppTextInput, Button, Card, Header, T} from '../ui/kit';
import {space, useTheme} from '../ui/theme';

function ImportInput({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const t = useTheme();
  return (
    <AppTextInput
      value={value}
      onChangeText={onChangeText}
      multiline
      placeholder="Paste exported settings here"
      placeholderTextColor={t.sub}
      style={{
        flex: 1,
        color: t.text,
        borderColor: t.border,
        borderWidth: 1,
        borderRadius: 12,
        padding: space.md,
        textAlignVertical: 'top',
      }}
    />
  );
}

function ImportModal(props: {visible: boolean; onClose: () => void}) {
  const engine = useEngine();
  const t = useTheme();
  const [json, setJson] = useState('');
  const run = async () => {
    const report = await engine.settings.importJson(json);
    Alert.alert(
      'Import finished',
      `${report.applied.length} applied, ${report.rejected.length} skipped.`,
    );
    props.onClose();
  };
  return (
    <Modal
      visible={props.visible}
      animationType="slide"
      onRequestClose={props.onClose}>
      <View style={{flex: 1, backgroundColor: t.bg, padding: space.lg}}>
        <Header title="Import settings" />
          <ImportInput value={json} onChangeText={setJson} />
        <View style={{height: space.md}} />
        <Button title="Import" onPress={run} />
        <View style={{height: space.sm}} />
        <Button title="Cancel" ghost onPress={props.onClose} />
      </View>
    </Modal>
  );
}

function ToolActions({onImport}: {onImport: () => void}) {
  const engine = useEngine();
  const reset = () =>
    Alert.alert(
      'Reset all settings?',
      'Your rules and transactions are not affected.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => void engine.settings.resetAll(),
        },
      ],
    );
  return (
    <>
      <T sub size={13} style={{marginBottom: space.md}}>
        Export, import or restore your settings.
      </T>
      <Button
        title="Export my settings"
        ghost
        onPress={() =>
          void Share.share({message: engine.settings.exportJson()})
        }
      />
      <View style={{height: space.sm}} />
      <Button title="Import settings" ghost onPress={onImport} />
      <View style={{height: space.sm}} />
      <Button title="Reset all settings" ghost danger onPress={reset} />
    </>
  );
}

export function ToolsScreen({back}: {back: () => void}) {
  const [importing, setImporting] = useState(false);
  return (
    <ScrollView contentContainerStyle={{padding: space.lg}}>
      <Header title="Tools" onBack={back} />
      <Card>
        <ToolActions onImport={() => setImporting(true)} />
      </Card>
      <ImportModal visible={importing} onClose={() => setImporting(false)} />
    </ScrollView>
  );
}
