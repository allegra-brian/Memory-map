import { fuzzyDateSortKey, isoSortKey } from './dates';
import type { AlbumView } from './types';

export type SortKey =
  | 'name-asc'
  | 'name-desc'
  | 'uploaded-desc'
  | 'uploaded-asc'
  | 'happened-desc'
  | 'happened-asc';

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'name-asc', label: 'Name, A–Z' },
  { key: 'name-desc', label: 'Name, Z–A' },
  { key: 'uploaded-desc', label: 'Date uploaded, newest' },
  { key: 'uploaded-asc', label: 'Date uploaded, oldest' },
  { key: 'happened-desc', label: 'Date it happened, newest' },
  { key: 'happened-asc', label: 'Date it happened, oldest' },
];

export const DEFAULT_SORT: SortKey = 'happened-desc';

export function isSortKey(value: unknown): value is SortKey {
  return SORT_OPTIONS.some((o) => o.key === value);
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

function byName(a: AlbumView, b: AlbumView): number {
  return collator.compare(a.album.name, b.album.name) || (a.album.id < b.album.id ? -1 : a.album.id > b.album.id ? 1 : 0);
}

/**
 * "Date it happened" uses the known or confirmed date, falling back to a
 * pending suggestion (a guess is still the best ordering hint we have).
 * Albums with no date at all always go last, whichever direction.
 */
function happenedKey(view: AlbumView): number | null {
  return view.happenedAt ? fuzzyDateSortKey(view.happenedAt.value) : null;
}

function compareNullable(a: number | null, b: number | null, dir: 1 | -1): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return (a - b) * dir;
}

export function compareAlbums(sort: SortKey): (a: AlbumView, b: AlbumView) => number {
  switch (sort) {
    case 'name-asc':
      return byName;
    case 'name-desc':
      return (a, b) => byName(b, a);
    case 'uploaded-desc':
    case 'uploaded-asc': {
      const dir = sort === 'uploaded-asc' ? 1 : -1;
      return (a, b) =>
        (isoSortKey(a.album.uploadedAt) - isoSortKey(b.album.uploadedAt)) * dir || byName(a, b);
    }
    case 'happened-desc':
    case 'happened-asc': {
      const dir = sort === 'happened-asc' ? 1 : -1;
      return (a, b) => compareNullable(happenedKey(a), happenedKey(b), dir) || byName(a, b);
    }
  }
}

/** Returns a new, sorted array. */
export function sortAlbums(views: AlbumView[], sort: SortKey): AlbumView[] {
  return [...views].sort(compareAlbums(sort));
}
