import { parseUserState } from '../domain/userState';
import type { UserState } from '../domain/types';
import { readStorage, writeStorage } from '../lib/safeStorage';

/**
 * Where the user's own edits (tags, confirmed / dismissed suggestions) live.
 * State changes are computed by the pure reducer in `domain/userState.ts`;
 * a store only loads and saves the resulting document.
 *
 * Implementations: `LocalStorageUserStore` (now), `MemoryUserStore` (tests and
 * fallback). Later: a Firebase store keyed by the signed-in user.
 */
export interface UserStore {
  load(): Promise<UserState>;
  /** Resolves to false when the state could not be persisted. */
  save(state: UserState): Promise<boolean>;
}

export class MemoryUserStore implements UserStore {
  private state: UserState;
  constructor(initial: UserState) {
    this.state = initial;
  }
  async load(): Promise<UserState> {
    return this.state;
  }
  async save(state: UserState): Promise<boolean> {
    this.state = state;
    return true;
  }
}

/** Persists to localStorage; uses `createDefault()` when nothing valid is stored. */
export class LocalStorageUserStore implements UserStore {
  constructor(
    private readonly key: string,
    private readonly createDefault: () => UserState,
  ) {}

  async load(): Promise<UserState> {
    const raw = readStorage(this.key);
    if (raw) {
      try {
        const parsed = parseUserState(JSON.parse(raw));
        if (parsed) return parsed;
      } catch {
        // corrupt JSON: fall through to the default
      }
    }
    return this.createDefault();
  }

  async save(state: UserState): Promise<boolean> {
    return writeStorage(this.key, JSON.stringify(state));
  }
}
