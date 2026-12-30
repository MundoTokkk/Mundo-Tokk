import React, { useState } from 'react';
import { Sparkles, UserPlus, X } from 'lucide-react';
import { CharacterArchetype, CharacterState, Emotion } from '../game/types';
import { CharacterSvg } from './CharacterSvg';
import { sound } from '../game/sound';

const ARCHETYPES: Array<{
  id: CharacterArchetype;
  label: string;
  emoji: string;
  isBaby?: boolean;
  isPet?: boolean;
  scale: number;
}> = [
  { id: 'girl-pigtails', label: 'Nena', emoji: '👧', scale: 0.96 },
  { id: 'boy-cap', label: 'Nene', emoji: '👦', scale: 0.98 },
  { id: 'girl-curly', label: 'Rulos', emoji: '👩', scale: 0.98 },
  { id: 'woman-stylist', label: 'Pro', emoji: '💁', scale: 1.0 },
  { id: 'man-beard', label: 'Papá', emoji: '🧔', scale: 1.04 },
  { id: 'baby', label: 'Bebé', emoji: '👶', isBaby: true, scale: 0.78 },
  { id: 'pet-corgi', label: 'Perrito', emoji: '🐶', isPet: true, scale: 0.74 },
  { id: 'pet-cat', label: 'Gatito', emoji: '🐱', isPet: true, scale: 0.72 },
];

const SKIN_COLORS = ['#FFDFC4', '#F7C9A6', '#E5B083', '#C68652', '#8D5524', '#F9B4AB'];
const HAIR_COLORS = ['#3B2314', '#FFD166', '#D946EF', '#FF5D8F', '#00BBF9', '#06D6A0', '#94A3B8', '#1F2937'];
const OUTFIT_COLORS = ['#FF5D8F', '#00BBF9', '#FFD60A', '#06D6A0', '#9B5DE5', '#FF9F1C', '#EF476F', '#FFFFFF'];
const EMOTION_OPTIONS: Array<{ id: Emotion; emoji: string }> = [
  { id: 'happy', emoji: '😄' },
  { id: 'love', emoji: '😍' },
  { id: 'surprised', emoji: '🤩' },
  { id: 'sleepy', emoji: '😴' },
];

interface CharacterCreatorModalProps {
  onCreateCharacter: (char: Omit<CharacterState, 'id' | 'sceneId' | 'x' | 'y' | 'mansionFloor'>) => void;
  onClose: () => void;
}

export const CharacterCreatorModal: React.FC<CharacterCreatorModalProps> = ({
  onCreateCharacter,
  onClose,
}) => {
  const [name, setName] = useState('Santi');
  const [archetype, setArchetype] = useState<CharacterArchetype>('boy-cap');
  const [skinColor, setSkinColor] = useState(SKIN_COLORS[1]);
  const [hairColor, setHairColor] = useState(HAIR_COLORS[0]);
  const [outfitColor, setOutfitColor] = useState(OUTFIT_COLORS[1]);
  const [accentColor, setAccentColor] = useState('#FFD60A');
  const [emotion, setEmotion] = useState<Emotion>('happy');

  const meta = ARCHETYPES.find((a) => a.id === archetype) ?? ARCHETYPES[0];

  const previewChar: CharacterState = {
    id: 'preview-char',
    name: name.trim() || 'Amigo',
    archetype,
    sceneId: null,
    x: 0,
    y: 0,
    facing: 1,
    emotion,
    pose: 'stand',
    scale: meta.scale,
    skinColor,
    hairColor,
    defaultHairColor: hairColor,
    outfitColor,
    accentColor,
    leftHandItemId: null,
    rightHandItemId: null,
    isMouthOpen: false,
    isChewing: false,
    bounceKey: 0,
    seatId: null,
    isBaby: meta.isBaby,
    isPet: meta.isPet,
    isCustom: true,
  };

  const handleCreate = () => {
    sound.unlock();
    sound.playCrumpetReveal();
    onCreateCharacter({
      name: (name.trim() || 'Nuevo Amigo').slice(0, 14),
      archetype,
      facing: 1,
      emotion,
      pose: 'stand',
      scale: meta.scale,
      skinColor,
      hairColor,
      defaultHairColor: hairColor,
      outfitColor,
      accentColor,
      leftHandItemId: null,
      rightHandItemId: null,
      isMouthOpen: false,
      isChewing: false,
      bounceKey: 1,
      seatId: null,
      isBaby: meta.isBaby,
      isPet: meta.isPet,
      isCustom: true,
    });
    onClose();
  };

  const renderPalette = (colors: string[], selected: string, onPick: (c: string) => void) => (
    <div className="flex flex-wrap gap-1.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => {
            sound.unlock();
            sound.playUI();
            onPick(c);
          }}
          className={`h-7 w-7 cursor-pointer rounded-full border-[3px] border-[#2D232E] transition-transform active:scale-90 ${
            selected === c ? 'scale-115 ring-3 ring-[#FFD60A]' : 'hover:scale-105'
          }`}
          style={{ backgroundColor: c }}
        />
      ))}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-[#1A0E2E]/78 p-2 backdrop-blur-[2px] sm:p-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex max-h-[94dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-[26px] border-[5px] border-[#2D232E] bg-[#FFFDF7] shadow-[0_12px_0_rgba(18,10,32,0.55)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b-[4px] border-[#2D232E] bg-[#FF70A6] px-4 py-2.5 text-white">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-[3px] border-[#2D232E] bg-[#FFD60A] text-[#2D232E]">
              <UserPlus className="h-5 w-5" strokeWidth={2.9} />
            </div>
            <div className="leading-tight">
              <div className="text-base font-black sm:text-lg">Creador de Personajes</div>
              <div className="text-[11px] font-bold text-white/90">¡Armá tu propio amigo o mascota!</div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar creador"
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
        <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 sm:grid-cols-[200px_1fr] sm:p-4">
          {/* Live Character Stage Preview */}
          <div className="flex flex-col items-center justify-between gap-2 rounded-[20px] border-[4px] border-[#2D232E] bg-gradient-to-b from-[#E0F7FA] via-[#FFF3B0] to-[#FFE5EC] p-3">
            <div className="rounded-full border-2 border-[#2D232E] bg-white px-3 py-0.5 text-xs font-black text-[#2D232E]">
              {name.trim() || 'Nuevo Amigo'}
            </div>
            <div className="flex h-[175px] items-end justify-center">
              <div className="animate-bounce" style={{ animationDuration: '1.8s' }}>
                <CharacterSvg character={previewChar} size={0.86} compact />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {EMOTION_OPTIONS.map((em) => (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playEmotion(em.id);
                    setEmotion(em.id);
                  }}
                  className={`h-8 w-8 cursor-pointer rounded-full border-2 border-[#2D232E] text-base transition-transform active:scale-90 ${
                    emotion === em.id ? 'bg-[#FFD60A] scale-110' : 'bg-white'
                  }`}
                >
                  {em.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-black uppercase text-[#2D232E]">
                Nombre
              </label>
              <input
                type="text"
                value={name}
                maxLength={14}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Mía, Santi, Firu..."
                className="w-full rounded-xl border-[3px] border-[#2D232E] bg-white px-3 py-1.5 text-sm font-black text-[#2D232E] outline-none focus:ring-3 focus:ring-[#FFD60A]"
              />
            </div>

            <div>
              <div className="mb-1 text-[11px] font-black uppercase text-[#2D232E]">Tipo</div>
              <div className="flex flex-wrap gap-1.5">
                {ARCHETYPES.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      sound.playUI();
                      setArchetype(a.id);
                    }}
                    className={`cartoon-btn flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black text-[#2D232E] ${
                      archetype === a.id ? 'bg-[#00F5D4] ring-2 ring-[#2D232E]' : 'bg-white'
                    }`}
                    style={{ borderWidth: 2.5 }}
                  >
                    <span>{a.emoji}</span>
                    <span>{a.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 text-[11px] font-black uppercase text-[#2D232E]">Piel</div>
              {renderPalette(SKIN_COLORS, skinColor, setSkinColor)}
            </div>

            <div>
              <div className="mb-1 text-[11px] font-black uppercase text-[#2D232E]">Pelo / Pelaje</div>
              {renderPalette(HAIR_COLORS, hairColor, setHairColor)}
            </div>

            <div>
              <div className="mb-1 text-[11px] font-black uppercase text-[#2D232E]">Ropa</div>
              {renderPalette(OUTFIT_COLORS, outfitColor, setOutfitColor)}
            </div>

            <div>
              <div className="mb-1 text-[11px] font-black uppercase text-[#2D232E]">Detalle</div>
              {renderPalette(['#FFD60A', '#FF5D8F', '#00F5D4', '#9B5DE5', '#4ADE80', '#FFFFFF'], accentColor, setAccentColor)}
            </div>
          </div>
        </div>

        {/* Footer Create CTA */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t-[4px] border-[#2D232E] bg-[#FFF3B0] px-4 py-2.5">
          <button
            type="button"
            onClick={handleCreate}
            className="cartoon-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#06D6A0] px-6 py-2.5 text-sm font-black text-[#2D232E] sm:w-auto sm:text-base"
            style={{ borderWidth: 3.5 }}
          >
            <Sparkles className="h-5 w-5" strokeWidth={2.8} />
            <span>¡Crear y llevar al cuarto!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
