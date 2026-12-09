import React, {useMemo, useState} from 'react';
import {Alert, Image, Pressable, ScrollView, View} from 'react-native';
import type {FinanceEngine} from '../../core/engine';
import {banksWithPrefix, type KenyanBank} from '../../core/settings/banks';
import type {SettingValues} from '../../core/settings/types';
import {useEngine} from '../engineContext';
import {AppTextInput, T} from '../ui/kit';
import {Icon} from '../ui/icons';
import {space, useTheme} from '../ui/theme';
import bankIllustration from '../ui/vectors/bank-vector.jpg';
import savingsIllustration from '../ui/vectors/savings-vector.png';
import welcomeIllustration from '../ui/vectors/welcome-vector.jpg';

type SavingsMethod = SettingValues['profile.savingsMethod'];
type Step = 'welcome' | 'savings' | 'bank' | 'sacco' | 'count';
type CountChoice = 'yes' | 'no';

const QUICK_BANKS: {label: string; bank: KenyanBank}[] = [
  {label: 'Equity Bank', bank: 'Equity Bank Kenya'},
  {label: 'I&M Bank', bank: 'I&M Bank'},
  {label: 'Standard Chartered Bank', bank: 'Standard Chartered Bank Kenya'},
  {
    label: 'KCB Bank',
    bank: 'KCB Bank Kenya (Kenya Commercial Bank)',
  },
];

function stepsFor(method: SavingsMethod | null): Step[] {
  const institutionStep =
    method === 'bank' ? 'bank' : method === 'sacco' ? 'sacco' : null;
  return institutionStep
    ? ['welcome', 'savings', institutionStep, 'count']
    : ['welcome', 'savings', 'count'];
}

async function saveSetting(
  engine: FinanceEngine,
  key: string,
  value: unknown,
): Promise<void> {
  const result = await engine.settings.setRaw(key, value);
  if (!result.ok) throw new Error(result.reason);
}

function ProgressMeter({current, total}: {current: number; total: number}) {
  const t = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Onboarding progress"
      accessibilityValue={{min: 0, max: total, now: current}}
      style={{
        height: 5,
        borderRadius: 4,
        overflow: 'hidden',
        backgroundColor: t.faint,
      }}>
      <View
        style={{
          width: `${(current / total) * 100}%`,
          height: '100%',
          backgroundColor: t.accent,
        }}
      />
    </View>
  );
}

function BackAction({onPress}: {onPress: () => void}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Go to previous step"
      style={{width: 42, height: 42, justifyContent: 'center'}}>
      <Icon name="back" color={t.text} size={22} />
    </Pressable>
  );
}

function SkipAction({
  onPress,
  disabled,
}: {
  onPress: () => void;
  disabled: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={{minWidth: 42, alignItems: 'flex-end', paddingVertical: 10}}>
      <T style={{color: t.accent}}>Skip</T>
    </Pressable>
  );
}

function ProgressHeader({
  step,
  current,
  total,
  onBack,
  onSkip,
  busy,
}: {
  step: Step;
  current: number;
  total: number;
  onBack: () => void;
  onSkip: () => void;
  busy: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: space.lg,
        paddingTop: space.sm,
      }}>
      {step === 'welcome' ? (
        <View style={{width: 42}} />
      ) : (
        <BackAction onPress={onBack} />
      )}
      <View style={{flex: 1, marginHorizontal: space.sm}}>
        <ProgressMeter current={current} total={total} />
        <T sub size={10} style={{marginTop: 5}}>
          STEP {current} OF {total}
        </T>
      </View>
      <SkipAction onPress={onSkip} disabled={busy} />
    </View>
  );
}

function StepHeading({title, subtitle}: {title: string; subtitle: string}) {
  return (
    <View style={{marginBottom: space.lg}}>
      <T bold size={30} style={{lineHeight: 36}}>
        {title}
      </T>
      <T sub style={{marginTop: space.sm, lineHeight: 21}}>
        {subtitle}
      </T>
    </View>
  );
}

function Illustration({
  source,
  height,
}: {
  source: typeof welcomeIllustration;
  height: number;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        height,
        backgroundColor: t.card,
        borderRadius: 22,
        marginBottom: space.lg,
        overflow: 'hidden',
      }}>
      <Image
        source={source}
        resizeMode="contain"
        style={{width: '100%', height: '100%'}}
      />
    </View>
  );
}

function OfflineNotice() {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: space.md,
        borderRadius: 16,
        backgroundColor: t.faint,
      }}>
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 13,
          backgroundColor: t.card,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: space.md,
        }}>
        <Icon name="info" color={t.accent} size={20} />
      </View>
      <View style={{flex: 1}}>
        <T bold>100% offline</T>
        <T sub size={12} style={{marginTop: 3}}>
          Your financial data stays on this device. Nothing is sent to a server.
        </T>
      </View>
    </View>
  );
}

function WelcomeStep() {
  const t = useTheme();
  return (
    <View>
      <T
        bold
        size={11}
        style={{color: t.accent, letterSpacing: 1.2, marginBottom: space.sm}}>
        PRIVATE FINANCES, MADE SIMPLE
      </T>
      <StepHeading
        title="Welcome to Mhasibu"
        subtitle="Your personal finance analyzer. Understand your money, your way."
      />
      <Illustration source={welcomeIllustration} height={190} />
      <OfflineNotice />
      <T sub size={13} style={{lineHeight: 20, marginTop: space.lg}}>
        We’ll ask a few quick questions to personalize your experience. You can
        skip setup at any time.
      </T>
    </View>
  );
}

function ChoiceBadge({symbol, selected}: {symbol: string; selected: boolean}) {
  const t = useTheme();
  return (
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 14,
        backgroundColor: selected ? t.accent : t.faint,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: space.md,
      }}>
      <T bold style={{color: selected ? t.card : t.accent}}>
        {symbol}
      </T>
    </View>
  );
}

function ChoiceIndicator({selected}: {selected: boolean}) {
  const t = useTheme();
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: selected ? t.accent : t.border,
        backgroundColor: selected ? t.accent : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {selected ? (
        <T size={12} bold style={{color: t.card}}>
          ✓
        </T>
      ) : null}
    </View>
  );
}

function ChoiceCard({
  symbol,
  title,
  description,
  selected,
  onPress,
}: {
  symbol: string;
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{selected}}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: space.md,
        marginBottom: space.sm,
        borderRadius: 16,
        backgroundColor: selected ? t.faint : t.card,
        borderColor: selected ? t.accent : t.border,
        borderWidth: selected ? 1.5 : 1,
      }}>
      <ChoiceBadge symbol={symbol} selected={selected} />
      <View style={{flex: 1}}>
        <T bold>{title}</T>
        <T sub size={12} style={{marginTop: 2}}>
          {description}
        </T>
      </View>
      <ChoiceIndicator selected={selected} />
    </Pressable>
  );
}

const SAVINGS_OPTIONS: {
  value: SavingsMethod;
  symbol: string;
  title: string;
  description: string;
}[] = [
  {
    value: 'none',
    symbol: '—',
    title: 'No',
    description: 'I don’t currently save',
  },
  {
    value: 'sacco',
    symbol: 'S',
    title: 'Yes, in a SACCO',
    description: 'I save with a SACCO',
  },
  {
    value: 'bank',
    symbol: 'B',
    title: 'Yes, in a bank',
    description: 'I save in a bank account',
  },
  {
    value: 'mshwari',
    symbol: 'M',
    title: 'Yes, in M-Shwari',
    description: 'I save with M-Shwari',
  },
  {
    value: 'not-specified',
    symbol: '…',
    title: 'Skip this question',
    description: 'I’ll decide later',
  },
];

function SavingsStep({
  value,
  onChange,
}: {
  value: SavingsMethod | null;
  onChange: (value: SavingsMethod) => void;
}) {
  return (
    <View>
      <StepHeading
        title="Do you save money?"
        subtitle="This helps us make your spending and savings reports more useful."
      />
      <Illustration source={savingsIllustration} height={145} />
      {SAVINGS_OPTIONS.map(option => (
        <ChoiceCard
          key={option.value}
          symbol={option.symbol}
          title={option.title}
          description={option.description}
          selected={value === option.value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}

function BankQuickPicks({
  selected,
  onSelect,
}: {
  selected: KenyanBank | null;
  onSelect: (bank: KenyanBank) => void;
}) {
  return (
    <View>
      {QUICK_BANKS.map(option => (
        <ChoiceCard
          key={option.bank}
          symbol="B"
          title={option.label}
          description="Select this bank"
          selected={selected === option.bank}
          onPress={() => onSelect(option.bank)}
        />
      ))}
    </View>
  );
}

function BankSearchOption({
  bank,
  selected,
  onPress,
}: {
  bank: KenyanBank;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{selected}}
      style={{
        padding: space.md,
        marginBottom: space.xs,
        borderRadius: 12,
        backgroundColor: selected ? t.faint : t.card,
        borderWidth: 1,
        borderColor: selected ? t.accent : t.border,
      }}>
      <T>{bank}</T>
    </Pressable>
  );
}

function BankSearchResults({
  query,
  selected,
  matches,
  onSelect,
}: {
  query: string;
  selected: KenyanBank | null;
  matches: KenyanBank[];
  onSelect: (bank: KenyanBank) => void;
}) {
  if (!query.trim()) {
    return (
      <T sub size={13}>
        Only banks from the approved list can be selected.
      </T>
    );
  }
  if (!matches.length) {
    return (
      <T sub size={13}>
        No bank starts with “{query}”. Choose a name from the approved list.
      </T>
    );
  }
  return (
    <View>
      {matches.map(bank => (
        <BankSearchOption
          key={bank}
          bank={bank}
          selected={selected === bank}
          onPress={() => onSelect(bank)}
        />
      ))}
    </View>
  );
}

function BankSearch({
  selected,
  onSelect,
}: {
  selected: KenyanBank | null;
  onSelect: (bank: KenyanBank | null) => void;
}) {
  const [query, setQuery] = useState('');
  const matches = useMemo(() => banksWithPrefix(query), [query]);
  return (
    <View>
      <T bold style={{marginBottom: space.sm}}>
        Search all banks
      </T>
      <BankSearchInput
        value={query}
        onChangeText={text => {
          setQuery(text);
          onSelect(null);
        }}
      />
      <BankSearchResults
        query={query}
        selected={selected}
        matches={matches}
        onSelect={bank => {
          setQuery(bank);
          onSelect(bank);
        }}
      />
    </View>
  );
}

function BankSearchInput({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (text: string) => void;
}) {
  const t = useTheme();
  return (
    <AppTextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Start typing a bank name"
      placeholderTextColor={t.sub}
      autoCapitalize="words"
      autoCorrect={false}
      style={{
        color: t.text,
        backgroundColor: t.card,
        borderColor: t.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: space.md,
        marginBottom: space.sm,
      }}
    />
  );
}

function BankSearchToggle({
  searching,
  onPress,
}: {
  searching: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={{
        padding: space.md,
        alignItems: 'center',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: t.border,
      }}>
      <T style={{color: t.accent}}>
        {searching
          ? 'Choose a popular bank'
          : 'Other bank · Search the full list'}
      </T>
    </Pressable>
  );
}

function BankStep({
  selected,
  onSelect,
}: {
  selected: KenyanBank | null;
  onSelect: (bank: KenyanBank | null) => void;
}) {
  const [searching, setSearching] = useState(false);
  const toggleSearch = () => {
    onSelect(null);
    setSearching(value => !value);
  };
  return (
    <View>
      <StepHeading
        title="Which bank do you save with?"
        subtitle="Choose a common bank or search the full list."
      />
      <Illustration source={bankIllustration} height={120} />
      {searching ? (
        <BankSearch selected={selected} onSelect={onSelect} />
      ) : (
        <BankQuickPicks selected={selected} onSelect={onSelect} />
      )}
      <BankSearchToggle searching={searching} onPress={toggleSearch} />
    </View>
  );
}

function SaccoStep({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTheme();
  return (
    <View>
      <StepHeading
        title="Which SACCO do you save with?"
        subtitle="Enter its name so we can personalize your savings reports."
      />
      <Illustration source={savingsIllustration} height={155} />
      <T bold style={{marginBottom: space.sm}}>
        SACCO name
      </T>
      <AppTextInput
        value={value}
        onChangeText={onChange}
        placeholder="e.g. Harambee SACCO"
        placeholderTextColor={t.sub}
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={80}
        returnKeyType="done"
        style={{
          color: t.text,
          backgroundColor: t.card,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 14,
          padding: space.md,
        }}
      />
    </View>
  );
}

function CountSavingsStep({
  value,
  onChange,
}: {
  value: CountChoice | null;
  onChange: (value: CountChoice) => void;
}) {
  return (
    <View>
      <StepHeading
        title="Should savings count as spending?"
        subtitle="Choose how transfers to savings should appear in your reports."
      />
      <ChoiceCard
        symbol="✓"
        title="Yes, count it as spending"
        description="Savings transfers are included in money out."
        selected={value === 'yes'}
        onPress={() => onChange('yes')}
      />
      <ChoiceCard
        symbol="↗"
        title="No, keep savings separate"
        description="Savings transfers are excluded from spending."
        selected={value === 'no'}
        onPress={() => onChange('no')}
      />
    </View>
  );
}

function ContinueButton({
  title,
  disabled,
  onPress,
}: {
  title: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{disabled}}
      style={{
        minHeight: 54,
        borderRadius: 18,
        backgroundColor: disabled ? t.faint : t.accent,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <T bold style={{color: disabled ? t.sub : t.card}}>
        {title}
      </T>
    </Pressable>
  );
}

function OnboardingContent({
  step,
  savingsMethod,
  onSavingsMethodChange,
  bank,
  onBankChange,
  saccoName,
  onSaccoNameChange,
  countChoice,
  onCountChoiceChange,
}: {
  step: Step;
  savingsMethod: SavingsMethod | null;
  onSavingsMethodChange: (method: SavingsMethod) => void;
  bank: KenyanBank | null;
  onBankChange: (bank: KenyanBank | null) => void;
  saccoName: string;
  onSaccoNameChange: (name: string) => void;
  countChoice: CountChoice | null;
  onCountChoiceChange: (choice: CountChoice) => void;
}) {
  if (step === 'welcome') return <WelcomeStep />;
  if (step === 'savings') {
    return (
      <SavingsStep value={savingsMethod} onChange={onSavingsMethodChange} />
    );
  }
  if (step === 'bank')
    return <BankStep selected={bank} onSelect={onBankChange} />;
  if (step === 'sacco') {
    return <SaccoStep value={saccoName} onChange={onSaccoNameChange} />;
  }
  return (
    <CountSavingsStep value={countChoice} onChange={onCountChoiceChange} />
  );
}

interface OnboardingState {
  step: Step;
  savingsMethod: SavingsMethod | null;
  bank: KenyanBank | null;
  saccoName: string;
  countChoice: CountChoice | null;
}

interface OnboardingActions {
  setSavingsMethod: (method: SavingsMethod) => void;
  setBank: (bank: KenyanBank | null) => void;
  setSaccoName: (name: string) => void;
  setCountChoice: (choice: CountChoice) => void;
  continue: () => void;
  back: () => void;
  skip: () => void;
}

function flowReady(state: OnboardingState): boolean {
  return {
    welcome: true,
    savings: state.savingsMethod !== null,
    bank: state.bank !== null,
    sacco: state.saccoName.trim().length > 0,
    count: state.countChoice !== null,
  }[state.step];
}

async function persistSavingsProfile(
  engine: FinanceEngine,
  state: OnboardingState,
) {
  await saveSetting(
    engine,
    'profile.savingsMethod',
    state.savingsMethod ?? 'not-specified',
  );
  await saveSetting(
    engine,
    'profile.savingsBank',
    state.savingsMethod === 'bank'
      ? state.bank ?? 'not-selected'
      : 'not-selected',
  );
  await saveSetting(
    engine,
    'profile.saccoName',
    state.savingsMethod === 'sacco' ? state.saccoName.trim() : 'Not provided',
  );
}

async function persistSavingsCount(
  engine: FinanceEngine,
  choice: CountChoice | null,
) {
  if (!choice) return;
  await saveSetting(
    engine,
    'counting.excludeSavingsFromSpending',
    choice === 'no',
  );
}

async function persistOnboarding(
  engine: FinanceEngine,
  state: OnboardingState,
  skipped: boolean,
) {
  if (!skipped) {
    await persistSavingsProfile(engine, state);
    await persistSavingsCount(engine, state.countChoice);
  }
  await saveSetting(engine, 'onboarding.completed', true);
}

async function completeSetup(
  engine: FinanceEngine,
  state: OnboardingState,
  skipped: boolean,
  onComplete: () => void,
) {
  try {
    await persistOnboarding(engine, state, skipped);
    onComplete();
  } catch (error) {
    console.error('Unable to save onboarding answers:', error);
    Alert.alert(
      'Unable to save setup',
      error instanceof Error ? error.message : 'Please try again.',
    );
  }
}

function navigationActions({
  steps,
  stepIndex,
  canContinue,
  busy,
  update,
  finish,
}: {
  steps: Step[];
  stepIndex: number;
  canContinue: boolean;
  busy: boolean;
  update: (changes: Partial<OnboardingState>) => void;
  finish: (skipped: boolean) => void;
}): Pick<OnboardingActions, 'continue' | 'back'> {
  const continueStep = () => {
    if (!canContinue || busy) return;
    const next = steps[stepIndex + 1];
    if (next) update({step: next});
    else finish(false);
  };
  const goBack = () => {
    const previous = steps[stepIndex - 1];
    if (previous) update({step: previous});
  };
  return {continue: continueStep, back: goBack};
}

function useOnboardingFlow(onComplete: () => void) {
  const engine = useEngine();
  const [state, setState] = useState<OnboardingState>({
    step: 'welcome',
    savingsMethod: null,
    bank: null,
    saccoName: '',
    countChoice: null,
  });
  const [busy, setBusy] = useState(false);
  const steps = stepsFor(state.savingsMethod);
  const stepIndex = steps.indexOf(state.step);
  const canContinue = flowReady(state);
  const update = (changes: Partial<OnboardingState>) =>
    setState(current => ({...current, ...changes}));
  const finish = (skipped: boolean) => {
    if (busy) return;
    setBusy(true);
    void completeSetup(engine, state, skipped, onComplete).finally(() =>
      setBusy(false),
    );
  };
  const navigation = navigationActions({
    steps,
    stepIndex,
    canContinue,
    busy,
    update,
    finish,
  });
  const actions: OnboardingActions = {
    setSavingsMethod: savingsMethod => update({savingsMethod}),
    setBank: bank => update({bank}),
    setSaccoName: saccoName => update({saccoName}),
    setCountChoice: countChoice => update({countChoice}),
    ...navigation,
    skip: () => finish(true),
  };
  return {state, steps, stepIndex, busy, canContinue, actions};
}

function OnboardingFooter({
  step,
  busy,
  canContinue,
  onContinue,
}: {
  step: Step;
  busy: boolean;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        paddingHorizontal: space.lg,
        paddingTop: space.md,
        paddingBottom: space.lg,
        borderTopWidth: 1,
        borderTopColor: t.border,
        backgroundColor: t.bg,
      }}>
      <ContinueButton
        title={step === 'count' ? 'Finish setup' : 'Continue'}
        disabled={!canContinue || busy}
        onPress={onContinue}
      />
    </View>
  );
}

function OnboardingBody({
  state,
  actions,
}: {
  state: OnboardingState;
  actions: OnboardingActions;
}) {
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        padding: space.lg,
        paddingTop: space.xl,
        paddingBottom: space.lg,
      }}
      keyboardShouldPersistTaps="handled">
      <OnboardingContent
        step={state.step}
        savingsMethod={state.savingsMethod}
        onSavingsMethodChange={actions.setSavingsMethod}
        bank={state.bank}
        onBankChange={actions.setBank}
        saccoName={state.saccoName}
        onSaccoNameChange={actions.setSaccoName}
        countChoice={state.countChoice}
        onCountChoiceChange={actions.setCountChoice}
      />
    </ScrollView>
  );
}

function OnboardingLayout({
  flow,
}: {
  flow: ReturnType<typeof useOnboardingFlow>;
}) {
  const t = useTheme();
  const {state, steps, stepIndex, busy, canContinue, actions} = flow;
  return (
    <View style={{flex: 1, backgroundColor: t.bg}}>
      <ProgressHeader
        step={state.step}
        current={stepIndex + 1}
        total={steps.length}
        onBack={actions.back}
        onSkip={actions.skip}
        busy={busy}
      />
      <OnboardingBody state={state} actions={actions} />
      <OnboardingFooter
        step={state.step}
        busy={busy}
        canContinue={canContinue}
        onContinue={actions.continue}
      />
    </View>
  );
}

export function OnboardingScreen({onComplete}: {onComplete: () => void}) {
  const flow = useOnboardingFlow(onComplete);
  return <OnboardingLayout flow={flow} />;
}
