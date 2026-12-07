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
