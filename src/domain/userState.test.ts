import { describe, expect, it } from 'vitest';
import {
  STARTER_TAG_NAMES,
  emptyUserState,
  findTagByName,
  parseUserState,
  reduceUserState,
  starterUserState,
  type UserAction,
} from './userState';
import { buildAlbumView, pickTopPhotos } from './albumView';
import { makeAlbum, makePhoto } from './testUtils';
import type { UserState } from './types';

const run = (state: UserState, ...actions: UserAction[]) => actions.reduce(reduceUserState, state);

describe('tags', () => {
  it('starts with the ten starter tags', () => {
    expect(starterUserState().tags.map((t) => t.name)).toEqual([...STARTER_TAG_NAMES]);
  });

  it('creates, trims and rejects empty or duplicate names (case-insensitive)', () => {
    const s = run(emptyUserState(), { type: 'createTag', name: '  Road   Trips ' }, { type: 'createTag', name: 'road trips' }, { type: 'createTag', name: '   ' });
    expect(s.tags).toEqual([{ id: 'tag-road-trips', name: 'Road Trips' }]);
  });

  it('renames, but not onto another tag’s name', () => {
    let s = starterUserState();
    const kids = findTagByName(s, 'Kids')!;
    s = run(s, { type: 'renameTag', tagId: kids.id, name: 'Family' });
    expect(findTagByName(s, 'Kids')).toBeDefined();
    s = run(s, { type: 'renameTag', tagId: kids.id, name: 'Children' });
    expect(findTagByName(s, 'Children')?.id).toBe(kids.id);
  });

  it('deleting a tag removes it from albums', () => {
    let s = run(starterUserState(), { type: 'addTagByName', albumId: 'a', name: 'Pets' });
    const pets = findTagByName(s, 'Pets')!;
    expect(s.albumTags.a).toEqual([pets.id]);
    s = run(s, { type: 'deleteTag', tagId: pets.id });
    expect(s.albumTags.a).toBeUndefined();
    expect(findTagByName(s, 'Pets')).toBeUndefined();
  });

  it('adds by name (creating the tag if needed) and removes', () => {
    let s = run(starterUserState(), { type: 'addTagByName', albumId: 'a', name: 'camping' }, { type: 'addTagByName', albumId: 'a', name: 'Camping' });
    const camping = findTagByName(s, 'Camping')!;
    expect(s.albumTags.a).toEqual([camping.id]);
    s = run(s, { type: 'removeTagFromAlbum', albumId: 'a', tagId: camping.id });
    expect(s.albumTags.a).toBeUndefined();
  });
});

describe('suggestions', () => {
  const album = makeAlbum('a', {
    suggestions: { tags: ['Christmas', 'Snow Day'], happenedAt: { year: 2011, month: 7 }, location: 'Lake Geneva' },
  });

  it('shows pending suggestions', () => {
    const v = buildAlbumView(album, starterUserState());
    expect(v.suggestedTags).toEqual(['Christmas', 'Snow Day']);
    expect(v.happenedAt).toEqual({ value: { year: 2011, month: 7 }, status: 'suggested' });
    expect(v.location).toEqual({ value: 'Lake Geneva', status: 'suggested' });
  });

  it('confirming applies the value; dismissing hides it', () => {
    const s = run(
      starterUserState(),
      { type: 'decideSuggestedTag', albumId: 'a', name: 'Snow Day', status: 'confirmed' },
      { type: 'decideSuggestedTag', albumId: 'a', name: 'christmas', status: 'dismissed' },
      { type: 'decideHappenedAt', albumId: 'a', value: { year: 2011, month: 7 }, status: 'confirmed' },
      { type: 'decideLocation', albumId: 'a', value: 'Lake Geneva', status: 'dismissed' },
    );
    const v = buildAlbumView(album, s);
    expect(v.tags.map((t) => t.name)).toEqual(['Snow Day']);
    expect(v.suggestedTags).toEqual([]);
    expect(v.happenedAt?.status).toBe('confirmed');
    expect(v.location).toBeNull();
  });

  it('a confirmed tag the user later removes is not suggested again', () => {
    let s = run(starterUserState(), { type: 'decideSuggestedTag', albumId: 'a', name: 'Christmas', status: 'confirmed' });
    s = run(s, { type: 'removeTagFromAlbum', albumId: 'a', tagId: findTagByName(s, 'Christmas')!.id });
    expect(buildAlbumView(album, s).suggestedTags).toEqual(['Snow Day']);
  });

  it('a decision about an old guess does not hide a new, different guess', () => {
    const s = run(starterUserState(), { type: 'decideLocation', albumId: 'a', value: 'Somewhere else', status: 'dismissed' });
    expect(buildAlbumView(album, s).location?.status).toBe('suggested');
  });

  it('source-provided values are "known" and win over suggestions', () => {
    const v = buildAlbumView(makeAlbum('k', { location: 'Home', suggestions: { location: 'Guess' } }), emptyUserState());
    expect(v.location).toEqual({ value: 'Home', status: 'known' });
  });
});

describe('pickTopPhotos', () => {
  it('picks up to five by likes + comments', () => {
    const photos = [
      makePhoto('p1', '', 1, 0),
      makePhoto('p2', '', 10, 5),
      makePhoto('p3', '', 3, 30),
      makePhoto('p4', '', 0, 0),
      makePhoto('p5', '', 8, 8),
      makePhoto('p6', '', 2, 2),
      makePhoto('p7', '', 15, 0),
    ];
    expect(pickTopPhotos(photos).map((p) => p.id)).toEqual(['p3', 'p5', 'p7', 'p2', 'p6']) // p7 beats p2 on likes in a tie;
  });
});

describe('parseUserState', () => {
  it('rejects junk and drops dangling tag references', () => {
    expect(parseUserState(null)).toBeNull();
    expect(parseUserState({ version: 2 })).toBeNull();
    const parsed = parseUserState({
      version: 1,
      tags: [{ id: 't1', name: 'One' }, { bad: true }],
      albumTags: { a: ['t1', 'gone'], b: ['gone'] },
      decisions: {},
    });
    expect(parsed).toEqual({ version: 1, tags: [{ id: 't1', name: 'One' }], albumTags: { a: ['t1'] }, decisions: {} });
  });
});
