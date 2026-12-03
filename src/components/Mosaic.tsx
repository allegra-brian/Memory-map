import type { Photo } from '../domain/types';
import { CommentIcon, HeartIcon, PhotoIcon } from './icons';

const SLOTS = 5;

/** Compact five-tile preview for album cards: one large tile and four small ones. */
export function CardMosaic({ photos }: { photos: Photo[] }) {
  const slots = Array.from({ length: SLOTS }, (_, i) => photos[i]);
  return (
    <div className="grid aspect-[2/1] grid-cols-4 grid-rows-2 gap-0.5 overflow-hidden bg-line">
      {slots.map((photo, i) => (
        <div key={photo?.id ?? `empty-${i}`} className={`bg-raised ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
          {photo ? (
            <img src={photo.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted/50">
              <PhotoIcon size={18} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Larger previews with captions and reaction counts, for the album detail. */
export function DetailPreviews({ photos, albumName }: { photos: Photo[]; albumName: string }) {
  const [hero, ...rest] = photos;
  if (!hero) {
    return <p className="rounded-lg bg-raised p-6 text-center text-muted">No previews available.</p>;
  }
  return (
    <section aria-label="Top photos, by likes and comments" className="space-y-2">
      <PhotoFigure photo={hero} albumName={albumName} imgClass="aspect-[2/1] sm:aspect-[3/1]" />
      {rest.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {rest.map((photo) => (
            <li key={photo.id} className="flex">
              <PhotoFigure photo={photo} albumName={albumName} imgClass="aspect-[4/3]" compact />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PhotoFigure({
  photo,
  albumName,
  imgClass,
  compact = false,
}: {
  photo: Photo;
  albumName: string;
  imgClass: string;
  compact?: boolean;
}) {
  return (
    <figure className="flex w-full flex-col overflow-hidden rounded-lg bg-raised">
      <img
        src={photo.imageUrl}
        alt={photo.caption || `Photo from ${albumName}`}
        className={`w-full object-cover ${imgClass}`}
        decoding="async"
      />
      <figcaption className={`flex flex-1 flex-col px-2.5 py-2 ${compact ? 'text-[12px]' : 'text-[13px]'}`}>
        {photo.caption ? (
          <span className={`text-ink ${compact ? 'line-clamp-2' : ''}`}>{photo.caption}</span>
        ) : (
          <span className="text-muted italic">No caption</span>
        )}
        {photo.postedBy && <span className="text-muted">Posted by {photo.postedBy}</span>}
        <span className="mt-auto flex items-center gap-3 pt-1 text-muted">
          <span className="inline-flex items-center gap-1">
            <HeartIcon size={13} /> {photo.likeCount}
            <span className="sr-only">likes</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <CommentIcon size={13} /> {photo.commentCount}
            <span className="sr-only">comments</span>
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
