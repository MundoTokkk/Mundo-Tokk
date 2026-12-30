import {
  CharacterState,
  FLOOR_Y,
  InteractiveZone,
  PropCategory,
  PropItem,
  PropKind,
  SceneId,
  SceneInteractiveState,
  SeatSlot,
} from './types';

export interface SceneMeta {
  id: SceneId;
  name: string;
  color: string;
  accent: string;
  roofColor: string;
  initialScroll: number;
}

export const SCENE_META: Record<SceneId, SceneMeta> = {
  house: {
    id: 'house',
    name: 'Mansión VIP',
    color: '#9B5DE5',
    accent: '#FFD60A',
    roofColor: '#00F5D4',
    initialScroll: 0,
  },
  supermarket: {
    id: 'supermarket',
    name: 'Supermercado',
    color: '#4CC9F0',
    accent: '#FF595E',
    roofColor: '#FFCA3A',
    initialScroll: 0.08,
  },
  salon: {
    id: 'salon',
    name: 'Peluquería & Spa',
    color: '#F48FB1',
    accent: '#A8E6CF',
    roofColor: '#C5A3FF',
    initialScroll: 0.18,
  },
  foodpark: {
    id: 'foodpark',
    name: 'Parque de Comidas',
    color: '#FFB703',
    accent: '#FB5607',
    roofColor: '#8AC926',
    initialScroll: 0.1,
  },
  designer: {
    id: 'designer',
    name: 'Mi Casa',
    color: '#A8E6CF',
    accent: '#FF70A6',
    roofColor: '#FFE066',
    initialScroll: 0.0,
  },
  petshop: {
    id: 'petshop',
    name: 'Guardería Mascotas',
    color: '#06D6A0',
    accent: '#FF70A6',
    roofColor: '#FFD60A',
    initialScroll: 0.1,
  },
};

export const INITIAL_INTERACTIVE_STATE: SceneInteractiveState = {
  fridgeOpen: false,
  tvChannel: 1,
  lampLivingOn: true,
  lampBedOn: true,
  toiletOpen: false,
  toiletFlushing: false,
  bathtubBubbles: true,
  wardrobeOpen: false,
  autoDoorOpen: false,
  cooler1Open: false,
  cooler2Open: false,
  registerOpen: false,
  scannerFlash: false,
  washWaterOn: false,
  candlesOn: true,
  spaSteamOn: true,
  stageLightsOn: true,
  radioPlaying: false,
  toasterPopped: false,
  paintingOpen: false,
  safeOpen: false,
  safeLootSpawned: false,
  giftMachineBusy: false,
  mansionFloor: 1,
  rgbColorIdx: 0,
  jacuzziBubbles: true,
  pcOn: true,
};

export const INITIAL_CHARACTERS: CharacterState[] = [
  {
    id: 'char-luna',
    name: 'Luna',
    archetype: 'girl-pigtails',
    sceneId: 'house',
    mansionFloor: 1,
    x: 830,
    y: 520,
    facing: 1,
    emotion: 'happy',
    pose: 'stand',
    scale: 0.94,
    skinColor: '#F7C9A9',
    hairColor: '#7B4AE2',
    defaultHairColor: '#7B4AE2',
    outfitColor: '#FF6B6B',
    accentColor: '#FFE66D',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
  },
  {
    id: 'char-mateo',
    name: 'Mateo',
    archetype: 'boy-cap',
    sceneId: 'foodpark',
    x: 520,
    y: FLOOR_Y,
    facing: 1,
    emotion: 'happy',
    pose: 'stand',
    scale: 0.92,
    skinColor: '#E5AA7E',
    hairColor: '#4A2C2A',
    defaultHairColor: '#4A2C2A',
    outfitColor: '#2EC4B6',
    accentColor: '#3A86FF',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
  },
  {
    id: 'char-sofia',
    name: 'Sofía',
    archetype: 'woman-stylist',
    sceneId: 'salon',
    x: 920,
    y: FLOOR_Y,
    facing: -1,
    emotion: 'happy',
    pose: 'stand',
    scale: 1.04,
    skinColor: '#FAD4BD',
    hairColor: '#2D232E',
    defaultHairColor: '#2D232E',
    outfitColor: '#FFB703',
    accentColor: '#FF6B9D',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
  },
  {
    id: 'char-carlos',
    name: 'Carlos',
    archetype: 'man-beard',
    sceneId: 'supermarket',
    x: 420,
    y: FLOOR_Y,
    facing: 1,
    emotion: 'happy',
    pose: 'stand',
    scale: 1.08,
    skinColor: '#C68652',
    hairColor: '#3B2820',
    defaultHairColor: '#3B2820',
    outfitColor: '#26A69A',
    accentColor: '#FFE066',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
  },
  {
    id: 'char-mia',
    name: 'Mía',
    archetype: 'girl-curly',
    sceneId: null,
    x: 680,
    y: FLOOR_Y,
    facing: 1,
    emotion: 'love',
    pose: 'stand',
    scale: 0.92,
    skinColor: '#9C5E3A',
    hairColor: '#FF4D8D',
    defaultHairColor: '#FF4D8D',
    outfitColor: '#FFD166',
    accentColor: '#8338EC',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
  },
  {
    id: 'char-rosa',
    name: 'Rosa',
    archetype: 'grandma',
    sceneId: null,
    x: 840,
    y: FLOOR_Y,
    facing: -1,
    emotion: 'happy',
    pose: 'stand',
    scale: 0.98,
    skinColor: '#F3C6AE',
    hairColor: '#D6DBE2',
    defaultHairColor: '#D6DBE2',
    outfitColor: '#A78BFA',
    accentColor: '#FF85A1',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
  },
  {
    id: 'char-leo',
    name: 'Leo',
    archetype: 'baby',
    sceneId: 'house',
    mansionFloor: 2,
    x: 270,
    y: FLOOR_Y,
    facing: 1,
    emotion: 'surprised',
    pose: 'stand',
    scale: 0.68,
    skinColor: '#FBD7C1',
    hairColor: '#D9822B',
    defaultHairColor: '#D9822B',
    outfitColor: '#72DDF7',
    accentColor: '#FFE066',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
    isBaby: true,
  },
  {
    id: 'char-toby',
    name: 'Toby',
    archetype: 'pet-corgi',
    sceneId: 'house',
    mansionFloor: 1,
    x: 615,
    y: FLOOR_Y + 12,
    facing: -1,
    emotion: 'happy',
    pose: 'stand',
    scale: 0.72,
    skinColor: '#F4A261',
    hairColor: '#FFF3E0',
    defaultHairColor: '#FFF3E0',
    outfitColor: '#EF476F',
    accentColor: '#FFD166',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
    isPet: true,
  },
  {
    id: 'char-mishi',
    name: 'Mishi',
    archetype: 'pet-cat',
    sceneId: 'petshop',
    x: 450,
    y: 540,
    facing: -1,
    emotion: 'happy',
    pose: 'stand',
    scale: 0.7,
    skinColor: '#FFB3C6',
    hairColor: '#FFF5F8',
    defaultHairColor: '#FFF5F8',
    outfitColor: '#00F5D4',
    accentColor: '#FFD60A',
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
    isPet: true,
  },
];

// Hand anchor offsets relative to character root (x = center, y = feet baseline)
export function getHandOffsets(char: CharacterState): {
  left: { x: number; y: number };
  right: { x: number; y: number };
} {
  const s = char.scale;
  if (char.isPet) {
    return {
      left: { x: -24 * s, y: -32 * s },
      right: { x: 34 * s * char.facing, y: -42 * s }, // mouth/front paw for Toby!
    };
  }
  if (char.isBaby) {
    return {
      left: { x: -34 * s, y: -58 * s },
      right: { x: 34 * s, y: -58 * s },
    };
  }
  if (char.pose === 'sleep') {
    return {
      left: { x: -50 * s, y: -46 * s },
      right: { x: 50 * s, y: -46 * s },
    };
  }
  const sitShift = char.pose === 'sit' || char.pose === 'toilet' ? 22 * s : 0;
  return {
    left: { x: -40 * s, y: -88 * s + sitShift },
    right: { x: 40 * s, y: -88 * s + sitShift },
  };
}

export function getMouthPosition(char: CharacterState): { x: number; y: number } {
  const s = char.scale;
  if (char.isPet) {
    return { x: char.x + 28 * s * char.facing, y: char.y - 54 * s };
  }
  if (char.isBaby) {
    return { x: char.x, y: char.y - 86 * s };
  }
  if (char.pose === 'sleep') {
    return { x: char.x - 16 * s, y: char.y - 58 * s };
  }
  const sitShift = char.pose === 'sit' || char.pose === 'toilet' ? 24 * s : 0;
  return { x: char.x, y: char.y - 140 * s + sitShift };
}

export function getHeadPosition(char: CharacterState): { x: number; y: number } {
  const s = char.scale;
  if (char.isPet) return { x: char.x + 12 * s * char.facing, y: char.y - 68 * s };
  if (char.isBaby) return { x: char.x, y: char.y - 106 * s };
  const sitShift = char.pose === 'sit' || char.pose === 'toilet' ? 24 * s : 0;
  return { x: char.x, y: char.y - 175 * s + sitShift };
}

// Floor-aware seats for the 3-story Mansión de Millonario
export function getMansionSeats(floor: 1 | 2 | 3): SeatSlot[] {
  if (floor === 1) {
    return [
      { id: 'm1-sofa-1', x: 830, y: 520, pose: 'sit', width: 96, height: 115, facing: 1 },
      { id: 'm1-sofa-2', x: 945, y: 520, pose: 'sit', width: 96, height: 115, facing: -1 },
      { id: 'm1-pool-left', x: 1938, y: 632, pose: 'sit', width: 88, height: 110, facing: 1 },
      { id: 'm1-flamingo', x: 2010, y: 626, pose: 'sit', width: 92, height: 110, facing: -1 },
      { id: 'm1-pool-right', x: 2108, y: 632, pose: 'sit', width: 96, height: 110, facing: -1 },
      { id: 'm1-jacuzzi', x: 2303, y: 568, pose: 'sit', width: 130, height: 115, facing: -1 },
    ];
  }
  if (floor === 2) {
    return [
      { id: 'house-bed-1', x: 185, y: 490, pose: 'sleep', width: 115, height: 110, facing: 1 },
      { id: 'house-bed-2', x: 355, y: 490, pose: 'sleep', width: 115, height: 110, facing: -1 },
      { id: 'm2-vanity', x: 958, y: 535, pose: 'sit', width: 90, height: 110, facing: -1 },
      { id: 'm2-tub', x: 1660, y: 562, pose: 'sit', width: 220, height: 125, facing: -1 },
      { id: 'house-toilet', x: 2065, y: 505, pose: 'toilet', width: 95, height: 110, facing: -1 },
    ];
  }
  return [
    { id: 'm3-puff-pink', x: 144, y: 540, pose: 'sit', width: 100, height: 100, facing: 1 },
    { id: 'm3-puff-teal', x: 754, y: 540, pose: 'sit', width: 100, height: 100, facing: -1 },
    { id: 'm3-roof-sofa', x: 1675, y: 520, pose: 'sit', width: 140, height: 110, facing: 1 },
  ];
}

// Floor-aware interactive zones for the 3-story Mansión de Millonario
export function getMansionZones(floor: 1 | 2 | 3): InteractiveZone[] {
  if (floor === 1) {
    return [
      { id: 'm1-tv', type: 'tv', x: 220, y: 148, width: 440, height: 240 },
      { id: 'm1-fridge', type: 'fridge', x: 1334, y: 210, width: 192, height: 335 },
      { id: 'm1-jacuzzi', type: 'jacuzzi', x: 2225, y: 455, width: 155, height: 130 },
    ];
  }
  if (floor === 2) {
    return [
      { id: 'lamp-bed', type: 'lamp-bed', x: 488, y: 420, width: 74, height: 128 },
      { id: 'm2-vanity', type: 'vanity-mirror', x: 868, y: 225, width: 180, height: 220 },
      { id: 'bathtub', type: 'bathtub', x: 1480, y: 415, width: 360, height: 165 },
      { id: 'toilet', type: 'toilet', x: 1995, y: 428, width: 120, height: 150 },
    ];
  }
  return [
    { id: 'm3-ring-light', type: 'ring-light', x: 860, y: 225, width: 145, height: 165 },
    { id: 'm3-pc-gamer', type: 'pc-gamer', x: 210, y: 325, width: 460, height: 150 },
  ];
}

// Seat, bed & toilet slots per scene
export const SCENE_SEATS: Record<SceneId, SeatSlot[]> = {
  house: getMansionSeats(1),
  supermarket: [
    // Bench by entrance
    { id: 'super-bench-1', x: 215, y: 545, pose: 'sit', width: 90, height: 110, facing: 1 },
    // Shopping cart ride!
    { id: 'super-cart', x: 545, y: 532, pose: 'sit', width: 90, height: 100, facing: 1 },
    // Cashier stool
    { id: 'super-cashier', x: 1995, y: 538, pose: 'sit', width: 80, height: 100, facing: -1 },
  ],
  salon: [
    // Waiting sofa
    { id: 'salon-sofa-1', x: 205, y: 542, pose: 'sit', width: 90, height: 110, facing: 1 },
    { id: 'salon-sofa-2', x: 305, y: 542, pose: 'sit', width: 90, height: 110, facing: -1 },
    // Wash basin chair
    { id: 'salon-wash', x: 590, y: 538, pose: 'sit', width: 100, height: 110, facing: -1 },
    // Styling chairs
    { id: 'salon-chair-1', x: 1020, y: 528, pose: 'sit', width: 100, height: 110, facing: 1 },
    { id: 'salon-chair-2', x: 1320, y: 528, pose: 'sit', width: 100, height: 110, facing: -1 },
    // Spa massage bed
    { id: 'salon-bed', x: 1790, y: 525, pose: 'sleep', width: 160, height: 110, facing: 1 },
    // Spa hot tub
    { id: 'salon-tub', x: 2165, y: 536, pose: 'sit', width: 150, height: 110, facing: -1 },
  ],
  foodpark: [
    // Food Truck serving window (behind counter!)
    { id: 'fp-truck-left', x: 222, y: 548, pose: 'stand', width: 92, height: 155, facing: 1 },
    { id: 'fp-truck-right', x: 342, y: 548, pose: 'stand', width: 92, height: 155, facing: -1 },
    // Pizza & Ice Cream kiosk vendor spots (behind counter!)
    { id: 'fp-pizza-vendor', x: 857, y: 548, pose: 'stand', width: 110, height: 150, facing: 1 },
    { id: 'fp-ice-vendor', x: 1061, y: 548, pose: 'stand', width: 100, height: 150, facing: -1 },
    // Picnic Table 1 (x: 590)
    { id: 'fp-p1-l', x: 515, y: 530, pose: 'sit', width: 72, height: 105, facing: 1 },
    { id: 'fp-p1-r', x: 665, y: 530, pose: 'sit', width: 72, height: 105, facing: -1 },
    // Picnic Table 2 (x: 1265)
    { id: 'fp-p2-l', x: 1190, y: 530, pose: 'sit', width: 72, height: 105, facing: 1 },
    { id: 'fp-p2-r', x: 1340, y: 530, pose: 'sit', width: 72, height: 105, facing: -1 },
    // Checkered picnic blanket under big tree (x: 1595)
    { id: 'fp-blanket-1', x: 1545, y: 590, pose: 'sit', width: 78, height: 100, facing: 1 },
    { id: 'fp-blanket-2', x: 1640, y: 590, pose: 'sit', width: 78, height: 100, facing: -1 },
    // Music Stage spots (behind instruments!)
    { id: 'fp-stage-guitar', x: 1845, y: 520, pose: 'stand', width: 78, height: 135, facing: 1 },
    { id: 'fp-stage-piano', x: 1990, y: 520, pose: 'stand', width: 122, height: 135, facing: 1 },
    { id: 'fp-stage-drums', x: 2188, y: 520, pose: 'stand', width: 122, height: 135, facing: -1 },
  ],
  designer: [],
  petshop: [
    { id: 'pet-bed-1', x: 235, y: 536, pose: 'sit', width: 120, height: 100, facing: 1 },
    { id: 'pet-bed-2', x: 450, y: 536, pose: 'sit', width: 120, height: 100, facing: -1 },
    { id: 'pet-vet-table', x: 1120, y: 425, pose: 'sit', width: 150, height: 110, facing: 1 },
    { id: 'pet-bath-tub', x: 2000, y: 556, pose: 'sit', width: 220, height: 125, facing: -1 },
  ],
};

// Interactive furniture zones (click/tap to toggle doors, sound, TV, toilet, instruments!)
export const SCENE_ZONES: Record<SceneId, InteractiveZone[]> = {
  house: getMansionZones(1),
  supermarket: [
    { id: 'auto-door', type: 'auto-door', x: 80, y: 250, width: 195, height: 325 },
    { id: 'gift-machine', type: 'gift-machine', x: 295, y: 312, width: 160, height: 270 },
    { id: 'cooler-1', type: 'cooler-1', x: 1065, y: 245, width: 190, height: 320 },
    { id: 'cooler-2', type: 'cooler-2', x: 1285, y: 245, width: 190, height: 320 },
    { id: 'scanner', type: 'scanner', x: 1810, y: 405, width: 75, height: 68 },
    { id: 'register', type: 'register', x: 1875, y: 382, width: 105, height: 92 },
  ],
  salon: [
    { id: 'wash-basin', type: 'wash-basin', x: 470, y: 350, width: 115, height: 135 },
    { id: 'radio', type: 'radio', x: 1525, y: 382, width: 100, height: 75 },
    { id: 'candles', type: 'candles', x: 1680, y: 360, width: 85, height: 95 },
    { id: 'spa-tub', type: 'spa-tub', x: 2020, y: 405, width: 295, height: 165 },
  ],
  foodpark: [
    { id: 'fp-truck-reg', type: 'register', x: 160, y: 365, width: 240, height: 100 },
    { id: 'fp-pizza-kiosk', type: 'toaster', x: 770, y: 350, width: 175, height: 115 },
    { id: 'fp-ice-kiosk', type: 'register', x: 990, y: 350, width: 145, height: 115 },
    { id: 'fp-stage-lights', type: 'stage-lights', x: 1785, y: 176, width: 525, height: 56 },
    { id: 'fp-guitar-stand', type: 'guitar-stand', x: 1815, y: 390, width: 68, height: 130 },
    { id: 'fp-piano', type: 'piano', x: 1920, y: 420, width: 145, height: 96 },
    { id: 'fp-drums', type: 'drums', x: 2100, y: 380, width: 165, height: 142 },
  ],
  designer: [],
  petshop: [
    { id: 'pet-tub-zone', type: 'bathtub', x: 1840, y: 415, width: 320, height: 165 },
    { id: 'pet-radio', type: 'radio', x: 1050, y: 275, width: 145, height: 96 },
  ],
};

function p(
  id: string,
  sceneId: SceneId,
  kind: PropKind,
  category: PropCategory,
  x: number,
  y: number,
  scale = 1,
  extra?: Partial<PropItem>
): PropItem {
  return {
    id,
    sceneId,
    kind,
    category,
    x,
    y,
    scale,
    rotation: 0,
    heldByCharId: null,
    heldHand: null,
    wornByCharId: null,
    bounceKey: 0,
    zIndex: 10,
    ...extra,
  };
}

export function createInitialProps(): PropItem[] {
  return [
    // === MANSIÓN VIP: PISO 1 (Living Smart TV + Cocina Mármol + Piscina) ===
    p('h-remote', 'house', 'remote', 'toy', 440, 502, 1.08, {
      label: 'Control Remoto',
      mansionFloor: 1,
    }),
    p('h-iphone', 'house', 'iphone', 'toy', 385, 502, 1.0, {
      label: 'iPhone 18 Pro',
      isOn: false,
      mansionFloor: 1,
    }),
    p('h-pizza', 'house', 'pizza', 'food', 1560, 428, 1.14, {
      label: 'Pizza',
      isSheetSprite: true,
      mansionFloor: 1,
    }),
    p('h-milk', 'house', 'milk', 'drink', 1625, 424, 1.12, {
      label: 'Leche',
      isSheetSprite: true,
      mansionFloor: 1,
    }),
    p('h-cupcake', 'house', 'cupcake', 'food', 1685, 426, 1.08, {
      label: 'Cupcake',
      isSheetSprite: true,
      mansionFloor: 1,
    }),
    p('h-juice', 'house', 'juice', 'drink', 1735, 426, 0.94, {
      label: 'Jugo',
      mansionFloor: 1,
    }),
    p('h-apple', 'house', 'apple', 'food', 1785, 428, 1.04, {
      label: 'Manzana',
      isSheetSprite: true,
      mansionFloor: 1,
    }),

    // === MANSIÓN VIP: PISO 2 (Suite VIP + Vestidor + Baño Dorado) ===
    p('h-crown-h', 'house', 'crown', 'accessory', 722, 232, 1.05, {
      wearSlot: 'head',
      label: 'Corona',
      isSheetSprite: true,
      mansionFloor: 2,
    }),
    p('h-hoodie', 'house', 'hoodie', 'clothing', 670, 325, 1.14, {
      wearSlot: 'body',
      label: 'Buzo Rosa',
      isSheetSprite: true,
      mansionFloor: 2,
    }),
    p('h-rainbowshirt', 'house', 'rainbowshirt', 'clothing', 742, 325, 1.12, {
      wearSlot: 'body',
      label: 'Remera Arcoíris',
      isSheetSprite: true,
      mansionFloor: 2,
    }),
    p('h-overalls-h', 'house', 'overalls', 'clothing', 790, 412, 1.12, {
      wearSlot: 'body',
      label: 'Jardinero',
      isSheetSprite: true,
      mansionFloor: 2,
    }),
    p('h-duck', 'house', 'rubberduck', 'toy', 1745, 442, 0.9, {
      label: 'Patito',
      mansionFloor: 2,
    }),
    p('h-soap', 'house', 'soap', 'tool', 1525, 434, 0.82, {
      label: 'Jabón',
      mansionFloor: 2,
    }),

    // === MANSIÓN VIP: PISO 3 (Sala Gamer + Terraza VIP) ===
    p('h-joystick', 'house', 'joystick', 'toy', 355, 448, 1.12, {
      label: 'Joystick',
      isSheetSprite: true,
      mansionFloor: 3,
    }),
    p('h-radio', 'house', 'radio', 'toy', 1615, 488, 1.12, {
      label: 'Radio',
      isSheetSprite: true,
      mansionFloor: 3,
    }),
    p('h-teddy', 'house', 'teddybear', 'toy', 1720, 490, 1.14, {
      label: 'Osito',
      isSheetSprite: true,
      mansionFloor: 3,
    }),
    p('h-guitar', 'house', 'guitar', 'instrument', 1465, 495, 0.98, {
      label: 'Guitarra',
      mansionFloor: 3,
    }),

    // === SUPERMERCADO ===
    p('s-gift', 'supermarket', 'gift', 'toy', 375, 468, 1.15, { label: 'Regalo', isSheetSprite: true }),
    p('s-apple1', 'supermarket', 'apple', 'food', 670, 415, 1.04, { label: 'Manzana', isSheetSprite: true }),
    p('s-banana', 'supermarket', 'banana', 'food', 755, 412, 0.92, { label: 'Banana' }),
    p('s-straw', 'supermarket', 'strawberry', 'food', 815, 416, 0.82, { label: 'Frutilla' }),
    p('s-watermelon', 'supermarket', 'watermelon', 'food', 795, 490, 0.95, { label: 'Sandía' }),
    p('s-donut', 'supermarket', 'donut', 'food', 955, 412, 0.92, { label: 'Dona' }),
    p('s-cupcake', 'supermarket', 'cupcake', 'food', 925, 485, 1.1, { label: 'Cupcake', isSheetSprite: true }),
    p('s-milk1', 'supermarket', 'milk', 'drink', 1118, 355, 1.1, { label: 'Leche', isSheetSprite: true }),
    p('s-milk2', 'supermarket', 'milk', 'drink', 1188, 355, 1.05, { label: 'Leche', isSheetSprite: true }),
    p('s-pizza', 'supermarket', 'pizza', 'food', 1140, 445, 1.1, { label: 'Pizza', isSheetSprite: true }),
    p('s-ice1', 'supermarket', 'icecream', 'food', 1350, 445, 0.9, { label: 'Helado' }),
    p('s-soda1', 'supermarket', 'soda', 'drink', 1335, 355, 0.9, { label: 'Gaseosa' }),
    p('s-sunhat', 'supermarket', 'sunhat', 'accessory', 1595, 360, 1.1, {
      wearSlot: 'head',
      label: 'Sombrero Sol',
      isSheetSprite: true,
    }),
    p('s-bag', 'supermarket', 'bag', 'toy', 1735, 530, 1.0, { label: 'Bolsa' }),
    p('s-bouquet1', 'supermarket', 'bouquet', 'toy', 2165, 485, 1.0, { label: 'Flores' }),

    // === PELUQUERÍA & SPA ===
    p('sa-dryer', 'salon', 'hairdryer', 'tool', 945, 434, 1.16, { label: 'Secador', isSheetSprite: true }),
    p('sa-scissors', 'salon', 'scissors', 'tool', 885, 440, 0.92, { label: 'Tijera' }),
    p('sa-comb', 'salon', 'comb', 'tool', 1005, 442, 0.88, { label: 'Peine' }),
    p('sa-spray', 'salon', 'spray', 'tool', 1205, 438, 0.88, { label: 'Spray' }),
    p('sa-dye-pink', 'salon', 'dye-pink', 'dye', 765, 342, 0.9, { dyeColor: '#FF4D8D', label: 'Tintura Rosa' }),
    p('sa-dye-blue', 'salon', 'dye-blue', 'dye', 815, 342, 0.9, { dyeColor: '#3A86FF', label: 'Tintura Azul' }),
    p('sa-dye-gold', 'salon', 'dye-gold', 'dye', 1435, 342, 0.9, { dyeColor: '#FFBE0B', label: 'Tintura Dorada' }),
    p('sa-dye-mint', 'salon', 'dye-mint', 'dye', 1485, 342, 0.9, { dyeColor: '#06D6A0', label: 'Tintura Menta' }),
    p('sa-starglasses', 'salon', 'starglasses', 'accessory', 1270, 436, 1.02, {
      wearSlot: 'glasses',
      label: 'Lentes Estrella',
      isSheetSprite: true,
    }),
    p('sa-heartglasses', 'salon', 'heartglasses', 'accessory', 1460, 432, 1.02, {
      wearSlot: 'glasses',
      label: 'Lentes Corazón',
      isSheetSprite: true,
    }),
    p('sa-crown', 'salon', 'crown', 'accessory', 790, 430, 1.02, {
      wearSlot: 'head',
      label: 'Corona',
      isSheetSprite: true,
    }),
    p('sa-sunhat', 'salon', 'sunhat', 'accessory', 250, 470, 1.05, {
      wearSlot: 'head',
      label: 'Sombrero Sol',
      isSheetSprite: true,
    }),
    p('sa-duck', 'salon', 'rubberduck', 'toy', 2210, 458, 0.85, { label: 'Patito' }),

    // === PARQUE DE COMIDAS (cartoon flat-style 2400×720!) ===
    p('fp-burger', 'foodpark', 'burger', 'food', 215, 434, 0.98, { label: 'Hamburguesa' }),
    p('fp-fries', 'foodpark', 'fries', 'food', 285, 432, 0.94, { label: 'Papas' }),
    p('fp-pizza', 'foodpark', 'pizza', 'food', 825, 434, 1.15, { label: 'Pizza', isSheetSprite: true }),
    p('fp-donut', 'foodpark', 'donut', 'food', 895, 434, 0.92, { label: 'Dona' }),
    p('fp-ice1', 'foodpark', 'icecream', 'food', 1030, 432, 0.92, { label: 'Helado' }),
    p('fp-cupcake', 'foodpark', 'cupcake', 'food', 1095, 434, 1.08, { label: 'Cupcake', isSheetSprite: true }),
    p('fp-milk', 'foodpark', 'milk', 'drink', 590, 456, 1.08, { label: 'Leche', isSheetSprite: true }),
    p('fp-apple', 'foodpark', 'apple', 'food', 1265, 456, 1.02, { label: 'Manzana', isSheetSprite: true }),
    p('fp-gift', 'foodpark', 'gift', 'toy', 1585, 578, 1.04, { label: 'Regalo', isSheetSprite: true }),
    p('fp-radio', 'foodpark', 'radio', 'toy', 1645, 578, 1.02, { label: 'Radio', isSheetSprite: true }),
    p('fp-joystick', 'foodpark', 'joystick', 'toy', 630, 460, 1.02, { label: 'Joystick', isSheetSprite: true }),

    // === GUARDERÍA DE MASCOTAS ===
    p('ps-duck', 'petshop', 'rubberduck', 'toy', 1895, 434, 0.92, { label: 'Patito' }),
    p('ps-soap', 'petshop', 'soap', 'tool', 2105, 434, 0.88, { label: 'Jabón' }),
    p('ps-milk', 'petshop', 'milk', 'drink', 1480, 405, 1.04, { label: 'Leche', isSheetSprite: true }),
    p('ps-apple', 'petshop', 'apple', 'food', 1560, 405, 0.96, { label: 'Manzana', isSheetSprite: true }),
    p('ps-teddy', 'petshop', 'teddybear', 'toy', 1640, 405, 1.04, { label: 'Osito', isSheetSprite: true }),
    p('ps-ball', 'petshop', 'ball', 'toy', 590, 560, 0.98, { label: 'Pelota', isSheetSprite: true }),
  ];
}
