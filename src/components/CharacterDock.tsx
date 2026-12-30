import React from 'react';
import { Home, PawPrint, ShoppingBag, Scissors, Utensils, Users, ChevronDown } from 'lucide-react';
import { CharacterState, SceneId } from '../game/types';
import { CharacterSvg } from './CharacterSvg';
import { sound } from '../game/sound';

interface CharacterDockProps {
  characters: CharacterState[];
  currentSceneId: SceneId;
  isOpen: boolean;
  onToggle: () => void;
  onSpawnCharacter: (charId: string, clientX?: number, clientY?: number) => void;
  onStartDockDrag: (charId: string, e: React.PointerEvent) => void;
  isDraggingChar?: boolean;
}

const SCENE_BADGE: Record<SceneId, { bg: string; icon: React.ReactNode }> = {
  house: { bg: '#FF6B6B', icon: <Home className="h-3 w-3 text-white" strokeWidth={2.8} /> },
  supermarket: { bg: '#4CC9F0', icon: <ShoppingBag className="h-3 w-3 text-[#2D232E]" strokeWidth={2.8} /> },
  salon: { bg: '#F48FB1', icon: <Scissors className="h-3 w-3 text-[#2D232E]" strokeWidth={2.8} /> },
  foodpark: { bg: '#FFB703', icon: <Utensils className="h-3 w-3 text-[#2D232E]" strokeWidth={2.8} /> },
  designer: { bg: '#A8E6CF', icon: <Home className="h-3 w-3 text-[#2D232E]" strokeWidth={2.8} /> },
  petshop: { bg: '#06D6A0', icon: <PawPrint className="h-3 w-3 text-[#2D232E]" strokeWidth={2.8} /> },
};

export const CharacterDock: React.FC<CharacterDockProps> = ({
  characters,
  currentSceneId,
  isOpen,
  onToggle,
  onSpawnCharacter,
  onStartDockDrag,
  isDraggingChar = false,
}) => {
  const handleToggle = () => {
    sound.unlock();
    sound.playElevator();
    onToggle();
  };

  return (
    <div className="pointer-events-none fixed right-[max(0.65rem,env(safe-area-inset-right))] bottom-[max(0.65rem,env(safe-area-inset-bottom))] left-[max(0.65rem,env(safe-area-inset-left))] z-40 flex items-end justify-end gap-2 sm:gap-3">
      {/* Horizontal Character Elevator Bar */}
      {isOpen && (
        <div
          className={`animate-dock-in pointer-events-auto flex max-w-[calc(100vw-88px)] sm:max-w-[calc(100vw-110px)] items-center gap-1.5 sm:gap-2 overflow-x-auto rounded-[24px] sm:rounded-[28px] border-[4px] sm:border-[4.5px] border-[#2D232E] px-2 sm:px-3 py-1.5 sm:py-2 shadow-[0_8px_0_rgba(45,35,46,0.22)] no-scrollbar transition-colors ${
            isDraggingChar ? 'bg-[#FFE066]' : 'bg-[#FFF9E6]/95 backdrop-blur-xs'
          }`}
        >
          {characters.map((char) => {
            const inCurrentScene = char.sceneId === currentSceneId;
            const otherScene = char.sceneId && char.sceneId !== currentSceneId ? char.sceneId : null;
            return (
              <button
                key={char.id}
                type="button"
                aria-label={char.name}
                onPointerDown={(e) => {
                  sound.unlock();
                  onStartDockDrag(char.id, e);
                }}
                onClick={() => {
                  // Tap fallback also summons character cleanly
                  onSpawnCharacter(char.id);
                }}
                className={`group relative flex h-[62px] w-[56px] sm:h-[74px] sm:w-[66px] shrink-0 cursor-grab flex-col items-center justify-end overflow-visible rounded-[18px] sm:rounded-[20px] border-[3px] sm:border-[3.5px] border-[#2D232E] transition-transform duration-150 hover:-translate-y-1 hover:scale-105 active:scale-95 ${
                  inCurrentScene
                    ? 'bg-[#B8F2E6]'
                    : char.isCustom
                    ? 'bg-[#FFE5EC]'
                    : 'bg-white'
                }`}
                style={{ touchAction: 'none' }}
              >
                <div className="pointer-events-none flex h-[50px] w-[48px] sm:h-[60px] sm:w-[58px] items-end justify-center overflow-hidden rounded-[14px] sm:rounded-[16px]">
                  <div
                    className="flex origin-bottom items-end justify-center"
                    style={{
                      transform: char.isPet
                        ? 'scale(0.52) translateY(-10px)'
                        : char.isBaby
                        ? 'scale(0.44) translateY(-4px)'
                        : 'scale(0.30) translateY(2px)',
                    }}
                  >
                    <CharacterSvg character={{ ...char, pose: 'stand' }} compact />
                  </div>
                </div>
                {/* Tiny star badge on bottom-left for custom-created characters */}
                {char.isCustom && (
                  <span className="pointer-events-none absolute -top-2 -left-2 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border-[2.5px] border-[#2D232E] bg-[#FFD60A] text-[10px] sm:text-[12px] font-bold text-[#2D232E]">
                    ★
                  </span>
                )}
                {/* Tiny location badge if visiting another building */}
                {otherScene && (
                  <span
                    className="absolute -top-2 -right-2 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border-[2.5px] border-[#2D232E]"
                    style={{ backgroundColor: SCENE_BADGE[otherScene].bg }}
                  >
                    {SCENE_BADGE[otherScene].icon}
                  </span>
                )}
                {/* Tiny green check dot if already inside this scene */}
                {inCurrentScene && (
                  <span
                    className="absolute -top-2 -right-2 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border-[2.5px] border-[#2D232E] bg-[#80ED99] text-[10px] sm:text-[12px] font-bold text-[#2D232E]"
                  >
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Signature Bright Yellow Elevator Button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Personajes"
        className="cartoon-btn pointer-events-auto flex h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] shrink-0 cursor-pointer items-center justify-center rounded-[20px] sm:rounded-[24px] bg-[#FFD60A] text-[#2D232E]"
      >
        {isOpen ? (
          <ChevronDown className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={3.4} />
        ) : (
          <Users className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={3} />
        )}
      </button>
    </div>
  );
};
