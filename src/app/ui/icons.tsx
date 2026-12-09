import React from 'react';
import Svg, {Circle, Path} from 'react-native-svg';

export type IconName =
  | 'report'
  | 'list'
  | 'tag'
  | 'more'
  | 'chevron'
  | 'forward'
  | 'info'
  | 'sun'
  | 'back'
  | 'search'
  | 'refresh'
  | 'settings'
  | 'rules'
  | 'mail'
  | 'users'
  | 'arrowUp'
  | 'arrowDown'
  | 'chart'
  | 'receipt'
  | 'calendar';

const STROKE = {
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
} as const;

const SHAPES: Record<IconName, (c: string, d: string) => React.ReactNode> = {
  report: (c, d) => (
    <>
      <Circle cx={12} cy={12} r={9} stroke={c} {...STROKE} />
      <Path d="M12 3v9h9" stroke={d} {...STROKE} />
    </>
  ),
  list: (c, d) => (
    <>
      <Path d="M4 7h16M4 12h16" stroke={c} {...STROKE} />
      <Path d="M4 17h10" stroke={d} {...STROKE} />
    </>
  ),
  tag: (c, d) => (
    <>
      <Path d="M3 12l9-9h8v8l-9 9z" stroke={c} {...STROKE} />
      <Circle cx={15.5} cy={8.5} r={1.4} fill={d} />
    </>
  ),
  more: (c, d) => (
    <>
      <Circle cx={5} cy={12} r={1.8} fill={c} />
      <Circle cx={12} cy={12} r={1.8} fill={d} />
      <Circle cx={19} cy={12} r={1.8} fill={c} />
    </>
  ),
  chevron: c => <Path d="M6 9l6 6 6-6" stroke={c} {...STROKE} />,
  forward: c => <Path d="M9 18l6-6-6-6" stroke={c} {...STROKE} />,
  info: c => (
    <>
      <Circle cx={12} cy={12} r={9} stroke={c} {...STROKE} />
      <Path d="M12 11v5M12 8h.01" stroke={c} {...STROKE} />
    </>
  ),
  sun: c => (
    <>
      <Circle cx={12} cy={12} r={4} stroke={c} {...STROKE} />
      <Path
        d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
        stroke={c}
        {...STROKE}
      />
    </>
  ),
  back: c => <Path d="M19 12H5m7 7-7-7 7-7" stroke={c} {...STROKE} />,
  search: c => (
    <>
      <Circle cx={10.5} cy={10.5} r={6.5} stroke={c} {...STROKE} />
      <Path d="M15.5 15.5L21 21" stroke={c} {...STROKE} />
    </>
  ),
  settings: (c, d) => (
    <>
      <Circle cx={12} cy={12} r={3} stroke={d} {...STROKE} />
      <Path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
        stroke={c}
        {...STROKE}
      />
    </>
  ),
  rules: (c, d) => (
    <>
      <Path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" stroke={c} {...STROKE} />
      <Path d="M1 14h6M9 8h6M17 16h6" stroke={d} {...STROKE} />
    </>
  ),
  mail: (c, d) => (
    <>
      <Path
        d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
        stroke={c}
        {...STROKE}
      />
      <Path d="M22 6l-10 7L2 6" stroke={d} {...STROKE} />
    </>
  ),
  users: (c, d) => (
    <>
      <Circle cx={9} cy={8} r={3.2} stroke={c} {...STROKE} />
      <Path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke={c} {...STROKE} />
      <Path
        d="M16.5 5.2a3 3 0 0 1 0 5.6M18 14.3c1.8.7 3 2.4 3 4.7"
        stroke={d}
        {...STROKE}
      />
    </>
  ),
  arrowUp: (c, d) => (
    <>
      <Path d="M12 20V5" stroke={c} {...STROKE} />
      <Path d="M6 11l6-6 6 6" stroke={d} {...STROKE} />
    </>
  ),
  arrowDown: (c, d) => (
    <>
      <Path d="M12 4v15" stroke={c} {...STROKE} />
      <Path d="M6 13l6 6 6-6" stroke={d} {...STROKE} />
    </>
  ),
  chart: (c, d) => (
    <>
      <Path d="M5 20v-6M19 20V10" stroke={c} {...STROKE} />
      <Path d="M12 20V4" stroke={d} {...STROKE} />
    </>
  ),
  receipt: (c, d) => (
    <>
      <Path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" stroke={c} {...STROKE} />
      <Path d="M9.5 8h5M9.5 12h5" stroke={d} {...STROKE} />
    </>
  ),
  calendar: (c, d) => (
    <>
      <Path
        d="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM8 3v4M16 3v4"
        stroke={c}
        {...STROKE}
      />
      <Path d="M4 11h16" stroke={d} {...STROKE} />
    </>
  ),
  refresh: (c, d) => (
    <>
      <Path d="M20 12a8 8 0 1 1-2.3-5.7" stroke={c} {...STROKE} />
      <Path d="M20 4v5h-5" stroke={d} {...STROKE} />
    </>
  ),
};

export function Icon(props: {
  name: IconName;
  color: string;
  size: number;
  detail?: string;
}) {
  return (
    <Svg width={props.size} height={props.size} viewBox="0 0 24 24">
      {SHAPES[props.name](props.color, props.detail ?? props.color)}
    </Svg>
  );
}
