import React from 'react';
import { ScrollView, Text } from 'react-native';

/** Plain React Native only (no theme, no engine), so it can always draw even when the app itself is broken. */
export function FailureScreen(props: { title: string; detail: string }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FFFFFF' }} contentContainerStyle={{ padding: 24, paddingTop: 56 }}>
      <Text style={{ fontSize: 18, fontWeight: '700', color: '#B00020' }}>{props.title}</Text>
      <Text selectable style={{ marginTop: 12, fontSize: 12, color: '#222222' }}>{props.detail}</Text>
    </ScrollView>
  );
}

interface State {
  error: Error | null;
}

/** Catches any crash while drawing a screen and shows it instead of a blank page. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.error('App crashed while drawing:', error);
  }

  render(): React.ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    return <FailureScreen title="Something broke while drawing this screen" detail={error.stack ?? error.message} />;
  }
}
