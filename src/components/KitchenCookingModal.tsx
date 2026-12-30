import React, { useState } from 'react';
import { ChefHat, Flame, Sparkles, X } from 'lucide-react';
import {
  COOKING_INGREDIENTS,
  KITCHEN_RECIPES,
  KitchenRecipeEntry,
  matchKitchenRecipe,
} from '../game/albumData';
import { PropSvg } from './PropSvg';
import { SpriteSheetRegistry } from '../game/spriteSlicer';
import { PropCategory, PropKind } from '../game/types';
import { sound } from '../game/sound';

interface KitchenCookingModalProps {
  unlockedRecipeIds: string[];
  spriteRegistry: SpriteSheetRegistry;
  onCookedDish: (dish: {
    recipeId?: string;
    kind: PropKind;
    category: PropCategory;
    label: string;
    rewardCoins: number;
  }) => void;
  onClose: () => void;
}

export const KitchenCookingModal: React.FC<KitchenCookingModalProps> = ({
  unlockedRecipeIds,
  spriteRegistry,
  onCookedDish,
  onClose,
}) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [cooking, setCooking] = useState(false);
  const [result, setResult] = useState<{
    recipe: KitchenRecipeEntry | null;
    label: string;
    kind: PropKind;
    category: PropCategory;
    emoji: string;
    reward: number;
    isNew: boolean;
  } | null>(null);

  const handleToggleIngredient = (id: string) => {
    if (cooking) return;
    sound.unlock();
    sound.playPopIn();
    setResult(null);
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCook = () => {
    if (selected.length !== 2 || cooking) return;
    sound.unlock();
    sound.playStoveToggle(true);
    setCooking(true);
    setResult(null);

    window.setTimeout(() => {
      const matched = matchKitchenRecipe(selected[0], selected[1]);
      setCooking(false);
      if (matched) {
        const isNew = !unlockedRecipeIds.includes(matched.id);
        const reward = isNew ? matched.rewardCoins : 15;
        sound.playCrumpetReveal();
        setResult({
          recipe: matched,
          label: matched.name,
          kind: matched.resultKind,
          category: matched.resultCategory,
          emoji: matched.emoji,
          reward,
          isNew,
        });
        onCookedDish({
          recipeId: matched.id,
          kind: matched.resultKind,
          category: matched.resultCategory,
          label: matched.name,
          rewardCoins: reward,
        });
      } else {
        sound.playMagic();
        setResult({
          recipe: null,
          label: 'Sopa Sorpresa',
          kind: 'cupcake',
          category: 'food',
          emoji: '🍲',
          reward: 10,
          isNew: false,
        });
        onCookedDish({
          kind: 'cupcake',
          category: 'food',
          label: 'Bocado Sorpresa',
          rewardCoins: 10,
        });
      }
      setSelected([]);
    }, 1050);
  };

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-[#1A0E2E]/78 p-2 backdrop-blur-[2px] sm:p-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex max-h-[94dvh] w-full max-w-[660px] flex-col overflow-hidden rounded-[26px] border-[5px] border-[#2D232E] bg-[#FFFDF7] shadow-[0_12px_0_rgba(18,10,32,0.55)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b-[4px] border-[#2D232E] bg-[#FF9F1C] px-4 py-2.5 text-[#2D232E]">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-[3px] border-[#2D232E] bg-white">
              <ChefHat className="h-5 w-5 text-[#FF595E]" strokeWidth={2.9} />
            </div>
            <div className="leading-tight">
              <div className="text-base font-black sm:text-lg">Cocina Mágica</div>
              <div className="text-[11px] font-bold">¡Elegí 2 ingredientes y cociná platos reales!</div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar cocina"
            onClick={() => {
              sound.unlock();
              sound.playUI();
              onClose();
            }}
            className="cartoon-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#2D232E]"
            style={{ borderWidth: 3 }}
          >
            <X className="h-5 w-5" strokeWidth={3} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3 sm:p-4">
          {/* Magic Pot Stage */}
          <div className="flex flex-col items-center justify-center gap-2 rounded-[22px] border-[4px] border-[#2D232E] bg-gradient-to-b from-[#FFF3B0] to-[#FFE5EC] p-3 text-center">
            <div className="flex items-center gap-3">
              {[0, 1].map((slot) => {
                const ingId = selected[slot];
                const ing = COOKING_INGREDIENTS.find((x) => x.id === ingId);
                return (
                  <div
                    key={slot}
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl border-[3.5px] border-dashed border-[#2D232E] bg-white text-3xl ${
                      ing ? 'border-solid bg-[#FFD60A]/40' : 'opacity-65'
                    }`}
                  >
                    {ing ? ing.emoji : '+'}
                  </div>
                );
              })}
              <span className="text-xl font-black text-[#2D232E]">=</span>
              <div className={`flex h-20 w-20 items-center justify-center rounded-full border-[4px] border-[#2D232E] bg-[#24163A] text-white ${cooking ? 'animate-bounce' : ''}`}>
                {cooking ? (
                  <Flame className="h-10 w-10 animate-pulse text-[#FFD60A]" strokeWidth={2.5} />
                ) : result ? (
                  <PropSvg
                    kind={result.kind}
                    scale={1.08}
                    sheetImageUrl={spriteRegistry.props[result.kind]}
                  />
                ) : (
                  <span className="text-3xl">🍲</span>
                )}
              </div>
            </div>

            {result && (
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border-[3px] border-[#2D232E] bg-[#06D6A0] px-4 py-1 text-xs font-black text-[#2D232E] sm:text-sm">
                <Sparkles className="h-4 w-4" strokeWidth={2.8} />
                <span>
                  {result.isNew ? `¡Nueva receta! ${result.label}` : `¡Listo! ${result.label}`} (+${result.reward})
                </span>
              </div>
            )}

            <button
              type="button"
              disabled={selected.length !== 2 || cooking}
              onClick={handleCook}
              className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FF595E] px-6 py-2 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-45"
              style={{ borderWidth: 3.5 }}
            >
              <Flame className="h-4 w-4" strokeWidth={2.9} />
              <span>{cooking ? 'Cocinando...' : '¡Cocinar!'}</span>
            </button>
          </div>

          {/* Ingredient Grid */}
          <div className="grid grid-cols-4 gap-2">
            {COOKING_INGREDIENTS.map((ing) => {
              const active = selected.includes(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => handleToggleIngredient(ing.id)}
                  className={`cartoon-btn flex cursor-pointer flex-col items-center justify-center rounded-2xl p-2 text-center transition-transform active:scale-95 ${
                    active ? 'ring-4 ring-[#06D6A0] scale-103' : 'bg-white'
                  }`}
                  style={{ borderWidth: 3, backgroundColor: active ? ing.color : undefined }}
                >
                  <span className="text-2xl leading-none">{ing.emoji}</span>
                  <span className="mt-1 text-[11px] font-black text-[#2D232E]">{ing.label}</span>
                </button>
              );
            })}
          </div>

          {/* Compact Recipe Hint Strip */}
          <div className="rounded-2xl border-[3px] border-[#2D232E] bg-[#F3E8FF] p-2">
            <div className="mb-1 text-[10px] font-black uppercase text-[#5A189A]">
              Pistas de recetas ({unlockedRecipeIds.length}/{KITCHEN_RECIPES.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {KITCHEN_RECIPES.map((rec) => {
                const a = COOKING_INGREDIENTS.find((i) => i.id === rec.ingredients[0])?.emoji;
                const b = COOKING_INGREDIENTS.find((i) => i.id === rec.ingredients[1])?.emoji;
                const done = unlockedRecipeIds.includes(rec.id);
                return (
                  <span
                    key={rec.id}
                    className={`rounded-full border-2 border-[#2D232E] px-2 py-0.5 text-[10px] font-black ${
                      done ? 'bg-[#06D6A0] text-[#2D232E]' : 'bg-white text-[#2D232E]/80'
                    }`}
                  >
                    {a}+{b} = {done ? rec.emoji : '?'}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
