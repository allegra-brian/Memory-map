import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { AlbumView, Tag } from '../domain/types';
import type { UserAction } from '../domain/userState';
import { formatFuzzyDate, formatIsoDate } from '../domain/dates';
import { sectionTitle } from '../domain/filter';
import { DetailPreviews } from './Mosaic';
import { TagEditor } from './TagEditor';
import { PendingSuggestions } from './Suggestions';
import { photoCountLabel } from './AlbumCard';
import { CloseIcon, ExternalIcon } from './icons';
import { ui } from './ui';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Side panel (full screen on phones) showing one album. Modal: traps focus, Esc closes. */
export function AlbumDetail({
  view,
  allTags,
  dispatch,
  onClose,
}: {
  /** null when the album id in the URL does not exist. */
  view: AlbumView | null;
  allTags: Tag[];
  dispatch: (a: UserAction) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !panelRef.current) return;
    const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const album = view?.album;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-scrim" aria-hidden="true" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-detail-title"
        className="relative flex h-full w-full max-w-2xl flex-col overflow-hidden bg-card shadow-pop md:rounded-l-2xl"
      >
        <header className="flex items-start gap-3 border-b border-line px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            {album && (
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{sectionTitle(album.kind)}</p>
            )}
            <h2 id="album-detail-title" className="text-xl font-bold leading-tight">
              {album?.name ?? 'Album not found'}
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className={ui.iconBtn} aria-label="Close album details">
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {!view || !album ? (
            <p className="text-muted">This album could not be found. It may have been removed.</p>
          ) : (
            <div className="space-y-6">
              <DetailPreviews photos={view.topPhotos} albumName={album.name} />

              {album.description && <p className="text-[15px] leading-relaxed">{album.description}</p>}


              <section aria-labelledby="details-heading">
                <h3 id="details-heading" className="mb-2 text-base font-semibold">
                  Details
                </h3>
                <dl className="divide-y divide-line rounded-lg border border-line">
                  <Fact label="Photos">{photoCountLabel(album.photoCount)}</Fact>
                  <Fact label="Uploaded">{formatIsoDate(album.uploadedAt)}</Fact>
                  <Fact label="Happened">
                    {view.happenedAt?.status === 'suggested' ? (
                      <PendingSuggestions view={view} dispatch={dispatch} include={['date']} groupLabel={false} />
                    ) : view.happenedAt ? (
                      formatFuzzyDate(view.happenedAt.value)
                    ) : (
                      <span className="text-muted">Unknown</span>
                    )}
                  </Fact>
                  <Fact label="Location">
                    {view.location?.status === 'suggested' ? (
                      <PendingSuggestions view={view} dispatch={dispatch} include={['place']} groupLabel={false} />
                    ) : view.location ? (
                      view.location.value
                    ) : (
                      <span className="text-muted">Not set</span>
                    )}
                  </Fact>
                </dl>
              </section>

              <section aria-labelledby="tags-heading">
                <h3 id="tags-heading" className="mb-2 text-base font-semibold">
                  Tags
                </h3>
                <TagEditor view={view} allTags={allTags} dispatch={dispatch} />
              </section>
            </div>
          )}
        </div>

        {album && (
          <footer className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-6">
            <p className="hidden text-sm text-muted sm:block">See every photo in this album on Facebook.</p>
            <a
              href={album.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${ui.btnPrimary} h-10 w-full sm:w-auto`}
              aria-label={`Open ${album.name} on Facebook (opens in a new tab)`}
            >
              Open on Facebook <ExternalIcon size={16} />
            </a>
          </footer>
        )}
      </div>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-4">
      <dt className="w-24 shrink-0 text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-[15px]">{children}</dd>
    </div>
  );
}
