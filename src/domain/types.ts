/**
 * Core domain types for Memory Map.
 *
 * These describe *source facts* (what an album source such as the sample data,
 * or later the Facebook Graph API, tells us) separately from *user state*
 * (tags and confirmations the user makes in this app, persisted by a
 * UserStore). Screens never read either directly: they read `AlbumView`
 * objects produced by `buildAlbumViews` in `./albumView.ts`.
 */

/** Which of the three list sections an album belongs to. */
export type AlbumKind =
  /** Albums the user created ("Your albums"). */
  | 'user'
  /** Albums the service creates automatically (Timeline Photos, Mobile Uploads, ...). */
  | 'automatic'
  /** Photos other people posted and tagged the user in, shown as one pseudo-album. */
  | 'tagged';

/**
 * A calendar date that may be only partly known ("2011", "Jun 2011",
 * "Jun 14, 2011"). Months are 1-12.
 */
export interface FuzzyDate {
  year: number;
  month?: number;
  day?: number;
}

export interface Photo {
  id: string;
  albumId: string;
  caption: string;
  likeCount: number;
  commentCount: number;
  /** URL the UI can put straight into `<img src>`. Sample data uses local SVG data URIs. */
  imageUrl: string;
  /** Who posted it, when it is not the user (used by "Photos of you"). */
  postedBy?: string;
}

/**
 * Values guessed for an album (later: by an AI pass; for now: in the sample
 * data). The user confirms or dismisses each one; see `UserState.decisions`.
 */
export interface AlbumSuggestions {
  /** Tag names, matched case-insensitively against the user's tags. */
  tags?: string[];
  happenedAt?: FuzzyDate;
  location?: string;
}

export interface Album {
  id: string;
  kind: AlbumKind;
  name: string;
  description: string;
  /** Total photos in the album (may be more than `photos.length`). */
  photoCount: number;
  /** ISO 8601 timestamp of when the album was uploaded / created. */
  uploadedAt: string;
  /** When the album's events happened, if the source knows it. */
  happenedAt?: FuzzyDate;
  /** Location, if the source knows it. */
  location?: string;
  /** Link back to the album on the original service. */
  sourceUrl: string;
  /**
   * Photos we know about (used for top-five previews and caption search).
   * Order is not significant.
   */
  photos: Photo[];
  suggestions?: AlbumSuggestions;
}

export interface Tag {
  id: string;
  name: string;
}

export type DecisionStatus = 'confirmed' | 'dismissed';

/** What the user decided about one album's suggestions. */
export interface AlbumDecisions {
  /** Keyed by lower-cased tag name. */
  tags?: Record<string, DecisionStatus>;
  happenedAt?: { status: DecisionStatus; value: FuzzyDate };
  location?: { status: DecisionStatus; value: string };
}

/** Everything the user edits in this app. Persisted as one document. */
export interface UserState {
  version: 1;
  tags: Tag[];
  /** albumId -> tag ids applied to that album. */
  albumTags: Record<string, string[]>;
  /** albumId -> decisions about that album's suggested values. */
  decisions: Record<string, AlbumDecisions>;
}

/** Where an effective value came from. */
export type ValueStatus =
  /** Provided by the album source. */
  | 'known'
  /** Was a suggestion; the user confirmed it. */
  | 'confirmed'
  /** A suggestion still waiting for the user to confirm or dismiss. */
  | 'suggested';

export interface StatusValue<T> {
  value: T;
  status: ValueStatus;
}

/** An album merged with the user's state: what every screen renders. */
export interface AlbumView {
  album: Album;
  /** Tags the user has applied (confirmed). */
  tags: Tag[];
  /** Suggested tag names still awaiting a decision. */
  suggestedTags: string[];
  happenedAt: StatusValue<FuzzyDate> | null;
  location: StatusValue<string> | null;
  /** Up to five photos with the most likes + comments. */
  topPhotos: Photo[];
}
