import React, {useEffect, useRef} from 'react';
import {Animated, Easing, View} from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import {useTheme} from '../ui/theme';

function useFloatAnimation(amplitude = 4, duration = 3000) {
  const shift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shift, {
          toValue: -amplitude,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(shift, {
          toValue: amplitude,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [shift, amplitude, duration]);

  return shift;
}

/* Ambient luminous aura + AMOLED starfield matching OnboardingVectors */
export function StatsAmbientBackdrop({isAmoled}: {isAmoled: boolean}) {
  const t = useTheme();

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}>
      <Svg width="100%" height="100%" viewBox="0 0 400 840">
        <Defs>
          <LinearGradient id="statsAuraTop" x1="0" y1="0" x2="1" y2="1">
            <Stop
              offset="0%"
              stopColor={t.accent}
              stopOpacity={isAmoled ? 0.08 : 0.14}
            />
            <Stop offset="100%" stopColor={t.accent} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id="statsAuraBottom" x1="1" y1="0" x2="0" y2="1">
            <Stop
              offset="0%"
              stopColor={t.accent}
              stopOpacity={isAmoled ? 0.06 : 0.1}
            />
            <Stop offset="100%" stopColor={t.accent} stopOpacity={0} />
          </LinearGradient>
        </Defs>

        <Circle cx="330" cy="95" r="190" fill="url(#statsAuraTop)" />
        <Circle cx="65" cy="690" r="210" fill="url(#statsAuraBottom)" />

        {isAmoled ? (
          <G fill="#FFFFFF">
            <Circle cx="52" cy="118" r="1.3" fillOpacity={0.6} />
            <Circle cx="128" cy="74" r="1" fillOpacity={0.35} />
            <Circle cx="248" cy="96" r="1.5" fillOpacity={0.7} />
            <Circle cx="352" cy="176" r="1.1" fillOpacity={0.45} />
            <Circle cx="86" cy="242" r="1.2" fillOpacity={0.4} />
            <Circle cx="318" cy="310" r="1.4" fillOpacity={0.5} />
            <Circle cx="44" cy="480" r="1.2" fillOpacity={0.35} />
            <Circle cx="364" cy="540" r="1.5" fillOpacity={0.55} />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}

/* Hero Graphic: Lifetime Ledger Constellation & Podium Rings */
export function StatsHeroVector({inkOnAccent}: {inkOnAccent: string}) {
  const t = useTheme();
  const translateY = useFloatAnimation(3.5, 3200);

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{translateY}],
      }}>
      <Svg width={290} height={146} viewBox="0 0 290 146">
        {/* Soft orbital halo */}
        <Circle cx="145" cy="74" r="58" fill={t.accent} fillOpacity={0.1} />
        <Circle
          cx="145"
          cy="74"
          r="46"
          fill="none"
          stroke={t.accent}
          strokeOpacity={0.22}
          strokeWidth={1.2}
          strokeDasharray="4 5"
        />

        {/* Tilted background insight card */}
        <G transform="translate(76, 20) rotate(-6)">
          <Rect
            x="0"
            y="0"
            width="126"
            height="86"
            rx="18"
            fill={t.accent}
            fillOpacity={0.18}
          />
        </G>

        {/* Main foreground analytics card */}
        <G transform="translate(82, 24) rotate(2)">
          <Rect
            x="0"
            y="0"
            width="134"
            height="92"
            rx="20"
            fill={t.card}
            stroke={t.border}
            strokeWidth={1.5}
          />

          {/* Ascending mini bars inside card */}
          <Rect
            x="20"
            y="50"
            width="12"
            height="22"
            rx="4"
            fill={t.accent}
            fillOpacity={0.3}
          />
          <Rect
            x="38"
            y="40"
            width="12"
            height="32"
            rx="4"
            fill={t.accent}
            fillOpacity={0.55}
          />
          <Rect x="56" y="26" width="12" height="46" rx="4" fill={t.accent} />

          {/* Trend sparkline */}
          <Path
            d="M24 38 L44 29 L62 18"
            fill="none"
            stroke={t.accent}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="62" cy="18" r="3.5" fill={t.accent} />

          {/* Summary lines */}
          <Rect x="80" y="28" width="36" height="6" rx="3" fill={t.faint} />
          <Rect x="80" y="40" width="26" height="5" rx="2.5" fill={t.border} />
          <Rect
            x="80"
            y="56"
            width="32"
            height="14"
            rx="7"
            fill={t.accent}
            fillOpacity={0.16}
          />
        </G>

        {/* Floating Trophy / Crown Medallion */}
        <G transform="translate(196, 74)">
          <Circle cx="21" cy="21" r="19" fill={t.accent} />
          <Path
            d="M14 25 H28 M15.5 22 L14 15 L18.5 18.5 L21 14 L23.5 18.5 L28 15 L26.5 22 Z"
            fill="none"
            stroke={inkOnAccent}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>

        {/* Decorative sparkles */}
        <Path
          d="M62 42 L64 47 L69 49 L64 51 L62 56 L60 51 L55 49 L60 47 Z"
          fill={t.accent}
          fillOpacity={0.7}
        />
        <Circle cx="232" cy="36" r="3" fill={t.accent} fillOpacity={0.45} />
      </Svg>
    </Animated.View>
  );
}

/* Chapter 1 Graphic: People (Frequent Recipients & Top Senders) */
export function PeopleVector({inkOnAccent}: {inkOnAccent: string}) {
  const t = useTheme();
  const translateY = useFloatAnimation(2.5, 2900);

  return (
    <Animated.View style={{transform: [{translateY}]}}>
      <Svg width={76} height={64} viewBox="0 0 76 64">
        <Circle cx="38" cy="32" r="28" fill={t.accent} fillOpacity={0.12} />

        {/* Connection arc */}
        <Path
          d="M23 24 C32 14, 44 14, 53 24"
          fill="none"
          stroke={t.accent}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeDasharray="3 3"
        />
        <Path
          d="M53 42 C44 50, 32 50, 23 42"
          fill="none"
          stroke={t.accent}
          strokeOpacity={0.55}
          strokeWidth={1.8}
          strokeLinecap="round"
        />

        {/* Left Person Badge */}
        <Circle
          cx="22"
          cy="32"
          r="13"
          fill={t.card}
          stroke={t.border}
          strokeWidth={1.5}
        />
        <Circle cx="22" cy="29" r="4" fill={t.accent} />
        <Path
          d="M15.5 39 C16.8 35.5, 27.2 35.5, 28.5 39"
          fill="none"
          stroke={t.accent}
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Right Highlighted Person Badge */}
        <Circle cx="54" cy="32" r="13" fill={t.accent} />
        <Circle cx="54" cy="29" r="4" fill={inkOnAccent} />
        <Path
          d="M47.5 39 C48.8 35.5, 59.2 35.5, 60.5 39"
          fill="none"
          stroke={inkOnAccent}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

/* Chapter 2 Graphic: Largest Transfers (High-Value Outflow & Inflow) */
export function LargestTransfersVector({inkOnAccent}: {inkOnAccent: string}) {
  const t = useTheme();
  const translateY = useFloatAnimation(2.5, 3100);

  return (
    <Animated.View style={{transform: [{translateY}]}}>
      <Svg width={76} height={64} viewBox="0 0 76 64">
        <Circle cx="38" cy="32" r="28" fill={t.accent} fillOpacity={0.12} />

        {/* Back card */}
        <Rect
          x="14"
          y="14"
          width="36"
          height="24"
          rx="8"
          fill={t.card}
          stroke={t.border}
          strokeWidth={1.5}
        />
        <Path
          d="M26 29 L26 21 M22.5 24.5 L26 21 L29.5 24.5"
          fill="none"
          stroke={t.accent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Line
          x1="34"
          y1="23"
          x2="43"
          y2="23"
          stroke={t.faint}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Line
          x1="34"
          y1="28"
          x2="40"
          y2="28"
          stroke={t.border}
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {/* Front accent card */}
        <Rect x="26" y="26" width="36" height="24" rx="8" fill={t.accent} />
        <Path
          d="M38 34 L38 42 M34.5 38.5 L38 42 L41.5 38.5"
          fill="none"
          stroke={inkOnAccent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Line
          x1="46"
          y1="36"
          x2="55"
          y2="36"
          stroke={inkOnAccent}
          strokeOpacity={0.85}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Line
          x1="46"
          y1="41"
          x2="52"
          y2="41"
          stroke={inkOnAccent}
          strokeOpacity={0.55}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

/* Chapter 3 Graphic: Spending Peaks (Peak Day & Peak Month Skyline) */
export function SpendingPeaksVector({inkOnAccent}: {inkOnAccent: string}) {
  const t = useTheme();
  const translateY = useFloatAnimation(2.5, 2800);

  return (
    <Animated.View style={{transform: [{translateY}]}}>
      <Svg width={76} height={64} viewBox="0 0 76 64">
        <Circle cx="38" cy="32" r="28" fill={t.accent} fillOpacity={0.12} />

        {/* Baseline */}
        <Line
          x1="15"
          y1="48"
          x2="61"
          y2="48"
          stroke={t.border}
          strokeWidth={1.6}
          strokeLinecap="round"
        />

        {/* Bars */}
        <Rect
          x="18"
          y="34"
          width="9"
          height="14"
          rx="3.5"
          fill={t.card}
          stroke={t.border}
          strokeWidth={1.3}
        />
        <Rect x="33.5" y="20" width="9" height="28" rx="3.5" fill={t.accent} />
        <Rect
          x="49"
          y="28"
          width="9"
          height="20"
          rx="3.5"
          fill={t.card}
          stroke={t.border}
          strokeWidth={1.3}
        />

        {/* Peak beacon dot above tallest bar */}
        <Circle cx="38" cy="12" r="4.5" fill={t.accent} />
        <Circle cx="38" cy="12" r="1.8" fill={inkOnAccent} />
      </Svg>
    </Animated.View>
  );
}

/* Chapter 4 Graphic: Bills (Paybill, Till & Pochi Receipt) */
export function BillsVector({inkOnAccent}: {inkOnAccent: string}) {
  const t = useTheme();
  const translateY = useFloatAnimation(2.5, 3000);

  return (
    <Animated.View style={{transform: [{translateY}]}}>
      <Svg width={76} height={64} viewBox="0 0 76 64">
        <Circle cx="38" cy="32" r="28" fill={t.accent} fillOpacity={0.12} />

        {/* Stylized receipt slip */}
        <Path
          d="M23 14 H49 V49 L44.5 46 L40 49 L36 46 L31.5 49 L27 46 L23 49 Z"
          fill={t.card}
          stroke={t.border}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />

        <Line
          x1="29"
          y1="23"
          x2="43"
          y2="23"
          stroke={t.accent}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <Line
          x1="29"
          y1="30"
          x2="41"
          y2="30"
          stroke={t.faint}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <Line
          x1="29"
          y1="37"
          x2="37"
          y2="37"
          stroke={t.border}
          strokeWidth={2.4}
          strokeLinecap="round"
        />

        {/* Verified seal badge */}
        <Circle cx="51" cy="41" r="10" fill={t.accent} />
        <Path
          d="M47 41.2 L49.8 44 L55.2 38.2"
          fill="none"
          stroke={inkOnAccent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
}
