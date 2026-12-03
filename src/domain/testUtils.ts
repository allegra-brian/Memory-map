import { buildAlbumView } from './albumView';
import { emptyUserState } from './userState';
import type { Album, AlbumView, Photo, UserState } from './types';

/** Test helper: an Album with sensible defaults. */
export function makeAlbum(id: string, overrides: Partial<Album> = {}): Album {
  return {
    id,
    kind: 'user',
    name: id,
    description: '',
    photoCount: 1,
    uploadedAt: '2020-01-01T00:00:00Z',
    sourceUrl: `https://example.test/${id}`,
    photos: [],
    ...overrides,
  };
}

export function makePhoto(id: string, caption: string, likeCount = 0, commentCount = 0): Photo {
  return { id, albumId: 'x', caption, likeCount, commentCount, imageUrl: '' };
}

export function makeView(id: string, overrides: Partial<Album> = {}, state: UserState = emptyUserState()): AlbumView {
  return buildAlbumView(makeAlbum(id, overrides), state);
}
