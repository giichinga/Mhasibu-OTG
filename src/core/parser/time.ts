const TIME_RE = /^(\d{1,2}):(\d{2}) ([AP])M$/;

/** "29/11/26" -> [2026, 10, 29] (month is 0-based, like Date). */
export function parseDay(date: string): [number, number, number] {
  const [d, m, y] = date.split('/').map(Number);
  return [2000 + (y ?? 0), (m ?? 1) - 1, d ?? 1];
}

/** "12:03 AM" -> [0, 3]; "12:55 PM" -> [12, 55]. */
export function to24h(time: string): [number, number] {
  const hit = TIME_RE.exec(time);
  if (!hit) return [0, 0];
  const hour = (Number(hit[1]) % 12) + (hit[3] === 'P' ? 12 : 0);
  return [hour, Number(hit[2])];
}

export function toTimestamp(date?: string, time?: string): number | undefined {
  if (!date) return undefined;
  const [y, m, d] = parseDay(date);
  const [h, min] = to24h(time ?? '12:00 AM');
  return new Date(y, m, d, h, min).getTime();
}
