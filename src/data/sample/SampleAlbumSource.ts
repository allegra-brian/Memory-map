import type { AlbumSource } from '../albumSource';
import type { Album } from '../../domain/types';
import { buildSampleAlbums } from './sampleAlbums';

/** Serves the made-up sample albums. Built once, lazily. */
export class SampleAlbumSource implements AlbumSource {
  private albums: Album[] | null = null;

  async listAlbums(): Promise<Album[]> {
    this.albums ??= buildSampleAlbums();
    return this.albums;
  }
}
