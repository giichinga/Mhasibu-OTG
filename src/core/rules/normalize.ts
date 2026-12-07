/** "Churchill  Mukire Mugure." -> "churchill mukire mugure" */
export function normalizeName(name: string): string {
  return name.toLowerCase().replace(/\s+/g, ' ').replace(/\.$/, '').trim();
}
