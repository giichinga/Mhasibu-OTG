import React from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {space, useTheme} from './theme';
import {Icon} from './icons';
import {useAppFontFamily} from './fontFamily';

export function Card(props: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const base: ViewStyle = {
    backgroundColor: t.card,
    borderRadius: 15,
    padding: space.lg,
    marginBottom: space.md,
  };
  return <View style={[base, t.shadow, props.style]}>{props.children}</View>;
}

export function T(props: {
  children: React.ReactNode;
  sub?: boolean;
  size?: number;
  bold?: boolean;
  style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  const fontFamily = useAppFontFamily();
  const style: TextStyle = {
    color: props.sub ? t.sub : t.text,
    fontSize: props.size ?? 15,
    fontWeight: props.bold ? '700' : '400',
    fontFamily,
  };
  return <Text style={[style, props.style]}>{props.children}</Text>;
}

export function AppTextInput(props: TextInputProps) {
  const fontFamily = useAppFontFamily();
  return (
    <TextInput
      {...props}
      style={[props.style, {fontFamily}]}
    />
  );
}

export function Button(props: {
  title: string;
  onPress: () => void;
  ghost?: boolean;
  danger?: boolean;
}) {
  const t = useTheme();
  const fontFamily = useAppFontFamily();
  const fill = props.ghost ? 'transparent' : t.accent;
  const ink = props.ghost ? (props.danger ? t.danger : t.accent) : '#FFFFFF';
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="button"
      style={{
        backgroundColor: fill,
        borderColor: t.border,
        borderWidth: props.ghost ? 1.5 : 0,
        borderRadius: 999,
        paddingVertical: 11,
        paddingHorizontal: space.lg,
        alignItems: 'center',
      }}>
      <Text style={{color: ink, fontWeight: '600', fontFamily}}>
        {props.title}
      </Text>
    </Pressable>
  );
}

export function Chip(props: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const t = useTheme();
  const fontFamily = useAppFontFamily();
  return (
    <Pressable
      onPress={props.onPress}
      style={{
        backgroundColor: props.selected ? t.accent : t.faint,
        borderRadius: 999,
        paddingVertical: 7,
        paddingHorizontal: 14,
        marginRight: 8,
        marginBottom: 8,
      }}>
      <Text
        style={{
          color: props.selected ? '#FFFFFF' : t.text,
          fontWeight: '500',
          fontFamily,
        }}>
        {props.label}
      </Text>
    </Pressable>
  );
}

export function Header(props: {title: string; onBack?: () => void}) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: space.md,
      }}>
      {props.onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={props.onBack}
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: t.faint,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: space.md,
          }}>
          <Icon
            name="back"
            color={t.icon}
            detail={t.highlight}
            size={24}
          />
        </Pressable>
      ) : null}
      <T size={24} bold>
        {props.title}
      </T>
    </View>
  );
}

export function SearchInput(props: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  const t = useTheme();
  return (
    <View style={{marginBottom: space.md}}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: space.lg,
          top: 0,
          bottom: 0,
          justifyContent: 'center',
          zIndex: 1,
        }}>
        <Icon
          name="search"
          color={t.icon}
          detail={t.highlight}
          size={20}
        />
      </View>
      <AppTextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor={t.sub}
        style={{
          color: t.text,
          backgroundColor: t.card,
          borderRadius: 999,
          paddingLeft: space.lg + 28,
          paddingRight: space.lg,
          paddingVertical: space.md,
        }}
      />
    </View>
  );
}

export function Dot(props: {color: string}) {
  return (
    <View
      style={{
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: props.color,
        marginRight: 10,
      }}
    />
  );
}
