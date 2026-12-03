import { useId, useState } from 'react';
import { useAppData } from '../state/AppData';
import { cleanTagName, findTagByName, MAX_TAG_NAME_LENGTH } from '../domain/userState';
import type { Tag } from '../domain/types';
import { PencilIcon, PlusIcon, TagIcon, TrashIcon } from '../components/icons';
import { ui } from '../components/ui';

/** Create, rename and delete tags, and jump to the albums carrying one. */
export function TagsScreen({ onShowTag }: { onShowTag: (tagId: string) => void }) {
  const { userState, dispatch } = useAppData();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const inputId = useId();

  const counts = new Map<string, number>();
  for (const ids of Object.values(userState.albumTags)) {
    for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  const create = () => {
    const clean = cleanTagName(name);
    if (!clean) return setError('Type a name for the new tag.');
    if (findTagByName(userState, clean)) return setError(`You already have a tag called “${clean}”.`);
    dispatch({ type: 'createTag', name: clean });
    setName('');
    setError('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Tags</h1>
        <p className="text-sm text-muted">Tags go on albums. Use them to filter your album list.</p>
      </div>

      <form
        className={`${ui.card} space-y-2 p-4`}
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
      >
        <label htmlFor={inputId} className="block text-sm font-semibold">
          New tag
        </label>
        <div className="flex gap-2">
          <input
            id={inputId}
            className={ui.input}
            value={name}
            maxLength={MAX_TAG_NAME_LENGTH}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Camping"
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            autoComplete="off"
          />
          <button type="submit" className={`${ui.btnPrimary} h-10`}>
            <PlusIcon size={16} /> Create
          </button>
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-sm text-danger" role="alert">
            {error}
          </p>
        )}
      </form>

      <section aria-labelledby="your-tags" className={`${ui.card} overflow-hidden`}>
        <h2 id="your-tags" className="border-b border-line px-4 py-3 text-base font-semibold">
          Your tags <span className="font-normal text-muted">· {userState.tags.length}</span>
        </h2>
        {userState.tags.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted">No tags yet. Create one above.</p>
        ) : (
          <ul className="divide-y divide-line">
            {userState.tags.map((tag) => (
              <TagRow key={tag.id} tag={tag} count={counts.get(tag.id) ?? 0} onShow={() => onShowTag(tag.id)} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function TagRow({ tag, count, onShow }: { tag: Tag; count: number; onShow: () => void }) {
  const { userState, dispatch } = useAppData();
  const [mode, setMode] = useState<'view' | 'rename' | 'delete'>('view');
  const [draft, setDraft] = useState(tag.name);
  const [error, setError] = useState('');
  const inputId = useId();
  const albums = `${count} ${count === 1 ? 'album' : 'albums'}`;

  const save = () => {
    const clean = cleanTagName(draft);
    if (!clean) return setError('The name can’t be empty.');
    const clash = findTagByName(userState, clean);
    if (clash && clash.id !== tag.id) return setError(`“${clean}” is already a tag.`);
    dispatch({ type: 'renameTag', tagId: tag.id, name: clean });
    setMode('view');
    setError('');
  };

  if (mode === 'rename') {
    return (
      <li className="px-4 py-3">
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setMode('view');
            }
          }}
        >
          <label htmlFor={inputId} className="sr-only">
            New name for {tag.name}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id={inputId}
              className={`${ui.input} flex-1 basis-40`}
              value={draft}
              maxLength={MAX_TAG_NAME_LENGTH}
              onChange={(e) => {
                setDraft(e.target.value);
                setError('');
              }}
              autoFocus
              aria-invalid={!!error}
            />
            <button type="submit" className={`${ui.btnPrimary} h-10`}>
              Save
            </button>
            <button type="button" className={`${ui.btnSecondary} h-10`} onClick={() => setMode('view')}>
              Cancel
            </button>
          </div>
          {error && (
            <p className="text-sm text-danger" role="alert">
              {error}
            </p>
          )}
        </form>
      </li>
    );
  }

  if (mode === 'delete') {
    return (
      <li className="flex flex-wrap items-center gap-2 bg-raised px-4 py-3" role="alertdialog" aria-label={`Delete ${tag.name}?`}>
        <p className="flex-1 basis-48 text-sm">
          Delete <strong>{tag.name}</strong>? It will be removed from {albums}. Your albums stay as they are.
        </p>
        <button
          type="button"
          className={ui.btnDanger}
          onClick={() => dispatch({ type: 'deleteTag', tagId: tag.id })}
          autoFocus
        >
          Delete
        </button>
        <button type="button" className={ui.btnSecondary} onClick={() => setMode('view')}>
          Cancel
        </button>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-2 px-4 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <TagIcon size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{tag.name}</p>
        <p className="text-[13px] text-muted">{albums}</p>
      </div>
      <button type="button" className={`${ui.link} rounded px-2 py-1 text-sm`} onClick={onShow} aria-label={`Show albums tagged ${tag.name}`}>
        Show
      </button>
      <button
        type="button"
        className={ui.iconBtn}
        onClick={() => {
          setDraft(tag.name);
          setMode('rename');
        }}
        aria-label={`Rename ${tag.name}`}
        title="Rename"
      >
        <PencilIcon size={18} />
      </button>
      <button type="button" className={ui.iconBtn} onClick={() => setMode('delete')} aria-label={`Delete ${tag.name}`} title="Delete">
        <TrashIcon size={18} />
      </button>
    </li>
  );
}
