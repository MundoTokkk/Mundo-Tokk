import {
  FloorStyleId,
  FurnitureKind,
  HomeDesignerState,
  PlacedFurniture,
  Pose,
  PropCategory,
  PropKind,
  SeatSlot,
  WallStyleId,
} from './types';

export interface WallStyleOption {
  id: WallStyleId;
  label: string;
  baseColor: string;
  accentColor: string;
  pattern?: 'stars' | 'clouds' | 'stripes' | 'dots' | 'hearts' | 'tiles';
}

export interface FloorStyleOption {
  id: FloorStyleId;
  label: string;
  baseColor: string;
  accentColor: string;
  kind: 'wood' | 'rug' | 'tile';
}

export interface FurnitureCatalogItem {
  kind: FurnitureKind;
  label: string;
  group: 'furniture' | 'decor';
  width: number;
  height: number;
  defaultY: number;
  isWallItem?: boolean;
  isBgDecor?: boolean; // e.g. round rug under characters
  defaultOn?: boolean;
  interactiveType?: 'fridge' | 'wardrobe' | 'toilet' | 'bathtub' | 'lamp' | 'stove' | 'tv' | 'laptop';
  seatOffsets?: Array<{
    dx: number;
    dy: number;
    pose: Pose;
    facing?: 1 | -1;
  }>;
}

export interface DecorPropCatalogItem {
  propKind: PropKind;
  category: PropCategory;
  label: string;
  scale?: number;
}

export const INITIAL_HOME_DESIGNER_STATE: HomeDesignerState = {
  rooms: [
    { wall: 'cream', floor: 'wood-light' }, // Dormitorio (0..800)
    { wall: 'cream', floor: 'wood-warm' },  // Living (800..1600)
    { wall: 'mint', floor: 'tile-mint' },   // Cocina / Baño (1600..2400)
  ],
  items: [], // Empieza completamente vacía para construir y decorar desde cero!
};

export const WALL_STYLES: WallStyleOption[] = [
  { id: 'cream', label: 'Crema', baseColor: '#FFF8E7', accentColor: '#F4E4C1' },
  { id: 'pink', label: 'Rosa', baseColor: '#FFE0EB', accentColor: '#FFB3C6' },
  { id: 'mint', label: 'Menta', baseColor: '#DCF8ED', accentColor: '#A8E6CF' },
  { id: 'sky', label: 'Celeste', baseColor: '#DBF2FF', accentColor: '#9EE0FF' },
  { id: 'lavender', label: 'Lavanda', baseColor: '#EFE6FF', accentColor: '#C5A3FF' },
  { id: 'peach', label: 'Durazno', baseColor: '#FFEAD9', accentColor: '#FFCBA4' },
  { id: 'stars', label: 'Estrellas', baseColor: '#E8ECFF', accentColor: '#FFE066', pattern: 'stars' },
  { id: 'clouds', label: 'Nubes', baseColor: '#C7EAFF', accentColor: '#FFFFFF', pattern: 'clouds' },
  { id: 'stripes', label: 'Rayas', baseColor: '#FFF0F5', accentColor: '#FFC2D9', pattern: 'stripes' },
  { id: 'dots', label: 'Lunares', baseColor: '#FFF9DB', accentColor: '#FFB703', pattern: 'dots' },
  { id: 'hearts', label: 'Corazones', baseColor: '#FFE5EC', accentColor: '#FF70A6', pattern: 'hearts' },
  { id: 'tiles', label: 'Azulejos', baseColor: '#E8FBF8', accentColor: '#B5EAE2', pattern: 'tiles' },
];

export const FLOOR_STYLES: FloorStyleOption[] = [
  { id: 'wood-light', label: 'Madera Clara', baseColor: '#F2D3AA', accentColor: '#DFB584', kind: 'wood' },
  { id: 'wood-warm', label: 'Madera Miel', baseColor: '#E3B07A', accentColor: '#CA915B', kind: 'wood' },
  { id: 'wood-dark', label: 'Nogal', baseColor: '#B8845C', accentColor: '#9A6B46', kind: 'wood' },
  { id: 'rug-pink', label: 'Alfombra Rosa', baseColor: '#FFCCD9', accentColor: '#FF99B8', kind: 'rug' },
  { id: 'rug-mint', label: 'Alfombra Menta', baseColor: '#C7F2E3', accentColor: '#95DFC4', kind: 'rug' },
  { id: 'rug-sky', label: 'Alfombra Celeste', baseColor: '#C9EBFF', accentColor: '#93D4FA', kind: 'rug' },
  { id: 'tile-check', label: 'Damero', baseColor: '#FFFFFF', accentColor: '#D6DBE2', kind: 'tile' },
  { id: 'tile-mint', label: 'Baldosa Menta', baseColor: '#E0F7F4', accentColor: '#B4E6DF', kind: 'tile' },
];

export const FURNITURE_CATALOG: FurnitureCatalogItem[] = [
  // === MUEBLES GRANDES ===
  {
    kind: 'bed-pink',
    label: 'Cama Rosa',
    group: 'furniture',
    width: 210,
    height: 118,
    defaultY: 576,
    seatOffsets: [
      { dx: -42, dy: -56, pose: 'sleep', facing: 1 },
      { dx: 42, dy: -56, pose: 'sleep', facing: -1 },
    ],
  },
  {
    kind: 'bed-mint',
    label: 'Cama Menta',
    group: 'furniture',
    width: 210,
    height: 118,
    defaultY: 576,
    seatOffsets: [
      { dx: -42, dy: -56, pose: 'sleep', facing: 1 },
      { dx: 42, dy: -56, pose: 'sleep', facing: -1 },
    ],
  },
  {
    kind: 'crib',
    label: 'Cuna',
    group: 'furniture',
    width: 132,
    height: 108,
    defaultY: 576,
    seatOffsets: [{ dx: 0, dy: -52, pose: 'sleep', facing: 1 }],
  },
  {
    kind: 'sofa-yellow',
    label: 'Sofá Amarillo',
    group: 'furniture',
    width: 196,
    height: 112,
    defaultY: 578,
    seatOffsets: [
      { dx: -42, dy: -46, pose: 'sit', facing: 1 },
      { dx: 42, dy: -46, pose: 'sit', facing: -1 },
    ],
  },
  {
    kind: 'sofa-pink',
    label: 'Sofá Rosa',
    group: 'furniture',
    width: 196,
    height: 112,
    defaultY: 578,
    seatOffsets: [
      { dx: -42, dy: -46, pose: 'sit', facing: 1 },
      { dx: 42, dy: -46, pose: 'sit', facing: -1 },
    ],
  },
  {
    kind: 'armchair',
    label: 'Sillón',
    group: 'furniture',
    width: 112,
    height: 108,
    defaultY: 578,
    seatOffsets: [{ dx: 0, dy: -46, pose: 'sit', facing: 1 }],
  },
  {
    kind: 'table-wood',
    label: 'Mesa',
    group: 'furniture',
    width: 184,
    height: 98,
    defaultY: 578,
  },
  {
    kind: 'chair',
    label: 'Silla',
    group: 'furniture',
    width: 72,
    height: 96,
    defaultY: 578,
    seatOffsets: [{ dx: 0, dy: -42, pose: 'sit', facing: 1 }],
  },
  {
    kind: 'desk',
    label: 'Escritorio',
    group: 'furniture',
    width: 162,
    height: 98,
    defaultY: 578,
  },
  {
    kind: 'fridge',
    label: 'Heladera',
    group: 'furniture',
    width: 118,
    height: 215,
    defaultY: 576,
    interactiveType: 'fridge',
  },
  {
    kind: 'stove',
    label: 'Cocina',
    group: 'furniture',
    width: 132,
    height: 130,
    defaultY: 576,
    interactiveType: 'stove',
  },
  {
    kind: 'sink-kitchen',
    label: 'Pileta',
    group: 'furniture',
    width: 128,
    height: 130,
    defaultY: 576,
  },
  {
    kind: 'bathtub',
    label: 'Bañera',
    group: 'furniture',
    width: 196,
    height: 104,
    defaultY: 576,
    interactiveType: 'bathtub',
    seatOffsets: [{ dx: 0, dy: -44, pose: 'sit', facing: -1 }],
  },
  {
    kind: 'toilet',
    label: 'Inodoro',
    group: 'furniture',
    width: 92,
    height: 116,
    defaultY: 576,
    interactiveType: 'toilet',
    seatOffsets: [{ dx: 0, dy: -46, pose: 'toilet', facing: 1 }],
  },
  {
    kind: 'wardrobe',
    label: 'Ropero',
    group: 'furniture',
    width: 140,
    height: 222,
    defaultY: 576,
    interactiveType: 'wardrobe',
  },
  {
    kind: 'shelf',
    label: 'Estantería',
    group: 'furniture',
    width: 162,
    height: 186,
    defaultY: 576,
  },

  // === DECORACIÓN ===
  {
    kind: 'lamp-floor',
    label: 'Lámpara Pie',
    group: 'decor',
    width: 78,
    height: 190,
    defaultY: 576,
    defaultOn: true,
    interactiveType: 'lamp',
  },
  {
    kind: 'lamp-table',
    label: 'Velador',
    group: 'decor',
    width: 66,
    height: 82,
    defaultY: 472,
    defaultOn: true,
    interactiveType: 'lamp',
  },
  {
    kind: 'painting-heart',
    label: 'Cuadro Corazón',
    group: 'decor',
    width: 116,
    height: 92,
    defaultY: 280,
    isWallItem: true,
  },
  {
    kind: 'painting-rainbow',
    label: 'Cuadro Arcoíris',
    group: 'decor',
    width: 122,
    height: 94,
    defaultY: 280,
    isWallItem: true,
  },
  {
    kind: 'clock',
    label: 'Reloj',
    group: 'decor',
    width: 76,
    height: 76,
    defaultY: 225,
    isWallItem: true,
  },
  {
    kind: 'plant-tall',
    label: 'Planta Alta',
    group: 'decor',
    width: 82,
    height: 148,
    defaultY: 578,
  },
  {
    kind: 'plant-mini',
    label: 'Macetita',
    group: 'decor',
    width: 56,
    height: 68,
    defaultY: 474,
  },
  {
    kind: 'plush-bear',
    label: 'Peluche',
    group: 'decor',
    width: 72,
    height: 82,
    defaultY: 565,
  },
  {
    kind: 'tv',
    label: 'Televisor',
    group: 'furniture',
    width: 176,
    height: 124,
    defaultY: 468,
    defaultOn: false,
    interactiveType: 'tv',
  },
  {
    kind: 'laptop',
    label: 'Notebook',
    group: 'decor',
    width: 96,
    height: 76,
    defaultY: 472,
    defaultOn: false,
    interactiveType: 'laptop',
  },
  {
    kind: 'rug-round',
    label: 'Alfombra',
    group: 'decor',
    width: 210,
    height: 64,
    defaultY: 625,
    isBgDecor: true,
  },
];

export const DECOR_PROP_ITEMS: DecorPropCatalogItem[] = [
  { propKind: 'iphone', category: 'toy', label: 'iPhone 18', scale: 0.98 },
  { propKind: 'teddybear', category: 'toy', label: 'Osito', scale: 1.05 },
  { propKind: 'radio', category: 'toy', label: 'Radio', scale: 1.0 },
  { propKind: 'joystick', category: 'toy', label: 'Joystick', scale: 0.98 },
  { propKind: 'ball', category: 'toy', label: 'Pelota', scale: 0.92 },
  { propKind: 'book', category: 'toy', label: 'Libro', scale: 0.9 },
  { propKind: 'pizza', category: 'food', label: 'Pizza', scale: 1.05 },
  { propKind: 'cupcake', category: 'food', label: 'Cupcake', scale: 1.0 },
  { propKind: 'donut', category: 'food', label: 'Dona', scale: 0.94 },
  { propKind: 'apple', category: 'food', label: 'Manzana', scale: 0.96 },
  { propKind: 'burger', category: 'food', label: 'Burger', scale: 0.96 },
  { propKind: 'icecream', category: 'food', label: 'Helado', scale: 0.96 },
  { propKind: 'milk', category: 'drink', label: 'Leche', scale: 1.04 },
  { propKind: 'juice', category: 'drink', label: 'Jugo', scale: 0.94 },
];

export function getFurnitureMeta(kind: FurnitureKind): FurnitureCatalogItem {
  return FURNITURE_CATALOG.find((f) => f.kind === kind) ?? FURNITURE_CATALOG[0];
}

export function getWallStyle(id: WallStyleId): WallStyleOption {
  return WALL_STYLES.find((w) => w.id === id) ?? WALL_STYLES[0];
}

export function getFloorStyle(id: FloorStyleId): FloorStyleOption {
  return FLOOR_STYLES.find((f) => f.id === id) ?? FLOOR_STYLES[0];
}

/**
 * Generates functional SeatSlots dynamically from every bed, sofa, chair, toilet & bathtub
 * placed by the user inside "Mi Casa"!
 */
export function buildDesignerSeats(items: PlacedFurniture[]): SeatSlot[] {
  const slots: SeatSlot[] = [];
  for (const item of items) {
    const meta = getFurnitureMeta(item.kind);
    if (!meta.seatOffsets) continue;
    meta.seatOffsets.forEach((off, idx) => {
      const dx = item.flipped ? -off.dx : off.dx;
      const facing = item.flipped ? ((off.facing ?? 1) === 1 ? -1 : 1) : off.facing;
      slots.push({
        id: `des-seat-${item.id}-${idx}`,
        x: item.x + dx,
        y: item.y + off.dy,
        pose: off.pose,
        width: 82,
        height: 100,
        facing,
      });
    });
  }
  return slots;
}

export const INITIAL_WALLET: import('./types').WalletState = {
  coins: 5000,
  diamonds: 120,
  unlockedPlots: [],
};

export const PLOTS_META: import('./types').PlotMeta[] = [
  {
    id: 'plot-1',
    name: 'Lote Turquesa',
    price: 2000,
    roofColor: '#00F5D4',
    accentColor: '#00BBF9',
    badgeColor: '#00BBF9',
  },
  {
    id: 'plot-2',
    name: 'Villa Coral',
    price: 3500,
    roofColor: '#FF5D8F',
    accentColor: '#FFD60A',
    badgeColor: '#FF5D8F',
  },
  {
    id: 'plot-3',
    name: 'Mansión Violeta',
    price: 5000,
    roofColor: '#9B5DE5',
    accentColor: '#FFD60A',
    badgeColor: '#9B5DE5',
  },
];

export const INITIAL_PLOTS_STATE: Record<import('./types').PlotId, HomeDesignerState> = {
  'plot-1': {
    rooms: [
      { wall: 'sky', floor: 'wood-light' },
      { wall: 'cream', floor: 'wood-warm' },
      { wall: 'mint', floor: 'tile-mint' },
    ],
    items: [],
  },
  'plot-2': {
    rooms: [
      { wall: 'pink', floor: 'rug-pink' },
      { wall: 'peach', floor: 'wood-light' },
      { wall: 'tiles', floor: 'tile-check' },
    ],
    items: [],
  },
  'plot-3': {
    rooms: [
      { wall: 'lavender', floor: 'rug-mint' },
      { wall: 'stars', floor: 'wood-dark' },
      { wall: 'clouds', floor: 'tile-mint' },
    ],
    items: [],
  },
};

export function getFurniturePrice(kind: FurnitureKind): number {
  const prices: Record<FurnitureKind, number> = {
    'bed-pink': 450,
    'bed-mint': 450,
    crib: 300,
    'sofa-yellow': 500,
    'sofa-pink': 500,
    armchair: 280,
    'table-wood': 320,
    chair: 120,
    desk: 380,
    fridge: 650,
    stove: 580,
    'sink-kitchen': 420,
    bathtub: 600,
    toilet: 260,
    wardrobe: 480,
    shelf: 300,
    'lamp-floor': 160,
    'lamp-table': 110,
    'painting-heart': 140,
    'painting-rainbow': 150,
    clock: 90,
    'plant-tall': 130,
    'plant-mini': 80,
    'plush-bear': 180,
    'rug-round': 200,
    tv: 850,
    laptop: 700,
  };
  return prices[kind] ?? 150;
}

export function getDecorPropPrice(propKind: PropKind): number {
  if (propKind === 'iphone') return 990;
  if (propKind === 'joystick' || propKind === 'radio') return 220;
  if (propKind === 'teddybear') return 140;
  if (propKind === 'book' || propKind === 'ball') return 90;
  return 60;
}
