import React from 'react';
import {Alert, ScrollView} from 'react-native';
import {SECTIONS, settingsInSection, type SectionId} from '../../core/settings';
import {useEngine} from '../engineContext';
import {SettingRow} from '../settings/SettingRow';
import {Button, Header, T} from '../ui/kit';
import {space} from '../ui/theme';

export function SectionScreen(props: {id: SectionId; back: () => void}) {
  const engine = useEngine();
  const section = SECTIONS.find(s => s.id === props.id);
  const reset = () =>
    Alert.alert('Reset this section?', undefined, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => void engine.settings.resetSection(props.id),
      },
    ]);
  return (
    <ScrollView contentContainerStyle={{padding: space.lg}}>
      <Header title={section?.title ?? 'Settings'} onBack={props.back} />
      <T sub style={{marginBottom: space.md}}>
        {section?.blurb}
      </T>
      {settingsInSection(props.id).map(d => (
        <SettingRow key={d.key} def={d} />
      ))}
      <Button title="Reset this section" ghost danger onPress={reset} />
    </ScrollView>
  );
}
