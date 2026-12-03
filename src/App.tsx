import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppData } from './state/AppData';
import { useHashRoute, type Route } from './lib/route';
import { useTheme } from './lib/theme';
import { readStorage, writeStorage } from './lib/safeStorage';
import { DEFAULT_SORT, isSortKey, type SortKey } from './domain/sort';
import { TopBar } from './components/TopBar';
import { BottomNav, SideNav, currentSection } from './components/Navigation';
import { AlbumDetail } from './components/AlbumDetail';
import { AlbumsScreen } from './screens/AlbumsScreen';
import { PlacesScreen } from './screens/PlacesScreen';
import { TagsScreen } from './screens/TagsScreen';
import { ui } from './components/ui';

const SORT_KEY = 'memory-map:sort';

function initialSort(): SortKey {
  const saved = readStorage(SORT_KEY);
  return isSortKey(saved) ? saved : DEFAULT_SORT;
}

export default function App() {
  const { status, views, userState, dispatch, saveFailed, retry } = useAppData();
  const [route, navigate] = useHashRoute();
  const [theme, cycleTheme] = useTheme();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Was the open album reached from the list in this visit? Then closing can go "back".
  const prevRoute = useRef<Route>(route);
  const openedFromList = useRef(false);
  useEffect(() => {
    if (route.name === 'album') {
      openedFromList.current = prevRoute.current !== route && prevRoute.current.name !== 'album';
    }
    const prev = prevRoute.current;
    if (prev.name === 'album' && route.name !== 'album') {
      // Detail closed: return focus to that album's card (the list is no longer inert now).
      const link = document.querySelector<HTMLElement>(`[data-album-link="${CSS.escape(prev.id)}"]`);
      (link ?? document.getElementById('main'))?.focus();
    } else if (route.name !== 'album' && currentSection(route) !== currentSection(prev)) {
      window.scrollTo(0, 0);
    }
    prevRoute.current = route;
  }, [route]);

  useEffect(() => {
    writeStorage(SORT_KEY, sort);
  }, [sort]);

  // Drop filters for tags that were deleted.
  const tagIds = new Set(userState.tags.map((t) => t.id));
  const activeTagIds = selectedTagIds.filter((id) => tagIds.has(id));

  // "/" focuses search, unless the user is typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onQueryChange = (q: string) => {
    setQuery(q);
    if (route.name === 'places' || route.name === 'tags') navigate({ name: 'albums' });
  };

  const closeDetail = useCallback(() => {
    if (openedFromList.current) window.history.back();
    else navigate({ name: 'albums' }, { replace: true });
  }, [navigate]);

  const detailOpen = route.name === 'album' && status === 'ready';
  const section = currentSection(route);

  return (
    <>
      <div inert={detailOpen}>
        <a
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('main')?.focus();
          }}
          className="sr-only z-50 rounded-lg bg-accent px-3 py-2 font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        <TopBar ref={searchRef} query={query} onQueryChange={onQueryChange} theme={theme} onCycleTheme={cycleTheme} />
        <div className="mx-auto flex max-w-[1400px] gap-6 px-4 pb-24 pt-5 md:px-6 md:pb-10">
          <SideNav route={route} />
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
            {saveFailed && !noticeDismissed && (
              <div role="status" className="mb-4 flex items-start gap-3 rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-soft-ink">
                <p className="flex-1">
                  Your changes can’t be saved in this browser (storage is turned off). They’ll last until you close this tab.
                </p>
                <button type="button" className="font-semibold underline" onClick={() => setNoticeDismissed(true)}>
                  OK
                </button>
              </div>
            )}
            {status === 'loading' ? (
              <LoadingState />
            ) : status === 'error' ? (
              <div className={`${ui.card} space-y-3 p-6 text-center`} role="alert">
                <p className="font-semibold">Your albums couldn’t be loaded.</p>
                <button type="button" className={ui.btnPrimary} onClick={retry}>
                  Try again
                </button>
              </div>
            ) : section === 'places' ? (
              <PlacesScreen />
            ) : section === 'tags' ? (
              <TagsScreen
                onShowTag={(id) => {
                  setSelectedTagIds([id]);
                  setQuery('');
                  navigate({ name: 'albums' });
                }}
              />
            ) : (
              <AlbumsScreen
                query={query}
                onClearQuery={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                sort={sort}
                onSortChange={setSort}
                selectedTagIds={activeTagIds}
                onSelectedTagIdsChange={setSelectedTagIds}
              />
            )}
          </main>
        </div>
        <BottomNav route={route} />
      </div>
      {detailOpen && (
        <AlbumDetail
          key={route.id}
          view={views.find((v) => v.album.id === route.id) ?? null}
          allTags={userState.tags}
          dispatch={dispatch}
          onClose={closeDetail}
        />
      )}
    </>
  );
}

function LoadingState() {
  return (
    <div aria-busy="true" aria-label="Loading albums" className="space-y-4">
      <div className="h-8 w-40 animate-pulse rounded-lg bg-hover" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`${ui.card} h-72 animate-pulse`} />
        ))}
      </div>
    </div>
  );
}
