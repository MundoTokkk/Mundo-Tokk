import {
  BrowStyle,
  CharacterState,
  CheekStyle,
  EyeStyle,
  FLOOR_Y,
  GlassesStyle,
  HairStyle,
  HatStyle,
  MouthStyle,
  OutfitType,
} from './types';

export const SKIN_TONES = [
  '#FDE2CF',
  '#F7C9A9',
  '#EAB48A',
  '#D99B6C',
  '#C68652',
  '#9C5E3A',
  '#7A462B',
  '#56301D',
];

export const HAIR_COLORS = [
  // Natural tones
  '#2D232E',
  '#4A2C2A',
  '#7F4F24',
  '#C48B45',
  '#E9B44C',
  '#E06D3B',
  '#D6DBE2',
  // Fantasy colors (pink, sky blue, green, purple, coral, etc.)
  '#FF4D8D',
  '#FF85C0',
  '#4CC9F0',
  '#3A86FF',
  '#06D6A0',
  '#52B788',
  '#9B5DE5',
  '#FF6B6B',
];

export const OUTFIT_COLORS = [
  '#FF6B6B',
  '#FF85A1',
  '#FFB703',
  '#FFE066',
  '#52B788',
  '#2EC4B6',
  '#4CC9F0',
  '#3A86FF',
  '#8338EC',
  '#C5A3FF',
  '#FFFFFF',
  '#3D405B',
];

export const PANTS_COLORS = [
  '#3D405B',
  '#2563EB',
  '#4CC9F0',
  '#52B788',
  '#FFB703',
  '#FF6B6B',
  '#8338EC',
  '#7F4F24',
  '#E2E8F0',
  '#2D232E',
];

export const ACCESSORY_COLORS = [
  '#FF595E',
  '#FF85A1',
  '#FFD60A',
  '#06D6A0',
  '#4CC9F0',
  '#3A86FF',
  '#9B5DE5',
  '#FFFFFF',
  '#2D232E',
];

export const EYE_STYLES: EyeStyle[] = ['round', 'happy', 'sleepy', 'wink', 'sparkle', 'cat'];
export const BROW_STYLES: BrowStyle[] = ['none', 'soft', 'thick', 'arched', 'angry'];
export const MOUTH_STYLES: MouthStyle[] = ['smile', 'grin', 'cat', 'tiny', 'kiss', 'oh'];
export const CHEEK_STYLES: CheekStyle[] = ['none', 'blush', 'freckles', 'both'];
export const HAIR_STYLES: HairStyle[] = [
  'short',
  'bob',
  'pigtails',
  'curly',
  'bun',
  'spiky',
  'long',
  'bald',
];
export const OUTFIT_TYPES: OutfitType[] = [
  'tshirt',
  'hoodie',
  'overall',
  'dress',
  'stripes',
  'jacket',
];
export const HAT_STYLES: HatStyle[] = [
  'none',
  'cap',
  'beanie',
  'crown',
  'bow',
  'bucket',
  'cat-ears',
];
export const GLASSES_STYLES: GlassesStyle[] = [
  'none',
  'round',
  'square',
  'sun',
  'heart',
  'star',
];

export function createDefaultCustomCharacter(slotIndex: number): CharacterState {
  const presets = [
    {
      name: 'Estrella',
      skinColor: '#F7C9A9',
      hairColor: '#FF4D8D',
      outfitColor: '#4CC9F0',
      accentColor: '#FFE066',
      hairStyle: 'pigtails' as HairStyle,
      outfitType: 'dress' as OutfitType,
      pantsColor: '#3D405B',
      eyeStyle: 'sparkle' as EyeStyle,
      browStyle: 'soft' as BrowStyle,
      mouthStyle: 'smile' as MouthStyle,
      cheekStyle: 'both' as CheekStyle,
      hatStyle: 'bow' as HatStyle,
      hatColor: '#FFD60A',
      glassesStyle: 'none' as GlassesStyle,
      glassesColor: '#2D232E',
    },
    {
      name: 'Nube',
      skinColor: '#D99B6C',
      hairColor: '#4CC9F0',
      outfitColor: '#FFB703',
      accentColor: '#FFFFFF',
      hairStyle: 'spiky' as HairStyle,
      outfitType: 'hoodie' as OutfitType,
      pantsColor: '#2563EB',
      eyeStyle: 'round' as EyeStyle,
      browStyle: 'thick' as BrowStyle,
      mouthStyle: 'grin' as MouthStyle,
      cheekStyle: 'freckles' as CheekStyle,
      hatStyle: 'cap' as HatStyle,
      hatColor: '#FF595E',
      glassesStyle: 'round' as GlassesStyle,
      glassesColor: '#2D232E',
    },
    {
      name: 'Menta',
      skinColor: '#9C5E3A',
      hairColor: '#06D6A0',
      outfitColor: '#C5A3FF',
      accentColor: '#FF85A1',
      hairStyle: 'curly' as HairStyle,
      outfitType: 'overall' as OutfitType,
      pantsColor: '#3A86FF',
      eyeStyle: 'happy' as EyeStyle,
      browStyle: 'arched' as BrowStyle,
      mouthStyle: 'cat' as MouthStyle,
      cheekStyle: 'blush' as CheekStyle,
      hatStyle: 'cat-ears' as HatStyle,
      hatColor: '#FF85A1',
      glassesStyle: 'heart' as GlassesStyle,
      glassesColor: '#FF595E',
    },
  ];
  const p = presets[slotIndex % presets.length];
  return {
    id: `custom-${slotIndex}`,
    name: p.name,
    archetype: 'girl-pigtails',
    sceneId: null, // stored in yellow bottom dock ready to use in any building!
    x: 640 + slotIndex * 60,
    y: FLOOR_Y,
    facing: 1,
    emotion: 'happy',
    pose: 'stand',
    scale: 0.96,
    skinColor: p.skinColor,
    hairColor: p.hairColor,
    defaultHairColor: p.hairColor,
    outfitColor: p.outfitColor,
    accentColor: p.accentColor,
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
    isCustom: true,
    slotIndex,
    custom: {
      eyeStyle: p.eyeStyle,
      browStyle: p.browStyle,
      mouthStyle: p.mouthStyle,
      cheekStyle: p.cheekStyle,
      hairStyle: p.hairStyle,
      outfitType: p.outfitType,
      pantsColor: p.pantsColor,
      hatStyle: p.hatStyle,
      hatColor: p.hatColor,
      glassesStyle: p.glassesStyle,
      glassesColor: p.glassesColor,
    },
  };
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomizeCustomCharacter(char: CharacterState): CharacterState {
  const hairColor = pick(HAIR_COLORS);
  const hatStyle = Math.random() < 0.72 ? pick(HAT_STYLES.filter((h) => h !== 'none')) : 'none';
  const glassesStyle =
    Math.random() < 0.55 ? pick(GLASSES_STYLES.filter((g) => g !== 'none')) : 'none';
  return {
    ...char,
    skinColor: pick(SKIN_TONES),
    hairColor,
    defaultHairColor: hairColor,
    outfitColor: pick(OUTFIT_COLORS),
    accentColor: pick(ACCESSORY_COLORS),
    bounceKey: char.bounceKey + 1,
    custom: {
      eyeStyle: pick(EYE_STYLES),
      browStyle: pick(BROW_STYLES),
      mouthStyle: pick(MOUTH_STYLES),
      cheekStyle: pick(CHEEK_STYLES),
      hairStyle: pick(HAIR_STYLES),
      outfitType: pick(OUTFIT_TYPES),
      pantsColor: pick(PANTS_COLORS),
      hatStyle,
      hatColor: pick(ACCESSORY_COLORS),
      glassesStyle,
      glassesColor: pick(ACCESSORY_COLORS),
    },
  };
}
