import { useAppData } from '../state/AppData';
import { PinIcon } from '../components/icons';
import { ui } from '../components/ui';

/** Placeholder until the map is built. */
export function PlacesScreen() {
  const { views } = useAppData();
  const withPlace = views.filter((v) => v.location && v.location.status !== 'suggested').length;
  const guessed = views.filter((v) => v.location?.status === 'suggested').length;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Places</h1>
      <div className={`${ui.card} flex flex-col items-center gap-4 px-6 py-14 text-center`}>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
          <PinIcon size={32} />
        </span>
        <div className="space-y-1">
          <p className="text-xl font-semibold">Map coming next</p>
          <p className="max-w-md text-[15px] text-muted">
            Soon you’ll see your albums on a map and find them by where they happened.
          </p>
        </div>
        <p className="text-sm text-muted">
          {withPlace} {withPlace === 1 ? 'album already has' : 'albums already have'} a place
          {guessed > 0 && `, and ${guessed} more ${guessed === 1 ? 'has' : 'have'} a suggested place to confirm`}.
        </p>
        <a href="#/albums" className={ui.btnSecondary}>
          Back to albums
        </a>
      </div>
    </div>
  );
}
