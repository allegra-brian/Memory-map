import { memo } from 'react';
import type { SearchResult } from '../domain/search';
import type { UserAction } from '../domain/userState';
import { formatFuzzyDate, formatIsoDate } from '../domain/dates';
import { sectionTitle } from '../domain/filter';
import { routeHref } from '../lib/route';
import { CardMosaic } from './Mosaic';
import { TagChip } from './Chips';
import { PendingSuggestions } from './Suggestions';
import { Highlight } from './Highlight';
import { CalendarIcon, ExternalIcon, PinIcon } from './icons';
import { ui } from './ui';

export function photoCountLabel(n: number): string {
  return `${n.toLocaleString('en-US')} ${n === 1 ? 'photo' : 'photos'}`;
}

export const AlbumCard = memo(function AlbumCard({
  result,
  showSection,
  dispatch,
}: {
  result: SearchResult;
  showSection: boolean;
  dispatch: (a: UserAction) => void;
}) {
  const { view, snippet } = result;
  const { album } = view;
  const href = routeHref({ name: 'album', id: album.id });
  const titleId = `album-title-${album.id}`;
  const happened = view.happenedAt && view.happenedAt.status !== 'suggested' ? view.happenedAt.value : null;
  const place = view.location && view.location.status !== 'suggested' ? view.location.value : null;

  return (
    <article className={`${ui.card} flex w-full min-w-0 flex-col overflow-hidden`} aria-labelledby={titleId}>
      <a href={href} tabIndex={-1} aria-hidden="true" className="block">
        <CardMosaic photos={view.topPhotos} />
      </a>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div>
          {showSection && (
            <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
              {sectionTitle(album.kind)}
            </p>
          )}
          <h3 className="text-[17px] font-semibold leading-snug">
            <a href={href} id={titleId} data-album-link={album.id} className="rounded hover:underline">
              {album.name}
            </a>
          </h3>
          <p className="mt-0.5 text-[13px] text-muted">
            {photoCountLabel(album.photoCount)} · Uploaded {formatIsoDate(album.uploadedAt)}
          </p>
          {(happened || place) && (
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-muted">
              {happened && (
                <span className="inline-flex items-center gap-1">
                  <CalendarIcon size={14} />
                  <span className="sr-only">Happened </span>
                  {formatFuzzyDate(happened)}
                </span>
              )}
              {place && (
                <span className="inline-flex min-w-0 items-center gap-1">
                  <PinIcon size={14} className="shrink-0" />
                  <span className="sr-only">Location </span>
                  <span className="truncate">{place}</span>
                </span>
              )}
            </p>
          )}
        </div>

        {snippet && (
          <p className="rounded-lg bg-raised px-2.5 py-1.5 text-[13px] text-muted">
            Matched in {snippet.field}: <span className="text-ink">‘<Highlight text={snippet.text} range={snippet.highlight} />’</span>
          </p>
        )}

        {view.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {view.tags.map((t) => (
              <li key={t.id} className="max-w-full">
                <TagChip name={t.name} />
              </li>
            ))}
          </ul>
        )}

        <PendingSuggestions view={view} dispatch={dispatch} />

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
          <a
            href={album.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${ui.link} inline-flex items-center gap-1 rounded text-sm`}
            aria-label={`Open ${album.name} on Facebook (opens in a new tab)`}
          >
            Open on Facebook <ExternalIcon size={14} />
          </a>
          <a href={href} className={ui.btnSecondary} aria-label={`Details for ${album.name}`}>
            Details
          </a>
        </div>
      </div>
    </article>
  );
});
