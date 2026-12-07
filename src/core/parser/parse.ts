import { BALANCE_RE, CODE_RE, COST_RE, MATCHERS } from './patterns';
import { toTimestamp } from './time';
import type { Kind, ParsedMessage } from './types';

type Groups = Record<string, string | undefined>;
interface Hit {
  kind: Kind;
  groups: Groups;
}

export function toNumber(text?: string): number | undefined {
  return text === undefined ? undefined : parseFloat(text.replace(/,/g, ''));
}

export function cleanParty(party?: string): string | undefined {
  return party?.replace(/\s+/g, ' ').replace(/\.$/, '').trim();
}

function grab(text: string, re: RegExp): number | undefined {
  return toNumber(re.exec(text)?.[1]);
}

function firstMatch(text: string): Hit | null {
  for (const { kind, re } of MATCHERS) {
    const groups = re.exec(text)?.groups;
    if (groups) return { kind, groups };
  }
  return null;
}

function build(code: string, hit: Hit, text: string): ParsedMessage {
  const g = hit.groups;
  return {
    code,
    kind: hit.kind,
    amount: toNumber(g.amount) ?? 0,
    party: cleanParty(g.party),
    phone: g.phone,
    account: g.account,
    occurredAt: toTimestamp(g.date, g.time),
    balance: grab(text, BALANCE_RE),
    cost: grab(text, COST_RE),
    fee: toNumber(g.fee),
    outstanding: toNumber(g.outstanding),
    dueAt: toTimestamp(g.due),
  };
}

/** Returns null for anything that is not a recognised M-PESA message (or was cut off). */
export function parseMessage(raw: string): ParsedMessage | null {
  const code = CODE_RE.exec(raw)?.[1];
  if (!code) return null;
  const text = raw.replace(/\s+/g, ' ').trim();
  const hit = firstMatch(text);
  return hit ? build(code, hit, text) : null;
}
