import type { AlbumKind, AlbumView } from './types';

/**
 * Keep albums that carry ALL of the selected tags (each extra tag narrows the
 * list). Only applied tags count, not pending suggestions. An empty selection
 * keeps everything.
 */
export function filterByTags(views: AlbumView[], tagIds: readonly string[]): AlbumView[] {
  if (tagIds.length === 0) return views;
  return views.filter((v) => tagIds.every((id) => v.tags.some((t) => t.id === id)));
}

export interface AlbumSection {
  kind: AlbumKind;
  title: string;
  description: string;
}

/** The three list sections, in display order. */
export const ALBUM_SECTIONS: AlbumSection[] = [
  { kind: 'user', title: 'Your albums', description: 'Albums you created' },
  {
    kind: 'automatic',
    title: 'Automatic albums',
    description: 'Made for you: timeline photos, mobile uploads, profile and cover pictures',
  },
  { kind: 'tagged', title: 'Photos of you', description: 'Photos friends posted and tagged you in' },
];

export function sectionTitle(kind: AlbumKind): string {
  return ALBUM_SECTIONS.find((s) => s.kind === kind)?.title ?? '';
}

/** Split an (already sorted) list into the three sections, keeping order. */
export function groupBySection(views: AlbumView[]): { section: AlbumSection; views: AlbumView[] }[] {
  return ALBUM_SECTIONS.map((section) => ({
    section,
    views: views.filter((v) => v.album.kind === section.kind),
  }));
}
