import type { AlbumDecisions, DecisionStatus, FuzzyDate, Tag, UserState } from './types';

/**
 * Pure state transitions for everything the user edits. The UI dispatches
 * these actions; a UserStore persists the resulting state. Invalid actions
 * (empty or duplicate names, unknown ids) return the state unchanged.
 */

export const STARTER_TAG_NAMES = [
  'Christmas',
  'Birthday',
  'Vacation',
  'Holidays',
  'Kids',
  'School',
  'Sports',
  'Wedding',
  'Pets',
  'Family',
] as const;

export const MAX_TAG_NAME_LENGTH = 40;

export type UserAction =
  | { type: 'createTag'; name: string }
  | { type: 'renameTag'; tagId: string; name: string }
  | { type: 'deleteTag'; tagId: string }
  | { type: 'addTagToAlbum'; albumId: string; tagId: string }
  | { type: 'addTagByName'; albumId: string; name: string }
  | { type: 'removeTagFromAlbum'; albumId: string; tagId: string }
  | { type: 'decideSuggestedTag'; albumId: string; name: string; status: DecisionStatus }
  | { type: 'decideHappenedAt'; albumId: string; value: FuzzyDate; status: DecisionStatus }
  | { type: 'decideLocation'; albumId: string; value: string; status: DecisionStatus };

export function emptyUserState(): UserState {
  return { version: 1, tags: [], albumTags: {}, decisions: {} };
}

export function starterUserState(): UserState {
  let state = emptyUserState();
  for (const name of STARTER_TAG_NAMES) state = createTag(state, name);
  return state;
}

export function cleanTagName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, MAX_TAG_NAME_LENGTH);
}

export function tagKey(name: string): string {
  return cleanTagName(name).toLocaleLowerCase();
}

export function findTagByName(state: UserState, name: string): Tag | undefined {
  const key = tagKey(name);
  return state.tags.find((t) => tagKey(t.name) === key);
}

function slug(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'tag'
  );
}

function newTagId(state: UserState, name: string): string {
  const base = `tag-${slug(name)}`;
  const ids = new Set(state.tags.map((t) => t.id));
  if (!ids.has(base)) return base;
  let n = 2;
  while (ids.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

function createTag(state: UserState, rawName: string): UserState {
  const name = cleanTagName(rawName);
  if (!name || findTagByName(state, name)) return state;
  return { ...state, tags: [...state.tags, { id: newTagId(state, name), name }] };
}

function renameTag(state: UserState, tagId: string, rawName: string): UserState {
  const name = cleanTagName(rawName);
  const tag = state.tags.find((t) => t.id === tagId);
  if (!tag || !name || tag.name === name) return state;
  const clash = findTagByName(state, name);
  if (clash && clash.id !== tagId) return state;
  return { ...state, tags: state.tags.map((t) => (t.id === tagId ? { ...t, name } : t)) };
}

function deleteTag(state: UserState, tagId: string): UserState {
  if (!state.tags.some((t) => t.id === tagId)) return state;
  const albumTags: Record<string, string[]> = {};
  for (const [albumId, ids] of Object.entries(state.albumTags)) {
    const kept = ids.filter((id) => id !== tagId);
    if (kept.length) albumTags[albumId] = kept;
  }
  return { ...state, tags: state.tags.filter((t) => t.id !== tagId), albumTags };
}

function addTagToAlbum(state: UserState, albumId: string, tagId: string): UserState {
  if (!state.tags.some((t) => t.id === tagId)) return state;
  const current = state.albumTags[albumId] ?? [];
  if (current.includes(tagId)) return state;
  return { ...state, albumTags: { ...state.albumTags, [albumId]: [...current, tagId] } };
}

function addTagByName(state: UserState, albumId: string, name: string): UserState {
  const withTag = createTag(state, name);
  const tag = findTagByName(withTag, name);
  return tag ? addTagToAlbum(withTag, albumId, tag.id) : state;
}

function removeTagFromAlbum(state: UserState, albumId: string, tagId: string): UserState {
  const current = state.albumTags[albumId];
  if (!current?.includes(tagId)) return state;
  const kept = current.filter((id) => id !== tagId);
  const albumTags = { ...state.albumTags };
  if (kept.length) albumTags[albumId] = kept;
  else delete albumTags[albumId];
  return { ...state, albumTags };
}

function withDecisions(
  state: UserState,
  albumId: string,
  update: (d: AlbumDecisions) => AlbumDecisions,
): UserState {
  return {
    ...state,
    decisions: { ...state.decisions, [albumId]: update(state.decisions[albumId] ?? {}) },
  };
}

function decideSuggestedTag(
  state: UserState,
  albumId: string,
  name: string,
  status: DecisionStatus,
): UserState {
  const key = tagKey(name);
  if (!key) return state;
  let next = withDecisions(state, albumId, (d) => ({ ...d, tags: { ...d.tags, [key]: status } }));
  if (status === 'confirmed') next = addTagByName(next, albumId, name);
  return next;
}

export function reduceUserState(state: UserState, action: UserAction): UserState {
  switch (action.type) {
    case 'createTag':
      return createTag(state, action.name);
    case 'renameTag':
      return renameTag(state, action.tagId, action.name);
    case 'deleteTag':
      return deleteTag(state, action.tagId);
    case 'addTagToAlbum':
      return addTagToAlbum(state, action.albumId, action.tagId);
    case 'addTagByName':
      return addTagByName(state, action.albumId, action.name);
    case 'removeTagFromAlbum':
      return removeTagFromAlbum(state, action.albumId, action.tagId);
    case 'decideSuggestedTag':
      return decideSuggestedTag(state, action.albumId, action.name, action.status);
    case 'decideHappenedAt':
      return withDecisions(state, action.albumId, (d) => ({
        ...d,
        happenedAt: { status: action.status, value: action.value },
      }));
    case 'decideLocation':
      return withDecisions(state, action.albumId, (d) => ({
        ...d,
        location: { status: action.status, value: action.value },
      }));
  }
}

/**
 * Accepts anything read back from storage and returns a valid UserState, or
 * null if it is not recognisable (callers then fall back to a default).
 */
export function parseUserState(raw: unknown): UserState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<UserState>;
  if (r.version !== 1 || !Array.isArray(r.tags)) return null;
  const tags = r.tags.filter(
    (t): t is Tag => !!t && typeof t.id === 'string' && typeof t.name === 'string',
  );
  const tagIds = new Set(tags.map((t) => t.id));
  const albumTags: Record<string, string[]> = {};
  if (r.albumTags && typeof r.albumTags === 'object') {
    for (const [albumId, ids] of Object.entries(r.albumTags)) {
      if (!Array.isArray(ids)) continue;
      const kept = ids.filter((id): id is string => typeof id === 'string' && tagIds.has(id));
      if (kept.length) albumTags[albumId] = kept;
    }
  }
  const decisions = r.decisions && typeof r.decisions === 'object' ? r.decisions : {};
  return { version: 1, tags, albumTags, decisions };
}
