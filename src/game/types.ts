export type SceneId = 'house' | 'supermarket' | 'salon' | 'foodpark' | 'designer' | 'petshop';

export type Emotion = 'happy' | 'angry' | 'surprised' | 'sleepy' | 'love';

export type Pose = 'stand' | 'sit' | 'sleep' | 'toilet';

export type CharacterArchetype =
  | 'girl-pigtails'
  | 'boy-cap'
  | 'woman-stylist'
  | 'man-beard'
  | 'girl-curly'
  | 'grandma'
  | 'baby'
  | 'pet-corgi'
  | 'pet-cat';

export type EyeStyle = 'round' | 'happy' | 'sleepy' | 'wink' | 'sparkle' | 'cat';
export type BrowStyle = 'none' | 'soft' | 'thick' | 'arched' | 'angry';
export type MouthStyle = 'smile' | 'grin' | 'cat' | 'tiny' | 'kiss' | 'oh';
export type CheekStyle = 'none' | 'blush' | 'freckles' | 'both';
export type HairStyle = 'short' | 'bob' | 'pigtails' | 'curly' | 'bun' | 'spiky' | 'long' | 'bald';
export type OutfitType = 'tshirt' | 'hoodie' | 'overall' | 'dress' | 'stripes' | 'jacket';
export type HatStyle = 'none' | 'cap' | 'beanie' | 'crown' | 'bow' | 'bucket' | 'cat-ears';
export type GlassesStyle = 'none' | 'round' | 'square' | 'sun' | 'heart' | 'star';

export interface CustomAppearance {
  eyeStyle: EyeStyle;
  browStyle: BrowStyle;
  mouthStyle: MouthStyle;
  cheekStyle: CheekStyle;
  hairStyle: HairStyle;
  outfitType: OutfitType;
  pantsColor: string;
  hatStyle: HatStyle;
  hatColor: string;
  glassesStyle: GlassesStyle;
  glassesColor: string;
}

export interface CharacterState {
  id: string;
  name: string;
  archetype: CharacterArchetype;
  sceneId: SceneId | null; // null means stored in the elevator dock
  x: number;
  y: number;
  facing: 1 | -1;
  emotion: Emotion;
  pose: Pose;
  scale: number;
  skinColor: string;
  hairColor: string;
  defaultHairColor: string;
  outfitColor: string;
  accentColor: string;
  leftHandItemId: string | null;
  rightHandItemId: string | null;
  isMouthOpen: boolean;
  isChewing: boolean;
  bounceKey: number;
  seatId: string | null;
  isPet?: boolean;
  isBaby?: boolean;
  isCustom?: boolean;
  slotIndex?: number;
  custom?: CustomAppearance;
  messyHair?: boolean;
  customImageUrl?: string;
  wornHeadItemId?: string | null;
  wornGlassesItemId?: string | null;
  wornBodyItemId?: string | null;
  wornFeetItemId?: string | null;
  mansionFloor?: 1 | 2 | 3;
}

export type PropKind =
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'watermelon'
  | 'carrot'
  | 'broccoli'
  | 'burger'
  | 'fries'
  | 'hotdog'
  | 'pizza'
  | 'donut'
  | 'cupcake'
  | 'icecream'
  | 'milk'
  | 'juice'
  | 'soda'
  | 'boba'
  | 'coffee'
  | 'tea'
  | 'bread'
  | 'cheese'
  | 'cookie'
  | 'cereal'
  | 'cake'
  | 'cottoncandy'
  | 'scissors'
  | 'hairdryer'
  | 'comb'
  | 'shampoo'
  | 'spray'
  | 'dye-pink'
  | 'dye-blue'
  | 'dye-gold'
  | 'dye-mint'
  | 'crown'
  | 'glasses'
  | 'starglasses'
  | 'heartglasses'
  | 'bunnyears'
  | 'sunhat'
  | 'bluecap'
  | 'rainbowshirt'
  | 'overalls'
  | 'hoodie'
  | 'backpack'
  | 'sneakers'
  | 'rubberduck'
  | 'soap'
  | 'toothbrush'
  | 'teddybear'
  | 'radio'
  | 'rattle'
  | 'ball'
  | 'book'
  | 'bouquet'
  | 'bag'
  | 'bill'
  | 'guitar'
  | 'mic'
  | 'pan'
  | 'cucumber'
  | 'balloon'
  | 'smoothie'
  | 'towel'
  | 'mirror'
  | 'diamond'
  | 'goldkey'
  | 'joystick'
  | 'iphone'
  | 'remote'
  | 'gift'
  | 'crumpet-gamer'
  | 'crumpet-royal'
  | 'crumpet-magic'
  | 'crumpet-crown'
  | 'crumpet-cat'
  | 'crumpet-duck'
  | 'crumpet-cloud'
  | 'crumpet-frog'
  | 'crumpet-dragon';

export type PropCategory =
  | 'food'
  | 'drink'
  | 'tool'
  | 'dye'
  | 'toy'
  | 'instrument'
  | 'accessory'
  | 'clothing'
  | 'crumpet';

export type WearSlot = 'head' | 'glasses' | 'body' | 'feet';

export interface PropItem {
  id: string;
  sceneId: SceneId;
  kind: PropKind;
  category: PropCategory;
  wearSlot?: WearSlot;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  dyeColor?: string;
  wrappedKind?: PropKind;
  wrappedCategory?: PropCategory;
  wrappedDyeColor?: string;
  wrappedImageUrl?: string;
  giftColor?: string;
  heldByCharId: string | null;
  heldHand: 'left' | 'right' | null;
  wornByCharId?: string | null;
  bounceKey: number;
  zIndex: number;
  customImageUrl?: string;
  isSheetSprite?: boolean;
  label?: string;
  isOn?: boolean;
  mansionFloor?: 1 | 2 | 3;
}

export interface SeatSlot {
  id: string;
  x: number; // world x center where character anchors
  y: number; // world y baseline
  pose: Pose; // 'sit' | 'sleep' | 'toilet'
  width: number;
  height: number;
  facing?: 1 | -1;
}

export interface InteractiveZone {
  id: string;
  type:
    | 'fridge'
    | 'tv'
    | 'lamp-living'
    | 'lamp-bed'
    | 'toilet'
    | 'bathtub'
    | 'wardrobe'
    | 'auto-door'
    | 'cooler-1'
    | 'cooler-2'
    | 'register'
    | 'scanner'
    | 'wash-basin'
    | 'candles'
    | 'spa-tub'
    | 'piano'
    | 'drums'
    | 'guitar-stand'
    | 'stage-lights'
    | 'radio'
    | 'toaster'
    | 'painting'
    | 'safe'
    | 'gift-machine'
    | 'ring-light'
    | 'jacuzzi'
    | 'pc-gamer'
    | 'vanity-mirror';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SceneInteractiveState {
  fridgeOpen: boolean;
  tvChannel: number; // 0 = off, 1..4 = channels
  lampLivingOn: boolean;
  lampBedOn: boolean;
  toiletOpen: boolean;
  toiletFlushing: boolean;
  bathtubBubbles: boolean;
  wardrobeOpen: boolean;
  autoDoorOpen: boolean;
  cooler1Open: boolean;
  cooler2Open: boolean;
  registerOpen: boolean;
  scannerFlash: boolean;
  washWaterOn: boolean;
  candlesOn: boolean;
  spaSteamOn: boolean;
  stageLightsOn: boolean;
  radioPlaying: boolean;
  toasterPopped: boolean;
  paintingOpen: boolean;
  safeOpen: boolean;
  safeLootSpawned: boolean;
  giftMachineBusy: boolean;
  mansionFloor: 1 | 2 | 3;
  rgbColorIdx: number;
  jacuzziBubbles: boolean;
  pcOn: boolean;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  color: string;
  shape: 'circle' | 'star' | 'heart' | 'crumb' | 'note' | 'bubble' | 'drop';
  size: number;
  duration: number;
}

export const WORLD_WIDTH = 2400;
export const HOUSE_WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 720;
export const FLOOR_Y = 585;
export const INK = '#2D232E';

export type WallStyleId =
  | 'cream'
  | 'pink'
  | 'mint'
  | 'sky'
  | 'lavender'
  | 'peach'
  | 'stars'
  | 'clouds'
  | 'stripes'
  | 'dots'
  | 'hearts'
  | 'tiles';

export type FloorStyleId =
  | 'wood-light'
  | 'wood-warm'
  | 'wood-dark'
  | 'rug-pink'
  | 'rug-mint'
  | 'rug-sky'
  | 'tile-check'
  | 'tile-mint';

export type FurnitureKind =
  | 'bed-pink'
  | 'bed-mint'
  | 'crib'
  | 'sofa-yellow'
  | 'sofa-pink'
  | 'armchair'
  | 'table-wood'
  | 'chair'
  | 'desk'
  | 'fridge'
  | 'stove'
  | 'sink-kitchen'
  | 'bathtub'
  | 'toilet'
  | 'wardrobe'
  | 'shelf'
  | 'lamp-floor'
  | 'lamp-table'
  | 'painting-heart'
  | 'painting-rainbow'
  | 'clock'
  | 'plant-tall'
  | 'plant-mini'
  | 'plush-bear'
  | 'rug-round'
  | 'tv'
  | 'laptop';

export interface PlacedFurniture {
  id: string;
  kind: FurnitureKind;
  x: number;
  y: number;
  flipped: boolean;
  isOpen?: boolean;
  isOn?: boolean;
  hasBubbles?: boolean;
  zIndex: number;
  bounceKey: number;
  mansionFloor?: 1 | 2 | 3;
}

export interface RoomSurface {
  wall: WallStyleId;
  floor: FloorStyleId;
}

export interface HomeDesignerState {
  rooms: [RoomSurface, RoomSurface, RoomSurface];
  items: PlacedFurniture[];
}

export const FOODPARK_WORLD_WIDTH = 2400;
export const DESIGNER_WORLD_WIDTH = 2400;

export type WeatherMode = 'sunny' | 'sunset' | 'night' | 'rain';

export type PlotId = 'plot-1' | 'plot-2' | 'plot-3';

export interface WalletState {
  coins: number;
  diamonds: number;
  unlockedPlots: PlotId[];
}

export interface PlotMeta {
  id: PlotId;
  name: string;
  price: number;
  roofColor: string;
  accentColor: string;
  badgeColor: string;
}

export function getSceneWidth(sceneId: SceneId): number {
  if (sceneId === 'house') return HOUSE_WORLD_WIDTH;
  if (sceneId === 'foodpark') return FOODPARK_WORLD_WIDTH;
  if (sceneId === 'designer') return DESIGNER_WORLD_WIDTH;
  return WORLD_WIDTH;
}
