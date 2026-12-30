import { PropCategory, PropKind } from './types';

export type FoodStallId = 'truck' | 'pizza' | 'icecream';

export interface StallMenuItem {
  id: string;
  label: string;
  price: number;
  kind: PropKind;
  category: PropCategory;
  comboItems?: Array<{ kind: PropKind; category: PropCategory; label: string }>;
  badge?: string;
}

export interface FoodStallMeta {
  id: FoodStallId;
  name: string;
  shortLabel: string;
  emoji: string;
  subtitle: string;
  color: string;
  accent: string;
  buttonX: number;
  buttonY: number;
  dropX: number;
  dropY: number;
  vendorSeatIds: string[];
  items: StallMenuItem[];
}

export const FOOD_STALLS: FoodStallMeta[] = [
  {
    id: 'truck',
    name: 'Food Truck Burger',
    shortLabel: 'Burger',
    emoji: '🍔',
    subtitle: 'Hamburguesas y combos recién hechos',
    color: '#FF595E',
    accent: '#FFD60A',
    buttonX: 282,
    buttonY: 486,
    dropX: 270,
    dropY: 428,
    vendorSeatIds: ['fp-truck-left', 'fp-truck-right'],
    items: [
      { id: 'tr-burger', label: 'Hamburguesa', price: 120, kind: 'burger', category: 'food' },
      { id: 'tr-fries', label: 'Papas Fritas', price: 80, kind: 'fries', category: 'food' },
      { id: 'tr-hotdog', label: 'Pancho', price: 90, kind: 'hotdog', category: 'food' },
      { id: 'tr-soda', label: 'Gaseosa', price: 60, kind: 'soda', category: 'drink' },
      {
        id: 'tr-combo',
        label: 'Combo Súper',
        price: 220,
        kind: 'burger',
        category: 'food',
        badge: 'AHORRO',
        comboItems: [
          { kind: 'burger', category: 'food', label: 'Hamburguesa' },
          { kind: 'fries', category: 'food', label: 'Papas Fritas' },
          { kind: 'soda', category: 'drink', label: 'Gaseosa' },
        ],
      },
    ],
  },
  {
    id: 'pizza',
    name: 'Pizzería Bella',
    shortLabel: 'Pizza',
    emoji: '🍕',
    subtitle: 'Pizzas calentitas y algo rico',
    color: '#FF9F1C',
    accent: '#FFF3B0',
    buttonX: 857,
    buttonY: 492,
    dropX: 855,
    dropY: 428,
    vendorSeatIds: ['fp-pizza-vendor'],
    items: [
      { id: 'pz-pizza', label: 'Pizza', price: 110, kind: 'pizza', category: 'food' },
      { id: 'pz-donut', label: 'Dona', price: 65, kind: 'donut', category: 'food' },
      { id: 'pz-cheese', label: 'Queso', price: 75, kind: 'cheese', category: 'food' },
      { id: 'pz-juice', label: 'Jugo', price: 55, kind: 'juice', category: 'drink' },
      {
        id: 'pz-combo',
        label: 'Combo Fiesta',
        price: 185,
        kind: 'pizza',
        category: 'food',
        badge: 'POPULAR',
        comboItems: [
          { kind: 'pizza', category: 'food', label: 'Pizza' },
          { kind: 'donut', category: 'food', label: 'Dona' },
          { kind: 'juice', category: 'drink', label: 'Jugo' },
        ],
      },
    ],
  },
  {
    id: 'icecream',
    name: 'Heladería Dulce',
    shortLabel: 'Helado',
    emoji: '🍦',
    subtitle: 'Helados, postres y licuados',
    color: '#FF70A6',
    accent: '#A8E6CF',
    buttonX: 1061,
    buttonY: 492,
    dropX: 1060,
    dropY: 428,
    vendorSeatIds: ['fp-ice-vendor'],
    items: [
      { id: 'ic-ice', label: 'Helado', price: 70, kind: 'icecream', category: 'food' },
      { id: 'ic-cupcake', label: 'Cupcake', price: 85, kind: 'cupcake', category: 'food' },
      { id: 'ic-cotton', label: 'Algodón', price: 90, kind: 'cottoncandy', category: 'food' },
      { id: 'ic-smoothie', label: 'Licuado', price: 95, kind: 'smoothie', category: 'drink' },
      { id: 'ic-boba', label: 'Boba Tea', price: 100, kind: 'boba', category: 'drink', badge: 'NUEVO' },
    ],
  },
];

export interface HouseChore {
  id: string;
  title: string;
  place: string;
  reward: number;
  emoji: string;
  color: string;
  actionLabel: string;
}

export const HOUSE_CHORES: HouseChore[] = [
  {
    id: 'make-bed',
    title: 'Tender la cama',
    place: 'Dormitorio',
    reward: 120,
    emoji: '🛏️',
    color: '#C5A3FF',
    actionLabel: 'Estirar sábanas',
  },
  {
    id: 'wash-dishes',
    title: 'Lavar los platos',
    place: 'Cocina',
    reward: 150,
    emoji: '🧼',
    color: '#4CC9F0',
    actionLabel: 'Enjuagar',
  },
  {
    id: 'sweep-living',
    title: 'Barrer el living',
    place: 'Living',
    reward: 130,
    emoji: '🧹',
    color: '#FFE066',
    actionLabel: 'Barrer',
  },
  {
    id: 'tidy-toys',
    title: 'Guardar juguetes',
    place: 'Sala Gamer',
    reward: 100,
    emoji: '🧸',
    color: '#FF99C8',
    actionLabel: 'Guardar',
  },
  {
    id: 'walk-toby',
    title: 'Cuidar a Toby',
    place: 'Jardín',
    reward: 140,
    emoji: '🐶',
    color: '#FFB703',
    actionLabel: 'Acariciar',
  },
  {
    id: 'set-table',
    title: 'Poner la mesa',
    place: 'Cocina',
    reward: 110,
    emoji: '🍽️',
    color: '#A8E6CF',
    actionLabel: 'Colocar',
  },
];

export interface ParentHelper {
  id: string;
  name: string;
  role: string;
  color: string;
  charId: string;
  bonusLabel: string;
}

export const PARENT_HELPERS: ParentHelper[] = [
  {
    id: 'parent-sofia',
    name: 'Sofía',
    role: 'Mamá',
    color: '#FFB703',
    charId: 'char-sofia',
    bonusLabel: '+50% equipo',
  },
  {
    id: 'parent-carlos',
    name: 'Carlos',
    role: 'Papá',
    color: '#26A69A',
    charId: 'char-carlos',
    bonusLabel: '+50% equipo',
  },
  {
    id: 'parent-rosa',
    name: 'Rosa',
    role: 'Abuela',
    color: '#A78BFA',
    charId: 'char-rosa',
    bonusLabel: '+50% equipo',
  },
];

export const FAMILY_BONUS_REWARD = 500;
