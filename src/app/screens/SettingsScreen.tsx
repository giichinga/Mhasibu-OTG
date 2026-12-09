import React, {useState} from 'react';
import {Pressable, ScrollView, View} from 'react-native';
import {SECTIONS, searchSettings, type SectionId} from '../../core/settings';
import type {Go} from '../nav';
import {useEngine, useSettings} from '../engineContext';
import {SettingRow} from '../settings/SettingRow';
import {Card, Header, SearchInput, T} from '../ui/kit';
import {Icon, type IconName} from '../ui/icons';
import {space, useTheme} from '../ui/theme';

const SECTION_PRESENTATION: Record<
  SectionId,
  {
    icon: IconName;
    color: 'accent' | 'earn' | 'good' | 'warn' | 'danger' | 'expense';
  }
> = {
  general: {icon: 'settings', color: 'accent'},
  display: {icon: 'sun', color: 'earn'},
  privacy: {icon: 'rules', color: 'good'},
  import: {icon: 'mail', color: 'warn'},
  counting: {icon: 'report', color: 'expense'},
  labeling: {icon: 'tag', color: 'accent'},
  fallbacks: {icon: 'list', color: 'good'},
  budget: {icon: 'report', color: 'warn'},
  alerts: {icon: 'refresh', color: 'danger'},
  data: {icon: 'rules', color: 'earn'},
};

function SectionIconBadge({
  icon,
  color,
  isBrandMode,
}: {
  icon: IconName;
  color: string;
  isBrandMode: boolean;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 17,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: space.md,
      }}>
      <Icon
        name={icon}
        color={t.card}
        detail={isBrandMode ? t.highlight : t.card}
        size={17}
      />
    </View>
  );
}

function CategoryCard({
  title,
  blurb,
  icon,
  color,
  isBrandMode,
  onPress,
}: {
  title: string;
  blurb: string;
  icon: IconName;
  color: string;
  isBrandMode: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Card>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <SectionIconBadge
            icon={icon}
            color={color}
            isBrandMode={isBrandMode}
          />
          <View style={{flex: 1}}>
            <T bold>{title}</T>
            <T sub size={12}>
              {blurb}
            </T>
          </View>
          <Icon
            name="forward"
            color={isBrandMode ? t.icon : t.sub}
            detail={isBrandMode ? t.highlight : t.sub}
            size={19}
          />
        </View>
      </Card>
    </Pressable>
  );
}

function SettingsSections({
  go,
  isBrandMode,
}: {
  go: Go;
  isBrandMode: boolean;
}) {
  const engine = useEngine();
  const t = useTheme();
  const sections = SECTIONS.map(section => {
    const changed = engine.settings.modifiedCount(section.id);
    const presentation = SECTION_PRESENTATION[section.id];
    return (
      <CategoryCard
        key={section.id}
        title={section.title}
        blurb={
          changed > 0
            ? `${section.blurb} \u00B7 ${changed} changed`
            : section.blurb
        }
        icon={presentation.icon}
        color={isBrandMode ? t.accent : t[presentation.color]}
        isBrandMode={isBrandMode}
        onPress={() => go({name: 'section', id: section.id})}
      />
    );
  });
  return <>{sections}</>;
}

function SettingsCategories({
  go,
  isBrandMode,
}: {
  go: Go;
  isBrandMode: boolean;
}) {
  const t = useTheme();
  return (
    <>
      <SettingsSections go={go} isBrandMode={isBrandMode} />
      <CategoryCard
        title="Tools"
        blurb="Export, import and reset settings"
        icon="refresh"
        color={isBrandMode ? t.accent : t.warn}
        isBrandMode={isBrandMode}
        onPress={() => go({name: 'tools'})}
      />
      <CategoryCard
        title="About"
        blurb="App information, publisher and support"
        icon="info"
        color={t.accent}
        isBrandMode={isBrandMode}
        onPress={() => go({name: 'about'})}
      />
    </>
  );
}

export function SettingsScreen({go, back}: {go: Go; back: () => void}) {
  const [query, setQuery] = useState('');
  const settings = useSettings();
  const isBrandMode =
    settings['display.theme'] === 'safaricom' ||
    settings['display.theme'] === 'airtel';
  const results = query.trim() ? searchSettings(query) : [];
  return (
    <ScrollView
      contentContainerStyle={{padding: space.lg}}
      keyboardShouldPersistTaps="handled">
      <Header title="Settings" onBack={back} />
      <SearchInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search settings"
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
        <SettingsCategories go={go} isBrandMode={isBrandMode} />
      )}
    </ScrollView>
  );
}
