import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colorFor } from '../../core/dashboard/colors';
import type { Slice } from '../../core/dashboard/summary';
import { T } from './kit';
import { useTheme } from './theme';

const GAP = 2;
const STROKE = 34;

interface Arc {
  key: string;
  slice: Slice;
  color: string;
  length: number;
  offset: number;
}

export function buildArcs(
  slices: readonly Slice[],
  circumference: number,
  getCategoryColor: (category: string) => string = colorFor,
): Arc[] {
  let used = 0;
  return slices.map((s) => {
    const arc = { key: s.category, slice: s, color: getCategoryColor(s.category), length: Math.max(0, s.share * circumference - GAP), offset: used };
    used += s.share * circumference;
    return arc;
  });
}

export function Ring(props: {
  slices: readonly Slice[];
  size: number;
  value: string;
  caption: string;
  getCategoryColor?: (category: string) => string;
  onSlicePress?: (slice: Slice) => void;
}) {
  const t = useTheme();
  const radius = (props.size - STROKE) / 2;
  const circumference = 2 * Math.PI * radius;
  const mid = props.size / 2;
  return (
    <View style={{ width: props.size, height: props.size, alignSelf: 'center', justifyContent: 'center', alignItems: 'center' }}>
      <Svg width={props.size} height={props.size}>
        <Circle cx={mid} cy={mid} r={radius} stroke={t.faint} strokeWidth={STROKE} fill="none" />
        {buildArcs(props.slices, circumference, props.getCategoryColor).map((a) => (
          <Circle
            key={a.key} cx={mid} cy={mid} r={radius} stroke={a.color} strokeWidth={STROKE} fill="none"
            strokeDasharray={`${a.length} ${circumference - a.length}`} strokeDashoffset={-a.offset}
            rotation={-90} origin={`${mid}, ${mid}`}
            onPress={() => props.onSlicePress?.(a.slice)}
          />
        ))}
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <T size={22} style={{ fontWeight: '600' }}>{props.value}</T>
        <T sub size={12}>{props.caption}</T>
      </View>
    </View>
  );
}
