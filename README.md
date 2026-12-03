# Memory Map

A personal app for finding your Facebook photo albums: browse them in three groups
(your albums, automatic albums, photos of you), search names, descriptions and photo
captions, sort by name or date, and organise albums with tags. Guessed values
(suggested tags, dates and places) are shown with a dashed outline until you confirm
or dismiss them.

This is the first clickable preview. It runs entirely on **made-up sample data**: no
Facebook connection, no backend, no AI calls, no network requests at runtime.

## Run it

```bash
npm install
npm run dev        # local dev server
npm test           # unit tests (Vitest)
npm run build      # type-check + production build into dist/
npm run preview    # serve the built dist/
```

The build uses relative asset paths (`base: './'`) and hash routes (`#/albums`,
`#/album/<id>`, `#/places`, `#/tags`), so `dist/` can be served as static files from any
sub-path with no server rewrites.

`node scripts/screenshots.cjs` (after a build) serves `dist/` from a nested sub-path,
saves the preview screenshots in `screenshots/`, and fails if the page makes off-site
requests, logs errors, or scrolls sideways at phone width. It needs Playwright
available to `require('playwright')`; Playwright is not a project dependency.

## Where things live

```
src/
  domain/            Pure logic, no React. Unit tested.
    types.ts         Album, Photo, Tag, UserState, AlbumView
    albumView.ts     Merges source albums with user state; picks the top five photos
    userState.ts     Reducer for every user edit (tags, confirm/dismiss suggestions)
    search.ts        Ranked search with "Matched in caption" snippets
    sort.ts          Name / date uploaded / date it happened
    filter.ts        Tag filter and the three list sections
  data/              The data interfaces and their implementations
    albumSource.ts   AlbumSource interface (where albums come from)
    userStore.ts     UserStore interface + LocalStorageUserStore, MemoryUserStore
    index.ts         createDataLayer(): the one place implementations are chosen
    sample/          SampleAlbumSource, ~45 fictional albums, generated SVG thumbnails
  state/AppData.tsx  Loads source + store, exposes AlbumViews and dispatch to screens
  screens/           Albums, Places (placeholder), Tags
  components/        Cards, detail panel, chips, navigation, icons
  lib/               Hash routing, theme, storage that never throws
```

### Replacing the sample data later

Screens only see `AlbumView` objects from `useAppData()`. To use real data:

1. Write a class implementing `AlbumSource` (e.g. a Facebook Graph API source) that
   maps albums and tagged photos to the `Album` / `Photo` types. Put AI guesses in
   `album.suggestions`.
2. Write a class implementing `UserStore` (e.g. Firebase, keyed by the signed-in user).
   It loads and saves one `UserState` document; all changes are computed by the pure
   reducer in `domain/userState.ts`.
3. Return them from `createDataLayer()` in `src/data/index.ts`.

## Behaviour notes

- **Search** is case-, accent- and apostrophe-insensitive. Each query word must match
  the *start* of a word ("christ" finds Christmas), so "elf" does not match "shelf" or
  "selfie". Results rank name matches, then description, then a single photo caption,
  then words spread across those; within a rank the chosen sort is kept.
- **Tag filter** keeps albums that have *all* selected tags. Pending suggested tags
  do not count until confirmed.
- **Date it happened** sort uses the known or confirmed date, falling back to a pending
  suggested date; albums with no date go last in both directions.
- **Edits** are saved in `localStorage` when available. If storage is blocked the app
  still works and shows a notice that changes last only for the visit.
- **Theme** follows the system, or can be forced light / dark from the top bar.
