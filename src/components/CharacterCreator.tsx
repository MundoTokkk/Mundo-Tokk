import React, { useState } from 'react';
import {
  Check,
  Dices,
  Glasses,
  Plus,
  Scissors,
  Shirt,
  Smile,
  Trash2,
  X,
} from 'lucide-react';
import {
  BrowStyle,
  CharacterState,
  CheekStyle,
  EyeStyle,
  GlassesStyle,
  HairStyle,
  HatStyle,
  INK,
  MouthStyle,
  OutfitType,
} from '../game/types';
import {
  ACCESSORY_COLORS,
  BROW_STYLES,
  CHEEK_STYLES,
  EYE_STYLES,
  GLASSES_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  HAT_STYLES,
  MOUTH_STYLES,
  OUTFIT_COLORS,
  OUTFIT_TYPES,
  PANTS_COLORS,
  SKIN_TONES,
  createDefaultCustomCharacter,
  randomizeCustomCharacter,
} from '../game/creatorData';
import { CharacterSvg } from './CharacterSvg';
import { sound } from '../game/sound';

type CreatorTab = 'face' | 'hair' | 'clothes' | 'accessories';

interface CharacterCreatorProps {
  customSlots: (CharacterState | null)[]; // length 3
  onUpdateSlot: (slotIndex: number, char: CharacterState | null) => void;
  onClose: () => void;
}

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({
  customSlots,
  onUpdateSlot,
  onClose,
}) => {
  const firstExisting = customSlots.findIndex((c) => c !== null);
  const [activeSlot, setActiveSlot] = useState<number>(firstExisting >= 0 ? firstExisting : 0);
  const [activeTab, setActiveTab] = useState<CreatorTab>('face');
  const [previewBounce, setPreviewBounce] = useState(0);

  const activeChar = customSlots[activeSlot];

  const handleSelectSlot = (idx: number) => {
    sound.unlock();
    if (customSlots[idx] === null) {
      sound.playMagic();
      const created = createDefaultCustomCharacter(idx);
      onUpdateSlot(idx, created);
    } else {
      sound.playUI();
    }
    setActiveSlot(idx);
    setPreviewBounce((b) => b + 1);
  };

  const handleCreateInCurrentSlot = () => {
    sound.unlock();
    sound.playMagic();
    const created = createDefaultCustomCharacter(activeSlot);
    onUpdateSlot(activeSlot, created);
    setPreviewBounce((b) => b + 1);
  };

  const handleDeleteSlot = () => {
    sound.unlock();
    sound.playDrop();
    onUpdateSlot(activeSlot, null);
  };

  const handleRandomize = () => {
    if (!activeChar) return;
    sound.unlock();
    sound.playMagic();
    onUpdateSlot(activeSlot, randomizeCustomCharacter(activeChar));
    setPreviewBounce((b) => b + 1);
  };

  const patchChar = (updates: Partial<CharacterState>) => {
    if (!activeChar) return;
    sound.unlock();
    sound.playUI();
    onUpdateSlot(activeSlot, {
      ...activeChar,
      ...updates,
      defaultHairColor: updates.hairColor ?? activeChar.defaultHairColor,
      bounceKey: activeChar.bounceKey + 1,
    });
    setPreviewBounce((b) => b + 1);
  };

  const patchCustom = (updates: Partial<NonNullable<CharacterState['custom']>>) => {
    if (!activeChar || !activeChar.custom) return;
    sound.unlock();
    sound.playUI();
    onUpdateSlot(activeSlot, {
      ...activeChar,
      custom: {
        ...activeChar.custom,
        ...updates,
      },
      bounceKey: activeChar.bounceKey + 1,
    });
    setPreviewBounce((b) => b + 1);
  };

  const handleDone = () => {
    sound.unlock();
    sound.playPopIn();
    onClose();
  };

  return (
    <div className="animate-scene-enter fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#FFF4E0]">
      {/* Subtle cartoon wall polka dots */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: 'radial-gradient(#FFD166 4px, transparent 4px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* TOP BAR: 3 Character Slots + Done Check Button */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        {/* 3 Custom Character Slots */}
        <div className="flex items-center gap-2.5">
          {[0, 1, 2].map((idx) => {
            const slotChar = customSlots[idx];
            const isSelected = activeSlot === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Personaje ${idx + 1}`}
                onClick={() => handleSelectSlot(idx)}
                className={`cartoon-btn relative flex h-[62px] w-[62px] cursor-pointer items-center justify-center overflow-hidden rounded-[20px] ${
                  isSelected
                    ? 'bg-[#FFE066] ring-4 ring-[#FF595E]'
                    : slotChar
                    ? 'bg-[#B8F2E6]'
                    : 'bg-white'
                }`}
              >
                {slotChar ? (
                  <div
                    className="pointer-events-none origin-bottom"
                    style={{ transform: 'scale(0.28) translateY(14px)' }}
                  >
                    <CharacterSvg character={{ ...slotChar, pose: 'stand' }} compact />
                  </div>
                ) : (
                  <Plus className="h-8 w-8 text-[#2D232E]/70" strokeWidth={3.4} />
                )}
              </button>
            );
          })}

          {activeChar && (
            <button
              type="button"
              aria-label="Borrar"
              onClick={handleDeleteSlot}
              className="cartoon-btn ml-1 flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-[16px] bg-[#FFB3C6] text-[#2D232E]"
            >
              <Trash2 className="h-5 w-5" strokeWidth={2.8} />
            </button>
          )}
        </div>

        {/* Done / Save & Return Button */}
        <button
          type="button"
          aria-label="Guardar y volver"
          onClick={handleDone}
          className="cartoon-btn flex h-[58px] cursor-pointer items-center gap-2 rounded-[20px] bg-[#80ED99] px-5 text-[#2D232E]"
        >
          <Check className="h-8 w-8" strokeWidth={3.6} />
        </button>
      </header>

      {/* MAIN STUDIO AREA: Live Stage (left) + Visual Picker Drawer (right) */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-row items-stretch gap-4 px-4 pb-4">
        {/* LEFT STAGE: Live Character Pedestal */}
        <div className="relative flex w-[38%] min-w-[240px] max-w-[460px] flex-col items-center justify-center rounded-[32px] border-[5px] border-[#2D232E] bg-gradient-to-b from-[#A2E3FF] to-[#D4F5FF] shadow-[0_8px_0_rgba(45,35,46,0.18)]">
          {/* Decorative sunburst circles */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35" />

          {activeChar ? (
            <>
              <button
                type="button"
                aria-label="Previsualizar"
                onClick={() => {
                  sound.unlock();
                  sound.playPopIn();
                  setPreviewBounce((b) => b + 1);
                }}
                className="relative z-10 flex cursor-pointer items-end justify-center pt-4"
              >
                <div
                  key={`${activeChar.id}-${previewBounce}`}
                  className="animate-cartoon-bounce"
                  style={{ transformOrigin: 'center bottom' }}
                >
                  <CharacterSvg
                    character={{ ...activeChar, pose: 'stand', emotion: 'happy' }}
                    size={1.32}
                    compact
                  />
                </div>
              </button>

              {/* Colorful cartoon pedestal */}
              <div className="relative z-0 -mt-5 h-10 w-[210px] rounded-full border-[5px] border-[#2D232E] bg-[#FFD60A] shadow-[0_6px_0_rgba(45,35,46,0.2)]" />

              {/* Randomize Dice button */}
              <button
                type="button"
                aria-label="Aleatorio"
                onClick={handleRandomize}
                className="cartoon-btn absolute right-4 bottom-4 flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-[18px] bg-[#FF70A6] text-white"
              >
                <Dices className="h-7 w-7" strokeWidth={2.8} />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleCreateInCurrentSlot}
              className="cartoon-btn flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[28px] bg-[#FFE066] px-8 py-7 text-[#2D232E]"
            >
              <Plus className="h-14 w-14" strokeWidth={3.5} />
            </button>
          )}
        </div>

        {/* RIGHT PICKER DRAWER */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[32px] border-[5px] border-[#2D232E] bg-white shadow-[0_8px_0_rgba(45,35,46,0.18)]">
          {/* Icon Category Tabs */}
          <div className="flex shrink-0 items-center justify-around gap-2 border-b-[4.5px] border-[#2D232E] bg-[#FFE5EC] p-2.5">
            {(
              [
                { id: 'face', icon: <Smile className="h-7 w-7" strokeWidth={2.8} />, bg: '#FFE066' },
                { id: 'hair', icon: <Scissors className="h-7 w-7" strokeWidth={2.8} />, bg: '#FF85A1' },
                { id: 'clothes', icon: <Shirt className="h-7 w-7" strokeWidth={2.8} />, bg: '#72DDF7' },
                { id: 'accessories', icon: <Glasses className="h-7 w-7" strokeWidth={2.8} />, bg: '#C5A3FF' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-label={tab.id}
                  onClick={() => {
                    sound.unlock();
                    sound.playUI();
                    setActiveTab(tab.id);
                  }}
                  className={`cartoon-btn flex h-[54px] flex-1 cursor-pointer items-center justify-center rounded-[18px] text-[#2D232E] ${
                    active ? '-translate-y-0.5 scale-[1.03]' : 'opacity-80'
                  }`}
                  style={{ backgroundColor: active ? tab.bg : '#FFFFFF' }}
                >
                  {tab.icon}
                </button>
              );
            })}
          </div>

          {/* Options Scroll Area */}
          {activeChar && activeChar.custom ? (
            <div className="flex-1 space-y-5 overflow-y-auto p-4 no-scrollbar">
              {activeTab === 'face' && (
                <>
                  {/* Skin Tones */}
                  <ColorRow
                    colors={SKIN_TONES}
                    selected={activeChar.skinColor}
                    onSelect={(c) => patchChar({ skinColor: c })}
                  />

                  {/* Eye Shapes */}
                  <OptionRow>
                    {EYE_STYLES.map((st) => (
                      <ThumbBtn
                        key={st}
                        active={activeChar.custom!.eyeStyle === st}
                        onClick={() => patchCustom({ eyeStyle: st })}
                      >
                        <EyeThumb style={st} />
                      </ThumbBtn>
                    ))}
                  </OptionRow>

                  {/* Brows */}
                  <OptionRow>
                    {BROW_STYLES.map((st) => (
                      <ThumbBtn
                        key={st}
                        active={activeChar.custom!.browStyle === st}
                        onClick={() => patchCustom({ browStyle: st })}
                      >
                        <BrowThumb style={st} />
                      </ThumbBtn>
                    ))}
                  </OptionRow>

                  {/* Mouths */}
                  <OptionRow>
                    {MOUTH_STYLES.map((st) => (
                      <ThumbBtn
                        key={st}
                        active={activeChar.custom!.mouthStyle === st}
                        onClick={() => patchCustom({ mouthStyle: st })}
                      >
                        <MouthThumb style={st} />
                      </ThumbBtn>
                    ))}
                  </OptionRow>

                  {/* Freckles & Blush */}
                  <OptionRow>
                    {CHEEK_STYLES.map((st) => (
                      <ThumbBtn
                        key={st}
                        active={activeChar.custom!.cheekStyle === st}
                        onClick={() => patchCustom({ cheekStyle: st })}
                      >
                        <CheekThumb style={st} />
                      </ThumbBtn>
                    ))}
                  </OptionRow>
                </>
              )}

              {activeTab === 'hair' && (
                <>
                  {/* Hairstyles */}
                  <OptionRow>
                    {HAIR_STYLES.map((st) => (
                      <ThumbBtn
                        key={st}
                        active={activeChar.custom!.hairStyle === st}
                        onClick={() => patchCustom({ hairStyle: st })}
                      >
                        <HairThumb style={st} color={activeChar.hairColor} />
                      </ThumbBtn>
                    ))}
                  </OptionRow>

                  {/* Hair Colors (natural + fantasy pink/sky blue/green/etc.) */}
                  <ColorRow
                    colors={HAIR_COLORS}
                    selected={activeChar.hairColor}
                    onSelect={(c) => patchChar({ hairColor: c })}
                  />
                </>
              )}

              {activeTab === 'clothes' && (
                <>
                  {/* Outfit Types */}
                  <OptionRow>
                    {OUTFIT_TYPES.map((st) => (
                      <ThumbBtn
                        key={st}
                        active={activeChar.custom!.outfitType === st}
                        onClick={() => patchCustom({ outfitType: st })}
                      >
                        <OutfitThumb style={st} color={activeChar.outfitColor} />
                      </ThumbBtn>
                    ))}
                  </OptionRow>

                  {/* Shirt / Dress Colors */}
                  <ColorRow
                    colors={OUTFIT_COLORS}
                    selected={activeChar.outfitColor}
                    onSelect={(c) => patchChar({ outfitColor: c })}
                  />

                  {/* Pants Colors */}
                  <div className="border-t-[3px] border-dashed border-[#2D232E]/15 pt-4">
                    <ColorRow
                      colors={PANTS_COLORS}
                      selected={activeChar.custom.pantsColor}
                      onSelect={(c) => patchCustom({ pantsColor: c })}
                      square
                    />
                  </div>
                </>
              )}

              {activeTab === 'accessories' && (
                <>
                  {/* Hats */}
                  <OptionRow>
                    {HAT_STYLES.map((st) => (
                      <ThumbBtn
                        key={st}
                        active={activeChar.custom!.hatStyle === st}
                        onClick={() => patchCustom({ hatStyle: st })}
                      >
                        <HatThumb style={st} color={activeChar.custom!.hatColor} />
                      </ThumbBtn>
                    ))}
                  </OptionRow>

                  <ColorRow
                    colors={ACCESSORY_COLORS}
                    selected={activeChar.custom.hatColor}
                    onSelect={(c) => patchCustom({ hatColor: c })}
                  />

                  <div className="border-t-[3px] border-dashed border-[#2D232E]/15 pt-4">
                    {/* Glasses */}
                    <OptionRow>
                      {GLASSES_STYLES.map((st) => (
                        <ThumbBtn
                          key={st}
                          active={activeChar.custom!.glassesStyle === st}
                          onClick={() => patchCustom({ glassesStyle: st })}
                        >
                          <GlassesThumb style={st} color={activeChar.custom!.glassesColor} />
                        </ThumbBtn>
                      ))}
                    </OptionRow>

                    <div className="mt-4">
                      <ColorRow
                        colors={ACCESSORY_COLORS}
                        selected={activeChar.custom.glassesColor}
                        onSelect={(c) => patchCustom({ glassesColor: c })}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <button
                type="button"
                onClick={handleCreateInCurrentSlot}
                className="cartoon-btn flex h-24 w-24 cursor-pointer items-center justify-center rounded-full bg-[#FFE066]"
              >
                <Plus className="h-12 w-12 text-[#2D232E]" strokeWidth={3.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* === Reusable Visual Picker Building Blocks === */

const OptionRow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-wrap items-center gap-2.5">{children}</div>
);

const ThumbBtn: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-[62px] w-[62px] cursor-pointer items-center justify-center rounded-[18px] border-[4px] border-[#2D232E] transition-transform duration-150 hover:scale-105 active:scale-95 ${
      active
        ? 'bg-[#FFE066] shadow-[0_4px_0_rgba(45,35,46,0.28)]'
        : 'bg-[#F8FAFC] hover:bg-[#FFF9E6]'
    }`}
  >
    {children}
  </button>
);

const ColorRow: React.FC<{
  colors: string[];
  selected: string;
  onSelect: (color: string) => void;
  square?: boolean;
}> = ({ colors, selected, onSelect, square = false }) => (
  <div className="flex flex-wrap items-center gap-2.5">
    {colors.map((c) => {
      const isSelected = selected.toLowerCase() === c.toLowerCase();
      return (
        <button
          key={c}
          type="button"
          aria-label={c}
          onClick={() => onSelect(c)}
          className={`h-[42px] w-[42px] cursor-pointer border-[3.5px] border-[#2D232E] transition-transform duration-150 hover:scale-110 active:scale-95 ${
            square ? 'rounded-[12px]' : 'rounded-full'
          } ${isSelected ? 'scale-110 ring-4 ring-[#FF595E]' : ''}`}
          style={{ backgroundColor: c }}
        />
      );
    })}
  </div>
);

/* === Mini Icon Thumbnails === */

const NoneX = () => <X className="h-7 w-7 text-[#94A3B8]" strokeWidth={3.2} />;

const EyeThumb: React.FC<{ style: EyeStyle }> = ({ style }) => (
  <svg width="46" height="28" viewBox="-23 -14 46 28">
    {style === 'happy' && (
      <g fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round">
        <path d="M -16 2 Q -10 -7 -4 2" />
        <path d="M 4 2 Q 10 -7 16 2" />
      </g>
    )}
    {style === 'sleepy' && (
      <g fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round">
        <path d="M -16 -1 Q -10 6 -4 -1" />
        <path d="M 4 -1 Q 10 6 16 -1" />
      </g>
    )}
    {style === 'wink' && (
      <>
        <circle cx="-10" cy="0" r="4.5" fill={INK} />
        <circle cx="-11.5" cy="-1.5" r="1.5" fill="#FFF" />
        <path d="M 4 2 Q 10 -6 16 2" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
      </>
    )}
    {style === 'sparkle' && (
      <>
        <circle cx="-10" cy="0" r="5.8" fill={INK} />
        <circle cx="-11.8" cy="-2" r="2.2" fill="#FFF" />
        <circle cx="10" cy="0" r="5.8" fill={INK} />
        <circle cx="8.2" cy="-2" r="2.2" fill="#FFF" />
      </>
    )}
    {style === 'cat' && (
      <>
        <ellipse cx="-10" cy="0" rx="4.5" ry="5.5" fill={INK} />
        <line x1="-14" y1="-4" x2="-19" y2="-7" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        <ellipse cx="10" cy="0" rx="4.5" ry="5.5" fill={INK} />
        <line x1="14" y1="-4" x2="19" y2="-7" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
      </>
    )}
    {style === 'round' && (
      <>
        <circle cx="-10" cy="0" r="4.5" fill={INK} />
        <circle cx="-11.5" cy="-1.5" r="1.5" fill="#FFF" />
        <circle cx="10" cy="0" r="4.5" fill={INK} />
        <circle cx="8.5" cy="-1.5" r="1.5" fill="#FFF" />
      </>
    )}
  </svg>
);

const BrowThumb: React.FC<{ style: BrowStyle }> = ({ style }) =>
  style === 'none' ? (
    <NoneX />
  ) : (
    <svg width="46" height="22" viewBox="-23 -11 46 22">
      <g fill="none" stroke={INK} strokeLinecap="round">
        {style === 'soft' && (
          <>
            <path d="M -17 2 Q -10 -4 -3 2" strokeWidth="3.2" />
            <path d="M 3 2 Q 10 -4 17 2" strokeWidth="3.2" />
          </>
        )}
        {style === 'thick' && (
          <>
            <line x1="-17" y1="0" x2="-4" y2="0" strokeWidth="5.2" />
            <line x1="4" y1="0" x2="17" y2="0" strokeWidth="5.2" />
          </>
        )}
        {style === 'arched' && (
          <>
            <path d="M -18 3 Q -10 -7 -3 2" strokeWidth="3.6" />
            <path d="M 3 2 Q 10 -7 18 3" strokeWidth="3.6" />
          </>
        )}
        {style === 'angry' && (
          <>
            <line x1="-17" y1="-3" x2="-4" y2="3" strokeWidth="4.2" />
            <line x1="17" y1="-3" x2="4" y2="3" strokeWidth="4.2" />
          </>
        )}
      </g>
    </svg>
  );

const MouthThumb: React.FC<{ style: MouthStyle }> = ({ style }) => (
  <svg width="40" height="28" viewBox="-20 -14 40 28">
    {style === 'smile' && <path d="M -10 -3 Q 0 8 10 -3" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />}
    {style === 'grin' && <path d="M -11 -5 Q 0 10 11 -5 Z" fill="#FFF" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />}
    {style === 'cat' && <path d="M -9 -2 Q -4 5 0 -1 Q 4 5 9 -2" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />}
    {style === 'tiny' && <line x1="-6" y1="0" x2="6" y2="0" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />}
    {style === 'kiss' && <path d="M -3 -5 Q 4 -2 0 1 Q 4 4 -3 7" fill="none" stroke="#E11D48" strokeWidth="3.8" strokeLinecap="round" />}
    {style === 'oh' && <circle cx="0" cy="0" r="6" fill="#7D2337" stroke={INK} strokeWidth="3.2" />}
  </svg>
);

const CheekThumb: React.FC<{ style: CheekStyle }> = ({ style }) =>
  style === 'none' ? (
    <NoneX />
  ) : (
    <svg width="46" height="32" viewBox="-23 -16 46 32">
      {(style === 'blush' || style === 'both') && (
        <>
          <ellipse cx="-11" cy="2" rx="7.5" ry="4.5" fill="#FF8FA3" />
          <ellipse cx="11" cy="2" rx="7.5" ry="4.5" fill="#FF8FA3" />
        </>
      )}
      {(style === 'freckles' || style === 'both') && (
        <g fill="#9C5E3A">
          <circle cx="-13" cy="1" r="1.9" />
          <circle cx="-8" cy="4" r="1.8" />
          <circle cx="-7" cy="-2" r="1.6" />
          <circle cx="13" cy="1" r="1.9" />
          <circle cx="8" cy="4" r="1.8" />
          <circle cx="7" cy="-2" r="1.6" />
        </g>
      )}
    </svg>
  );

const HairThumb: React.FC<{ style: HairStyle; color: string }> = ({ style, color }) =>
  style === 'bald' ? (
    <NoneX />
  ) : (
    <svg width="48" height="48" viewBox="-28 -28 56 56">
      {style === 'pigtails' && (
        <>
          <circle cx="-18" cy="2" r="9" fill={color} stroke={INK} strokeWidth="3" />
          <circle cx="18" cy="2" r="9" fill={color} stroke={INK} strokeWidth="3" />
        </>
      )}
      {style === 'bob' && (
        <rect x="-18" y="-12" width="36" height="30" rx="10" fill={color} stroke={INK} strokeWidth="3" />
      )}
      {style === 'long' && (
        <rect x="-18" y="-14" width="36" height="38" rx="10" fill={color} stroke={INK} strokeWidth="3" />
      )}
      {style === 'curly' && (
        <>
          <circle cx="-14" cy="-8" r="10" fill={color} stroke={INK} strokeWidth="2.8" />
          <circle cx="14" cy="-8" r="10" fill={color} stroke={INK} strokeWidth="2.8" />
          <circle cx="0" cy="-14" r="11" fill={color} stroke={INK} strokeWidth="2.8" />
        </>
      )}
      {style === 'bun' && (
        <circle cx="0" cy="-17" r="9" fill={color} stroke={INK} strokeWidth="3" />
      )}
      {style === 'spiky' && (
        <path d="M -16 -6 L -20 -18 L -8 -14 L 0 -24 L 8 -14 L 20 -18 L 16 -6 Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      )}
      {/* Base bangs */}
      <path d="M -15 2 C -15 -16 15 -16 15 2 C 8 -6 -8 -6 -15 2 Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );

const OutfitThumb: React.FC<{ style: OutfitType; color: string }> = ({ style, color }) => (
  <svg width="46" height="46" viewBox="-24 -24 48 48">
    {style === 'dress' ? (
      <path d="M -11 -16 L 11 -16 L 17 18 L -17 18 Z" fill={color} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
    ) : (
      <rect x="-13" y="-16" width="26" height="34" rx="8" fill={style === 'overall' ? '#FFF' : color} stroke={INK} strokeWidth="3.2" />
    )}
    {style === 'hoodie' && <line x1="-4" y1="-10" x2="-4" y2="2" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />}
    {style === 'overall' && (
      <>
        <rect x="-8" y="-15" width="4" height="12" fill={color} stroke={INK} strokeWidth="2" />
        <rect x="4" y="-15" width="4" height="12" fill={color} stroke={INK} strokeWidth="2" />
        <rect x="-12" y="-4" width="24" height="20" rx="5" fill={color} stroke={INK} strokeWidth="2.8" />
      </>
    )}
    {style === 'stripes' && (
      <>
        <rect x="-12" y="-8" width="24" height="5" fill="#FFF" opacity="0.85" />
        <rect x="-12" y="2" width="24" height="5" fill="#FFF" opacity="0.85" />
      </>
    )}
    {style === 'jacket' && <rect x="-4" y="-15" width="8" height="32" fill="#FFF" stroke={INK} strokeWidth="2.4" />}
  </svg>
);

const HatThumb: React.FC<{ style: HatStyle; color: string }> = ({ style, color }) =>
  style === 'none' ? (
    <NoneX />
  ) : (
    <svg width="48" height="38" viewBox="-24 -19 48 38">
      {style === 'cap' && (
        <>
          <path d="M -16 8 C -16 -12 16 -12 16 8 Z" fill={color} stroke={INK} strokeWidth="3" />
          <path d="M -4 4 L 22 6 C 22 11 10 12 -4 9 Z" fill={INK} />
        </>
      )}
      {style === 'beanie' && (
        <>
          <circle cx="0" cy="-12" r="5" fill="#FFE066" stroke={INK} strokeWidth="2.6" />
          <path d="M -15 8 C -15 -12 15 -12 15 8 Z" fill={color} stroke={INK} strokeWidth="3" />
          <rect x="-17" y="4" width="34" height="8" rx="4" fill={color} stroke={INK} strokeWidth="3" />
        </>
      )}
      {style === 'crown' && (
        <path d="M -16 10 L -18 -8 L -7 2 L 0 -12 L 7 2 L 18 -8 L 16 10 Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      )}
      {style === 'bow' && (
        <>
          <path d="M 0 0 L -16 -9 C -19 -3 -19 3 -16 9 Z" fill={color} stroke={INK} strokeWidth="3" />
          <path d="M 0 0 L 16 -9 C 19 -3 19 3 16 9 Z" fill={color} stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="0" r="4.5" fill="#FFE066" stroke={INK} strokeWidth="2.5" />
        </>
      )}
      {style === 'bucket' && (
        <>
          <path d="M -14 4 L -11 -10 L 11 -10 L 14 4 Z" fill={color} stroke={INK} strokeWidth="3" />
          <path d="M -21 6 Q 0 12 21 6 Q 16 0 -16 0 Z" fill={color} stroke={INK} strokeWidth="3" />
        </>
      )}
      {style === 'cat-ears' && (
        <>
          <path d="M -16 8 L -14 -12 L -3 0 Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 16 8 L 14 -12 L 3 0 Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );

const GlassesThumb: React.FC<{ style: GlassesStyle; color: string }> = ({ style, color }) =>
  style === 'none' ? (
    <NoneX />
  ) : (
    <svg width="48" height="28" viewBox="-24 -14 48 28">
      {style === 'round' && (
        <g fill="none" stroke={color} strokeWidth="3.2">
          <circle cx="-10" cy="0" r="7.5" />
          <circle cx="10" cy="0" r="7.5" />
          <line x1="-2.5" y1="0" x2="2.5" y2="0" />
        </g>
      )}
      {style === 'square' && (
        <g fill="none" stroke={color} strokeWidth="3.2">
          <rect x="-17" y="-6" width="14" height="12" rx="3" />
          <rect x="3" y="-6" width="14" height="12" rx="3" />
          <line x1="-3" y1="0" x2="3" y2="0" />
        </g>
      )}
      {style === 'sun' && (
        <g stroke={INK} strokeWidth="2.5" fill={color}>
          <path d="M -18 -5 L -2 -5 L -4 6 Q -10 10 -17 5 Z" />
          <path d="M 2 -5 L 18 -5 L 17 5 Q 10 10 4 6 Z" />
          <line x1="-2" y1="-3" x2="2" y2="-3" />
        </g>
      )}
      {style === 'heart' && (
        <g fill={color} stroke={INK} strokeWidth="2.2">
          <path d="M -10 8 C -17 2 -19 -7 -13 -7 C -10 -7 -10 -3 -10 -3 C -10 -3 -10 -7 -7 -7 C -1 -7 -3 2 -10 8 Z" />
          <path d="M 10 8 C 3 2 1 -7 7 -7 C 10 -7 10 -3 10 -3 C 10 -3 10 -7 13 -7 C 19 -7 17 2 10 8 Z" />
        </g>
      )}
      {style === 'star' && (
        <g fill={color} stroke={INK} strokeWidth="2">
          <path d="M -10 -9 L -7.5 -2.5 L -1 -2 L -6 2.5 L -4.5 9 L -10 5.5 L -15.5 9 L -14 2.5 L -19 -2 L -12.5 -2.5 Z" />
          <path d="M 10 -9 L 12.5 -2.5 L 19 -2 L 14 2.5 L 15.5 9 L 10 5.5 L 4.5 9 L 6 2.5 L 1 -2 L 7.5 -2.5 Z" />
        </g>
      )}
    </svg>
  );
