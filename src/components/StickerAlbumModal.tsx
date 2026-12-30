import React from 'react';
import { BookOpen, Lock, Sparkles, X } from 'lucide-react';
import { AlbumState, KITCHEN_RECIPES, SECRET_CRUMPETS } from '../game/albumData';
import { PropSvg } from './PropSvg';
import { SpriteSheetRegistry } from '../game/spriteSlicer';
import { sound } from '../game/sound';

interface StickerAlbumModalProps {
  album: AlbumState;
  spriteRegistry: SpriteSheetRegistry;
  onClose: () => void;
}

export const StickerAlbumModal: React.FC<StickerAlbumModalProps> = ({
  album,
  spriteRegistry,
  onClose,
}) => {
  const totalItems = SECRET_CRUMPETS.length + KITCHEN_RECIPES.length;
  const totalUnlocked = album.unlockedCrumpets.length + album.unlockedRecipes.length;
  const pct = Math.round((totalUnlocked / Math.max(1, totalItems)) * 100);

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-[#1A0E2E]/78 p-2 backdrop-blur-[2px] sm:p-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex max-h-[92dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-[26px] border-[5px] border-[#2D232E] bg-[#FFFDF7] shadow-[0_12px_0_rgba(18,10,32,0.55)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b-[4px] border-[#2D232E] bg-[#9B5DE5] px-4 py-2.5 text-white">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-[3px] border-[#2D232E] bg-[#FFD60A] text-[#2D232E]">
              <BookOpen className="h-5 w-5" strokeWidth={2.9} />
            </div>
            <div className="leading-tight">
              <div className="text-base font-black sm:text-lg">Álbum de Secretos</div>
              <div className="text-[11px] font-bold text-white/90">
                {totalUnlocked}/{totalItems} figuritas descubiertas ({pct}%)
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar álbum"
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

        {/* Progress Bar */}
        <div className="shrink-0 bg-[#F3E8FF] px-4 py-2">
          <div className="h-4 w-full overflow-hidden rounded-full border-[3px] border-[#2D232E] bg-white p-0.5">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${pct}%`,
                background: 'linear-gradient(90deg, #FF5D8F, #FFD60A, #06D6A0)',
              }}
            />
          </div>
        </div>

        {/* Stickers */}
        <div className="flex-1 space-y-4 overflow-y-auto p-3 sm:p-4">
          {/* Secret Crumpets */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-sm font-black text-[#2D232E]">
              <Sparkles className="h-4 w-4 text-[#FF5D8F]" strokeWidth={2.8} />
              <span>Crumpets Secretos ({album.unlockedCrumpets.length}/{SECRET_CRUMPETS.length})</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SECRET_CRUMPETS.map((cr) => {
                const unlocked = album.unlockedCrumpets.includes(cr.id);
                return (
                  <div
                    key={cr.id}
                    className={`flex flex-col items-center justify-center rounded-[18px] border-[3.5px] border-[#2D232E] p-2 text-center ${
                      unlocked ? 'shadow-[0_4px_0_rgba(45,35,46,0.2)]' : 'bg-[#E2E8F0]/75'
                    }`}
                    style={{ backgroundColor: unlocked ? cr.color : undefined }}
                  >
                    <div className={`flex h-14 items-center justify-center ${unlocked ? '' : 'opacity-25 grayscale'}`}>
                      <PropSvg
                        kind={cr.id}
                        scale={0.95}
                        sheetImageUrl={spriteRegistry.props[cr.id]}
                      />
                    </div>
                    <div className="text-xs font-black text-[#2D232E]">
                      {unlocked ? cr.name : '???'}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-extrabold text-[#2D232E]">
                      {!unlocked && <Lock className="h-2.5 w-2.5" strokeWidth={3} />}
                      <span>{cr.pair[0]} + {cr.pair[1]}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kitchen Recipes */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-sm font-black text-[#2D232E]">
              <span>🍳</span>
              <span>Recetas de Cocina ({album.unlockedRecipes.length}/{KITCHEN_RECIPES.length})</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {KITCHEN_RECIPES.map((rec) => {
                const unlocked = album.unlockedRecipes.includes(rec.id);
                return (
                  <div
                    key={rec.id}
                    className={`flex flex-col items-center justify-center rounded-[18px] border-[3.5px] border-[#2D232E] p-2 text-center ${
                      unlocked ? 'shadow-[0_4px_0_rgba(45,35,46,0.2)]' : 'bg-[#E2E8F0]/75'
                    }`}
                    style={{ backgroundColor: unlocked ? rec.color : undefined }}
                  >
                    <div className={`text-3xl leading-none ${unlocked ? '' : 'opacity-30 grayscale'}`}>
                      {rec.emoji}
                    </div>
                    <div className="mt-1 text-xs font-black text-[#2D232E]">
                      {unlocked ? rec.name : 'Receta secreta'}
                    </div>
                    <div className="mt-0.5 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-extrabold text-[#2D232E]">
                      {unlocked ? `+$${rec.rewardCoins}` : '¡Probá en la Cocina!'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
