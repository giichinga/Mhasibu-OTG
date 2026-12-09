import React from 'react';
import Clipboard from '@react-native-clipboard/clipboard';
import {Alert, Linking, Pressable, ScrollView, View} from 'react-native';
import type {SvgProps} from 'react-native-svg';
import {Button, Card, Header, T} from '../ui/kit';
import {Icon, type IconName} from '../ui/icons';
import AnimeAwayFace from '../ui/icons/anime-away-face.svg';
import {space, useTheme} from '../ui/theme';

const RELEASES_URL = 'https://github.com/giichinga/Mhasibu-OTG/releases';
const GITHUB_URL = 'https://github.com/giichinga/Mhasibu-OTG';
const PERSONAL_URL = 'https://giichinga.github.io/giichinga';

function openExternalLink(url: string) {
  void Linking.openURL(url).catch(() => {
    Alert.alert(
      'Unable to open link',
      'Please check that a compatible app is installed.',
    );
  });
}

function AboutLink({
  icon,
  illustration,
  title,
  description,
  onPress,
}: {
  icon?: IconName;
  illustration?: React.ComponentType<SvgProps>;
  title: string;
  description: string;
  onPress: () => void;
}) {
  const t = useTheme();
  const Illustration = illustration;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`${title}. ${description}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: space.md,
      }}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: t.faint,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: space.md,
        }}>
        {Illustration ? (
          <Illustration width={44} height={44} />
        ) : icon ? (
          <Icon name={icon} color={t.accent} size={22} />
        ) : null}
      </View>
      <View style={{flex: 1}}>
        <T bold size={16}>
          {title}
        </T>
        <T sub size={13} style={{marginTop: 2}}>
          {description}
        </T>
      </View>
      <Icon name="forward" color={t.sub} size={20} />
    </Pressable>
  );
}

function AboutFeature({title, children}: {title: string; children: string}) {
  const t = useTheme();
  return (
    <View style={{flexDirection: 'row', marginTop: space.md}}>
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: t.accent,
          marginTop: 6,
          marginRight: space.md,
        }}
      />
      <View style={{flex: 1}}>
        <T bold size={14}>
          {title}
        </T>
        <T sub size={13} style={{marginTop: 2, lineHeight: 19}}>
          {children}
        </T>
      </View>
    </View>
  );
}

function AboutTextLink({label, url}: {label: string; url: string}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => openExternalLink(url)}
      accessibilityRole="link"
      style={{marginTop: space.md}}>
      <T style={{color: t.accent}}>{label}</T>
    </Pressable>
  );
}

export function AboutScreen({back}: {back: () => void}) {
  const t = useTheme();
  const copyMpesaNumber = () => {
    Clipboard.setString('0703398787');
    Alert.alert('Copied to clipboard', 'M-Pesa number: 0703398787');
  };

  return (
    <ScrollView
      contentContainerStyle={{padding: space.lg, paddingBottom: space.xl}}>
      <Header title="About" onBack={back} />

      <View style={{marginTop: space.lg, marginBottom: space.lg}}>
        <T bold size={26} style={{color: t.accent}}>
          Mhasibu On The Go
        </T>
        <T sub size={15} style={{marginTop: space.sm, lineHeight: 22}}>
          A personal finance companion that turns your M-Pesa transaction
          messages into a clearer view of your money.
        </T>
      </View>

      {/* <Card>
        <T bold size={18}>
          About the app
        </T>
        <T sub size={14} style={{marginTop: space.sm, lineHeight: 21}}>
          Mhasibu helps you understand where your money goes and how your
          savings grow. With your permission, it reads supported M-Pesa SMS
          messages on your device and organizes them into an easy-to-review
          transaction history.
        </T>
        <AboutFeature title="Track money in and money out">
          Review incoming and outgoing transactions by date range, and see
          category breakdowns for the period you choose.
        </AboutFeature>
        <AboutFeature title="Make your history your own">
          Assign categories to payees and manage matching rules, so transactions
          are easier to understand as your history grows.
        </AboutFeature>
        <AboutFeature title="Plan with useful insights">
          Set monthly category budgets, review spending insights, and keep an
          eye on alerts and trends.
        </AboutFeature>
        <AboutFeature title="Works offline, with privacy in mind">
          Your transaction history is stored on your device, and core money
          insights are available without an internet connection.
        </AboutFeature>
      </Card> */}

      <View style={{marginTop: space.sm}}>
        <T sub size={13} style={{marginBottom: space.sm}}>
          Learn more
        </T>
        <Card style={{padding: 0, overflow: 'hidden'}}>
          <AboutLink
            icon="refresh"
            title="Release notes"
            description="See what's new and what has changed"
            onPress={() => openExternalLink(RELEASES_URL)}
          />
          <View style={{height: 1, backgroundColor: t.faint, marginLeft: 72}} />
          <AboutLink
            icon="info"
            title="GitHub"
            description="Explore the Mhasibu project"
            onPress={() => openExternalLink(GITHUB_URL)}
          />
          <View style={{height: 1, backgroundColor: t.faint, marginLeft: 72}} />

          <AboutLink
            illustration={AnimeAwayFace}
            title="Who to blame!"
            description="Tonny"
            onPress={() => openExternalLink(PERSONAL_URL)}
          />
        </Card>
      </View>

      <Card>
        <AboutTextLink label="Email" url="mailto:antonnygichinga97@gmail.com" />

        <AboutTextLink label="Github" url="https://github.com/giichinga" />
        <AboutTextLink
          label="Mhasibu Website"
          url="https://giichinga.github.io/mhasibu"
        />
      </Card>

      <Card>
        <T bold style={{marginBottom: space.sm}}>
          Support the project
        </T>
        <T sub size={13} style={{marginBottom: space.md, lineHeight: 19}}>
          Mhasibu is free and has no ads. If it's useful to you, you can support
          its continued development.
        </T>
        <Button title="Support via M-Pesa" onPress={copyMpesaNumber} />
      </Card>
    </ScrollView>
  );
}
