import { useId, useMemo } from 'react';
import { useAppData } from '../state/AppData';
import { filterByTags, groupBySection } from '../domain/filter';
import { parseQuery, searchAlbums, type SearchResult } from '../domain/search';
import { SORT_OPTIONS, sortAlbums, isSortKey, type SortKey } from '../domain/sort';
import { AlbumCard } from '../components/AlbumCard';
import { CheckIcon, SearchIcon, SortIcon, TagIcon } from '../components/icons';
import { ui } from '../components/ui';
import type { UserAction } from '../domain/userState';

export interface AlbumsScreenProps {
  query: string;
  onClearQuery: () => void;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  selectedTagIds: string[];
  onSelectedTagIdsChange: (ids: string[]) => void;
}

export function AlbumsScreen({
  query,
  onClearQuery,
  sort,
  onSortChange,
  selectedTagIds,
  onSelectedTagIdsChange,
}: AlbumsScreenProps) {
  const { views, userState, dispatch } = useAppData();
  const sortId = useId();
  const searching = parseQuery(query).length > 0;

  const results = useMemo(
    () => searchAlbums(sortAlbums(filterByTags(views, selectedTagIds), sort), query),
    [views, selectedTagIds, sort, query],
  );

  const selectedTags = userState.tags.filter((t) => selectedTagIds.includes(t.id));
  const toggleTag = (id: string) =>
    onSelectedTagIdsChange(
      selectedTagIds.includes(id) ? selectedTagIds.filter((x) => x !== id) : [...selectedTagIds, id],
    );

  const count = results.length;
  const summary = searching
    ? `${count} ${count === 1 ? 'album matches' : 'albums match'} “${query.trim()}”`
    : `${count} ${count === 1 ? 'album' : 'albums'}`;
  const tagSummary = selectedTags.length ? ` tagged ${selectedTags.map((t) => t.name).join(' + ')}` : '';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <h1 className="text-2xl font-bold">Albums</h1>
        <p className="text-sm text-muted">
          <span aria-live="polite">
            {summary}
            {tagSummary}
          </span>
          {selectedTagIds.length > 0 && (
            <>
              {' · '}
              <button type="button" onClick={() => onSelectedTagIdsChange([])} className={`${ui.link} rounded`}>
                Clear filter
              </button>
            </>
          )}
        </p>
      </div>

      <div className={`${ui.card} space-y-3 p-3 sm:p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={sortId} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
            <SortIcon size={16} /> Sort
          </label>
          <select
            id={sortId}
            value={sort}
            onChange={(e) => isSortKey(e.target.value) && onSortChange(e.target.value)}
            className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-card px-2 text-sm text-ink sm:flex-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
          {searching && (
            <span className="text-xs text-muted">Best matches first, then by your sort</span>
          )}
        </div>

        <div role="group" aria-label="Filter by tag" className="flex items-start gap-2">
          <span className="mt-1.5 inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted">
            <TagIcon size={16} /> <span className="hidden sm:inline">Tags</span>
          </span>
          <ul className="-my-1 -mr-3 flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-1 pr-6 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none] sm:mr-0 sm:flex-wrap sm:overflow-visible sm:pr-0 sm:[mask-image:none]">
            {userState.tags.map((t) => {
              const on = selectedTagIds.includes(t.id);
              return (
                <li key={t.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleTag(t.id)}
                    className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[13px] font-medium transition-colors ${
                      on
                        ? 'border-accent bg-accent text-accent-ink hover:bg-accent-hover'
                        : 'border-line bg-card text-ink hover:bg-hover'
                    }`}
                  >
                    {on && <CheckIcon size={14} />}
                    {t.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {count === 0 ? (
        <EmptyState
          searching={searching}
          filtering={selectedTagIds.length > 0}
          onClearQuery={onClearQuery}
          onClearTags={() => onSelectedTagIdsChange([])}
        />
      ) : searching ? (
        <section aria-labelledby="results-heading">
          <h2 id="results-heading" className="mb-3 text-lg font-semibold">
            Search results
          </h2>
          <CardGrid results={results} showSection dispatch={dispatch} />
        </section>
      ) : (
        groupBySection(results.map((r) => r.view)).map(({ section, views: sectionViews }) =>
          sectionViews.length === 0 ? null : (
            <section key={section.kind} aria-labelledby={`section-${section.kind}`}>
              <div className="mb-3">
                <h2 id={`section-${section.kind}`} className="text-lg font-semibold">
                  {section.title} <span className="font-normal text-muted">· {sectionViews.length}</span>
                </h2>
                <p className="text-sm text-muted">{section.description}</p>
              </div>
              <CardGrid
                results={sectionViews.map((view) => ({ view, matchedIn: 'name' as const }))}
                showSection={false}
                dispatch={dispatch}
              />
            </section>
          ),
        )
      )}
    </div>
  );
}

function CardGrid({
  results,
  showSection,
  dispatch,
}: {
  results: SearchResult[];
  showSection: boolean;
  dispatch: (a: UserAction) => void;
}) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {results.map((r) => (
        <li key={r.view.album.id} className="flex">
          <AlbumCard result={r} showSection={showSection} dispatch={dispatch} />
        </li>
      ))}
    </ul>
  );
}

function EmptyState({
  searching,
  filtering,
  onClearQuery,
  onClearTags,
}: {
  searching: boolean;
  filtering: boolean;
  onClearQuery: () => void;
  onClearTags: () => void;
}) {
  return (
    <div className={`${ui.card} flex flex-col items-center gap-3 px-6 py-12 text-center`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
        <SearchIcon />
      </span>
      <p className="text-lg font-semibold">No albums found</p>
      <p className="max-w-sm text-sm text-muted">
        {searching
          ? 'Try a shorter word, or the start of a word. Search looks at album names, descriptions and photo captions.'
          : 'No album has all of the selected tags.'}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {searching && (
          <button type="button" className={ui.btnSecondary} onClick={onClearQuery}>
            Clear search
          </button>
        )}
        {filtering && (
          <button type="button" className={ui.btnSecondary} onClick={onClearTags}>
            Clear tag filter
          </button>
        )}
      </div>
    </div>
  );
}
