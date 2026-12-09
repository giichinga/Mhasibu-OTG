import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, SafeAreaView, StatusBar, View } from 'react-native';
import { FinanceEngine } from '../core/engine';
import { migrate, SqlKv, SqlRules, SqlTransactions, SqlUnparsed } from '../core/storage/sql';
import { AndroidSms } from './adapters/smsAndroid';
import { openDatabase } from './adapters/sqliteDb';
import type { SectionId } from '../core/settings';
import { EngineProvider, useSettings } from './engineContext';
import { ErrorBoundary, FailureScreen } from './ErrorBoundary';
import type { Go, Route } from './nav';
import { ActivityScreen } from './screens/ActivityScreen';
import { AboutScreen } from './screens/AboutScreen';
import { LabelsScreen } from './screens/LabelsScreen';
import { ReportScreen } from './screens/ReportScreen';
import { RulesScreen } from './screens/RulesScreen';
import { SectionScreen } from './screens/SectionScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import {StatsScreen} from './screens/StatsScreen';
import { ToolsScreen } from './screens/ToolsScreen';
import { UnparsedScreen } from './screens/UnparsedScreen';
import { OnboardingScreen } from './onboarding/OnboardingScreen';
import { useTheme } from './ui/theme';

async function boot(): Promise<FinanceEngine> {
  console.log('boot: opening database');
  const db = openDatabase();
  await migrate(db);
  console.log('boot: database migrated');
  const engine = new FinanceEngine({
    kv: new SqlKv(db), transactions: new SqlTransactions(db), rules: new SqlRules(db),
    unparsed: new SqlUnparsed(db), sms: new AndroidSms(),
  });
  await engine.init();
  console.log('boot: engine ready');
  if (engine.settings.get('import.autoSyncOnOpen')) {
    void engine.sync().then((r) => console.log('boot: sync', JSON.stringify(r))).catch((e: unknown) => console.warn('boot: sync failed', e));
  }
  return engine;
}

interface ScreenProps {
  route: Route;
  go: Go;
  back: () => void;
}

const SCREENS: { [K in Route['name']]: (p: ScreenProps) => React.ReactElement } = {
  home: (p) => <ReportScreen go={p.go} />,
  activity: (p) => <ActivityScreen back={p.back} />,
  stats: (p) => <StatsScreen back={p.back} />,
  labels: (p) => <LabelsScreen back={p.back} />,
  settings: (p) => <SettingsScreen go={p.go} back={p.back} />,
  tools: (p) => <ToolsScreen back={p.back} />,
  about: (p) => <AboutScreen back={p.back} />,
  rules: (p) => <RulesScreen back={p.back} />,
  unparsed: (p) => <UnparsedScreen back={p.back} />,
  section: (p) => <SectionScreen id={(p.route as { id: SectionId }).id} back={p.back} />,
};

export function Shell() {
  const t = useTheme();
  const settings = useSettings();
  const [stack, setStack] = useState<Route[]>([{ name: 'home' }]);
  const route = stack[stack.length - 1] as Route;
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const go: Go = (r) => setStack((s) => (r.name === 'home' ? [r] : [...s, r]));
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) back();
      return stack.length > 1;
    });
    return () => sub.remove();
  }, [stack]);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar barStyle={t.dark ? 'light-content' : 'dark-content'} backgroundColor={t.bg} />
      <View style={{ flex: 1 }}>
        {settings['onboarding.completed'] ? (
          SCREENS[route.name]({ route, go, back })
        ) : (
          <OnboardingScreen onComplete={() => setStack([{name: 'home'}])} />
        )}
      </View>
    </SafeAreaView>
  );
}

function describe(error: unknown): string {
  return error instanceof Error ? (error.stack ?? error.message) : String(error);
}

export default function App() {
  const [engine, setEngine] = useState<FinanceEngine | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    console.log('App: mounted');
    boot().then(setEngine).catch((e: unknown) => {
      console.error('Startup failed:', e);
      setError(describe(e));
    });
  }, []);
  if (error) return <FailureScreen title="Could not start the app" detail={error} />;
  if (!engine) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  return (
    <ErrorBoundary>
      <EngineProvider engine={engine}><Shell /></EngineProvider>
    </ErrorBoundary>
  );
}

