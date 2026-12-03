import { forwardRef } from 'react';
import type { ThemePreference } from '../lib/theme';
import { AppMark, MonitorIcon, MoonIcon, SearchIcon, SunIcon } from './icons';
import { ui } from './ui';

const THEME_LABEL: Record<ThemePreference, string> = { system: 'System', light: 'Light', dark: 'Dark' };
const NEXT: Record<ThemePreference, ThemePreference> = { system: 'light', light: 'dark', dark: 'system' };

export const TopBar = forwardRef<
  HTMLInputElement,
  {
    query: string;
    onQueryChange: (q: string) => void;
    theme: ThemePreference;
    onCycleTheme: () => void;
  }
>(function TopBar({ query, onQueryChange, theme, onCycleTheme }, searchRef) {
  const ThemeIcon = theme === 'dark' ? MoonIcon : theme === 'light' ? SunIcon : MonitorIcon;
  return (
    <header className="sticky top-0 z-30 bg-card shadow-card">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 md:h-16 md:flex-nowrap md:px-6 md:py-0">
        <a href="#/albums" className="order-1 flex items-center gap-2 rounded-lg text-lg font-bold tracking-tight md:w-52 md:shrink-0">
          <AppMark />
          Memory Map
        </a>
        <form
          role="search"
          className="order-3 w-full md:order-2 md:max-w-xl md:flex-1"
          onSubmit={(e) => e.preventDefault()}
        >
          <label htmlFor="album-search" className="sr-only">
            Search albums, descriptions and photo captions
          </label>
          <div className="relative">
            <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              ref={searchRef}
              id="album-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search albums and captions"
              autoComplete="off"
              enterKeyHint="search"
              className="h-10 w-full rounded-full border border-transparent bg-raised pl-10 pr-4 text-[15px] text-ink placeholder:text-muted focus:border-accent focus:bg-card"
            />
          </div>
        </form>
        <div className="order-2 ml-auto md:order-3">
          <button
            type="button"
            className={ui.iconBtn + ' bg-raised'}
            onClick={onCycleTheme}
            aria-label={`Theme: ${THEME_LABEL[theme]}. Switch to ${THEME_LABEL[NEXT[theme]]}`}
            title={`Theme: ${THEME_LABEL[theme]}`}
          >
            <ThemeIcon size={18} />
          </button>
        </div>
      </div>
    </header>
  );
});
