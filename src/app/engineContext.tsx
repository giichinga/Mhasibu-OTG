import React, { createContext, useContext, useSyncExternalStore } from 'react';
import type { FinanceEngine } from '../core/engine';
import type { SettingValues } from '../core/settings';

const Ctx = createContext<FinanceEngine | null>(null);

export function EngineProvider(props: { engine: FinanceEngine; children: React.ReactNode }) {
  return <Ctx.Provider value={props.engine}>{props.children}</Ctx.Provider>;
}

export function useEngine(): FinanceEngine {
  const engine = useContext(Ctx);
  if (!engine) throw new Error('EngineProvider is missing');
  return engine;
}

/** Re-renders whenever data, rules or settings change. */
export function useEngineVersion(): number {
  const engine = useEngine();
  return useSyncExternalStore(engine.subscribe, engine.getVersion);
}

export function useSettings(): SettingValues {
  const engine = useEngine();
  return useSyncExternalStore(engine.settings.subscribe, engine.settings.getSnapshot);
}
