export type Level = 'ok' | 'warn' | 'over';

export interface BudgetLine {
  category: string; // "Total" for the overall budget
  budget: number;
  spent: number;
  percent: number;
  level: Level;
}

export const TOTAL = 'Total';

export function levelFor(percent: number, alertPercent: number): Level {
  if (percent >= 100) return 'over';
  return percent >= alertPercent ? 'warn' : 'ok';
}

function line(
  category: string,
  budget: number,
  spent: number,
  alertPercent: number,
): BudgetLine {
  const percent = Math.round((spent / budget) * 100);
  return {
    category,
    budget,
    spent,
    percent,
    level: levelFor(percent, alertPercent),
  };
}

export interface BudgetInput {
  byCategory: Record<string, number>;
  spentTotal: number;
  categoryBudgets: Record<string, number>;
  totalBudget: number;
  alertPercent: number;
}

/** Worst first, so the most urgent budget is always on top. */
export function budgetLines(input: BudgetInput): BudgetLine[] {
  const perCategory = Object.entries(input.categoryBudgets)
    .filter(([, limit]) => limit > 0)
    .map(([cat, limit]) =>
      line(cat, limit, input.byCategory[cat] ?? 0, input.alertPercent),
    );
  const total =
    input.totalBudget > 0
      ? [line(TOTAL, input.totalBudget, input.spentTotal, input.alertPercent)]
      : [];
  return [...total, ...perCategory].sort((a, b) => b.percent - a.percent);
}
