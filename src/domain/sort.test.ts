import { describe, expect, it } from 'vitest';
import { sortAlbums, SORT_OPTIONS, isSortKey } from './sort';
import { makeView } from './testUtils';

const views = [
  makeView('b', { name: 'Beach Week 2014', uploadedAt: '2014-07-20T00:00:00Z', happenedAt: { year: 2014, month: 7 } }),
  makeView('a', { name: 'apple picking', uploadedAt: '2019-10-01T00:00:00Z', happenedAt: { year: 2019, month: 9, day: 28 } }),
  makeView('c', { name: 'Christmas 2009', uploadedAt: '2009-12-28T00:00:00Z', happenedAt: { year: 2009, month: 12, day: 25 } }),
  makeView('m', { name: 'Misc 2011', uploadedAt: '2011-11-03T00:00:00Z' }),
  makeView('c10', { name: 'Christmas 2010', uploadedAt: '2008-01-01T00:00:00Z', happenedAt: { year: 2010 } }),
];
const ids = (key: Parameters<typeof sortAlbums>[1]) => sortAlbums(views, key).map((v) => v.album.id);

describe('sortAlbums', () => {
  it('A–Z ignores case and orders numbers naturally', () => {
    expect(ids('name-asc')).toEqual(['a', 'b', 'c', 'c10', 'm']);
  });

  it('Z–A is the reverse', () => {
    expect(ids('name-desc')).toEqual(['m', 'c10', 'c', 'b', 'a']);
  });

  it('date uploaded, newest and oldest first', () => {
    expect(ids('uploaded-desc')).toEqual(['a', 'b', 'm', 'c', 'c10']);
    expect(ids('uploaded-asc')).toEqual(['c10', 'c', 'm', 'b', 'a']);
  });

  it('date it happened, with undated albums last in both directions', () => {
    expect(ids('happened-desc')).toEqual(['a', 'b', 'c10', 'c', 'm']);
    expect(ids('happened-asc')).toEqual(['c', 'c10', 'b', 'a', 'm']);
  });

  it('uses a pending suggested date when no date is known', () => {
    const guessed = makeView('g', { name: 'Guess', suggestions: { happenedAt: { year: 2012, month: 1 } } });
    expect(guessed.happenedAt?.status).toBe('suggested');
    const order = sortAlbums([...views, guessed], 'happened-asc').map((v) => v.album.id);
    expect(order).toEqual(['c', 'c10', 'g', 'b', 'a', 'm']);
  });

  it('breaks ties by name and does not mutate the input', () => {
    const x = makeView('x', { name: 'Zed', uploadedAt: '2020-01-01T00:00:00Z' });
    const y = makeView('y', { name: 'Alpha', uploadedAt: '2020-01-01T00:00:00Z' });
    const input = [x, y];
    expect(sortAlbums(input, 'uploaded-desc').map((v) => v.album.id)).toEqual(['y', 'x']);
    expect(input.map((v) => v.album.id)).toEqual(['x', 'y']);
  });

  it('exposes six labelled options', () => {
    expect(SORT_OPTIONS).toHaveLength(6);
    expect(SORT_OPTIONS.every((o) => isSortKey(o.key))).toBe(true);
    expect(isSortKey('bogus')).toBe(false);
  });
});
