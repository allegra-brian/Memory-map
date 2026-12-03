import type { AlbumView } from '../domain/types';
import type { UserAction } from '../domain/userState';
import { formatFuzzyDate } from '../domain/dates';
import { SuggestionChip } from './Chips';
import { CalendarIcon, PinIcon, SparkleIcon } from './icons';

/** All pending suggestions for an album, each with Confirm / Dismiss. Renders nothing if none. */
export function PendingSuggestions({
  view,
  dispatch,
  include = ['tags', 'date', 'place'],
  groupLabel = true,
}: {
  view: AlbumView;
  dispatch: (a: UserAction) => void;
  include?: ('tags' | 'date' | 'place')[];
  /** One "Suggested" heading over the chips (true), or a small label inside each chip (false). */
  groupLabel?: boolean;
}) {
  const albumId = view.album.id;
  const date = view.happenedAt?.status === 'suggested' ? view.happenedAt.value : null;
  const place = view.location?.status === 'suggested' ? view.location.value : null;
  const tags = include.includes('tags') ? view.suggestedTags : [];
  const showDate = include.includes('date') && date;
  const showPlace = include.includes('place') && place;
  if (!tags.length && !showDate && !showPlace) return null;

  const chipLabel = !groupLabel;
  const chips = (
    <div className="flex flex-wrap gap-1.5">
      {showDate && (
        <SuggestionChip
          kind="date"
          value={formatFuzzyDate(date)}
          prefix={<CalendarIcon size={13} className="shrink-0 text-muted" />}
          onConfirm={() => dispatch({ type: 'decideHappenedAt', albumId, value: date, status: 'confirmed' })}
          onDismiss={() => dispatch({ type: 'decideHappenedAt', albumId, value: date, status: 'dismissed' })}
          showLabel={chipLabel}
        />
      )}
      {showPlace && (
        <SuggestionChip
          kind="place"
          value={place}
          prefix={<PinIcon size={13} className="shrink-0 text-muted" />}
          onConfirm={() => dispatch({ type: 'decideLocation', albumId, value: place, status: 'confirmed' })}
          onDismiss={() => dispatch({ type: 'decideLocation', albumId, value: place, status: 'dismissed' })}
          showLabel={chipLabel}
        />
      )}
      {tags.map((name) => (
        <SuggestionChip
          key={name}
          kind="tag"
          value={name}
          onConfirm={() => dispatch({ type: 'decideSuggestedTag', albumId, name, status: 'confirmed' })}
          onDismiss={() => dispatch({ type: 'decideSuggestedTag', albumId, name, status: 'dismissed' })}
          showLabel={chipLabel}
        />
      ))}
    </div>
  );
  if (!groupLabel) return chips;
  return (
    <div className="space-y-1.5">
      <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-suggest">
        <SparkleIcon size={12} /> Suggested <span className="font-normal normal-case tracking-normal text-muted">· confirm or dismiss</span>
      </p>
      {chips}
    </div>
  );
}
