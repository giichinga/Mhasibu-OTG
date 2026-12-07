export type Period = 'today' | 'week' | 'month';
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

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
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

const STARTS = {
  today: (now: Date) => startOfDay(now),
  week: (now: Date, o: PeriodOptions) => weekStartOf(now, o.weekStart),
  month: (now: Date, o: PeriodOptions) => monthStartOf(now, o.monthStartDay),
};

const ENDS = {
  today: (s: Date) => new Date(s.getFullYear(), s.getMonth(), s.getDate() + 1),
  week: (s: Date) => new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7),
  month: (s: Date) => new Date(s.getFullYear(), s.getMonth() + 1, s.getDate()),
};

const LABELS: Record<Period, string> = { today: 'Today', week: 'This week', month: 'This month' };

export function periodRange(period: Period, nowMs: number, opts: PeriodOptions): Range {
  const start = STARTS[period](new Date(nowMs), opts);
  return { from: start.getTime(), to: ENDS[period](start).getTime(), label: LABELS[period] };
}
