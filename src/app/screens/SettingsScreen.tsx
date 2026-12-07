import React, {useState} from 'react';
import {Alert, Modal, ScrollView, Share, TextInput, View} from 'react-native';
import {SECTIONS, searchSettings, type SectionId} from '../../core/settings';
import type {Go} from '../nav';
import {useEngine, useSettings} from '../engineContext';
import {SettingRow} from '../settings/SettingRow';
import {Button, Card, Header, T} from '../ui/kit';
import {space, useTheme} from '../ui/theme';
import {Pressable} from 'react-native';

function SectionList({go}: {go: Go}) {
  const engine = useEngine();
  useSettings();
  return (
    <>
      {SECTIONS.map(s => {
        const changed = engine.settings.modifiedCount(s.id as SectionId);
        return (
          <Pressable
            key={s.id}
            onPress={() => go({name: 'section', id: s.id})}
            accessibilityRole="button">
            <Card>
              <T bold>{s.title}</T>
              <T sub size={12}>
                {changed > 0 ? `${s.blurb} \u00B7 ${changed} changed` : s.blurb}
              </T>
            </Card>
          </Pressable>
        );
      })}
    </>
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
        <TextInput
          value={json}
          onChangeText={setJson}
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
        <View style={{height: space.md}} />
        <Button title="Import" onPress={run} />
        <View style={{height: space.sm}} />
        <Button title="Cancel" ghost onPress={props.onClose} />
      </View>
    </Modal>
  );
}

function Tools() {
  const engine = useEngine();
  const [importing, setImporting] = useState(false);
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
    <Card>
      <T bold style={{marginBottom: space.md}}>
        Tools
      </T>
      <Button
        title="Export my settings"
        ghost
        onPress={() =>
          void Share.share({message: engine.settings.exportJson()})
        }
      />
      <View style={{height: space.sm}} />
      <Button
        title="Import settings"
        ghost
        onPress={() => setImporting(true)}
      />
      <View style={{height: space.sm}} />
      <Button title="Reset all settings" ghost danger onPress={reset} />
      <ImportModal visible={importing} onClose={() => setImporting(false)} />
    </Card>
  );
}

export function SettingsScreen({go, back}: {go: Go; back: () => void}) {
  const t = useTheme();
  const [query, setQuery] = useState('');
  const results = query.trim() ? searchSettings(query) : [];
  return (
    <ScrollView
      contentContainerStyle={{padding: space.lg}}
      keyboardShouldPersistTaps="handled">
      <Header title="Settings" onBack={back} />
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search settings (try: payday, fuliza, hide)"
        placeholderTextColor={t.sub}
        style={{
          color: t.text,
          backgroundColor: t.card,
          borderRadius: 999,
          paddingHorizontal: space.lg,
          paddingVertical: space.md,
          marginBottom: space.md,
        }}
      />
      {query.trim() ? (
        results.map(d => (
          <SettingRow
            key={d.key}
            def={d}
            section={SECTIONS.find(s => s.id === d.section)?.title}
          />
        ))
      ) : (
        <SectionList go={go} />
      )}
      {query.trim() ? null : <Tools />}
    </ScrollView>
  );
}
