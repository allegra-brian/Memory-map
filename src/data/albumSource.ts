import type { Album } from '../domain/types';

/**
 * Where albums come from. Screens never import an implementation directly;
 * they receive one from `createDataLayer()` in `./index.ts`.
 *
 * Implementations:
 * - `SampleAlbumSource` (./sample/SampleAlbumSource.ts): made-up family albums.
 * - Later: a Facebook Graph API source mapping `/me/albums` and tagged photos
 *   into these same `Album` / `Photo` types.
 */
export interface AlbumSource {
  /** All albums of every kind ('user', 'automatic', 'tagged'). */
  listAlbums(): Promise<Album[]>;
}
