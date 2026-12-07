import React from 'react';
import Clipboard from '@react-native-clipboard/clipboard';
import {Alert, ScrollView, View} from 'react-native';
import {Button, Card, Header, T} from '../ui/kit';
import {space} from '../ui/theme';

function AboutDetail({label, value}: {label: string; value: string}) {
  return (
    <View style={{marginTop: space.md}}>
      <T sub size={12}>
        {label}
      </T>
      <T>{value}</T>
    </View>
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
      <Card>
        <T bold size={18}>
          Mhasibu
        </T>
        <T sub size={13} style={{marginTop: space.xs}}>
          Your personal finance companion
        </T>
        <AboutDetail label="Publisher" value="giichinga" />
        <AboutDetail label="GitHub" value="github.com/giichinga" />
      </Card>
      <Card>
        <T bold style={{marginBottom: space.sm}}>
          Buy me a coffee
        </T>
        <T sub size={13} style={{marginBottom: space.md}}>
          Support the app with M-Pesa.
        </T>
        <Button
          title="Copy M-Pesa number: 0703398787"
          onPress={copyMpesaNumber}
        />
      </Card>
    </ScrollView>
  );
}
