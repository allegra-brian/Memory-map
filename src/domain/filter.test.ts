import { describe, expect, it } from 'vitest';
import { filterByTags, groupBySection } from './filter';
import { buildAlbumViews } from './albumView';
import { reduceUserState, starterUserState, findTagByName } from './userState';
import { makeAlbum } from './testUtils';

let state = starterUserState();
const add = (albumId: string, name: string) => {
  state = reduceUserState(state, { type: 'addTagByName', albumId, name });
};
add('xmas', 'Christmas');
add('xmas', 'Kids');
add('bday', 'Birthday');
add('bday', 'Kids');
add('trip', 'Vacation');

const albums = [
  makeAlbum('xmas'),
  makeAlbum('bday'),
  makeAlbum('trip'),
  makeAlbum('guess', { suggestions: { tags: ['Kids'] } }),
  makeAlbum('auto', { kind: 'automatic' }),
  makeAlbum('you', { kind: 'tagged' }),
];
const views = buildAlbumViews(albums, state);
const id = (name: string) => findTagByName(state, name)!.id;
const ids = (tagNames: string[]) => filterByTags(views, tagNames.map(id)).map((v) => v.album.id);

describe('filterByTags', () => {
  it('keeps everything when no tag is selected', () => {
    expect(filterByTags(views, [])).toBe(views);
  });

  it('filters by one tag', () => {
    expect(ids(['Kids'])).toEqual(['xmas', 'bday']);
    expect(ids(['Vacation'])).toEqual(['trip']);
  });

  it('requires all selected tags', () => {
    expect(ids(['Kids', 'Christmas'])).toEqual(['xmas']);
    expect(ids(['Vacation', 'Kids'])).toEqual([]);
  });

  it('ignores pending suggested tags', () => {
    expect(ids(['Kids'])).not.toContain('guess');
  });

  it('follows renames, because filters use tag ids', () => {
    const renamed = reduceUserState(state, { type: 'renameTag', tagId: id('Kids'), name: 'Children' });
    const v = buildAlbumViews(albums, renamed);
    expect(filterByTags(v, [id('Kids')]).map((x) => x.album.id)).toEqual(['xmas', 'bday']);
    expect(v[0]?.tags.map((t) => t.name)).toEqual(['Christmas', 'Children']);
  });

  it('a deleted tag no longer matches anything', () => {
    const deleted = reduceUserState(state, { type: 'deleteTag', tagId: id('Kids') });
    expect(filterByTags(buildAlbumViews(albums, deleted), [id('Kids')])).toEqual([]);
  });
});

describe('groupBySection', () => {
  it('returns the three sections in order, keeping album order', () => {
    const groups = groupBySection(views);
    expect(groups.map((g) => g.section.title)).toEqual(['Your albums', 'Automatic albums', 'Photos of you']);
    expect(groups.map((g) => g.views.map((v) => v.album.id))).toEqual([
      ['xmas', 'bday', 'trip', 'guess'],
      ['auto'],
      ['you'],
    ]);
  });
});
