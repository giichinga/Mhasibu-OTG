import React, {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import {useTheme} from '../ui/theme';

export type CelestialMode = 'sun' | 'moon' | 'stars';

function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (mounted) setReduceMotion(enabled);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return reduceMotion;
}

function useFloatAnimation(distance = 4) {
  const anim = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (reduceMotion) {
      anim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim, reduceMotion]);

  return anim.interpolate({
    inputRange: [0, 1],
    outputRange: [distance, -distance],
  });
}

/* Soft luminous studio glow (disabled in pitch-black AMOLED mode) */
export function AmbientBackdrop({isAmoled = false}: {isAmoled?: boolean}) {
  const t = useTheme();
  if (isAmoled) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 844"
        preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="glowTop" cx="82%" cy="14%" r="55%">
            <Stop offset="0%" stopColor={t.accent} stopOpacity="0.16" />
            <Stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glowBottom" cx="18%" cy="86%" r="58%">
            <Stop offset="0%" stopColor={t.accent} stopOpacity="0.12" />
            <Stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="390" height="844" fill="url(#glowTop)" />
        <Rect x="0" y="0" width="390" height="844" fill="url(#glowBottom)" />
      </Svg>
    </View>
  );
}

/* Screen 1: Oversized translucent "M" ribbon bleeding off bottom-right */
export function WelcomeRibbonMark() {
  const t = useTheme();
  const translateY = useFloatAnimation(5);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        right: -38,
        bottom: -28,
        transform: [{translateY}],
      }}>
      <Svg width={310} height={320} viewBox="0 0 310 320">
        <Path
          d="M44 292 V108 C44 68, 96 58, 114 94 L162 192 L210 94 C228 58, 280 68, 280 108 V292"
          fill="none"
          stroke={t.accent}
          strokeOpacity={0.18}
          strokeWidth={46}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
}

/* Screen 2: Celestial Sun (Light) / Crescent Moon (Dark) / Twinkling Stars (AMOLED) */
export function ThemeCelestialVector({mode}: {mode: CelestialMode}) {
  const t = useTheme();
  const reduceMotion = useReduceMotion();
  const translateY = useFloatAnimation(3.5);
  const transition = useRef(new Animated.Value(1)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const twinkle = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    transition.setValue(0.72);
    Animated.spring(transition, {
      toValue: 1,
      tension: 95,
      friction: 11,
      useNativeDriver: true,
    }).start();
  }, [mode, transition]);

  useEffect(() => {
    if (reduceMotion) return;
    const rotateLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 28000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const twinkleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(twinkle, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(twinkle, {
          toValue: 0.3,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    rotateLoop.start();
    twinkleLoop.start();
    return () => {
      rotateLoop.stop();
      twinkleLoop.stop();
    };
  }, [reduceMotion, spin, twinkle]);

  const rotation = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const sunRays = Array.from({length: 12}, (_, index) => index * 30);

  return (
    <Animated.View
      style={{
        height: 174,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{translateY}, {scale: transition}],
      }}>
      {mode === 'sun' && (
        <View style={{alignItems: 'center', justifyContent: 'center'}}>
          <Animated.View
            style={{
              position: 'absolute',
              transform: [{rotate: rotation}],
            }}>
            <Svg width={180} height={180} viewBox="0 0 180 180">
              {sunRays.map(angle => (
                <Line
                  key={angle}
                  x1="90"
                  y1="14"
                  x2="90"
                  y2="28"
                  stroke={t.accent}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 90 90)`}
                />
              ))}
            </Svg>
          </Animated.View>

          <Svg width={180} height={180} viewBox="0 0 180 180">
            <Circle cx="90" cy="90" r="54" fill={t.accent} fillOpacity={0.12} />
            <Circle cx="90" cy="90" r="42" fill={t.accent} fillOpacity={0.22} />
            <Circle cx="90" cy="90" r="31" fill={t.accent} />
            <Path
              d="M78 78 A18 18 0 0 1 102 76"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.55}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </Svg>
        </View>
      )}

      {mode === 'moon' && (
        <Svg width={240} height={174} viewBox="0 0 240 174">
          <Circle cx="120" cy="87" r="62" fill={t.accent} fillOpacity={0.1} />
          <Circle cx="120" cy="87" r="47" fill={t.accent} fillOpacity={0.16} />

          {/* Crescent moon */}
          <Path
            d="M132 45 C107 47, 89 68, 91 93 C93 118, 114 136, 139 134 C147 133, 155 130, 161 125 C144 127, 128 115, 125 97 C122 79, 133 62, 150 57 C145 50, 139 46, 132 45 Z"
            fill={t.accent}
          />

          {/* Subtle craters & companion stars */}
          <Circle cx="107" cy="82" r="3.5" fill={t.card} fillOpacity={0.25} />
          <Circle cx="114" cy="105" r="2.5" fill={t.card} fillOpacity={0.2} />
          <Path
            d="M168 56 L170 61 L175 63 L170 65 L168 70 L166 65 L161 63 L166 61 Z"
            fill={t.accent}
          />
          <Circle cx="74" cy="64" r="2.4" fill={t.accent} fillOpacity={0.65} />
          <Circle cx="174" cy="96" r="2" fill={t.accent} fillOpacity={0.5} />
        </Svg>
      )}

      {mode === 'stars' && (
        <View
          style={{
            width: 280,
            height: 174,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {/* Static crisp constellations */}
          <Svg width={280} height={174} viewBox="0 0 280 174">
            <Circle
              cx="140"
              cy="87"
              r="64"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.12}
              strokeWidth={1}
              strokeDasharray="3 5"
            />
            <Circle
              cx="140"
              cy="87"
              r="42"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.18}
              strokeWidth={1}
            />

            {/* Primary North Star */}
            <Path
              d="M140 52 L145 77 L170 82 L145 87 L140 112 L135 87 L110 82 L135 77 Z"
              fill="#FFFFFF"
            />
            <Circle cx="140" cy="82" r="4" fill="#000000" />

            {/* Secondary crisp 4-point stars */}
            <Path
              d="M84 44 L86.5 52.5 L95 55 L86.5 57.5 L84 66 L81.5 57.5 L73 55 L81.5 52.5 Z"
              fill="#FFFFFF"
              fillOpacity={0.9}
            />
            <Path
              d="M198 104 L200.2 111.8 L208 114 L200.2 116.2 L198 124 L195.8 116.2 L188 114 L195.8 111.8 Z"
              fill="#FFFFFF"
              fillOpacity={0.85}
            />

            {/* Tiny starlight dots */}
            <Circle cx="62" cy="108" r="1.8" fill="#FFFFFF" fillOpacity={0.6} />
            <Circle cx="106" cy="134" r="2" fill="#FFFFFF" fillOpacity={0.75} />
            <Circle cx="182" cy="40" r="2.2" fill="#FFFFFF" fillOpacity={0.8} />
            <Circle
              cx="218"
              cy="64"
              r="1.6"
              fill="#FFFFFF"
              fillOpacity={0.55}
            />
            <Circle
              cx="164"
              cy="138"
              r="1.5"
              fill="#FFFFFF"
              fillOpacity={0.5}
            />
          </Svg>

          {/* Twinkling overlay stars */}
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, {opacity: twinkle}]}>
            <Svg width={280} height={174} viewBox="0 0 280 174">
              <Path
                d="M204 42 L206 48 L212 50 L206 52 L204 58 L202 52 L196 50 L202 48 Z"
                fill="#FFFFFF"
              />
              <Path
                d="M78 114 L80 120 L86 122 L80 124 L78 130 L76 124 L70 122 L76 120 Z"
                fill="#FFFFFF"
              />
              <Circle cx="114" cy="36" r="2.2" fill="#FFFFFF" />
              <Circle cx="172" cy="128" r="2.2" fill="#FFFFFF" />
            </Svg>
          </Animated.View>
        </View>
      )}
    </Animated.View>
  );
}

/* Small glyphs for the theme mode pills */
export function ModeGlyph({
  kind,
  color,
  size = 16,
}: {
  kind: 'light' | 'dark' | 'amoled' | 'system' | 'brand';
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {kind === 'light' && (
        <G fill="none" stroke={color} strokeWidth={2.1} strokeLinecap="round">
          <Circle cx="12" cy="12" r="4.2" />
          <Line x1="12" y1="2.5" x2="12" y2="5" />
          <Line x1="12" y1="19" x2="12" y2="21.5" />
          <Line x1="2.5" y1="12" x2="5" y2="12" />
          <Line x1="19" y1="12" x2="21.5" y2="12" />
          <Line x1="5.3" y1="5.3" x2="7.1" y2="7.1" />
          <Line x1="16.9" y1="16.9" x2="18.7" y2="18.7" />
          <Line x1="18.7" y1="5.3" x2="16.9" y2="7.1" />
          <Line x1="7.1" y1="16.9" x2="5.3" y2="18.7" />
        </G>
      )}
      {kind === 'dark' && (
        <Path
          d="M19.5 14.5 A7.5 7.5 0 0 1 9.5 4.5 A7.5 7.5 0 1 0 19.5 14.5 Z"
          fill="none"
          stroke={color}
          strokeWidth={2.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {kind === 'amoled' && (
        <G fill={color}>
          <Path d="M11 3 L12.6 8.4 L18 10 L12.6 11.6 L11 17 L9.4 11.6 L4 10 L9.4 8.4 Z" />
          <Path d="M18 14 L18.8 16.2 L21 17 L18.8 17.8 L18 20 L17.2 17.8 L15 17 L17.2 16.2 Z" />
        </G>
      )}
      {kind === 'system' && (
        <G fill="none" stroke={color} strokeWidth={2.1} strokeLinecap="round">
          <Circle cx="12" cy="12" r="8.5" />
          <Path d="M12 3.5 A8.5 8.5 0 0 1 12 20.5 Z" fill={color} />
        </G>
      )}
      {kind === 'brand' && <Circle cx="12" cy="12" r="6.5" fill={color} />}
    </Svg>
  );
}

/* Screen 3: Fanned stack of 3 tilted financial insight cards */
export function FannedInsightsVector({inkOnAccent}: {inkOnAccent: string}) {
  const t = useTheme();
  const translateY = useFloatAnimation(3.5);

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{translateY}],
      }}>
      <Svg width={310} height={206} viewBox="0 0 310 206">
        <Defs>
          <LinearGradient id="obsidianCard" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#23212E" />
            <Stop offset="100%" stopColor="#121118" />
          </LinearGradient>
        </Defs>

        {/* Back-most accent card */}
        <G transform="translate(174, 22) rotate(13)">
          <Rect
            x="0"
            y="0"
            width="112"
            height="144"
            rx="20"
            fill={t.accent}
            fillOpacity={0.88}
          />
          <Circle
            cx="84"
            cy="28"
            r="14"
            fill={inkOnAccent}
            fillOpacity={0.18}
          />
          <Rect
            x="16"
            y="106"
            width="54"
            height="7"
            rx="3.5"
            fill={inkOnAccent}
            fillOpacity={0.65}
          />
          <Rect
            x="16"
            y="119"
            width="36"
            height="6"
            rx="3"
            fill={inkOnAccent}
            fillOpacity={0.4}
          />
        </G>

        {/* Middle-right crisp theme card */}
        <G transform="translate(136, 38) rotate(6)">
          <Rect
            x="0"
            y="0"
            width="124"
            height="150"
            rx="20"
            fill={t.card}
            stroke={t.border}
            strokeWidth={1.5}
          />
          <SvgText
            x="18"
            y="32"
            fill={t.sub}
            fontSize="9"
            fontWeight="700"
            letterSpacing="0.8">
            SAVINGS RATE
          </SvgText>
          <SvgText x="18" y="56" fill={t.text} fontSize="22" fontWeight="800">
            +24.8%
          </SvgText>
          <Rect x="20" y="104" width="12" height="26" rx="4" fill={t.faint} />
          <Rect x="38" y="94" width="12" height="36" rx="4" fill={t.faint} />
          <Rect
            x="56"
            y="86"
            width="12"
            height="44"
            rx="4"
            fill={t.accent}
            fillOpacity={0.45}
          />
          <Rect x="74" y="72" width="12" height="58" rx="4" fill={t.accent} />
          <Rect
            x="92"
            y="80"
            width="12"
            height="50"
            rx="4"
            fill={t.accent}
            fillOpacity={0.7}
          />
        </G>

        {/* Hero front-left obsidian statement card */}
        <G transform="translate(42, 22) rotate(-8)">
          <Rect
            x="0"
            y="0"
            width="136"
            height="162"
            rx="22"
            fill="url(#obsidianCard)"
          />
          <Rect
            x="0.75"
            y="0.75"
            width="134.5"
            height="160.5"
            rx="21.25"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.18}
            strokeWidth={1.5}
          />
          <Rect x="16" y="18" width="58" height="18" rx="9" fill={t.accent} />
          <SvgText
            x="45"
            y="30"
            textAnchor="middle"
            fill={inkOnAccent}
            fontSize="8.5"
            fontWeight="800">
            OFFLINE
          </SvgText>
          <SvgText
            x="16"
            y="60"
            fill="#A6A3B8"
            fontSize="9.5"
            fontWeight="600"
            letterSpacing="0.8">
            MONTHLY SAVED
          </SvgText>
          <SvgText x="16" y="84" fill="#FFFFFF" fontSize="20" fontWeight="800">
            Ksh 18,400
          </SvgText>
          <Path
            d="M16 130 C36 126, 48 108, 68 112 C86 116, 98 96, 118 92"
            fill="none"
            stroke={t.accent}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <Circle cx="118" cy="92" r="4.5" fill="#FFFFFF" />
        </G>
      </Svg>
    </Animated.View>
  );
}

/* Step 4a: Tilted Bank Card (reacts to selected bank's brand color) */
export function BankHeroVector({
  inkOnAccent,
  brandAccent,
}: {
  inkOnAccent: string;
  brandAccent?: string;
}) {
  const t = useTheme();
  const translateY = useFloatAnimation(3);
  const accent = brandAccent ?? t.accent;

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{translateY}],
      }}>
      <Svg width={280} height={134} viewBox="0 0 280 134">
        <Circle cx="140" cy="67" r="54" fill={accent} fillOpacity={0.12} />
        <G transform="translate(88, 15) rotate(-7)">
          <Rect
            x="0"
            y="0"
            width="124"
            height="78"
            rx="16"
            fill={accent}
            fillOpacity={0.24}
          />
        </G>
        <G transform="translate(76, 25) rotate(4)">
          <Rect
            x="0"
            y="0"
            width="132"
            height="82"
            rx="18"
            fill={t.card}
            stroke={t.border}
            strokeWidth={1.5}
          />
          <Rect
            x="18"
            y="22"
            width="22"
            height="16"
            rx="4"
            fill={accent}
            fillOpacity={0.88}
          />
          <Path
            d="M104 24 C108 28, 108 33, 104 37 M110 21 C116 27, 116 34, 110 40"
            fill="none"
            stroke={accent}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Rect x="18" y="54" width="62" height="6" rx="3" fill={t.faint} />
          <Rect x="18" y="64" width="38" height="5" rx="2.5" fill={t.border} />
        </G>
        <G transform="translate(188, 70)">
          <Circle cx="20" cy="20" r="18" fill={accent} />
          <Path
            d="M13 20.5 L18 25 L27.5 15"
            fill="none"
            stroke={inkOnAccent}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      </Svg>
    </Animated.View>
  );
}

/* Step 4b: Cooperative SACCO Orbit */
export function SaccoHeroVector({inkOnAccent}: {inkOnAccent: string}) {
  const t = useTheme();
  const translateY = useFloatAnimation(3);

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{translateY}],
      }}>
      <Svg width={280} height={134} viewBox="0 0 280 134">
        <Circle cx="140" cy="67" r="54" fill={t.accent} fillOpacity={0.1} />
        <Circle
          cx="140"
          cy="67"
          r="42"
          fill="none"
          stroke={t.accent}
          strokeOpacity={0.35}
          strokeWidth={1.6}
          strokeDasharray="4 4"
        />
        <Circle cx="140" cy="67" r="24" fill={t.accent} />
        <Path
          d="M132 71 L138 65 L142 69 L149 61 M144 61 H149 V66"
          fill="none"
          stroke={inkOnAccent}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          {x: 140, y: 23},
          {x: 98, y: 91},
          {x: 182, y: 91},
        ].map((pt, i) => (
          <G key={i} transform={`translate(${pt.x - 15}, ${pt.y - 15})`}>
            <Circle
              cx="15"
              cy="15"
              r="14"
              fill={t.card}
              stroke={t.accent}
              strokeWidth={1.8}
            />
            <Circle cx="15" cy="11.5" r="3.8" fill={t.accent} />
            <Path
              d="M8.5 22 C10 18, 20 18, 21.5 22"
              fill="none"
              stroke={t.accent}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </G>
        ))}
      </Svg>
    </Animated.View>
  );
}

/* Final Step: Interactive floating buckets illustration */
export function GoalsHeroVector({
  countAsSpending,
  inkOnAccent,
}: {
  countAsSpending: boolean;
  inkOnAccent: string;
}) {
  const t = useTheme();
  const translateY = useFloatAnimation(3.5);

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{translateY}],
      }}>
      <Svg width={310} height={184} viewBox="0 0 310 184">
        <Circle cx="155" cy="94" r="70" fill={t.accent} fillOpacity={0.1} />

        <Circle
          cx="155"
          cy="94"
          r="50"
          fill={t.card}
          stroke={t.border}
          strokeWidth={1.5}
        />
        <Circle
          cx="155"
          cy="94"
          r="38"
          fill="none"
          stroke={t.accent}
          strokeOpacity={0.22}
          strokeWidth={7}
        />
        <Path
          d="M155 56 A38 38 0 1 1 119 106"
          fill="none"
          stroke={t.accent}
          strokeWidth={7}
          strokeLinecap="round"
        />

        <SvgText
          x="155"
          y="90"
          textAnchor="middle"
          fill={t.sub}
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="0.6">
          {countAsSpending ? 'COMBINED' : 'SEPARATE'}
        </SvgText>
        <SvgText
          x="155"
          y="106"
          textAnchor="middle"
          fill={t.text}
          fontSize="13"
          fontWeight="800">
          {countAsSpending ? 'Ksh 45k' : 'Ksh 35k'}
        </SvgText>

        {/* Floating top-right Savings badge */}
        <G transform="translate(194, 22) rotate(7)">
          <Rect
            x="0"
            y="0"
            width="92"
            height="42"
            rx="14"
            fill={countAsSpending ? t.card : t.accent}
            stroke={countAsSpending ? t.border : t.accent}
            strokeWidth={1.5}
          />
          <SvgText
            x="14"
            y="18"
            fill={countAsSpending ? t.sub : inkOnAccent}
            fontSize="8"
            fontWeight="700"
            opacity={0.85}>
            SAVINGS
          </SvgText>
          <SvgText
            x="14"
            y="32"
            fill={countAsSpending ? t.text : inkOnAccent}
            fontSize="12"
            fontWeight="800">
            +Ksh 10,000
          </SvgText>
        </G>

        {/* Floating bottom-left Spending badge */}
        <G transform="translate(22, 116) rotate(-6)">
          <Rect
            x="0"
            y="0"
            width="98"
            height="44"
            rx="14"
            fill={t.card}
            stroke={t.border}
            strokeWidth={1.5}
          />
          <SvgText x="14" y="18" fill={t.sub} fontSize="8" fontWeight="700">
            SPENDING
          </SvgText>
          <SvgText x="14" y="33" fill={t.text} fontSize="12" fontWeight="800">
            {countAsSpending ? 'Ksh 45,000' : 'Ksh 35,000'}
          </SvgText>
        </G>
      </Svg>
    </Animated.View>
  );
}

export function ArrowRightGlyph({color = '#FFFFFF'}: {color?: string}) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M5 12 H19 M13 6 L19 12 L13 18"
        fill="none"
        stroke={color}
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckGlyph({color = '#FFFFFF'}: {color?: string}) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M5 12.5 L10 17.5 L19 7"
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
