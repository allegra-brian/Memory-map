import { describe, expect, it } from 'vitest';
import { normalizeWithMap, parseQuery, searchAlbums } from './search';
import { buildAlbumViews } from './albumView';
import { sortAlbums } from './sort';
import { buildSampleAlbums } from '../data/sample/sampleAlbums';
import { sampleUserState } from '../data/sample/sampleUserState';
import { makePhoto, makeView } from './testUtils';

const views = [
  makeView('caption', {
    name: 'Christmas 2012',
    description: 'Two kids, one tree.',
    photos: [makePhoto('c1', 'Cookies for Santa'), makePhoto('c2', 'Our Elf on the Shelf arrived! Emma named him Pip')],
  }),
  makeView('desc', { name: 'Christmas 2017', description: 'Lots of snow, and the Elf on the Shelf hid in the tree.' }),
  makeView('name', { name: 'Elf on the Shelf 2013', description: 'Pip returns!' }),
  makeView('none', { name: 'Beach Week', description: 'Bookshelf and selfies only', photos: [makePhoto('n1', 'herself')] }),
];

describe('parseQuery', () => {
  it('lower-cases, strips accents and apostrophes, splits on punctuation, dedupes', () => {
    expect(parseQuery("  Jack's  CAFÉ, café-trip ")).toEqual(['jacks', 'cafe', 'trip']);
    expect(parseQuery('   ')).toEqual([]);
  });

  it('keeps a map back to the source text', () => {
    const n = normalizeWithMap("Jack's Café");
    expect(n.text).toBe('jacks cafe');
    expect(n.map[4]).toBe(5); // "s" came from index 5 (after the apostrophe)
  });
});

describe('searchAlbums ranking', () => {
  it('ranks name matches, then description, then caption', () => {
    const ids = searchAlbums(views, 'elf').map((r) => r.view.album.id);
    expect(ids).toEqual(['name', 'desc', 'caption']);
  });

  it('reports where each result matched', () => {
    const byId = Object.fromEntries(searchAlbums(views, 'ELF').map((r) => [r.view.album.id, r.matchedIn]));
    expect(byId).toEqual({ name: 'name', desc: 'description', caption: 'caption' });
  });

  it('matches word prefixes but not the middle of words', () => {
    expect(searchAlbums(views, 'christ').map((r) => r.view.album.id)).toEqual(['caption', 'desc']);
    // "shelf", "selfies", "herself" and "bookshelf" must not match "elf".
    expect(searchAlbums(views, 'elf').some((r) => r.view.album.id === 'none')).toBe(false);
  });

  it('is case-insensitive and ignores apostrophes and accents', () => {
    const v = [makeView('a', { name: "Jack's Café Trip" })];
    expect(searchAlbums(v, 'JACKS cafe')).toHaveLength(1);
    expect(searchAlbums(v, 'jack')).toHaveLength(1);
  });

  it('requires every word to match', () => {
    expect(searchAlbums(views, 'elf 2013').map((r) => r.view.album.id)).toEqual(['name']);
    expect(searchAlbums(views, 'elf zebra')).toEqual([]);
  });

  it('matches words spread across name and captions, ranked last', () => {
    const results = searchAlbums(views, '2012 pip');
    expect(results.map((r) => [r.view.album.id, r.matchedIn])).toEqual([['caption', 'mixed']]);
    expect(results[0]?.snippet?.field).toBe('caption');
  });

  it('keeps the incoming order within a rank', () => {
    const a = makeView('a', { name: 'Trip one' });
    const b = makeView('b', { name: 'Trip two' });
    expect(searchAlbums([b, a], 'trip').map((r) => r.view.album.id)).toEqual(['b', 'a']);
    expect(searchAlbums([a, b], 'trip').map((r) => r.view.album.id)).toEqual(['a', 'b']);
  });

  it('returns everything, unchanged, for an empty query', () => {
    expect(searchAlbums(views, ' ').map((r) => r.view.album.id)).toEqual(views.map((v) => v.album.id));
  });
});

describe('search snippets', () => {
  it('has no snippet for name matches', () => {
    expect(searchAlbums(views, 'elf')[0]?.snippet).toBeUndefined();
  });

  it('shows the matching caption with the match highlighted', () => {
    const r = searchAlbums(views, 'elf').find((x) => x.view.album.id === 'caption');
    expect(r?.snippet?.field).toBe('caption');
    expect(r?.snippet?.photoId).toBe('c2');
    const s = r!.snippet!;
    expect(s.text).toBe('Our Elf on the Shelf arrived! Emma named him Pip');
    expect(s.text.slice(s.highlight[0], s.highlight[1])).toBe('Elf');
  });

  it('trims long text around the match with ellipses', () => {
    const long =
      'We started the morning with pancakes and coffee and a long walk around the neighborhood before ' +
      'the kids found the elf hiding in the mailbox, which was hilarious, and then we went sledding all afternoon ' +
      'until everyone was frozen solid and needed cocoa.';
    const [r] = searchAlbums([makeView('l', { name: 'Winter', description: long })], 'elf');
    const s = r!.snippet!;
    expect(s.field).toBe('description');
    expect(s.text.startsWith('…')).toBe(true);
    expect(s.text.endsWith('…')).toBe(true);
    expect(s.text.length).toBeLessThan(110);
    expect(s.text.slice(s.highlight[0], s.highlight[1])).toBe('elf');
  });

  it('highlights correctly when the text has accents and apostrophes', () => {
    const [r] = searchAlbums([makeView('x', { name: 'X', description: "Dana's café: Pip's élf hat" })], 'elf');
    const s = r!.snippet!;
    expect(s.text.slice(s.highlight[0], s.highlight[1])).toBe('élf');
  });
});

describe('search over the sample data', () => {
  const sample = sortAlbums(buildAlbumViews(buildSampleAlbums(), sampleUserState()), 'name-asc');

  it('finds Elf on the Shelf albums first, then caption-only Christmas albums', () => {
    const results = searchAlbums(sample, 'elf');
    const names = results.map((r) => r.view.album.name);
    const firstNonName = results.findIndex((r) => r.matchedIn !== 'name');
    expect(firstNonName).toBeGreaterThan(2);
    expect(names.slice(0, firstNonName).every((n) => n.startsWith('Elf on the Shelf'))).toBe(true);
    const captionOnly = results.filter((r) => r.matchedIn === 'caption').map((r) => r.view.album.name);
    expect(captionOnly).toEqual(expect.arrayContaining(['Christmas 2012', 'Christmas 2015', 'Christmas 2020']));
  });

  it('finds the Mexico trip by partial word', () => {
    expect(searchAlbums(sample, 'mexi')[0]?.view.album.name).toBe('Mexico Trip 2020');
  });
});
