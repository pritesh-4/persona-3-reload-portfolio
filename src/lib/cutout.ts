/**
 * Runtime cutout for the character portraits.
 *
 * The shipped WebPs are opaque with a white matte. Flood-filling near-white
 * pixels from the image border removes the matte while keeping enclosed
 * whites (shirts, eyes, highlights), which a plain luma key would erase.
 * Paper is pure white; cloth cropped by the image edge is shaded, so a border
 * region that is mostly shaded stays.
 * The result is cached per source as an object URL, so each portrait is
 * processed once per session. Asset files on disk are never modified.
 */

const MATTE_MIN = 232; // min(r,g,b) at or above this counts as matte
const FRINGE_MIN = 200; // pixels touching the matte inside this band get partial alpha

const PAPER = 250; // paper is at least this bright; white cloth mostly is not

/** Paper showing through a closed gap (under an arm, inside a ribbon), as shares of width and height. */
const PAPER_GAPS: Record<string, [number, number][]> = {
  'makoto-yuki': [[0.358, 0.603], [0.484, 0.52]],
  'yukari-takeba': [[0.212, 0.616]],
  'junpei-iori': [[0.673, 0.556]],
  'akihiko-sanada': [[0.289, 0.417]],
};

const cache = new Map<string, Promise<string | null>>();

export function isMatte(r: number, g: number, b: number): boolean {
  return Math.min(r, g, b) >= MATTE_MIN;
}

/** Clears the paper around the subject in place. Exported for the self-check. */
export function floodClearMatte(data: Uint8ClampedArray, w: number, h: number, gaps: [number, number][] = []): void {
  const visited = new Uint8Array(w * h);
  const seen = new Uint8Array(w * h); // cleared
  const seeds = gaps.map(([x, y]) => Math.floor(y * h) * w + Math.floor(x * w));
  const push = (i: number) => seeds.push(i);
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }

  for (const seed of seeds) {
    const region: number[] = [];
    const stack = [seed];
    let pure = 0;
    while (stack.length) {
      const i = stack.pop() as number;
      if (visited[i]) continue;
      const o = i * 4;
      if (!isMatte(data[o], data[o + 1], data[o + 2])) continue;
      visited[i] = 1;
      region.push(i);
      if (Math.min(data[o], data[o + 1], data[o + 2]) >= PAPER) pure++;
      const x = i % w;
      if (x > 0) stack.push(i - 1);
      if (x < w - 1) stack.push(i + 1);
      if (i >= w) stack.push(i - w);
      if (i < w * (h - 1)) stack.push(i + w);
    }
    if (pure * 2 < region.length) continue;
    for (const i of region) {
      seen[i] = 1;
      data[i * 4 + 3] = 0;
    }
  }

  // Soften the antialiased rim: light pixels next to cleared matte fade out.
  for (let i = 0; i < w * h; i++) {
    if (seen[i]) continue;
    const o = i * 4;
    const m = Math.min(data[o], data[o + 1], data[o + 2]);
    if (m < FRINGE_MIN) continue;
    const x = i % w;
    const touches =
      (x > 0 && seen[i - 1]) ||
      (x < w - 1 && seen[i + 1]) ||
      (i >= w && seen[i - w]) ||
      (i < w * (h - 1) && seen[i + w]);
    if (touches) {
      data[o + 3] = Math.round(255 * (1 - (m - FRINGE_MIN) / (255 - FRINGE_MIN)));
    }
  }
}

function build(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0);
        const frame = ctx.getImageData(0, 0, w, h);
        floodClearMatte(frame.data, w, h, PAPER_GAPS[src.match(/([\w-]+)\.webp/)?.[1] ?? '']);
        ctx.putImageData(frame, 0, 0);
        canvas.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : null), 'image/png');
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Resolves to an object URL of the cut-out portrait, or null if it cannot be made. */
export function getCutout(src: string): Promise<string | null> {
  let pending = cache.get(src);
  if (!pending) {
    pending = build(src);
    cache.set(src, pending);
  }
  return pending;
}
