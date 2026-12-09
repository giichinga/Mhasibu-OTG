const KNOWN: Record<string, string> = {
  // spending
  'Bills (Pochi)': '#FAB920',
  Bills: '#F5A234',
  Brother: '#EE4B7D',
  'Internet & Airtime': '#3BB7E6',
  'Bus Fare': '#4F5A94',
  Entertainment: '#B876D1',
  Shopping: '#E0701F',
  Groceries: '#54C6A0',
  Savings: '#34CFD4',
  'Other transfers': '#9AA5BC',
  'Fees & charges': '#C4CBD8',
  Other: '#B5BDCC',
  // income
  'Upkeep (Dad)': '#6C8EEE',
  Friends: '#34CFD4',
  'Savings withdrawal': '#7C4DE0',
  'Brother (received)': '#EE4B7D',
  'Other received': '#A6B8F5',
};

const PALETTE = ['#FAB920', '#F5A234', '#EE4B7D', '#B876D1', '#3BB7E6', '#4F5A94', '#E0701F', '#54C6A0'];

function hash(text: string): number {
  return [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
}

/** Known categories keep fixed colours; custom ones get a stable colour from their name. */
export function colorFor(category: string): string {
  return KNOWN[category] ?? PALETTE[hash(category) % PALETTE.length] ?? '#8D99AE';
}

export function paletteColorFor(
  category: string,
  accent: string,
  dark: boolean,
): string {
  const amounts = dark
    ? [0.18, 0.28, 0.38, 0.48, 0.58, 0.68, 0.78]
    : [0.58, 0.48, 0.38, 0.28, 0.18, 0.08, 0];
  const amount = amounts[hash(category) % amounts.length] ?? 0;
  const target = dark ? 255 : 0;
  const channels = [1, 3, 5].map(index => {
    const channel = Number.parseInt(accent.slice(index, index + 2), 16);
    return Math.round(channel + (target - channel) * amount)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

export function ringCategoryColor(
  category: string,
  followPalette: boolean,
  accent: string,
  dark: boolean,
  ringColors: readonly string[] = [],
): string {
  if (followPalette && ringColors.length > 0) {
    return ringColors[hash(category) % ringColors.length] ?? accent;
  }
  return followPalette
    ? paletteColorFor(category, accent, dark)
    : colorFor(category);
}
