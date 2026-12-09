import React, {useEffect, useMemo, useRef, useState} from 'react';

import {
  ActivityIndicator,
  Alert,
  Animated,
  BackHandler,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  useColorScheme,
  View,
} from 'react-native';
import type {SvgProps} from 'react-native-svg';
import type {FinanceEngine} from '../../core/engine';
import {banksWithPrefix, type KenyanBank} from '../../core/settings/banks';
import type {SettingValues} from '../../core/settings/types';
import {useEngine, useSettings} from '../engineContext';
import {AppTextInput, T} from '../ui/kit';
import {Icon} from '../ui/icons';
import EquityLogo from '../ui/icons/equity-group-holdings--big.svg';
import ImLogo from '../ui/icons/i-and-m-holdings--big.svg';
import KcbLogo from '../ui/icons/kcb-group--big.svg';
import StanChartLogo from '../ui/icons/standard-chartered-bank-kenya--big.svg';
import {space, THEMES, THEME_OPTIONS, useTheme} from '../ui/theme';
import {
  AmbientBackdrop,
  ArrowRightGlyph,
  BankHeroVector,
  type CelestialMode,
  CheckGlyph,
  FannedInsightsVector,
  GoalsHeroVector,
  ModeGlyph,
  SaccoHeroVector,
  ThemeCelestialVector,
  WelcomeRibbonMark,
} from './OnboardingVectors';

type ThemeMode = SettingValues['display.theme'];
type PaletteId = SettingValues['display.palette'];
type SavingsMethod = SettingValues['profile.savingsMethod'];
type Step = 'welcome' | 'appearance' | 'savings' | 'bank' | 'sacco' | 'count';
type CountChoice = 'yes' | 'no';

interface HeadlinePart {
  text: string;
  bold?: boolean;
}

interface BankBrandMeta {
  Logo: React.ComponentType<SvgProps>;
  brandColor: string;
}

const BANK_BRANDS: Partial<Record<KenyanBank, BankBrandMeta>> = {
  'Equity Bank Kenya': {
    Logo: EquityLogo,
    brandColor: '#A31D21',
  },
  'KCB Bank Kenya (Kenya Commercial Bank)': {
    Logo: KcbLogo,
    brandColor: '#84BD3A',
  },
  'I&M Bank': {
    Logo: ImLogo,
    brandColor: '#0E5AA7',
  },
  'Standard Chartered Bank Kenya': {
    Logo: StanChartLogo,
    brandColor: '#0473EA',
  },
};

const THEME_MODES: {
  value: ThemeMode;
  label: string;
  glyph: 'light' | 'dark' | 'amoled' | 'system' | 'brand';
  dotColor?: string;
}[] = [
  {value: 'light', label: 'Light', glyph: 'light'},
  {value: 'dark', label: 'Dark', glyph: 'dark'},
  {value: 'amoled', label: 'AMOLED', glyph: 'amoled'},
  {value: 'system', label: 'System', glyph: 'system'},
  {value: 'safaricom', label: 'Safaricom', glyph: 'brand', dotColor: '#30A846'},
  {value: 'airtel', label: 'Airtel', glyph: 'brand', dotColor: '#E31E24'},
];

const QUICK_BANKS: {label: string; bank: KenyanBank}[] = [
  {label: 'Equity Bank', bank: 'Equity Bank Kenya'},
  {label: 'KCB Bank', bank: 'KCB Bank Kenya (Kenya Commercial Bank)'},
  {label: 'I&M Bank', bank: 'I&M Bank'},
  {label: 'Standard Chartered', bank: 'Standard Chartered Bank Kenya'},
];

const POPULAR_SACCOS = [
  'Stima SACCO',
  'Mwalimu National',
  'Harambee SACCO',
  'Safaricom SACCO',
];

const SAVINGS_OPTIONS: {
  value: SavingsMethod;
  title: string;
  hint: string;
}[] = [
  {value: 'mshwari', title: 'M-Shwari', hint: 'Mobile savings'},
  {value: 'bank', title: 'Bank account', hint: 'Kenyan bank'},
  {value: 'sacco', title: 'SACCO', hint: 'Cooperative'},
  {value: 'none', title: 'Not saving yet', hint: 'Daily spending only'},
  {value: 'not-specified', title: 'Decide later', hint: 'Skip preference'},
];

function stepsFor(method: SavingsMethod | null): Step[] {
  const institutionStep =
    method === 'bank' ? 'bank' : method === 'sacco' ? 'sacco' : null;
  return institutionStep
    ? ['welcome', 'appearance', 'savings', institutionStep, 'count']
    : ['welcome', 'appearance', 'savings', 'count'];
}

function resolveCelestialMode(
  mode: ThemeMode,
  systemScheme: 'light' | 'dark' | null | undefined,
): CelestialMode {
  if (mode === 'amoled') return 'stars';
  if (mode === 'dark') return 'moon';
  if (mode === 'system') return systemScheme === 'dark' ? 'moon' : 'sun';
  return 'sun';
}

function inkOn(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#111318' : '#FFFFFF';
}

async function saveSetting(
  engine: FinanceEngine,
  key: string,
  value: unknown,
): Promise<void> {
  const result = await engine.settings.setRaw(key, value);
  if (!result.ok) throw new Error(result.reason);
}

/* -------------------------------------------------------------------------- */
/*  Signature Editorial Primitives                                            */
/* -------------------------------------------------------------------------- */

function MixedHeadline({
  parts,
  size = 32,
  center = false,
}: {
  parts: HeadlinePart[];
  size?: number;
  center?: boolean;
}) {
  return (
    <T
      size={size}
      style={{
        lineHeight: size * 1.2,
        letterSpacing: -0.7,
        textAlign: center ? 'center' : 'left',
      }}>
      {parts.map((part, index) => (
        <T
          key={index}
          bold={part.bold}
          size={size}
          style={{
            lineHeight: size * 1.2,
            letterSpacing: -0.7,
            fontWeight: part.bold ? '800' : '300',
          }}>
          {part.text}
        </T>
      ))}
    </T>
  );
}

function RingedCircleButton({
  onPress,
  disabled,
  busy,
  isFinal,
  accessibilityLabel,
}: {
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  isFinal?: boolean;
  accessibilityLabel: string;
}) {
  const t = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const ink = inkOn(t.accent);

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 40,
      bounciness: 7,
    }).start();
  };

  return (
    <Animated.View style={{transform: [{scale}]}}>
      <Pressable
        onPress={onPress}
        disabled={disabled || busy}
        onPressIn={() => !disabled && !busy && animate(0.92)}
        onPressOut={() => animate(1)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{disabled: Boolean(disabled || busy)}}
        style={{
          width: 66,
          height: 66,
          borderRadius: 33,
          borderWidth: 1.5,
          borderColor: disabled ? t.border : t.accent,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.45 : 1,
        }}>
        <View
          style={{
            width: 54,
            height: 54,
            borderRadius: 27,
            backgroundColor: disabled ? t.faint : t.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {busy ? (
            <ActivityIndicator size="small" color={ink} />
          ) : isFinal ? (
            <CheckGlyph color={disabled ? t.sub : ink} />
          ) : (
            <ArrowRightGlyph color={disabled ? t.sub : ink} />
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

function OptionPill({
  title,
  hint,
  selected,
  onPress,
}: {
  title: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const activeInk = inkOn(t.accent);

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 42,
      bounciness: 6,
    }).start();
  };

  return (
    <Animated.View style={{transform: [{scale}]}}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animate(0.98)}
        onPressOut={() => animate(1)}
        accessibilityRole="radio"
        accessibilityState={{selected}}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: 15,
          paddingHorizontal: 18,
          marginBottom: 10,
          borderRadius: 20,
          backgroundColor: selected ? t.accent : t.card,
          borderWidth: t.dark && !selected ? 1 : 0,
          borderColor: t.border,
          shadowColor: '#000',
          shadowOpacity: selected ? 0.12 : 0.03,
          shadowRadius: 12,
          shadowOffset: {width: 0, height: 4},
          elevation: selected ? 3 : 1,
        }}>
        <T
          bold={selected}
          size={15}
          style={{color: selected ? activeInk : t.text}}>
          {title}
        </T>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
          {hint ? (
            <T
              size={12}
              style={{
                color: selected ? activeInk : t.sub,
                opacity: selected ? 0.82 : 1,
              }}>
              {hint}
            </T>
          ) : null}
          <View
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              borderWidth: 1.5,
              borderColor: selected ? activeInk : t.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {selected ? (
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: activeInk,
                }}
              />
            ) : null}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function StepSlide({
  stepKey,
  direction,
  children,
}: {
  stepKey: string;
  direction: 1 | -1;
  children: React.ReactNode;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(direction * 26)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateX.setValue(direction * 26);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(translateX, {
        toValue: 0,
        tension: 90,
        friction: 13,
        useNativeDriver: true,
      }),
    ]).start();
  }, [stepKey, direction, opacity, translateX]);

  return (
    <Animated.View style={{flex: 1, opacity, transform: [{translateX}]}}>
      {children}
    </Animated.View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Screens                                                                   */
/* -------------------------------------------------------------------------- */

function WelcomeStep() {
  return (
    <View style={{flex: 1, justifyContent: 'center'}}>
      <WelcomeRibbonMark />

      <View style={{paddingBottom: 48, paddingRight: 20}}>
        <MixedHeadline
          size={38}
          parts={[
            {text: 'Empower', bold: true},
            {text: '\nYourself With\n', bold: false},
            {text: 'Clear', bold: true},
            {text: '\nFinances', bold: false},
          ]}
        />
        <T sub size={14} style={{marginTop: 14, lineHeight: 21, maxWidth: 270}}>
          100% offline money insights. Private on your device, built around how
          you save.
        </T>
      </View>
    </View>
  );
}

function TrademarkDisclaimer({highlighted}: {highlighted: boolean}) {
  const t = useTheme();
  return (
    <View
      style={{
        marginTop: 14,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 14,
        backgroundColor: highlighted ? t.faint : 'transparent',
        borderWidth: highlighted ? 1 : 0,
        borderColor: t.border,
      }}>
      <T
        sub
        size={11}
        style={{
          lineHeight: 16,
          textAlign: 'center',
          opacity: highlighted ? 1 : 0.85,
        }}>
        “Safaricom” and “Airtel”, together with their respective brand colours,
        are trademarks of Safaricom PLC and Airtel Networks Kenya Limited. This
        app is independent and is not affiliated with, endorsed by, or sponsored
        by either company.
      </T>
    </View>
  );
}

function AppearanceStep({
  themeMode,
  palette,
  onSelectTheme,
  onSelectPalette,
}: {
  themeMode: ThemeMode;
  palette: PaletteId;
  onSelectTheme: (mode: ThemeMode) => void;
  onSelectPalette: (palette: PaletteId) => void;
}) {
  const t = useTheme();
  const systemScheme = useColorScheme();
  const celestialMode = resolveCelestialMode(themeMode, systemScheme);
  const activeInk = inkOn(t.accent);
  const paletteIgnored =
    themeMode === 'amoled' ||
    themeMode === 'safaricom' ||
    themeMode === 'airtel';
  const isCarrierBrand = themeMode === 'safaricom' || themeMode === 'airtel';
  const activePaletteMeta =
    THEME_OPTIONS.find(opt => opt.id === palette) ?? THEME_OPTIONS[0];

  return (
    <View>
      <View style={{marginBottom: 6}}>
        <ThemeCelestialVector mode={celestialMode} />
      </View>

      <View style={{marginBottom: 18}}>
        <MixedHeadline
          size={30}
          center
          parts={[
            {text: 'Choose', bold: true},
            {text: ' Your\nVisual ', bold: false},
            {text: 'Style', bold: true},
          ]}
        />
        <T
          sub
          size={13}
          style={{marginTop: 6, textAlign: 'center', lineHeight: 19}}>
          Switch between daylight, night, or pure AMOLED stars.
        </T>
      </View>

      <T
        sub
        bold
        size={11}
        style={{letterSpacing: 0.8, marginBottom: 8, marginLeft: 2}}>
        COLOUR MODE
      </T>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 20,
        }}>
        {THEME_MODES.map(item => {
          const selected = themeMode === item.value;
          const glyphColor = selected ? activeInk : item.dotColor ?? t.text;
          return (
            <Pressable
              key={item.value}
              onPress={() => onSelectTheme(item.value)}
              accessibilityRole="radio"
              accessibilityState={{selected}}
              style={{
                width: '31.5%',
                flexGrow: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                paddingVertical: 12,
                paddingHorizontal: 10,
                borderRadius: 16,
                backgroundColor: selected ? t.accent : t.card,
                borderWidth: t.dark && !selected ? 1 : 0,
                borderColor: t.border,
                shadowColor: '#000',
                shadowOpacity: selected ? 0.12 : 0.03,
                shadowRadius: 8,
                shadowOffset: {width: 0, height: 3},
                elevation: selected ? 2 : 1,
              }}>
              <ModeGlyph kind={item.glyph} color={glyphColor} size={15} />
              <T
                bold={selected}
                size={12}
                style={{color: selected ? activeInk : t.text}}>
                {item.label}
              </T>
            </Pressable>
          );
        })}
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
          paddingHorizontal: 2,
        }}>
        <T sub bold size={11} style={{letterSpacing: 0.8}}>
          COLOUR PALETTE
        </T>
        <T sub size={11}>
          {paletteIgnored
            ? `Included in ${
                themeMode === 'amoled'
                  ? 'AMOLED'
                  : themeMode === 'safaricom'
                  ? 'Safaricom'
                  : 'Airtel'
              }`
            : `${activePaletteMeta.label} · ${activePaletteMeta.description}`}
        </T>
      </View>

      <View
        pointerEvents={paletteIgnored ? 'none' : 'auto'}
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 14,
          paddingHorizontal: 14,
          borderRadius: 22,
          backgroundColor: t.card,
          borderWidth: t.dark ? 1 : 0,
          borderColor: t.border,
          opacity: paletteIgnored ? 0.35 : 1,
          shadowColor: '#000',
          shadowOpacity: 0.03,
          shadowRadius: 10,
          shadowOffset: {width: 0, height: 3},
          elevation: 1,
        }}>
        {THEME_OPTIONS.map(option => {
          const paletteSet =
            THEMES[option.id as keyof typeof THEMES] ?? THEMES.default;
          const swatchAccent = t.dark
            ? paletteSet.dark.accent
            : paletteSet.light.accent;
          const swatchBg = t.dark ? paletteSet.dark.bg : paletteSet.light.bg;
          const isSelected = !paletteIgnored && palette === option.id;

          return (
            <Pressable
              key={option.id}
              onPress={() => onSelectPalette(option.id as PaletteId)}
              accessibilityRole="radio"
              accessibilityLabel={`${option.label} palette`}
              accessibilityState={{
                selected: isSelected,
                disabled: paletteIgnored,
              }}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                padding: 3,
                borderWidth: 2,
                borderColor: isSelected ? swatchAccent : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: swatchAccent,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: swatchBg,
                }}>
                {isSelected ? (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: inkOn(swatchAccent),
                    }}
                  />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <TrademarkDisclaimer highlighted={isCarrierBrand} />
    </View>
  );
}

function SavingsStep({
  value,
  onChange,
}: {
  value: SavingsMethod | null;
  onChange: (value: SavingsMethod) => void;
}) {
  const t = useTheme();
  return (
    <View>
      <View style={{marginBottom: 14}}>
        <FannedInsightsVector inkOnAccent={inkOn(t.accent)} />
      </View>

      <View style={{marginBottom: 18}}>
        <MixedHeadline
          size={30}
          parts={[
            {text: 'Elevate', bold: true},
            {text: ' Your Saving\nWith ', bold: false},
            {text: 'Smart Tracking', bold: true},
          ]}
        />
        <T sub size={13} style={{marginTop: 6, lineHeight: 19}}>
          Where do you usually set money aside?
        </T>
      </View>

      {SAVINGS_OPTIONS.map(opt => (
        <OptionPill
          key={opt.value}
          title={opt.title}
          hint={opt.hint}
          selected={value === opt.value}
          onPress={() => onChange(opt.value)}
        />
      ))}
    </View>
  );
}

function BankOptionPill({
  title,
  bank,
  selected,
  onPress,
}: {
  title: string;
  bank: KenyanBank;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const brand = BANK_BRANDS[bank];
  const Logo = brand?.Logo;
  const highlight = brand?.brandColor ?? t.accent;
  const activeInk = inkOn(highlight);

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 42,
      bounciness: 6,
    }).start();
  };

  return (
    <Animated.View style={{transform: [{scale}]}}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animate(0.98)}
        onPressOut={() => animate(1)}
        accessibilityRole="radio"
        accessibilityState={{selected}}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: 11,
          paddingLeft: 12,
          paddingRight: 18,
          marginBottom: 10,
          borderRadius: 20,
          backgroundColor: selected ? highlight : t.card,
          borderWidth: selected ? 1.5 : t.dark ? 1 : 0,
          borderColor: selected ? highlight : t.border,
          shadowColor: selected ? highlight : '#000',
          shadowOpacity: selected ? 0.2 : 0.03,
          shadowRadius: 12,
          shadowOffset: {width: 0, height: 4},
          elevation: selected ? 3 : 1,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
            paddingRight: 10,
          }}>
          {Logo ? (
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                overflow: 'hidden',
                marginRight: 13,
                borderWidth: 1,
                borderColor: selected ? 'rgba(255,255,255,0.35)' : t.border,
              }}>
              <Logo width={38} height={38} />
            </View>
          ) : (
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                marginRight: 13,
                backgroundColor: selected ? 'rgba(255,255,255,0.2)' : t.faint,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <T
                bold
                size={13}
                style={{color: selected ? activeInk : t.accent}}>
                {title.slice(0, 2).toUpperCase()}
              </T>
            </View>
          )}

          <T
            bold={selected}
            size={15}
            style={{flex: 1, color: selected ? activeInk : t.text}}>
            {title}
          </T>
        </View>

        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 1.5,
            borderColor: selected ? activeInk : t.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {selected ? (
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: activeInk,
              }}
            />
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

function BankStep({
  selected,
  onSelect,
}: {
  selected: KenyanBank | null;
  onSelect: (bank: KenyanBank | null) => void;
}) {
  const t = useTheme();
  const isCustomSelected = Boolean(
    selected && !QUICK_BANKS.some(item => item.bank === selected),
  );
  const [query, setQuery] = useState(
    isCustomSelected && selected ? selected : '',
  );
  const matches = useMemo(() => banksWithPrefix(query), [query]);
  const showSearchResults = query.trim().length > 0;
  const selectedBrandColor = selected
    ? BANK_BRANDS[selected]?.brandColor
    : undefined;

  return (
    <View>
      <View style={{marginBottom: 10}}>
        <BankHeroVector
          brandAccent={selectedBrandColor}
          inkOnAccent={inkOn(selectedBrandColor ?? t.accent)}
        />
      </View>

      <View style={{marginBottom: 16}}>
        <MixedHeadline
          size={30}
          parts={[
            {text: 'Select', bold: true},
            {text: ' Your\nSavings ', bold: false},
            {text: 'Bank', bold: true},
          ]}
        />
        <T sub size={13} style={{marginTop: 6}}>
          Pick a popular bank or type to search all Kenyan banks.
        </T>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: t.card,
          borderRadius: 18,
          borderWidth: t.dark ? 1 : 0,
          borderColor: t.border,
          paddingHorizontal: 16,
          marginBottom: 14,
          shadowColor: '#000',
          shadowOpacity: 0.04,
          shadowRadius: 10,
          shadowOffset: {width: 0, height: 3},
          elevation: 1,
        }}>
        <AppTextInput
          value={query}
          onChangeText={text => {
            setQuery(text);
            onSelect(null);
          }}
          placeholder="Search all Kenyan banks..."
          placeholderTextColor={t.sub}
          autoCapitalize="words"
          autoCorrect={false}
          style={{
            flex: 1,
            color: t.text,
            paddingVertical: 14,
            fontSize: 14,
          }}
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => {
              setQuery('');
              onSelect(null);
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear bank search"
            style={{padding: 6}}>
            <T sub bold size={13}>
              Clear
            </T>
          </Pressable>
        ) : null}
      </View>

      {showSearchResults ? (
        matches.length === 0 ? (
          <T sub size={13} style={{paddingVertical: 12}}>
            No approved bank starts with “{query}”.
          </T>
        ) : (
          matches.map(bank => (
            <BankOptionPill
              key={bank}
              title={bank}
              bank={bank}
              selected={selected === bank}
              onPress={() => {
                setQuery(bank);
                onSelect(bank);
              }}
            />
          ))
        )
      ) : (
        QUICK_BANKS.map(item => (
          <BankOptionPill
            key={item.bank}
            title={item.label}
            bank={item.bank}
            selected={selected === item.bank}
            onPress={() => onSelect(item.bank)}
          />
        ))
      )}
    </View>
  );
}

function SaccoStep({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTheme();
  const trimmed = value.trim();
  const activeInk = inkOn(t.accent);

  return (
    <View>
      <View style={{marginBottom: 12}}>
        <SaccoHeroVector inkOnAccent={activeInk} />
      </View>

      <View style={{marginBottom: 18}}>
        <MixedHeadline
          size={30}
          parts={[
            {text: 'Name', bold: true},
            {text: ' Your\nSavings ', bold: false},
            {text: 'SACCO', bold: true},
          ]}
        />
        <T sub size={13} style={{marginTop: 6}}>
          Enter your SACCO or tap one of the popular picks below.
        </T>
      </View>

      <View
        style={{
          backgroundColor: t.card,
          borderRadius: 18,
          borderWidth: t.dark ? 1 : 0,
          borderColor: t.border,
          paddingHorizontal: 18,
          marginBottom: 14,
          shadowColor: '#000',
          shadowOpacity: 0.04,
          shadowRadius: 10,
          shadowOffset: {width: 0, height: 3},
          elevation: 1,
        }}>
        <AppTextInput
          value={value}
          onChangeText={onChange}
          placeholder="e.g. Harambee SACCO"
          placeholderTextColor={t.sub}
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={80}
          returnKeyType="done"
          style={{
            color: t.text,
            paddingVertical: 16,
            fontSize: 15,
          }}
        />
      </View>

      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
        {POPULAR_SACCOS.map(name => {
          const active = trimmed.toLowerCase() === name.toLowerCase();
          return (
            <Pressable
              key={name}
              onPress={() => onChange(name)}
              accessibilityRole="button"
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 99,
                backgroundColor: active ? t.accent : t.card,
                borderWidth: t.dark && !active ? 1 : 0,
                borderColor: t.border,
              }}>
              <T
                bold={active}
                size={12}
                style={{color: active ? activeInk : t.text}}>
                {name}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function CountSavingsStep({
  state,
  onChange,
}: {
  state: OnboardingState;
  onChange: (value: CountChoice) => void;
}) {
  const t = useTheme();
  const destination =
    state.savingsMethod === 'bank' && state.bank
      ? state.bank
      : state.savingsMethod === 'sacco' && state.saccoName.trim()
      ? state.saccoName.trim()
      : state.savingsMethod === 'mshwari'
      ? 'M-Shwari'
      : 'savings';

  return (
    <View>
      <View style={{marginBottom: 10}}>
        <GoalsHeroVector
          countAsSpending={state.countChoice === 'yes'}
          inkOnAccent={inkOn(t.accent)}
        />
      </View>

      <View style={{marginBottom: 18}}>
        <MixedHeadline
          size={30}
          center
          parts={[
            {text: 'Stay ', bold: false},
            {text: 'Motivated', bold: true},
            {text: ' And\nAchieve ', bold: false},
            {text: 'Goals', bold: true},
          ]}
        />
        <T
          sub
          size={13}
          style={{marginTop: 6, textAlign: 'center', lineHeight: 19}}>
          Should transfers to {destination} count as spending?
        </T>
      </View>

      <OptionPill
        title="No, keep savings separate"
        hint="Recommended"
        selected={state.countChoice === 'no'}
        onPress={() => onChange('no')}
      />
      <OptionPill
        title="Yes, count as spending"
        hint="Include in outflow"
        selected={state.countChoice === 'yes'}
        onPress={() => onChange('yes')}
      />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  State & Persistence                                                       */
/* -------------------------------------------------------------------------- */

interface OnboardingState {
  step: Step;
  direction: 1 | -1;
  savingsMethod: SavingsMethod | null;
  bank: KenyanBank | null;
  saccoName: string;
  countChoice: CountChoice | null;
}

function flowReady(state: OnboardingState): boolean {
  return {
    welcome: true,
    appearance: true,
    savings: state.savingsMethod !== null,
    bank: state.bank !== null,
    sacco: state.saccoName.trim().length > 0,
    count: state.countChoice !== null,
  }[state.step];
}

async function persistSavingsProfile(
  engine: FinanceEngine,
  state: OnboardingState,
) {
  await saveSetting(
    engine,
    'profile.savingsMethod',
    state.savingsMethod ?? 'not-specified',
  );
  await saveSetting(
    engine,
    'profile.savingsBank',
    state.savingsMethod === 'bank'
      ? state.bank ?? 'not-selected'
      : 'not-selected',
  );
  await saveSetting(
    engine,
    'profile.saccoName',
    state.savingsMethod === 'sacco' ? state.saccoName.trim() : 'Not provided',
  );
}

async function persistSavingsCount(
  engine: FinanceEngine,
  choice: CountChoice | null,
) {
  if (!choice) return;
  await saveSetting(
    engine,
    'counting.excludeSavingsFromSpending',
    choice === 'no',
  );
}

async function persistOnboarding(
  engine: FinanceEngine,
  state: OnboardingState,
  skipped: boolean,
) {
  if (!skipped) {
    await persistSavingsProfile(engine, state);
    await persistSavingsCount(engine, state.countChoice);
  }
  await saveSetting(engine, 'onboarding.completed', true);
}

async function completeSetup(
  engine: FinanceEngine,
  state: OnboardingState,
  skipped: boolean,
  onComplete: () => void,
) {
  try {
    await persistOnboarding(engine, state, skipped);
    onComplete();
  } catch (error) {
    console.error('Unable to save onboarding answers:', error);
    Alert.alert(
      'Unable to save setup',
      error instanceof Error ? error.message : 'Please try again.',
    );
  }
}

export function OnboardingScreen({onComplete}: {onComplete: () => void}) {
  const t = useTheme();
  const engine = useEngine();
  const settings = useSettings();
  const scrollRef = useRef<ScrollView>(null);

  const [state, setState] = useState<OnboardingState>({
    step: 'welcome',
    direction: 1,
    savingsMethod: null,
    bank: null,
    saccoName: '',
    countChoice: null,
  });
  const [busy, setBusy] = useState(false);

  const themeMode = settings['display.theme'];
  const palette = settings['display.palette'];
  const steps = stepsFor(state.savingsMethod);
  const stepIndex = steps.indexOf(state.step);
  const canContinue = flowReady(state);

  const update = (changes: Partial<OnboardingState>) =>
    setState(current => ({...current, ...changes}));

  const handleSelectTheme = (nextTheme: ThemeMode) => {
    void saveSetting(engine, 'display.theme', nextTheme).catch(err =>
      console.error('Unable to update theme:', err),
    );
  };

  const handleSelectPalette = (nextPalette: PaletteId) => {
    void saveSetting(engine, 'display.palette', nextPalette).catch(err =>
      console.error('Unable to update palette:', err),
    );
  };

  const finish = (skipped: boolean) => {
    if (busy) return;
    setBusy(true);
    void completeSetup(engine, state, skipped, onComplete).finally(() =>
      setBusy(false),
    );
  };

  const goContinue = () => {
    if (!canContinue || busy) return;
    const next = steps[stepIndex + 1];
    if (next) {
      update({step: next, direction: 1});
      scrollRef.current?.scrollTo({y: 0, animated: false});
    } else {
      finish(false);
    }
  };

  const goBack = () => {
    if (busy) return;
    const previous = steps[stepIndex - 1];
    if (previous) {
      update({step: previous, direction: -1});
      scrollRef.current?.scrollTo({y: 0, animated: false});
    }
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stepIndex > 0 && !busy) {
        goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  });

  const isWelcome = state.step === 'welcome';

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: t.bg}}>
      <AmbientBackdrop isAmoled={themeMode === 'amoled'} />

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Whisper-clean top bar */}
        <View
          style={{
            height: 44,
            paddingHorizontal: space.lg,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          {!isWelcome ? (
            <Pressable
              onPress={goBack}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: busy ? 0.4 : 1,
              }}>
              <Icon name="back" color={t.text} size={20} />
            </Pressable>
          ) : (
            <View />
          )}

          {!isWelcome ? (
            <View style={{flexDirection: 'row', gap: 6}}>
              {steps.map((s, idx) => (
                <View
                  key={s}
                  style={{
                    width: idx === stepIndex ? 18 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: idx === stepIndex ? t.accent : t.border,
                  }}
                />
              ))}
            </View>
          ) : null}

          <View style={{width: 38}} />
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: space.lg,
            paddingBottom: space.md,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <StepSlide stepKey={state.step} direction={state.direction}>
            {isWelcome ? (
              <WelcomeStep />
            ) : (
              <>
                {state.step === 'appearance' && (
                  <AppearanceStep
                    themeMode={themeMode}
                    palette={palette}
                    onSelectTheme={handleSelectTheme}
                    onSelectPalette={handleSelectPalette}
                  />
                )}
                {state.step === 'savings' && (
                  <SavingsStep
                    value={state.savingsMethod}
                    onChange={savingsMethod => update({savingsMethod})}
                  />
                )}
                {state.step === 'bank' && (
                  <BankStep
                    selected={state.bank}
                    onSelect={bank => update({bank})}
                  />
                )}
                {state.step === 'sacco' && (
                  <SaccoStep
                    value={state.saccoName}
                    onChange={saccoName => update({saccoName})}
                  />
                )}
                {state.step === 'count' && (
                  <CountSavingsStep
                    state={state}
                    onChange={countChoice => update({countChoice})}
                  />
                )}
              </>
            )}
          </StepSlide>
        </ScrollView>

        {/* Persistent bottom bar across every step: Skip bottom-left, Ringed Circle CTA bottom-right */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: space.lg,
            paddingTop: space.sm,
            paddingBottom: 16,
          }}>
          <Pressable
            onPress={() => finish(true)}
            disabled={busy}
            accessibilityRole="button"
            style={{paddingVertical: 12, paddingRight: 16}}>
            <T bold size={13}>
              Skip
            </T>
          </Pressable>

          <RingedCircleButton
            onPress={goContinue}
            disabled={!canContinue}
            busy={busy}
            isFinal={state.step === 'count'}
            accessibilityLabel={
              isWelcome
                ? 'Get started'
                : state.step === 'count'
                ? 'Finish setup'
                : 'Continue'
            }
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
