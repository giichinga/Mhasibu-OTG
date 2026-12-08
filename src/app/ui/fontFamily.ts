import {useSettings} from '../engineContext';
import type {SettingValues} from '../../core/settings';

type FontChoice = SettingValues['display.fontFamily'];

const FONT_FAMILIES: Record<FontChoice, string | undefined> = {
  system: undefined,
  caveat: 'Caveat',
  engagement: 'Engagement',
  googleSans: 'Google Sans',
  michroma: 'Michroma',
  mountainsOfChristmas: 'Mountains of Christmas',
  notoSans: 'Noto Sans',
  offside: 'Offside',
  openSans: 'Open Sans',
  roboto: 'Roboto',
  yesteryear: 'Yesteryear',
};

const FONT_FAMILY_MAP: ReadonlyMap<string, string | undefined> = new Map(
  Object.entries(FONT_FAMILIES),
);

export function fontFamilyFor(choice: string): string | undefined {
  return FONT_FAMILY_MAP.get(choice);
}

export function useAppFontFamily(): string | undefined {
  return fontFamilyFor(useSettings()['display.fontFamily']);
}
