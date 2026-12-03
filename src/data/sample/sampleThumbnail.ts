/**
 * Deterministic placeholder "photos" for the sample data: a gradient tile with
 * a few soft shapes and a simple icon, all derived from the photo id. Returned
 * as an SVG data URI so nothing is fetched from the network.
 */

export type Motif =
  | 'tree'
  | 'gift'
  | 'elf'
  | 'cake'
  | 'sun'
  | 'wave'
  | 'ball'
  | 'book'
  | 'heart'
  | 'paw'
  | 'star'
  | 'mountain'
  | 'camera'
  | 'pumpkin'
  | 'person'
  | 'snow'
  | 'plane'
  | 'music'
  | 'flag'
  | 'house';

/** FNV-1a 32-bit hash. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const W = 'fill="#fff" fill-opacity=".9"';
const S = 'fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const D = 'fill="none" stroke="#000" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"';

const ICONS: Record<Motif, { hue: number; svg: string }> = {
  tree: { hue: 140, svg: `<path ${W} d="M50 16 70 44H60l16 24H24l16-24H30z"/><rect ${W} x="45" y="68" width="10" height="12" rx="2"/>` },
  gift: { hue: 355, svg: `<rect ${W} x="24" y="44" width="52" height="34" rx="4"/><rect ${W} x="20" y="34" width="60" height="12" rx="3"/><path ${D} d="M50 34v44"/><path ${S} d="M50 34c-6-12-20-12-18-2 1 4 10 3 18 2zm0 0c6-12 20-12 18-2-1 4-10 3-18 2z"/>` },
  elf: { hue: 5, svg: `<path ${W} d="M26 66c6-22 20-40 44-46-6 12-8 28-6 46z"/><circle ${W} cx="72" cy="20" r="7"/><rect ${W} x="20" y="64" width="50" height="12" rx="6"/>` },
  cake: { hue: 320, svg: `<rect ${W} x="22" y="50" width="56" height="28" rx="5"/><path ${S} d="M36 48V34M50 48V30M64 48V34"/><circle ${W} cx="36" cy="27" r="4"/><circle ${W} cx="50" cy="23" r="4"/><circle ${W} cx="64" cy="27" r="4"/>` },
  sun: { hue: 35, svg: `<circle ${W} cx="50" cy="50" r="16"/><path ${S} d="M50 18v8M50 74v8M18 50h8M74 50h8M27 27l6 6M67 67l6 6M27 73l6-6M67 33l6-6"/>` },
  wave: { hue: 195, svg: `<path ${S} d="M14 46c9-8 18-8 27 0s18 8 27 0 18-8 27 0M14 62c9-8 18-8 27 0s18 8 27 0 18-8 27 0"/><circle ${W} cx="72" cy="26" r="9"/>` },
  ball: { hue: 110, svg: `<circle ${S} cx="50" cy="50" r="26"/><path ${W} d="m50 38 11 8-4 13H43l-4-13z"/>` },
  book: { hue: 220, svg: `<path ${W} d="M20 28c10-4 20-4 28 2v46c-8-6-18-6-28-2zM80 28c-10-4-20-4-28 2v46c8-6 18-6 28-2z"/>` },
  heart: { hue: 340, svg: `<path ${W} d="M50 78S20 60 20 40c0-10 8-16 16-16 6 0 11 3 14 8 3-5 8-8 14-8 8 0 16 6 16 16 0 20-30 38-30 38z"/>` },
  paw: { hue: 28, svg: `<ellipse ${W} cx="50" cy="62" rx="15" ry="13"/><circle ${W} cx="30" cy="44" r="7"/><circle ${W} cx="42" cy="32" r="7"/><circle ${W} cx="58" cy="32" r="7"/><circle ${W} cx="70" cy="44" r="7"/>` },
  star: { hue: 48, svg: `<path ${W} d="m50 18 9 20 22 2-17 15 5 22-19-12-19 12 5-22-17-15 22-2z"/>` },
  mountain: { hue: 160, svg: `<path ${W} d="M12 76 38 34l14 20 10-14 26 36z"/><circle ${W} cx="72" cy="24" r="7"/>` },
  camera: { hue: 250, svg: `<rect ${W} x="18" y="34" width="64" height="40" rx="7"/><rect ${W} x="36" y="26" width="20" height="10" rx="3"/><circle cx="50" cy="54" r="12" fill="#000" fill-opacity=".2"/>` },
  pumpkin: { hue: 25, svg: `<ellipse ${W} cx="50" cy="56" rx="28" ry="22"/><path ${S} d="M50 34c0-8 4-12 8-14"/><path ${D} d="M40 38c-6 10-6 26 0 36M60 38c6 10 6 26 0 36"/>` },
  person: { hue: 210, svg: `<circle ${W} cx="50" cy="34" r="12"/><path ${W} d="M26 80c0-16 10-26 24-26s24 10 24 26z"/>` },
  snow: { hue: 200, svg: `<path ${S} d="M50 20v60M24 35l52 30M24 65l52-30M44 24l6 6 6-6M44 76l6-6 6 6"/>` },
  plane: { hue: 205, svg: `<path ${W} d="M16 52 84 30 66 72 52 58l-8 12-4-16z"/>` },
  music: { hue: 280, svg: `<path ${W} d="M40 68a8 8 0 1 1-6-8V28l34-8v40a8 8 0 1 1-6-8V34l-22 5z"/>` },
  flag: { hue: 0, svg: `<path ${S} d="M28 82V20"/><path ${W} d="M30 22h40l-8 12 8 12H30z"/>` },
  house: { hue: 15, svg: `<path ${W} d="M50 20 82 46h-8v30H26V46h-8z"/><rect x="44" y="56" width="12" height="20" fill="#000" fill-opacity=".18"/>` },
};

export function sampleThumbnail(seed: string, motif: Motif): string {
  const h = hashString(seed);
  const icon = ICONS[motif];
  const hue = (icon.hue + (h % 40) - 20 + 360) % 360;
  const hue2 = (hue + 25 + ((h >>> 8) % 30)) % 360;
  const light = 52 + ((h >>> 16) % 12);
  const angleX = (h >>> 4) % 2 ? '0' : '1';
  const blobs = [0, 1, 2]
    .map((i) => {
      const v = hashString(`${seed}:${i}`);
      const cx = v % 100;
      const cy = (v >>> 7) % 100;
      const r = 14 + ((v >>> 14) % 24);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" fill-opacity="${(0.06 + ((v >>> 20) % 8) / 100).toFixed(2)}"/>`;
    })
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="${angleX}" y2="1">` +
    `<stop offset="0" stop-color="hsl(${hue} 58% ${light}%)"/>` +
    `<stop offset="1" stop-color="hsl(${hue2} 52% ${light - 18}%)"/>` +
    `</linearGradient></defs>` +
    `<rect width="100" height="100" fill="url(#g)"/>${blobs}` +
    `<g transform="translate(50 50) scale(.62) translate(-50 -50)">${icon.svg}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
