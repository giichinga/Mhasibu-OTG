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
          Mhasibu On The Go v0.2.0 beta
        </T>
        <T sub size={13} style={{marginTop: space.xs}}>
          Your personal finance analyzer
        </T>
        <AboutDetail label="My name is" value="Tonny" />
        <AboutDetail label="I am on github at" value="github.com/giichinga" />
        <AboutDetail
          label="My personal website is"
          value="giichinga.github.io/giichinga"
        />
        <AboutDetail
          label="You can talk to me at"
          value="antonnygichinga97@gmail.com"
        />
      </Card>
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
