import {useColorScheme, type ViewStyle} from 'react-native';
import {useSettings} from '../engineContext';

export interface Theme {
  dark: boolean;
  bg: string;
  card: string;
  text: string;
  sub: string;
  faint: string;
  accent: string;
  border: string;
  warn: string;
  danger: string;
  good: string;
  expense: string;
  earn: string;
  /** Comparison-bar colours for money leaving and entering. */
  moneyOut: string;
  moneyIn: string;
  /** Optional uniform chart-bar colour, independent of ring categories. */
  barColor?: string;
  /** Stable category colours for ring segments and category labels. */
  ringColors: readonly string[];
  /** Main stroke colour of icons. */
  icon: string;
  /** Small secondary detail inside icons. */
  highlight: string;
  shadow: ViewStyle;
}

type Palette = {
  light: Theme;
  dark: Theme;
};

type ThemeColors = Omit<
  Theme,
  | 'dark'
  | 'shadow'
  | 'icon'
  | 'highlight'
  | 'moneyOut'
  | 'moneyIn'
  | 'ringColors'
> &
  Partial<
    Pick<
      Theme,
      'icon' | 'highlight' | 'moneyOut' | 'moneyIn' | 'ringColors'
    >
  >;

const createTheme = (colors: ThemeColors, dark: boolean): Theme => ({
  icon: colors.text,
  highlight: colors.text,
  moneyOut: colors.expense,
  moneyIn: colors.earn,
  ringColors: [],
  ...colors,
  dark,
  shadow: {},
});

const AMOLED: Theme = {
  dark: true,
  bg: '#000000',
  card: '#000000',
  text: '#FFFFFF',
  sub: '#A0A0A0',
  faint: '#202020',
  accent: '#FFFFFF',
  border: '#262626',
  warn: '#F4A261',
  danger: '#E76F51',
  good: '#7FD1AE',
  expense: '#F5BE1E',
  earn: '#7FA2FF',
  moneyOut: '#E76F51',
  moneyIn: '#7FD1AE',
  ringColors: [],
  icon: '#FFFFFF',
  highlight: '#FFFFFF',
  shadow: {},
};

const BRAND_SHADOW: ViewStyle = {
  shadowColor: '#000000',
  shadowOffset: {width: 0, height: 2},
  shadowOpacity: 0.06,
  shadowRadius: 10,
  elevation: 2,
};

const SAFARICOM: Theme = {
  dark: false,
  bg: '#F0F1F4',
  card: '#FFFFFF',
  text: '#303030',
  sub: '#757575',
  faint: '#E3E6EA',
  accent: '#35A839',
  border: '#E3E6EA',
  warn: '#EAB846',
  danger: '#E62634',
  good: '#35A839',
  expense: '#EAB846',
  earn: '#18B7D0',
  moneyOut: '#35A839',
  moneyIn: '#35A839',
  barColor: '#35A839',
  ringColors: [
    '#35A839',
    '#E62634',
    '#18B7D0',
    '#EAB846',
    '#7ECF82',
    '#B43A3F',
  ],
  icon: '#35A839',
  highlight: '#E62634',
  shadow: BRAND_SHADOW,
};

const AIRTEL: Theme = {
  dark: false,
  bg: '#F5F5F5',
  card: '#FFFFFF',
  text: '#2B2B2B',
  sub: '#7A7A7A',
  faint: '#F6DEDF',
  accent: '#E01C20',
  border: '#EBDADA',
  warn: '#E4A33B',
  danger: '#C90E1D',
  good: '#2C9D52',
  expense: '#EAB846',
  earn: '#4B9DD1',
  moneyOut: '#E01C20',
  moneyIn: '#E01C20',
  barColor: '#E01C20',
  ringColors: [
    '#E01C20',
    '#3A3A3A',
    '#F2787A',
    '#2C9D52',
    '#E4A33B',
    '#A8A8A8',
  ],
  icon: '#E01C20',
  highlight: '#3A3A3A',
  shadow: BRAND_SHADOW,
};

export const THEMES = {
  default: {
    light: createTheme(
      {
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
      },
      false,
    ),

    dark: createTheme(
      {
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
      },
      true,
    ),
  },

  forest: {
    light: createTheme(
      {
        bg: '#EDF4ED',
        card: '#FFFFFF',
        text: '#243D30',
        sub: '#819889',
        faint: '#D5E4D8',
        accent: '#47865D',
        border: '#D9E6DC',
        warn: '#C58B36',
        danger: '#D65C57',
        good: '#36865B',
        expense: '#D8AE45',
        earn: '#65A982',
      },
      false,
    ),

    dark: createTheme(
      {
        bg: '#101C16',
        card: '#1B2B21',
        text: '#E5F0E7',
        sub: '#9BAFA0',
        faint: '#35483B',
        accent: '#83C99A',
        border: '#304538',
        warn: '#E4B66B',
        danger: '#EF8178',
        good: '#83D6A0',
        expense: '#E7C36C',
        earn: '#80BDA0',
      },
      true,
    ),
  },

  earth: {
    light: createTheme(
      {
        bg: '#F5EFE7',
        card: '#FFFCF7',
        text: '#49372D',
        sub: '#A18C7D',
        faint: '#E8DCCE',
        accent: '#A66F4F',
        border: '#E8DCCF',
        warn: '#C58A39',
        danger: '#CC6257',
        good: '#718B63',
        expense: '#D6A64C',
        earn: '#B78666',
      },
      false,
    ),

    dark: createTheme(
      {
        bg: '#211A16',
        card: '#30251F',
        text: '#F2E7DC',
        sub: '#B7A394',
        faint: '#514034',
        accent: '#D5A17E',
        border: '#49382D',
        warn: '#E4B66B',
        danger: '#E27D70',
        good: '#A0BD85',
        expense: '#E5BD68',
        earn: '#D2A084',
      },
      true,
    ),
  },

  ocean: {
    light: createTheme(
      {
        bg: '#EAF3F8',
        card: '#FFFFFF',
        text: '#253C50',
        sub: '#849BAB',
        faint: '#D5E4EE',
        accent: '#3688B5',
        border: '#D9E6EF',
        warn: '#D69A42',
        danger: '#D95D68',
        good: '#39A18A',
        expense: '#E5B94E',
        earn: '#579DD5',
      },
      false,
    ),

    dark: createTheme(
      {
        bg: '#101D2A',
        card: '#1B2C3C',
        text: '#E6F1FA',
        sub: '#96AFC1',
        faint: '#344B5E',
        accent: '#71BCE4',
        border: '#30485C',
        warn: '#E8B46A',
        danger: '#EF7D84',
        good: '#77CEB1',
        expense: '#EAC76B',
        earn: '#80B9F1',
      },
      true,
    ),
  },

  blossom: {
    light: createTheme(
      {
        bg: '#FAEFF4',
        card: '#FFFFFF',
        text: '#4C3040',
        sub: '#A58A99',
        faint: '#EEDCE6',
        accent: '#D477A0',
        border: '#EEDDE6',
        warn: '#D69A50',
        danger: '#D65D70',
        good: '#72A88A',
        expense: '#E8B85B',
        earn: '#C58BBE',
      },
      false,
    ),

    dark: createTheme(
      {
        bg: '#241722',
        card: '#352331',
        text: '#F6E8F0',
        sub: '#BDA1B3',
        faint: '#51394B',
        accent: '#E6A0C1',
        border: '#503748',
        warn: '#E8B56D',
        danger: '#F08091',
        good: '#8CC9A3',
        expense: '#EAC477',
        earn: '#D2A3D5',
      },
      true,
    ),
  },

  lavender: {
    light: createTheme(
      {
        bg: '#F1EFF9',
        card: '#FFFFFF',
        text: '#38334F',
        sub: '#938DAF',
        faint: '#DFDCEF',
        accent: '#8876C8',
        border: '#E3E0F0',
        warn: '#D49A4E',
        danger: '#D96373',
        good: '#70A58D',
        expense: '#E4BB55',
        earn: '#A18BDF',
      },
      false,
    ),

    dark: createTheme(
      {
        bg: '#191729',
        card: '#27243A',
        text: '#EEEAFB',
        sub: '#AAA4C2',
        faint: '#403B5B',
        accent: '#B5A5F1',
        border: '#3B3656',
        warn: '#E7B66C',
        danger: '#F08091',
        good: '#8CC9A3',
        expense: '#EAC477',
        earn: '#B6A5F0',
      },
      true,
    ),
  },

  sunset: {
    light: createTheme(
      {
        bg: '#FFF2E9',
        card: '#FFFFFF',
        text: '#51382F',
        sub: '#AB8D7F',
        faint: '#F1DED2',
        accent: '#E18B68',
        border: '#F0DED3',
        warn: '#D99B38',
        danger: '#D65E55',
        good: '#79A47A',
        expense: '#E8B84D',
        earn: '#E99B7C',
      },
      false,
    ),

    dark: createTheme(
      {
        bg: '#261A19',
        card: '#382523',
        text: '#F9EAE3',
        sub: '#BCA098',
        faint: '#533A35',
        accent: '#F0A17D',
        border: '#543B35',
        warn: '#E9B866',
        danger: '#F17E70',
        good: '#96C28F',
        expense: '#EAC46C',
        earn: '#EAA184',
      },
      true,
    ),
  },
} satisfies Record<string, Palette>;

export const THEME_OPTIONS = [
  {id: 'default', label: 'Default', description: 'Classic blue'},
  {id: 'forest', label: 'Forest', description: 'Natural greens'},
  {id: 'earth', label: 'Earth', description: 'Warm browns'},
  {id: 'ocean', label: 'Ocean', description: 'Cool blues'},
  {id: 'blossom', label: 'Blossom', description: 'Soft pinks'},
  {id: 'lavender', label: 'Lavender', description: 'Muted purples'},
  {id: 'sunset', label: 'Sunset', description: 'Warm peach'},
];

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

function getPalette(name: string): Palette {
  return THEMES[name as keyof typeof THEMES] ?? THEMES.default;
}

export function getThemeAccent(
  mode: string,
  paletteName: string,
  dark: boolean,
): string {
  if (mode === 'safaricom') return SAFARICOM.accent;
  if (mode === 'airtel') return AIRTEL.accent;
  const palette = getPalette(paletteName);
  return dark ? palette.dark.accent : palette.light.accent;
}

function getFixedModeTheme(mode: string): Theme | null {
  if (mode === 'amoled') return AMOLED;
  if (mode === 'safaricom') return SAFARICOM;
  if (mode === 'airtel') return AIRTEL;
  return null;
}

export function useTheme(): Theme {
  const settings = useSettings();
  const choice = settings['display.theme'];
  const system = useColorScheme();
  const fixedModeTheme = getFixedModeTheme(choice);
  if (fixedModeTheme) return fixedModeTheme;
  const dark = choice === 'dark' || (choice === 'system' && system === 'dark');
  const selectedPalette = getPalette(settings['display.palette']);
  return dark ? selectedPalette.dark : selectedPalette.light;
}
