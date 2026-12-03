import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from './safeStorage';

export type ThemePreference = 'system' | 'light' | 'dark';

const KEY = 'memory-map:theme';

function readPreference(): ThemePreference {
  const v = readStorage(KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
}

function apply(pref: ThemePreference) {
  const root = document.documentElement;
  if (pref === 'system') delete root.dataset.theme;
  else root.dataset.theme = pref;
}

/** Light / dark / follow-the-system, remembered per browser when storage allows. */
export function useTheme(): [ThemePreference, () => void] {
  const [pref, setPref] = useState<ThemePreference>(readPreference);

  useEffect(() => {
    apply(pref);
    writeStorage(KEY, pref);
  }, [pref]);

  const cycle = useCallback(() => {
    setPref((p) => (p === 'system' ? 'light' : p === 'light' ? 'dark' : 'system'));
  }, []);

  return [pref, cycle];
}
