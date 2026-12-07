import { SMS } from '../__fixtures__/messages';
import { parseMessage } from '../parser/parse';
import type { ParsedMessage } from '../parser/types';
import { categorize } from './categorize';
import { makeUserRule } from './labeling';
import { prepareRules } from './match';
import { SEED_RULES } from './seed';

const parse = (text: string): ParsedMessage => {
  const msg = parseMessage(text);
  if (!msg) throw new Error('fixture did not parse');
  return msg;
};
const seeded = prepareRules(SEED_RULES);

describe('categorize with your starter rules', () => {
  it.each([
    ['IM Bank paybill is savings', SMS.paybillSavings, 'Savings'],
    ['Brother (sent)', SMS.sentBrother, 'Brother'],
    ['Brother (received)', SMS.receivedBrother, 'Brother (received)'],
    ['Iford is entertainment', SMS.paidIford, 'Entertainment'],
    ['Eunice is shopping', SMS.sentShopping, 'Shopping'],
    ['Rose Aduor is groceries', SMS.sentGroceries, 'Groceries'],
    ['Churchill is internet', SMS.paid, 'Internet & Airtime'],
    ['Collins is internet', SMS.sentWithPhone, 'Internet & Airtime'],
    ['SM332 is bus fare', SMS.paidBus, 'Bus Fare'],
    ['Trans Trum is bus fare', SMS.paidTransTrum, 'Bus Fare'],
    ['Dad is upkeep', SMS.receivedDad, 'Upkeep (Dad)'],
    ['Kenneth is a friend', SMS.receivedMasked, 'Friends'],
    ['IM Bank deposit is a withdrawal from savings', SMS.receivedBank, 'Savings withdrawal'],
    ['Fuliza repayment is not spending', SMS.fulizaPartial, 'Fuliza repayment'],
  ])('%s', (_label, text, category) => {
    const result = categorize(parse(text), seeded);
    expect(result).toMatchObject({ category, provisional: false });
  });
});

describe('fallbacks (provisional, so the app can ask the user)', () => {
  it.each([
    ['till payment -> Bills', SMS.paybillGas, 'Bills'],
    ['name without number -> Pochi bill', SMS.sentRodney, 'Bills (Pochi)'],
    ['name with number -> Other transfers', SMS.sentWithCost, 'Other transfers'],
    ['unknown sender -> Other received', SMS.receivedSwaleh1, 'Other received'],
  ])('%s', (_label, text, category) => {
    expect(categorize(parse(text), seeded)).toMatchObject({ category, provisional: true });
  });
});

describe('user rules', () => {
  it('beat the starter rules', () => {
    const mine = prepareRules([...SEED_RULES, makeUserRule('IFORD ENTERPRISES', 'Dates')]);
    expect(categorize(parse(SMS.paidIford), mine).category).toBe('Dates');
  });

  it('can be limited to one direction', () => {
    const rule = makeUserRule('Antonny Njoroge', 'Pocket money', { direction: 'in' });
    const rules = prepareRules([...SEED_RULES, rule]);
    expect(categorize(parse(SMS.receivedBrother), rules).category).toBe('Pocket money');
    expect(categorize(parse(SMS.sentBrother), rules).category).toBe('Brother');
  });

  it('supports custom billers with "contains"', () => {
    const rule = makeUserRule('rodney', 'Barber', { matchType: 'contains' });
    const result = categorize(parse(SMS.sentRodney), prepareRules([rule]));
    expect(result).toMatchObject({ category: 'Barber', provisional: false, ruleId: rule.id });
  });
});
