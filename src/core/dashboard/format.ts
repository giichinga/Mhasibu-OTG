export interface MoneyFormat {
  currency: string;
  decimals: number;
  compact: boolean;
  hide: boolean;
}

const MASK = '\u2022\u2022\u2022\u2022';

function compactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  return n >= 10_000 ? `${(n / 1_000).toFixed(1)}k` : n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function plainNumber(n: number, decimals: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** formatMoney(12400, {currency:'Ksh', decimals:0, compact:true, hide:false}) -> "Ksh 12.4k" */
export function formatMoney(amount: number, fmt: MoneyFormat): string {
  if (fmt.hide) return `${fmt.currency} ${MASK}`;
  const body = fmt.compact ? compactNumber(Math.abs(amount)) : plainNumber(Math.abs(amount), fmt.decimals);
  return `${amount < 0 ? '-' : ''}${fmt.currency} ${body}`;
}
