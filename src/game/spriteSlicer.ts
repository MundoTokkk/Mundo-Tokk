import { PropKind } from './types';

export interface SlicedSprite {
  index: number;
  dataUrl: string;
  width: number;
  height: number;
  x: number;
  y: number;
}

export interface SpriteSheetRegistry {
  props: Partial<Record<PropKind, string>>;
  crumpets: Partial<Record<PropKind, string>>;
  ready: boolean;
}

export const SPRITE_SHEET_PATHS = {
  crumpets: '/assets/aistudio/image_5f4a7614_acd9f519.jpg',
  items: '/assets/aistudio/image_3ad7507_0938b2cf.jpg',
  clothes: '/assets/aistudio/image_506a167d_18ea6f18.jpg',
} as const;

export const DEFAULT_BG_PATHS = {
  living: '/assets/aistudio/image_3c5a441_07b31a14.jpg',
  kitchen: '/assets/aistudio/image_430176a5_511c5a42.jpg',
  foodpark: '/assets/aistudio/image_51550e44_3e19648b.jpg',
} as const;

// Known layout order (row by row, left to right) matching each uploaded sheet
export const CRUMPET_SHEET_ORDER: PropKind[] = [
  'crumpet-crown',
  'crumpet-cat',
  'crumpet-duck',
  'crumpet-cloud',
  'crumpet-frog',
  'crumpet-dragon',
];

export const ITEM_SHEET_ORDER: PropKind[] = [
  'pizza',
  'cupcake',
  'milk',
  'apple',
  'teddybear',
  'radio',
  'hairdryer',
  'starglasses',
  'joystick',
  'gift',
];

export const CLOTHES_SHEET_ORDER: PropKind[] = [
  'bunnyears',
  'sunhat',
  'bluecap',
  'crown',
  'rainbowshirt',
  'overalls',
  'hoodie',
  'backpack',
  'heartglasses',
  'sneakers',
];

export interface CustomBackgrounds {
  map?: string;
  living?: string;
  kitchen?: string;
  supermarket?: string;
  salon?: string;
  foodpark?: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });
}

function isNearWhite(r: number, g: number, b: number, threshold: number): boolean {
  return r >= threshold && g >= threshold && b >= threshold;
}

/**
 * Slices a sprite sheet on a white background into crisp transparent PNGs.
 * Uses edge flood-fill so interior whites (eyes, milk, frosting, stripes) stay opaque!
 */
export async function sliceSpriteSheet(
  src: string,
  options?: {
    whiteThreshold?: number;
    expectedCount?: number;
    mergeGap?: number;
    maxOutputSize?: number;
    minAreaRatio?: number;
  }
): Promise<SlicedSprite[]> {
  const whiteThreshold = options?.whiteThreshold ?? 236;
  const softThreshold = whiteThreshold - 22;
  const mergeGap = options?.mergeGap ?? 36;
  const maxOutputSize = options?.maxOutputSize ?? 220;
  const minAreaRatio = options?.minAreaRatio ?? 0.0022;

  const img = await loadImage(src);

  // Work at a clean bounded resolution for fast flood-fill & sharp output
  const maxWorkW = 1400;
  const scale = Math.min(1, maxWorkW / img.width);
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const total = w * h;
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (idx: number) => {
    if (bgMask[idx]) return;
    const p = idx * 4;
    if (data[p + 3] < 20 || isNearWhite(data[p], data[p + 1], data[p + 2], whiteThreshold)) {
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed all 4 border edges
  for (let x = 0; x < w; x++) {
    trySeed(x);
    trySeed((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    trySeed(y * w);
    trySeed(y * w + (w - 1));
  }

  // BFS flood-fill connected white background
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) trySeed(idx - 1);
    if (x < w - 1) trySeed(idx + 1);
    if (y > 0) trySeed(idx - w);
    if (y < h - 1) trySeed(idx + w);
  }

  // Apply alpha=0 to flooded background + gentle anti-alias cleanup on touching near-white fringe
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (bgMask[i]) {
      data[p + 3] = 0;
      continue;
    }
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    if (r >= softThreshold && g >= softThreshold && b >= softThreshold) {
      const x = i % w;
      const y = (i - x) / w;
      const touchesBg =
        (x > 0 && bgMask[i - 1]) ||
        (x < w - 1 && bgMask[i + 1]) ||
        (y > 0 && bgMask[i - w]) ||
        (y < h - 1 && bgMask[i + w]);
      if (touchesBg) {
        const lum = (r + g + b) / 3;
        const factor = Math.max(0, Math.min(1, (255 - lum) / (255 - softThreshold)));
        data[p + 3] = Math.round(data[p + 3] * factor);
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);

  // Connected-component bounding box detection on opaque pixels
  interface Box {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    area: number;
  }

  const visited = new Uint8Array(total);
  const rawBoxes: Box[] = [];
  const minPixels = Math.max(90, Math.floor(total * minAreaRatio));
  const compQueue = new Int32Array(total);

  for (let i = 0; i < total; i++) {
    if (visited[i] || data[i * 4 + 3] < 45) continue;
    let qh = 0;
    let qt = 0;
    visited[i] = 1;
    compQueue[qt++] = i;
    let minX = i % w;
    let maxX = minX;
    let minY = (i - minX) / w;
    let maxY = minY;
    let area = 0;

    while (qh < qt) {
      const idx = compQueue[qh++];
      const x = idx % w;
      const y = (idx - x) / w;
      area++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      if (x > 0 && !visited[idx - 1] && data[(idx - 1) * 4 + 3] >= 45) {
        visited[idx - 1] = 1;
        compQueue[qt++] = idx - 1;
      }
      if (x < w - 1 && !visited[idx + 1] && data[(idx + 1) * 4 + 3] >= 45) {
        visited[idx + 1] = 1;
        compQueue[qt++] = idx + 1;
      }
      if (y > 0 && !visited[idx - w] && data[(idx - w) * 4 + 3] >= 45) {
        visited[idx - w] = 1;
        compQueue[qt++] = idx - w;
      }
      if (y < h - 1 && !visited[idx + w] && data[(idx + w) * 4 + 3] >= 45) {
        visited[idx + w] = 1;
        compQueue[qt++] = idx + w;
      }
    }

    if (area >= minPixels) {
      rawBoxes.push({ minX, minY, maxX, maxY, area });
    }
  }

  // Merge boxes that belong to the same drawing pair (e.g. left & right sneakers!)
  const boxes = [...rawBoxes];
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const horizGap = Math.max(0, Math.max(a.minX, b.minX) - Math.min(a.maxX, b.maxX));
        const vertGap = Math.max(0, Math.max(a.minY, b.minY) - Math.min(a.maxY, b.maxY));
        // Only merge tightly adjacent horizontal pairs with matching vertical row
        const sameRow =
          Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY) >
          Math.min(a.maxY - a.minY, b.maxY - b.minY) * 0.35;
        if (sameRow && horizGap <= mergeGap && vertGap <= 18) {
          boxes[i] = {
            minX: Math.min(a.minX, b.minX),
            minY: Math.min(a.minY, b.minY),
            maxX: Math.max(a.maxX, b.maxX),
            maxY: Math.max(a.maxY, b.maxY),
            area: a.area + b.area,
          };
          boxes.splice(j, 1);
          merged = true;
          break;
        }
      }
      if (merged) break;
    }
  }

  // Group into visual rows (by center Y), then sort left-to-right within each row
  const rowTolerance = h * 0.14;
  const enriched = boxes.map((b) => ({
    ...b,
    cx: (b.minX + b.maxX) / 2,
    cy: (b.minY + b.maxY) / 2,
  }));
  enriched.sort((a, b) => a.cy - b.cy);

  const rows: typeof enriched[] = [];
  for (const box of enriched) {
    const row = rows.find((r) => Math.abs(r[0].cy - box.cy) < rowTolerance);
    if (row) {
      row.push(box);
    } else {
      rows.push([box]);
    }
  }

  const ordered = rows.flatMap((row) => row.sort((a, b) => a.cx - b.cx));

  // Render each cropped bounding box into a clean padded transparent PNG
  const pad = 6;
  const results: SlicedSprite[] = ordered.map((box, index) => {
    const bx = Math.max(0, box.minX - pad);
    const by = Math.max(0, box.minY - pad);
    const bw = Math.min(w - bx, box.maxX - box.minX + pad * 2);
    const bh = Math.min(h - by, box.maxY - box.minY + pad * 2);
    const outScale = Math.min(1, maxOutputSize / Math.max(bw, bh));
    const ow = Math.max(1, Math.round(bw * outScale));
    const oh = Math.max(1, Math.round(bh * outScale));

    const out = document.createElement('canvas');
    out.width = ow;
    out.height = oh;
    const octx = out.getContext('2d');
    if (octx) {
      octx.drawImage(canvas, bx, by, bw, bh, 0, 0, ow, oh);
    }
    return {
      index,
      dataUrl: out.toDataURL('image/png'),
      width: ow,
      height: oh,
      x: Math.round(box.cx),
      y: Math.round(box.cy),
    };
  });

  // Safety filter if stray dust specs slipped through beyond expected count
  if (options?.expectedCount && results.length > options.expectedCount) {
    return results.slice(0, options.expectedCount);
  }
  return results;
}

/**
 * Loads & slices all 3 built-in sprite sheets in parallel on startup.
 */
export async function loadBuiltInSpriteSheets(): Promise<SpriteSheetRegistry> {
  const registry: SpriteSheetRegistry = {
    props: {},
    crumpets: {},
    ready: false,
  };

  try {
    const [crumpetSprites, itemSprites, clothesSprites] = await Promise.all([
      sliceSpriteSheet(SPRITE_SHEET_PATHS.crumpets, {
        whiteThreshold: 240,
        expectedCount: CRUMPET_SHEET_ORDER.length,
        mergeGap: 20,
        maxOutputSize: 220,
      }),
      sliceSpriteSheet(SPRITE_SHEET_PATHS.items, {
        whiteThreshold: 240,
        expectedCount: ITEM_SHEET_ORDER.length,
        mergeGap: 22,
        maxOutputSize: 200,
      }),
      sliceSpriteSheet(SPRITE_SHEET_PATHS.clothes, {
        whiteThreshold: 240,
        expectedCount: CLOTHES_SHEET_ORDER.length,
        mergeGap: 48, // keeps the pair of sneakers merged into 1 sprite!
        maxOutputSize: 210,
      }),
    ]);

    CRUMPET_SHEET_ORDER.forEach((kind, idx) => {
      if (crumpetSprites[idx]) {
        registry.crumpets[kind] = crumpetSprites[idx].dataUrl;
        registry.props[kind] = crumpetSprites[idx].dataUrl;
      }
    });

    ITEM_SHEET_ORDER.forEach((kind, idx) => {
      if (itemSprites[idx]) {
        registry.props[kind] = itemSprites[idx].dataUrl;
      }
    });

    CLOTHES_SHEET_ORDER.forEach((kind, idx) => {
      if (clothesSprites[idx]) {
        registry.props[kind] = clothesSprites[idx].dataUrl;
      }
    });

    registry.ready = true;
  } catch (err) {
    console.warn('Error slicing sprite sheets:', err);
  }

  return registry;
}

/**
 * Slices a user-uploaded single PNG or white-background sheet into transparent PNG data URLs.
 */
export async function sliceUploadedFile(
  file: File,
  autoSliceSheet: boolean,
  maxOutputSize = 240
): Promise<string[]> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsDataURL(file);
  });

  if (autoSliceSheet) {
    const sliced = await sliceSpriteSheet(rawUrl, {
      whiteThreshold: 236,
      mergeGap: 28,
      maxOutputSize,
      minAreaRatio: 0.0025,
    });
    if (sliced.length > 0) {
      return sliced.map((s) => s.dataUrl);
    }
  }

  // Single image resize preserving alpha (and stripping solid white background if present)
  const img = await loadImage(rawUrl);
  const scale = Math.min(1, maxOutputSize / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [rawUrl];
  ctx.drawImage(img, 0, 0, w, h);
  return [canvas.toDataURL('image/png')];
}
