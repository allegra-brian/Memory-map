import type { ReactNode } from 'react';
import { CheckIcon, CloseIcon, SparkleIcon } from './icons';

export function TagChip({ name, onRemove }: { name: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-accent-soft py-0.5 pl-2.5 pr-2.5 text-[13px] font-medium text-accent-soft-ink has-[button]:pr-1">
      <span className="truncate">{name}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-hover"
          aria-label={`Remove tag ${name}`}
        >
          <CloseIcon size={14} />
        </button>
      )}
    </span>
  );
}

/**
 * A guessed value awaiting a decision: dashed outline, a "suggested" label,
 * and one-tap Confirm / Dismiss buttons.
 */
export function SuggestionChip({
  kind,
  value,
  onConfirm,
  onDismiss,
  prefix,
  showLabel = true,
}: {
  /** e.g. "tag", "date", "place" (used in labels for screen readers). */
  kind: string;
  value: string;
  prefix?: ReactNode;
  /** Show the small "suggested" word inside the chip (off when a group label says it already). */
  showLabel?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  return (
    <span
      role="group"
      aria-label={`Suggested ${kind}: ${value}`}
      className="suggested inline-flex max-w-full items-center gap-1 rounded-full py-0.5 pl-2 pr-0.5 text-[13px] text-ink"
    >
      <SparkleIcon size={13} className="shrink-0 text-suggest" />
      {prefix}
      <span className="truncate font-medium">{value}</span>
      {showLabel && (
        <span className="ml-0.5 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-suggest">
          suggested
        </span>
      )}
      <button
        type="button"
        onClick={onConfirm}
        className="ml-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-accent hover:bg-accent-soft"
        aria-label={`Confirm suggested ${kind} ${value}`}
        title="Confirm"
      >
        <CheckIcon size={16} />
      </button>
      <button
        type="button"
        onClick={onDismiss}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-hover hover:text-ink"
        aria-label={`Dismiss suggested ${kind} ${value}`}
        title="Dismiss"
      >
        <CloseIcon size={15} />
      </button>
    </span>
  );
}
