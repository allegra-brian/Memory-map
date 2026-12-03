import { describe, expect, it } from 'vitest';
import { buildSampleAlbums } from './sampleAlbums';
import { sampleUserState } from './sampleUserState';
import { SampleAlbumSource } from './SampleAlbumSource';
import { LocalStorageUserStore, MemoryUserStore } from '../userStore';

describe('sample data', () => {
  const albums = buildSampleAlbums();

  it('has about 45 albums across 2008–2026 in all three sections', () => {
    expect(albums.length).toBeGreaterThanOrEqual(40);
    expect(albums.length).toBeLessThanOrEqual(50);
    const years = albums.map((a) => new Date(a.uploadedAt).getUTCFullYear());
    expect(Math.min(...years)).toBe(2008);
    expect(Math.max(...years)).toBe(2026);
    expect(new Set(albums.map((a) => a.kind))).toEqual(new Set(['user', 'automatic', 'tagged']));
    expect(albums.filter((a) => a.kind === 'tagged')).toHaveLength(1);
  });

  it('has unique album and photo ids, local thumbnails and sample links', () => {
    expect(new Set(albums.map((a) => a.id)).size).toBe(albums.length);
    const photos = albums.flatMap((a) => a.photos);
    expect(new Set(photos.map((p) => p.id)).size).toBe(photos.length);
    expect(photos.every((p) => p.imageUrl.startsWith('data:image/svg+xml'))).toBe(true);
    expect(albums.every((a) => a.sourceUrl.startsWith('https://www.facebook.com/'))).toBe(true);
  });

  it('is deterministic', () => {
    expect(buildSampleAlbums()).toEqual(albums);
  });

  it('seeds the user state with tags that all exist', () => {
    const s = sampleUserState();
    const ids = new Set(s.tags.map((t) => t.id));
    expect(Object.values(s.albumTags).flat().every((id) => ids.has(id))).toBe(true);
  });

  it('is served by SampleAlbumSource', async () => {
    expect(await new SampleAlbumSource().listAlbums()).toHaveLength(albums.length);
  });
});

describe('user stores', () => {
  it('LocalStorageUserStore falls back to the default when storage is unavailable', async () => {
    const store = new LocalStorageUserStore('k', sampleUserState);
    expect(await store.load()).toEqual(sampleUserState());
    expect(await store.save(sampleUserState())).toBe(false);
  });

  it('MemoryUserStore round-trips', async () => {
    const store = new MemoryUserStore(sampleUserState());
    const next = { ...sampleUserState(), tags: [] };
    await store.save(next);
    expect(await store.load()).toBe(next);
  });
});
