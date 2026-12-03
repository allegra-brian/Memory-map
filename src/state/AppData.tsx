import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import type { DataLayer } from '../data';
import { buildAlbumViews } from '../domain/albumView';
import { emptyUserState, reduceUserState, type UserAction } from '../domain/userState';
import type { Album, AlbumView, UserState } from '../domain/types';

/**
 * Loads albums from the AlbumSource and the user's edits from the UserStore,
 * merges them into AlbumViews, and saves edits back. Screens use
 * `useAppData()` and never touch the data layer directly.
 */

type LoadStatus = 'loading' | 'ready' | 'error';

export interface AppData {
  status: LoadStatus;
  views: AlbumView[];
  userState: UserState;
  dispatch: (action: UserAction) => void;
  /** True once a save has failed (e.g. storage blocked); edits then last only for this visit. */
  saveFailed: boolean;
  retry: () => void;
}

const AppDataContext = createContext<AppData | null>(null);

type Internal = { loaded: boolean; state: UserState };
type InternalAction = { type: 'loaded'; state: UserState } | { type: 'user'; action: UserAction };

function internalReducer(s: Internal, a: InternalAction): Internal {
  if (a.type === 'loaded') return { loaded: true, state: a.state };
  return { ...s, state: reduceUserState(s.state, a.action) };
}

export function AppDataProvider({ data, children }: { data: DataLayer; children: ReactNode }) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [{ loaded, state }, send] = useReducer(internalReducer, { loaded: false, state: emptyUserState() });
  const [saveFailed, setSaveFailed] = useState(false);
  const lastSaved = useRef<UserState | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    Promise.all([data.albums.listAlbums(), data.userStore.load()])
      .then(([list, userState]) => {
        if (cancelled) return;
        setAlbums(list);
        lastSaved.current = userState;
        send({ type: 'loaded', state: userState });
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [data, attempt]);

  useEffect(() => {
    if (!loaded || state === lastSaved.current) return;
    lastSaved.current = state;
    data.userStore.save(state).then(
      (ok) => !ok && setSaveFailed(true),
      () => setSaveFailed(true),
    );
  }, [data, loaded, state]);

  const dispatch = useCallback((action: UserAction) => send({ type: 'user', action }), []);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const views = useMemo(() => buildAlbumViews(albums, state), [albums, state]);

  const value = useMemo<AppData>(
    () => ({
      status,
      views,
      userState: state,
      dispatch,
      saveFailed,
      retry,
    }),
    [status, views, state, dispatch, saveFailed, retry],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppData {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside <AppDataProvider>');
  return ctx;
}
