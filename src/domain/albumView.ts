import { sameFuzzyDate } from './dates';
import { tagKey } from './userState';
import type { Album, AlbumView, FuzzyDate, Photo, StatusValue, Tag, UserState } from './types';

export const TOP_PHOTO_COUNT = 5;

/** The photos with the most likes + comments (ties: more likes, then id). */
export function pickTopPhotos(photos: Photo[], count = TOP_PHOTO_COUNT): Photo[] {
  return [...photos]
    .sort((a, b) => {
      const diff = b.likeCount + b.commentCount - (a.likeCount + a.commentCount);
      if (diff !== 0) return diff;
      if (b.likeCount !== a.likeCount) return b.likeCount - a.likeCount;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    })
    .slice(0, count);
}

function resolveHappenedAt(album: Album, state: UserState): StatusValue<FuzzyDate> | null {
  if (album.happenedAt) return { value: album.happenedAt, status: 'known' };
  const suggested = album.suggestions?.happenedAt;
  if (!suggested) return null;
  const decision = state.decisions[album.id]?.happenedAt;
  if (decision && sameFuzzyDate(decision.value, suggested)) {
    return decision.status === 'confirmed' ? { value: suggested, status: 'confirmed' } : null;
  }
  return { value: suggested, status: 'suggested' };
}

function resolveLocation(album: Album, state: UserState): StatusValue<string> | null {
  if (album.location) return { value: album.location, status: 'known' };
  const suggested = album.suggestions?.location;
  if (!suggested) return null;
  const decision = state.decisions[album.id]?.location;
  if (decision && decision.value === suggested) {
    return decision.status === 'confirmed' ? { value: suggested, status: 'confirmed' } : null;
  }
  return { value: suggested, status: 'suggested' };
}

/** Merge one album's source facts with the user's tags and decisions. */
export function buildAlbumView(album: Album, state: UserState, tagsById?: Map<string, Tag>): AlbumView {
  const byId = tagsById ?? new Map(state.tags.map((t) => [t.id, t]));
  const tags = (state.albumTags[album.id] ?? [])
    .map((id) => byId.get(id))
    .filter((t): t is Tag => !!t);
  const applied = new Set(tags.map((t) => tagKey(t.name)));
  const tagDecisions = state.decisions[album.id]?.tags ?? {};
  const seen = new Set<string>();
  const suggestedTags = (album.suggestions?.tags ?? []).filter((name) => {
    const key = tagKey(name);
    if (!key || seen.has(key) || applied.has(key) || tagDecisions[key]) return false;
    seen.add(key);
    return true;
  });
  return {
    album,
    tags,
    suggestedTags,
    happenedAt: resolveHappenedAt(album, state),
    location: resolveLocation(album, state),
    topPhotos: pickTopPhotos(album.photos),
  };
}

export function buildAlbumViews(albums: Album[], state: UserState): AlbumView[] {
  const byId = new Map(state.tags.map((t) => [t.id, t]));
  return albums.map((a) => buildAlbumView(a, state, byId));
}

/** Number of pending suggestions on an album (tags + date + location). */
export function pendingSuggestionCount(view: AlbumView): number {
  return (
    view.suggestedTags.length +
    (view.happenedAt?.status === 'suggested' ? 1 : 0) +
    (view.location?.status === 'suggested' ? 1 : 0)
  );
}
