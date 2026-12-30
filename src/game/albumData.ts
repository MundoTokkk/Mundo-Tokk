import { PropCategory, PropKind } from './types';

export interface SecretCrumpetEntry {
  id: PropKind;
  name: string;
  hint: string;
  color: string;
  pair: [string, string];
}

export interface KitchenRecipeEntry {
  id: string;
  name: string;
  resultKind: PropKind;
  resultCategory: PropCategory;
  ingredients: [string, string];
  emoji: string;
  color: string;
  rewardCoins: number;
}

export interface AlbumState {
  unlockedCrumpets: PropKind[];
  unlockedRecipes: string[];
}

export const ALBUM_STORAGE_KEY = 'mundo_toca_2d_album_v1';

export const SECRET_CRUMPETS: SecretCrumpetEntry[] = [
  { id: 'crumpet-crown', name: 'Crumpet Rey', hint: 'Pizza + Joystick', color: '#FFD60A', pair: ['🍕', '🎮'] },
  { id: 'crumpet-cat', name: 'Crumpet Gato', hint: 'Cupcake + Regalo', color: '#FF85A1', pair: ['🧁', '🎁'] },
  { id: 'crumpet-duck', name: 'Crumpet Pato', hint: 'Dona + Corona', color: '#72DDF7', pair: ['🍩', '👑'] },
  { id: 'crumpet-cloud', name: 'Crumpet Nube', hint: 'Leche + Osito', color: '#C5A3FF', pair: ['🥛', '🧸'] },
  { id: 'crumpet-frog', name: 'Crumpet Rana', hint: 'Manzana + Radio', color: '#4ADE80', pair: ['🍎', '📻'] },
  { id: 'crumpet-dragon', name: 'Crumpet Dragón', hint: 'Diamante + Helado', color: '#00F5D4', pair: ['💎', '🍦'] },
];

export const COOKING_INGREDIENTS: Array<{ id: string; label: string; emoji: string; color: string }> = [
  { id: 'flour', label: 'Harina', emoji: '🌾', color: '#FDE68A' },
  { id: 'cheese', label: 'Queso', emoji: '🧀', color: '#FFD60A' },
  { id: 'milk', label: 'Leche', emoji: '🥛', color: '#E0F7FA' },
  { id: 'strawberry', label: 'Frutilla', emoji: '🍓', color: '#FF85A1' },
  { id: 'chocolate', label: 'Chocolate', emoji: '🍫', color: '#DDA15E' },
  { id: 'meat', label: 'Carne', emoji: '🥩', color: '#FB7185' },
  { id: 'sugar', label: 'Azúcar', emoji: '✨', color: '#EDE9FE' },
  { id: 'orange', label: 'Naranja', emoji: '🍊', color: '#FDBA74' },
];

export const KITCHEN_RECIPES: KitchenRecipeEntry[] = [
  {
    id: 'rec-pizza',
    name: 'Pizza Especial',
    resultKind: 'pizza',
    resultCategory: 'food',
    ingredients: ['flour', 'cheese'],
    emoji: '🍕',
    color: '#FF9F1C',
    rewardCoins: 45,
  },
  {
    id: 'rec-burger',
    name: 'Super Burger',
    resultKind: 'burger',
    resultCategory: 'food',
    ingredients: ['meat', 'cheese'],
    emoji: '🍔',
    color: '#FF595E',
    rewardCoins: 45,
  },
  {
    id: 'rec-cupcake',
    name: 'Cupcake Mágico',
    resultKind: 'cupcake',
    resultCategory: 'food',
    ingredients: ['flour', 'strawberry'],
    emoji: '🧁',
    color: '#FF70A6',
    rewardCoins: 50,
  },
  {
    id: 'rec-donut',
    name: 'Dona Glaseada',
    resultKind: 'donut',
    resultCategory: 'food',
    ingredients: ['flour', 'sugar'],
    emoji: '🍩',
    color: '#C5A3FF',
    rewardCoins: 45,
  },
  {
    id: 'rec-icecream',
    name: 'Helado Cremoso',
    resultKind: 'icecream',
    resultCategory: 'food',
    ingredients: ['milk', 'chocolate'],
    emoji: '🍦',
    color: '#4CC9F0',
    rewardCoins: 55,
  },
  {
    id: 'rec-juice',
    name: 'Licuado Tropical',
    resultKind: 'juice',
    resultCategory: 'drink',
    ingredients: ['orange', 'milk'],
    emoji: '🧃',
    color: '#06D6A0',
    rewardCoins: 40,
  },
];

export function matchKitchenRecipe(a: string, b: string): KitchenRecipeEntry | null {
  const set = new Set([a, b]);
  return (
    KITCHEN_RECIPES.find((r) => set.has(r.ingredients[0]) && set.has(r.ingredients[1])) ?? null
  );
}

export function loadAlbumState(): AlbumState {
  if (typeof window === 'undefined') {
    return { unlockedCrumpets: [], unlockedRecipes: [] };
  }
  try {
    const raw = window.localStorage.getItem(ALBUM_STORAGE_KEY);
    if (!raw) return { unlockedCrumpets: [], unlockedRecipes: [] };
    const parsed = JSON.parse(raw) as Partial<AlbumState>;
    return {
      unlockedCrumpets: Array.isArray(parsed.unlockedCrumpets) ? parsed.unlockedCrumpets : [],
      unlockedRecipes: Array.isArray(parsed.unlockedRecipes) ? parsed.unlockedRecipes : [],
    };
  } catch {
    return { unlockedCrumpets: [], unlockedRecipes: [] };
  }
}

export function saveAlbumState(state: AlbumState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ALBUM_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
