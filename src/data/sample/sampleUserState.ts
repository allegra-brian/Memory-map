import { reduceUserState, starterUserState } from '../../domain/userState';
import type { UserState } from '../../domain/types';
import { SAMPLE_ALBUM_DEFS, sampleAlbumId } from './sampleAlbums';

/**
 * The starting user state for the preview: the ten starter tags, plus the
 * tags the fictional user has already applied to some sample albums.
 */
export function sampleUserState(): UserState {
  let state = starterUserState();
  for (const def of SAMPLE_ALBUM_DEFS) {
    for (const name of def.tags ?? []) {
      state = reduceUserState(state, { type: 'addTagByName', albumId: sampleAlbumId(def), name });
    }
  }
  return state;
}
