import type { AlbumView } from './types';

/**
 * Album search.
 *
 * - Case-, accent- and apostrophe-insensitive ("jacks" finds "Jack's").
 * - Tolerant of partial words: each query word matches the *start* of a word
 *   ("christ" finds "Christmas", "vac" finds "Vacation"). Matching mid-word is
 *   deliberately not allowed so "elf" does not match "shelf" or "selfie".
 * - Every query word must match. Results are ranked by where they matched:
 *   album name, then description, then a single photo caption, then words
 *   spread across several of those. Within a rank, the input order (the
 *   user's chosen sort) is kept.
 */

export type MatchField = 'name' | 'description' | 'caption' | 'mixed';

const RANK: Record<MatchField, number> = { name: 0, description: 1, caption: 2, mixed: 3 };

export interface Snippet {
  field: 'description' | 'caption';
  /** Short excerpt of the matched text, with "…" where it was cut. */
  text: string;
  /** Character range within `text` to highlight. */
  highlight: [number, number];
  /** Set when field is 'caption'. */
  photoId?: string;
}

export interface SearchResult {
  view: AlbumView;
  matchedIn: MatchField;
  /** Present when the match is not (only) in the album name. */
  snippet?: Snippet;
}

const WORD_CHAR = /[\p{L}\p{N}]/u;
const APOSTROPHES = /['‘’ʼ]/u;
const COMBINING = /[̀-ͯ]/g;

interface Normalized {
  text: string;
  /** For each char of `text`, the index of the source char it came from. */
  map: number[];
}

/** Lower-case, strip accents and apostrophes, turn punctuation into spaces. */
export function normalizeWithMap(source: string): Normalized {
  let text = '';
  const map: number[] = [];
  for (let i = 0; i < source.length; i++) {
    const ch = source[i] as string;
    if (APOSTROPHES.test(ch)) continue;
    const base = ch.normalize('NFD').replace(COMBINING, '').toLowerCase();
    for (const c of base) {
      text += WORD_CHAR.test(c) ? c : ' ';
      map.push(i);
    }
  }
  return { text, map };
}

/** Split a query into distinct normalized words. */
export function parseQuery(query: string): string[] {
  const words = normalizeWithMap(query).text.split(' ').filter(Boolean);
  return [...new Set(words)];
}

/** Index in `normalized` where `term` starts a word, or -1. */
function findWordPrefix(normalized: string, term: string): number {
  let from = 0;
  for (;;) {
    const i = normalized.indexOf(term, from);
    if (i === -1) return -1;
    if (i === 0 || normalized[i - 1] === ' ') return i;
    from = i + 1;
  }
}

interface FieldText {
  source: string;
  norm: Normalized;
}

function field(source: string): FieldText {
  return { source, norm: normalizeWithMap(source) };
}

function matchesAll(f: FieldText, terms: string[]): boolean {
  return terms.every((t) => findWordPrefix(f.norm.text, t) !== -1);
}

const SNIPPET_BEFORE = 30;
const SNIPPET_AFTER = 50;

/** Excerpt around the earliest occurrence of any of `terms` in `f`. */
export function makeSnippet(
  f: FieldText,
  terms: string[],
  kind: Snippet['field'],
  photoId?: string,
): Snippet | undefined {
  let best: { at: number; len: number } | null = null;
  for (const t of terms) {
    const at = findWordPrefix(f.norm.text, t);
    if (at !== -1 && (!best || at < best.at)) best = { at, len: t.length };
  }
  if (!best) return undefined;
  const { source, norm } = f;
  const start = norm.map[best.at] ?? 0;
  const end = (norm.map[best.at + best.len - 1] ?? start) + 1;

  let from = Math.max(0, start - SNIPPET_BEFORE);
  let to = Math.min(source.length, end + SNIPPET_AFTER);
  if (from > 0) {
    const space = source.indexOf(' ', from);
    if (space !== -1 && space < start) from = space + 1;
  }
  if (to < source.length) {
    const space = source.lastIndexOf(' ', to);
    if (space > end) to = space;
  }
  const prefix = from > 0 ? '…' : '';
  const suffix = to < source.length ? '…' : '';
  const slice = source.slice(from, to);
  const lead = slice.length - slice.trimStart().length;
  const text = prefix + slice.trim() + suffix;
  const offset = prefix.length - from - lead;
  return {
    field: kind,
    text,
    highlight: [start + offset, end + offset],
    ...(photoId ? { photoId } : {}),
  };
}

function matchAlbum(view: AlbumView, terms: string[]): SearchResult | null {
  const { album } = view;
  const name = field(album.name);
  if (matchesAll(name, terms)) return { view, matchedIn: 'name' };

  const description = field(album.description);
  if (matchesAll(description, terms)) {
    return { view, matchedIn: 'description', snippet: makeSnippet(description, terms, 'description') };
  }

  const captions = album.photos.map((p) => ({ photo: p, f: field(p.caption) }));
  const single = captions.find((c) => matchesAll(c.f, terms));
  if (single) {
    return {
      view,
      matchedIn: 'caption',
      snippet: makeSnippet(single.f, terms, 'caption', single.photo.id),
    };
  }

  // Words spread across name, description and captions.
  const inField = (f: FieldText, t: string) => findWordPrefix(f.norm.text, t) !== -1;
  const covered = terms.every(
    (t) => inField(name, t) || inField(description, t) || captions.some((c) => inField(c.f, t)),
  );
  if (!covered) return null;
  const notInName = terms.filter((t) => !inField(name, t));
  const snippet = notInName.some((t) => inField(description, t))
    ? makeSnippet(description, notInName, 'description')
    : (() => {
        const c = captions.find((c) => notInName.some((t) => inField(c.f, t)));
        return c ? makeSnippet(c.f, notInName, 'caption', c.photo.id) : undefined;
      })();
  return { view, matchedIn: 'mixed', snippet };
}

/**
 * Search `views` (already sorted the way the user wants). With an empty query
 * every album is returned in the given order.
 */
export function searchAlbums(views: AlbumView[], query: string): SearchResult[] {
  const terms = parseQuery(query);
  if (terms.length === 0) return views.map((view) => ({ view, matchedIn: 'name' }));
  const results: SearchResult[] = [];
  for (const view of views) {
    const r = matchAlbum(view, terms);
    if (r) results.push(r);
  }
  // Array.prototype.sort is stable, so the incoming sort order survives within a rank.
  return results.sort((a, b) => RANK[a.matchedIn] - RANK[b.matchedIn]);
}
