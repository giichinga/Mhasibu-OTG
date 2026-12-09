import React from 'react';
import Clipboard from '@react-native-clipboard/clipboard';
import {Alert, Linking, Pressable, ScrollView, View} from 'react-native';
import {Button, Card, Header, T} from '../ui/kit';
import {space, useTheme} from '../ui/theme';

function AboutDetail({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress?: () => void;
}) {
  const t = useTheme();
  const valueText = (
    <T
      style={
        onPress
          ? {color: t.accent, textDecorationLine: 'underline'}
          : undefined
      }>
      {value}
    </T>
  );

  return (
    <View style={{marginTop: space.md}}>
      <T sub size={12}>
        {label}
      </T>
      {onPress ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="link"
          accessibilityLabel={value}>
          {valueText}
        </Pressable>
      ) : (
        valueText
      )}
    </View>
  );
}

function openExternalLink(url: string) {
  void Linking.openURL(url).catch(() => {
    Alert.alert(
      'Unable to open link',
      'Please check that a compatible app is installed.',
    );
  });
}

function DeveloperInfoCard() {
  return (
    <Card>
      <T bold size={18}>
        Mhasibu On The Go v0.2.0 beta
      </T>
      <T sub size={13} style={{marginTop: space.xs}}>
        Your personal finance analyzer
      </T>
      <AboutDetail label="My name is" value="Tonny" />
      <AboutDetail
        label="I am on github at"
        value="github.com/giichinga"
        onPress={() => openExternalLink('https://github.com/giichinga')}
      />
      <AboutDetail
        label="My personal website is"
        value="giichinga.github.io/giichinga"
        onPress={() => openExternalLink('https://giichinga.github.io/giichinga')}
      />
      <AboutDetail
        label="You can talk to me at"
        value="antonnygichinga97@gmail.com"
        onPress={() => openExternalLink('mailto:antonnygichinga97@gmail.com')}
      />
    </Card>
  );
}

export function AboutScreen({back}: {back: () => void}) {
  const copyMpesaNumber = () => {
    Clipboard.setString('0703398787');
    Alert.alert('Copied to clipboard', 'M-Pesa number: 0703398787');
  };
  return (
    <ScrollView contentContainerStyle={{padding: space.lg}}>
      <Header title="About" onBack={back} />
      <DeveloperInfoCard />
      <Card>
        <T bold style={{marginBottom: space.sm}}>
          Buy me a coffee
        </T>
        <T sub size={13} style={{marginBottom: space.md}}>
          This app is free and serves you no ads. The developer is committed to
          improving your experience. Your support would make a huge difference.
        </T>
        <Button title="0703398787" onPress={copyMpesaNumber} />
      </Card>
    </ScrollView>
  );
}
