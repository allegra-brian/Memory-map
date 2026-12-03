import type { ReactNode } from 'react';
import type { Route } from '../lib/route';
import { AlbumsIcon, PinIcon, TagIcon } from './icons';

type Section = 'albums' | 'places' | 'tags';

const ITEMS: { key: Section; label: string; href: string; icon: (size: number) => ReactNode }[] = [
  { key: 'albums', label: 'Albums', href: '#/albums', icon: (s) => <AlbumsIcon size={s} /> },
  { key: 'places', label: 'Places', href: '#/places', icon: (s) => <PinIcon size={s} /> },
  { key: 'tags', label: 'Tags', href: '#/tags', icon: (s) => <TagIcon size={s} /> },
];

export function currentSection(route: Route): Section {
  return route.name === 'album' ? 'albums' : route.name;
}

/** Left sidebar, tablet and desktop. */
export function SideNav({ route }: { route: Route }) {
  const active = currentSection(route);
  return (
    <nav aria-label="Main" className="sticky top-[5.5rem] hidden w-52 shrink-0 self-start md:block">
      <ul className="space-y-1">
        {ITEMS.map((item) => {
          const on = item.key === active;
          return (
            <li key={item.key}>
              <a
                href={item.href}
                aria-current={on ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors ${
                  on ? 'bg-accent-soft text-accent-soft-ink' : 'text-ink hover:bg-hover'
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    on ? 'bg-accent text-accent-ink' : 'bg-raised text-muted'
                  }`}
                >
                  {item.icon(18)}
                </span>
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 px-3 text-xs leading-relaxed text-muted">
        Preview with sample albums. Nothing here is connected to a real account yet.
      </p>
    </nav>
  );
}

/** Bottom tab bar, phones. */
export function BottomNav({ route }: { route: Route }) {
  const active = currentSection(route);
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-3">
        {ITEMS.map((item) => {
          const on = item.key === active;
          return (
            <li key={item.key}>
              <a
                href={item.href}
                aria-current={on ? 'page' : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
                  on ? 'text-accent' : 'text-muted hover:text-ink'
                }`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${on ? 'bg-accent-soft' : ''}`}>
                  {item.icon(20)}
                </span>
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
