export type Period =
  | 'today'
  | 'yesterday'
  | 'week'
  | 'lastWeek'
  | 'month'
  | 'lastMonth'
  | 'lastYear';
export type WeekStart = 'monday' | 'sunday' | 'saturday';

export interface PeriodOptions {
  weekStart: WeekStart;
  monthStartDay: number;
}

export interface Range {
  from: number; // inclusive epoch ms
  to: number; // exclusive epoch ms
  label: string;
}

const WEEK_INDEX: Record<WeekStart, number> = { sunday: 0, monday: 1, saturday: 6 };
type PeriodCalculator = (now: Date, opts: PeriodOptions) => Range;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function makeRange(start: Date, end: Date, label: string): Range {
  return {from: start.getTime(), to: end.getTime(), label};
}

function weekStartOf(now: Date, weekStart: WeekStart): Date {
  const back = (now.getDay() - WEEK_INDEX[weekStart] + 7) % 7;
  const s = startOfDay(now);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate() - back);
}

function monthStartOf(now: Date, startDay: number): Date {
  const offset = now.getDate() >= startDay ? 0 : -1;
  return new Date(now.getFullYear(), now.getMonth() + offset, startDay);
}

const dayAfter = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

const PERIOD_RANGES: Record<Period, PeriodCalculator> = {
  today: now => {
    const start = startOfDay(now);
    return makeRange(start, dayAfter(start), 'Today');
  },
  yesterday: now => {
    const end = startOfDay(now);
    return makeRange(addDays(end, -1), end, 'Yesterday');
  },
  week: (now, opts) => {
    const start = weekStartOf(now, opts.weekStart);
    return makeRange(start, addDays(start, 7), 'This week');
  },
  lastWeek: (now, opts) => {
    const end = weekStartOf(now, opts.weekStart);
    return makeRange(addDays(end, -7), end, 'Last week');
  },
  month: (now, opts) => {
    const start = monthStartOf(now, opts.monthStartDay);
    return makeRange(start, new Date(start.getFullYear(), start.getMonth() + 1, start.getDate()), 'This month');
  },
  lastMonth: (now, opts) => {
    const end = monthStartOf(now, opts.monthStartDay);
    const start = new Date(end.getFullYear(), end.getMonth() - 1, end.getDate());
    return makeRange(start, end, 'Last month');
  },
  lastYear: now => makeRange(
    new Date(now.getFullYear() - 1, 0, 1),
    new Date(now.getFullYear(), 0, 1),
    'Last year',
  ),
};

export function periodRange(period: Period, nowMs: number, opts: PeriodOptions): Range {
  return PERIOD_RANGES[period](new Date(nowMs), opts);
}

function inRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

function parseDate(value: string): Date | null {
  const [, yearText, monthText, dayText] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) ?? [];
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const lastDay = new Date(year, month, 0).getDate();
  if (!inRange(year, 1000, 9999) || !inRange(month, 1, 12) || !inRange(day, 1, lastDay)) return null;
  return new Date(year, month - 1, day);
}

export function customDateRange(fromText: string, toText: string): Range | null {
  const from = parseDate(fromText);
  const to = parseDate(toText);
  if (!from || !to || from.getTime() > to.getTime()) return null;
  const toExclusive = dayAfter(to);
  return {
    from: from.getTime(),
    to: toExclusive.getTime(),
    label: `Custom: ${fromText} to ${toText}`,
  };
}
