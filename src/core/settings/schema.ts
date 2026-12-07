import {amounts, bool, choice, list, num, text} from './builders';

/**
 * THE place settings live. Add one entry here and it automatically gets:
 * a row in the Settings screen, search, validation, reset, export/import, and a typed getter.
 */
export const SCHEMA = [
  // ---------------------------------------------------------------- general
  text('general.currency', {
    section: 'general',
    label: 'Currency symbol',
    description: 'Shown before every amount.',
    default: 'Ksh',
    maxLength: 5,
    keywords: ['kes', 'money', 'shilling'],
  }),
  num('general.decimals', {
    section: 'general',
    label: 'Decimal places',
    description: 'Digits after the point in amounts.',
    default: 2,
    min: 0,
    max: 2,
    step: 1,
    keywords: ['cents', 'rounding'],
  }),
  choice('general.weekStart', {
    section: 'general',
    label: 'Week starts on',
    description: 'Used for the "This week" view.',
    default: 'monday',
    options: [
      {value: 'monday', label: 'Monday'},
      {value: 'sunday', label: 'Sunday'},
      {value: 'saturday', label: 'Saturday'},
    ],
  }),
  num('general.monthStartDay', {
    section: 'general',
    label: 'Month starts on day',
    description: 'Set this to the day your money usually arrives.',
    default: 1,
    min: 1,
    max: 28,
    step: 1,
    unit: 'day',
    keywords: ['salary', 'payday', 'cycle'],
  }),
  choice('general.defaultPeriod', {
    section: 'general',
    label: 'Home screen period',
    description: 'What the ring shows when you open the app.',
    default: 'week',
    options: [
      {value: 'today', label: 'Today'},
      {value: 'yesterday', label: 'Yesterday'},
      {value: 'week', label: 'This week'},
      {value: 'lastWeek', label: 'Last week'},
      {value: 'month', label: 'This month'},
      {value: 'lastMonth', label: 'Last month'},
      {value: 'lastYear', label: 'Last year'},
    ],
  }),
  // ---------------------------------------------------------------- display
  choice('display.theme', {
    section: 'display',
    label: 'Theme',
    description: 'Colour scheme of the app.',
    default: 'light',
    options: [
      {value: 'light', label: 'Light'},
      {value: 'dark', label: 'Dark'},
      {value: 'system', label: 'Follow system'},
    ],
    keywords: ['dark mode', 'colour'],
  }),
  num('display.ringMaxSlices', {
    section: 'display',
    label: 'Ring categories',
    description: 'Biggest categories shown; the rest are grouped as "Other".',
    default: 7,
    min: 3,
    max: 12,
    step: 1,
    keywords: ['donut', 'chart'],
  }),
  num('display.recentCount', {
    section: 'display',
    label: 'Recent transactions',
    description: 'How many rows the home screen lists.',
    default: 20,
    min: 5,
    max: 100,
    step: 5,
  }),
  bool('display.compactNumbers', {
    section: 'display',
    label: 'Compact numbers',
    description: 'Show 12,400 as 12.4k on the ring and tiles.',
    default: false,
  }),
  // ---------------------------------------------------------------- privacy
  bool('privacy.hideAmounts', {
    section: 'privacy',
    label: 'Hide amounts',
    description: 'Replace amounts with dots until you tap them.',
    default: false,
    keywords: ['secret', 'private', 'mask'],
  }),
  // ----------------------------------------------------------------- import
  list('import.senders', {
    section: 'import',
    label: 'SMS senders to read',
    description: 'Only messages from these senders are imported.',
    default: ['MPESA'],
    placeholder: 'Sender name, e.g. MPESA',
    keywords: ['sms', 'inbox', 'address'],
  }),
  bool('import.autoSyncOnOpen', {
    section: 'import',
    label: 'Sync when the app opens',
    description: 'Import new messages every time you open the app.',
    default: true,
  }),
  num('import.firstImportDays', {
    section: 'import',
    label: 'First import covers',
    description: 'How far back the very first import goes.',
    default: 90,
    min: 7,
    max: 365,
    step: 7,
    unit: 'days',
    keywords: ['history', 'lookback'],
  }),
  bool('import.keepUnparsed', {
    section: 'import',
    label: 'Keep messages that could not be read',
    description: 'Lets you review them so the parser can be improved.',
    default: true,
  }),
  // --------------------------------------------------------------- counting
  bool('counting.excludeSavingsFromSpending', {
    section: 'counting',
    label: 'Exclude savings from spending',
    description:
      'Excludes savings transfers from money out and withdrawals from money in.',
    default: false,
    keywords: ['i&m', 'saving'],
  }),
  bool('counting.feesAsSpending', {
    section: 'counting',
    label: 'Count fees as spending',
    description:
      'Adds transfer charges and Fuliza access fees as "Fees & charges".',
    default: true,
    keywords: ['fuliza', 'charges', 'cost'],
  }),
  list('counting.excludeCategories', {
    section: 'counting',
    label: 'Ignore these categories',
    description: 'Left out of spent, received, ring and counts.',
    default: [],
    placeholder: 'Category name',
    keywords: ['exclude', 'hide', 'transfers'],
  }),
  // --------------------------------------------------------------- labeling
  num('labeling.minRepeats', {
    section: 'labeling',
    label: 'Ask after repeats',
    description:
      'A payee must appear this many times before the app asks you to label it.',
    default: 2,
    min: 1,
    max: 10,
    step: 1,
    unit: 'times',
  }),
  bool('labeling.askForIncoming', {
    section: 'labeling',
    label: 'Ask about senders too',
    description: 'Also ask about people who send you money.',
    default: true,
  }),
  choice('labeling.defaultMatchType', {
    section: 'labeling',
    label: 'New rules match',
    description: 'Exact needs the whole name. Contains matches part of a name.',
    default: 'exact',
    options: [
      {value: 'exact', label: 'Exact name'},
      {value: 'contains', label: 'Part of name'},
    ],
    keywords: ['rule', 'custom biller'],
  }),
  // -------------------------------------------------------------- fallbacks
  text('fallback.till', {
    section: 'fallbacks',
    label: 'Till / paybill payments',
    description: 'Category for "paid to" payments with no rule.',
    default: 'Bills',
    maxLength: 30,
  }),
  text('fallback.pochi', {
    section: 'fallbacks',
    label: 'Pochi payments',
    description:
      'Category for payments to a name with no phone number and no rule.',
    default: 'Bills (Pochi)',
    maxLength: 30,
  }),
  text('fallback.person', {
    section: 'fallbacks',
    label: 'Person-to-person',
    description: 'Category for payments to a number with no rule.',
    default: 'Other transfers',
    maxLength: 30,
  }),
  text('fallback.received', {
    section: 'fallbacks',
    label: 'Money received',
    description: 'Category for deposits from unknown senders.',
    default: 'Other received',
    maxLength: 30,
  }),
  // ----------------------------------------------------------------- budget
  amounts('budget.monthly', {
    section: 'budget',
    label: 'Category budgets',
    description: 'Monthly limit per category.',
    default: {},
    keywords: ['limit', 'cap'],
  }),
  num('budget.totalMonthly', {
    section: 'budget',
    label: 'Total monthly budget',
    description: 'Overall limit for the month. 0 turns it off.',
    default: 0,
    min: 0,
    max: 10_000_000,
    step: 500,
  }),
  num('budget.alertPercent', {
    section: 'budget',
    label: 'Warn me at',
    description: 'Warn when a budget reaches this share of its limit.',
    default: 80,
    min: 50,
    max: 100,
    step: 5,
    unit: '%',
  }),
  // ----------------------------------------------------------------- alerts
  num('alerts.fulizaDueDays', {
    section: 'alerts',
    label: 'Fuliza due reminder',
    description:
      'Warn this many days before a Fuliza due date. 0 turns it off.',
    default: 3,
    min: 0,
    max: 14,
    step: 1,
    unit: 'days',
    keywords: ['loan', 'debt'],
  }),
  num('alerts.lowBalance', {
    section: 'alerts',
    label: 'Low balance below',
    description: 'Uses the balance in your latest message. 0 turns it off.',
    default: 0,
    min: 0,
    max: 1_000_000,
    step: 50,
  }),
  num('alerts.largePayment', {
    section: 'alerts',
    label: 'Large payment at',
    description:
      'Flag any payment of this size or more in the last 24 hours. 0 turns it off.',
    default: 0,
    min: 0,
    max: 1_000_000,
    step: 100,
  }),
  num('alerts.dailyLimit', {
    section: 'alerts',
    label: 'Daily spending limit',
    description: "Warn when today's spending reaches this. 0 turns it off.",
    default: 0,
    min: 0,
    max: 1_000_000,
    step: 100,
  }),
  // ------------------------------------------------------------------- data
  list('data.hiddenSeedRules', {
    section: 'data',
    label: 'Hidden starter rules',
    description: 'Built-in rules you switched off.',
    default: [],
    hidden: true,
  }),
];
