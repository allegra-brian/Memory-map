import type { AlbumSource } from './albumSource';
import { LocalStorageUserStore, type UserStore } from './userStore';
import { SampleAlbumSource } from './sample/SampleAlbumSource';
import { sampleUserState } from './sample/sampleUserState';

export type { AlbumSource } from './albumSource';
export type { UserStore } from './userStore';

export interface DataLayer {
  albums: AlbumSource;
  userStore: UserStore;
}

/** Storage key for the user's edits. Bump the suffix if the format changes. */
export const USER_STATE_KEY = 'memory-map:user-state:v1';

/**
 * The one place that decides which implementations the app uses. Swap the
 * sample source / localStorage store for Facebook / Firebase versions here;
 * screens do not change.
 */
export function createDataLayer(): DataLayer {
  return {
    albums: new SampleAlbumSource(),
    userStore: new LocalStorageUserStore(USER_STATE_KEY, sampleUserState),
  };
}
