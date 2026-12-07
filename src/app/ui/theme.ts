import {useColorScheme, type ViewStyle} from 'react-native';
import {useSettings} from '../engineContext';

export interface Theme {
  dark: boolean;
  bg: string;
  card: string;
  text: string;
  sub: string;
  faint: string; // inactive tab text, empty bar tracks
  accent: string;
  border: string;
  warn: string;
  danger: string;
  good: string;
  expense: string;
  earn: string;
  shadow: ViewStyle;
}

const SOFT_SHADOW: ViewStyle = {
  shadowColor: '#7C8DB5',
  shadowOpacity: 0.2,
  shadowRadius: 16,
  shadowOffset: {width: 0, height: 8},
  elevation: 6,
};

const LIGHT: Theme = {
  dark: false,
  bg: '#EEF3FA',
  card: '#FFFFFF',
  text: '#26334D',
  sub: '#8C97AB',
  faint: '#DCE3F0',
  accent: '#5B7FE8',
  border: '#E3E9F3',
  warn: '#E08A00',
  danger: '#E5484D',
  good: '#2FA37C',
  expense: '#F5BE1E',
  earn: '#6C8EEE',
  shadow: SOFT_SHADOW,
};

const DARK: Theme = {
  dark: true,
  bg: '#000000',
  card: '#202020',
  text: '#F2F2F2',
  sub: '#9AA0A6',
  faint: '#33413D',
  accent: '#9AD1C2',
  border: '#33413D',
  warn: '#F4A261',
  danger: '#E76F51',
  good: '#7FD1AE',
  expense: '#F5BE1E',
  earn: '#7FA2FF',
  shadow: {},
};

export const space = {xs: 4, sm: 8, md: 12, lg: 16, xl: 24};

export function useTheme(): Theme {
  const choice = useSettings()['display.theme'];
  const system = useColorScheme();
  const dark = choice === 'system' ? system === 'dark' : choice === 'dark';
  return dark ? DARK : LIGHT;
}
