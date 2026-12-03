import { useId, useState } from 'react';
import type { AlbumView, Tag } from '../domain/types';
import { cleanTagName, tagKey, MAX_TAG_NAME_LENGTH, type UserAction } from '../domain/userState';
import { TagChip } from './Chips';
import { PendingSuggestions } from './Suggestions';
import { PlusIcon } from './icons';
import { ui } from './ui';

/** Applied tags (removable), pending suggested tags, and an add / create box. */
export function TagEditor({
  view,
  allTags,
  dispatch,
}: {
  view: AlbumView;
  allTags: Tag[];
  dispatch: (a: UserAction) => void;
}) {
  const albumId = view.album.id;
  const [text, setText] = useState('');
  const inputId = useId();
  const applied = new Set(view.tags.map((t) => t.id));
  const query = tagKey(text);

  const available = allTags.filter((t) => !applied.has(t.id) && (!query || tagKey(t.name).includes(query)));
  const exact = allTags.find((t) => tagKey(t.name) === query);
  const canCreate = !!query && !exact;

  const add = (name: string) => {
    const clean = cleanTagName(name);
    if (!clean) return;
    dispatch({ type: 'addTagByName', albumId, name: clean });
    setText('');
  };

  return (
    <div className="space-y-3">
      {view.tags.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label="Tags on this album">
          {view.tags.map((t) => (
            <li key={t.id}>
              <TagChip name={t.name} onRemove={() => dispatch({ type: 'removeTagFromAlbum', albumId, tagId: t.id })} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">No tags yet.</p>
      )}

      <PendingSuggestions view={view} dispatch={dispatch} include={['tags']} />

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (exact && !applied.has(exact.id)) add(exact.name);
          else if (canCreate) add(text);
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Add a tag
        </label>
        <input
          id={inputId}
          className={ui.input}
          value={text}
          maxLength={MAX_TAG_NAME_LENGTH}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a tag…"
          autoComplete="off"
        />
        <button type="submit" className={ui.btnPrimary + ' h-10'} disabled={!canCreate && !(exact && !applied.has(exact.id))}>
          <PlusIcon size={16} /> {canCreate ? 'Create' : 'Add'}
        </button>
      </form>

      {available.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs text-muted">{query ? 'Matching tags' : 'Your tags'}</p>
          <ul className="flex flex-wrap gap-1.5">
            {available.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => add(t.name)}
                  className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[13px] text-ink hover:bg-hover"
                  aria-label={`Add tag ${t.name}`}
                >
                  <PlusIcon size={13} className="text-muted" /> {t.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
