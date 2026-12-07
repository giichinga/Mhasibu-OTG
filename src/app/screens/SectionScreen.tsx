import React from 'react';
import {Alert, ScrollView, View} from 'react-native';
import {SECTIONS, settingsInSection, type SectionId} from '../../core/settings';
import {useEngine} from '../engineContext';
import {SettingRow} from '../settings/SettingRow';
import {Button, Header, T} from '../ui/kit';
import {space, useTheme} from '../ui/theme';

export function SectionScreen(props: {id: SectionId; back: () => void}) {
  const engine = useEngine();
  const t = useTheme();
  const section = SECTIONS.find(s => s.id === props.id);
  const definitions = settingsInSection(props.id);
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
      <View
        style={{
          backgroundColor: t.card,
          borderRadius: 15,
          overflow: 'hidden',
          marginBottom: space.lg,
        }}>
        {definitions.map((def, index) => (
          <SettingRow
            key={def.key}
            def={def}
            compact
            last={index === definitions.length - 1}
          />
        ))}
      </View>
      <Button title="Reset this section" ghost danger onPress={reset} />
    </ScrollView>
  );
}
