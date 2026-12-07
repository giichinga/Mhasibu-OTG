import type { Kind } from '../parser/types';
import type { Direction, MatchType, Rule } from './types';

const TESTS: Record<MatchType, (name: string, pattern: string) => boolean> = {
  exact: (name, pattern) => name === pattern,
  contains: (name, pattern) => name.includes(pattern),
  regex: (name, pattern) => new RegExp(pattern).test(name),
};

export function directionOf(kind: Kind): 'in' | 'out' {
  return kind === 'received' ? 'in' : 'out';
}

export function ruleMatches(rule: Rule, name: string, direction: Direction): boolean {
  const directionOk = rule.direction === 'any' || rule.direction === direction;
  return directionOk && TESTS[rule.matchType](name, rule.pattern);
}

const SOURCE_RANK = { user: 0, seed: 1 };
const TYPE_RANK = { exact: 0, regex: 1, contains: 2 };

function compareRules(a: Rule, b: Rule): number {
  return (
    SOURCE_RANK[a.source] - SOURCE_RANK[b.source] ||
    TYPE_RANK[a.matchType] - TYPE_RANK[b.matchType] ||
    b.pattern.length - a.pattern.length
  );
}

/** Your own rules beat built-in ones; exact beats regex beats contains; longer beats shorter. */
export function prepareRules(rules: readonly Rule[]): Rule[] {
  return [...rules].sort(compareRules);
}
