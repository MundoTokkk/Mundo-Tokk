import React, { useRef, useState } from 'react';
import {
  Image as ImageIcon,
  LayoutGrid,
  Scissors,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { CharacterState, PropItem, PropKind, SceneId } from '../game/types';
import {
  CRUMPET_SHEET_ORDER,
  CustomBackgrounds,
  DEFAULT_BG_PATHS,
  SpriteSheetRegistry,
  sliceUploadedFile,
} from '../game/spriteSlicer';
import { sound } from '../game/sound';

type ManagerTab = 'organize' | 'backgrounds' | 'characters';

interface AssetManagerModalProps {
  propsList: PropItem[];
  spriteRegistry: SpriteSheetRegistry;
  customBackgrounds: CustomBackgrounds;
  characters: CharacterState[];
  onMovePropToScene: (propId: string, targetScene: SceneId, room?: 'living' | 'kitchen') => void;
  onSpawnCrumpet: (kind: PropKind) => void;
  onSetBackground: (key: keyof CustomBackgrounds, dataUrl: string | undefined) => void;
  onAddCharactersFromUrls: (urls: string[]) => void;
  onDeletePngCharacter: (charId: string) => void;
  onOpenPngUploader: () => void;
  onClose: () => void;
}

const SCENE_DESTS: Array<{
  id: string;
  label: string;
  sceneId: SceneId;
  room?: 'living' | 'kitchen';
  color: string;
}> = [
  { id: 'living', label: 'Living', sceneId: 'house', room: 'living', color: '#FF7B6B' },
  { id: 'kitchen', label: 'Cocina', sceneId: 'house', room: 'kitchen', color: '#FFE066' },
  { id: 'supermarket', label: 'Super', sceneId: 'supermarket', color: '#4CC9F0' },
  { id: 'salon', label: 'Peluq.', sceneId: 'salon', color: '#F48FB1' },
  { id: 'foodpark', label: 'Parque', sceneId: 'foodpark', color: '#8AC926' },
];

const BG_SLOTS: Array<{
  key: keyof CustomBackgrounds;
  label: string;
  defaultUrl?: string;
}> = [
  { key: 'map', label: 'Mapa (mapa.png)' },
  { key: 'living', label: 'Living (living.png)', defaultUrl: DEFAULT_BG_PATHS.living },
  { key: 'kitchen', label: 'Cocina (cocina.png)', defaultUrl: DEFAULT_BG_PATHS.kitchen },
  { key: 'supermarket', label: 'Supermercado (super.png)' },
  { key: 'salon', label: 'Peluquería (peluqueria.png)' },
  { key: 'foodpark', label: 'Parque (parque.png)', defaultUrl: DEFAULT_BG_PATHS.foodpark },
];

const CRUMPET_NAMES: Record<string, string> = {
  'crumpet-crown': 'Corona',
  'crumpet-cat': 'Gatito',
  'crumpet-duck': 'Patito',
  'crumpet-cloud': 'Nube',
  'crumpet-frog': 'Ranita',
  'crumpet-dragon': 'Dragón',
};

export const AssetManagerModal: React.FC<AssetManagerModalProps> = ({
  propsList,
  spriteRegistry,
  customBackgrounds,
  characters,
  onMovePropToScene,
  onSpawnCrumpet,
  onSetBackground,
  onAddCharactersFromUrls,
  onDeletePngCharacter,
  onOpenPngUploader,
  onClose,
}) => {
  const [tab, setTab] = useState<ManagerTab>('organize');
  const [autoSlice, setAutoSlice] = useState(true);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const bgInputRef = useRef<HTMLInputElement | null>(null);
  const bgTargetRef = useRef<keyof CustomBackgrounds>('map');
  const charInputRef = useRef<HTMLInputElement | null>(null);

  const sheetProps = propsList.filter(
    (p) => (p.isSheetSprite || Boolean(spriteRegistry.props[p.kind])) && p.category !== 'crumpet'
  );

  const pngCharacters = characters.filter((c) => c.isCustom && Boolean(c.customImageUrl));

  const getPropCurrentDest = (p: PropItem): string => {
    if (p.sceneId === 'house') {
      return p.x >= 1200 && p.x < 2400 ? 'kitchen' : 'living';
    }
    return p.sceneId;
  };

  const handleBgFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const urls = await sliceUploadedFile(file, false, 1440);
      if (urls[0]) {
        onSetBackground(bgTargetRef.current, urls[0]);
        sound.playMagic();
        setStatusMsg('Fondo actualizado');
      }
    } catch {
      setStatusMsg('No se pudo cargar la imagen');
    } finally {
      setBusy(false);
    }
  };

  const handleCharFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setStatusMsg(autoSlice ? 'Recortando personajes...' : 'Cargando personaje...');
    try {
      const urls = await sliceUploadedFile(file, autoSlice, 260);
      if (urls.length > 0) {
        onAddCharactersFromUrls(urls);
        sound.playCrumpetReveal();
        setStatusMsg(
          urls.length === 1
            ? '¡1 personaje agregado a la barra!'
            : `¡${urls.length} personajes recortados y agregados!`
        );
      }
    } catch {
      setStatusMsg('No se pudo procesar el archivo');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D232E]/55 p-3 backdrop-blur-[2px]"
      onClick={() => {
        sound.unlock();
        sound.playUI();
        onClose();
      }}
    >
      <div
        className="animate-scene-enter flex max-h-[90vh] w-full max-w-[780px] flex-col overflow-hidden rounded-[32px] border-[5px] border-[#2D232E] bg-[#FFFDF7] shadow-[0_10px_0_#2D232E]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-[4px] border-[#2D232E] bg-[#C5A3FF] px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-[3.5px] border-[#2D232E] bg-white">
              <Settings className="h-6 w-6 text-[#2D232E]" strokeWidth={2.8} />
            </div>
            <div>
              <h2 className="text-xl font-bold leading-tight text-[#2D232E]">
                Organizar
              </h2>
              <p className="text-xs font-semibold text-[#2D232E]/75">
                Sprites recortados · Fondos · Personajes
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => {
              sound.unlock();
              sound.playUI();
              onClose();
            }}
            className="cartoon-btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-[#FF595E] text-white"
          >
            <X className="h-6 w-6" strokeWidth={3.2} />
          </button>
        </div>

        {/* Visual Tabs */}
        <div className="grid grid-cols-3 gap-2.5 px-5 pt-3.5">
          <button
            type="button"
            onClick={() => {
              sound.playUI();
              setTab('organize');
              setStatusMsg(null);
            }}
            className={`cartoon-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-[18px] py-2 text-sm font-bold ${
              tab === 'organize' ? 'bg-[#FFE066] text-[#2D232E]' : 'bg-[#F3EFE6] text-[#2D232E]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" strokeWidth={3} />
            <span>Organizar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playUI();
              setTab('backgrounds');
              setStatusMsg(null);
            }}
            className={`cartoon-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-[18px] py-2 text-sm font-bold ${
              tab === 'backgrounds' ? 'bg-[#4CC9F0] text-[#2D232E]' : 'bg-[#F3EFE6] text-[#2D232E]'
            }`}
          >
            <ImageIcon className="h-4 w-4" strokeWidth={3} />
            <span>Fondos</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playUI();
              setTab('characters');
              setStatusMsg(null);
            }}
            className={`cartoon-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-[18px] py-2 text-sm font-bold ${
              tab === 'characters' ? 'bg-[#FF70A6] text-white' : 'bg-[#F3EFE6] text-[#2D232E]'
            }`}
          >
            <UserPlus className="h-4 w-4" strokeWidth={3} />
            <span>Personajes</span>
          </button>
        </div>

        <input
          ref={bgInputRef}
          type="file"
          accept="image/png,image/webp,image/jpeg"
          className="hidden"
          onChange={handleBgFile}
        />
        <input
          ref={charInputRef}
          type="file"
          accept="image/png,image/webp,image/jpeg"
          className="hidden"
          onChange={handleCharFile}
        />

        {statusMsg && (
          <div className="mx-5 mt-3 rounded-2xl border-[3px] border-[#2D232E] bg-[#A8E6CF] px-3.5 py-1.5 text-center text-sm font-bold text-[#2D232E]">
            {statusMsg}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'organize' && (
            <div className="space-y-5">
              {/* 6 Secret Crumpets Tray */}
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#2D232E]">
                  <Sparkles className="h-4 w-4 text-[#FF70A6]" strokeWidth={3} />
                  <span>Crumpets recortados (tocá para invocar)</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {CRUMPET_SHEET_ORDER.map((kind) => {
                    const src = spriteRegistry.crumpets[kind];
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => {
                          sound.unlock();
                          sound.playCrumpetReveal();
                          onSpawnCrumpet(kind);
                          setStatusMsg(`¡Apareció ${CRUMPET_NAMES[kind] || 'Crumpet'}!`);
                        }}
                        className="cartoon-btn flex cursor-pointer flex-col items-center justify-center rounded-[20px] bg-[#FFF0F6] p-2 hover:bg-[#FFE3EE]"
                      >
                        {src ? (
                          <img src={src} alt={kind} className="h-14 w-14 object-contain" />
                        ) : (
                          <div className="h-14 w-14 rounded-full bg-white/60" />
                        )}
                        <span className="mt-1 text-[11px] font-bold text-[#2D232E]">
                          {CRUMPET_NAMES[kind]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Move any sliced object between scenarios in 1 click! */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#2D232E]">
                    Mover objetos y ropa entre escenarios
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPngUploader();
                    }}
                    className="cursor-pointer rounded-full border-2 border-[#2D232E] bg-[#FFE066] px-3 py-0.5 text-xs font-bold text-[#2D232E]"
                  >
                    + Subir PNG suelto
                  </button>
                </div>

                <div className="space-y-2">
                  {sheetProps.map((prop) => {
                    const imgSrc = prop.customImageUrl || spriteRegistry.props[prop.kind];
                    const curDest = getPropCurrentDest(prop);
                    return (
                      <div
                        key={prop.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border-[3.5px] border-[#2D232E] bg-white px-3 py-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#2D232E]/20 bg-[#F8FAFC]">
                            {imgSrc ? (
                              <img src={imgSrc} alt={prop.label || prop.kind} className="h-9 w-9 object-contain" />
                            ) : (
                              <span className="text-xs font-bold">{prop.kind}</span>
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-bold leading-tight text-[#2D232E]">
                              {prop.label || prop.kind}
                            </div>
                            <div className="text-[11px] font-semibold text-[#2D232E]/55">
                              {prop.category === 'food'
                                ? 'Comida'
                                : prop.category === 'drink'
                                ? 'Bebida'
                                : prop.category === 'clothing'
                                ? 'Ropa'
                                : prop.category === 'accessory'
                                ? 'Accesorio'
                                : 'Objeto'}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {SCENE_DESTS.map((d) => {
                            const active = curDest === d.id;
                            return (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => {
                                  sound.unlock();
                                  sound.playPopIn();
                                  onMovePropToScene(prop.id, d.sceneId, d.room);
                                }}
                                className={`cursor-pointer rounded-full border-[2.5px] border-[#2D232E] px-2.5 py-0.5 text-xs font-bold transition-transform active:scale-95 ${
                                  active ? 'text-[#2D232E]' : 'bg-[#F3EFE6] text-[#2D232E]/65'
                                }`}
                                style={{ backgroundColor: active ? d.color : undefined }}
                              >
                                {d.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'backgrounds' && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {BG_SLOTS.map((slot) => {
                const preview = customBackgrounds[slot.key] || slot.defaultUrl;
                return (
                  <div
                    key={slot.key}
                    className="flex flex-col overflow-hidden rounded-[22px] border-[4px] border-[#2D232E] bg-white shadow-[0_4px_0_#2D232E]"
                  >
                    <div className="relative flex aspect-video items-center justify-center bg-[#EAF6FF]">
                      {preview ? (
                        <img src={preview} alt={slot.label} className="h-full w-full object-cover" />
                      ) : (
                        <span className="px-2 text-center text-xs font-bold text-[#2D232E]/45">
                          Gráfico base activo
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 p-2">
                      <span className="truncate text-xs font-bold text-[#2D232E]">{slot.label}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            sound.unlock();
                            sound.playPopIn();
                            bgTargetRef.current = slot.key;
                            bgInputRef.current?.click();
                          }}
                          className="cursor-pointer rounded-xl border-2 border-[#2D232E] bg-[#FFE066] px-2 py-1 text-[11px] font-bold text-[#2D232E]"
                        >
                          Cambiar
                        </button>
                        {customBackgrounds[slot.key] && (
                          <button
                            type="button"
                            aria-label="Restaurar fondo"
                            onClick={() => {
                              sound.playDrop();
                              onSetBackground(slot.key, undefined);
                            }}
                            className="cursor-pointer rounded-xl border-2 border-[#2D232E] bg-[#FF595E] p-1 text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'characters' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-[20px] border-[3.5px] border-[#2D232E] bg-[#FFF0F6] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Scissors className="h-5 w-5 text-[#FF595E]" strokeWidth={2.8} />
                  <div>
                    <div className="text-sm font-bold text-[#2D232E]">
                      Auto-recortar lámina con fondo blanco
                    </div>
                    <div className="text-xs font-semibold text-[#2D232E]/65">
                      Separa cada personaje automáticamente a PNG transparente
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playSwitch();
                    setAutoSlice((v) => !v);
                  }}
                  className={`cursor-pointer rounded-full border-[3px] border-[#2D232E] px-3.5 py-1 text-xs font-bold ${
                    autoSlice ? 'bg-[#06D6A0] text-[#2D232E]' : 'bg-white text-[#2D232E]/60'
                  }`}
                >
                  {autoSlice ? 'ACTIVO' : 'OFF'}
                </button>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  sound.unlock();
                  sound.playPopIn();
                  charInputRef.current?.click();
                }}
                className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[26px] border-[4px] border-dashed border-[#2D232E]/50 bg-[#FFF5F9] px-6 py-6 transition-transform hover:scale-[1.01] disabled:opacity-60"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-[4px] border-[#2D232E] bg-[#FF70A6] shadow-[0_4px_0_#2D232E]">
                  <Upload className="h-7 w-7 text-white" strokeWidth={3} />
                </div>
                <span className="text-base font-bold text-[#2D232E]">
                  {busy
                    ? 'Procesando...'
                    : autoSlice
                    ? 'Subir lámina de personajes (fondo blanco)'
                    : 'Subir personaje PNG transparente'}
                </span>
              </button>

              {pngCharacters.length > 0 && (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {pngCharacters.map((ch) => (
                    <div
                      key={ch.id}
                      className="relative flex aspect-[3/4] items-end justify-center overflow-hidden rounded-[20px] border-[3.5px] border-[#2D232E] bg-white p-1.5 shadow-[0_3px_0_#2D232E]"
                    >
                      <img src={ch.customImageUrl} alt={ch.name} className="h-full w-full object-contain" />
                      <button
                        type="button"
                        aria-label="Eliminar"
                        onClick={() => {
                          sound.playDrop();
                          onDeletePngCharacter(ch.id);
                        }}
                        className="absolute top-1 right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#2D232E] bg-[#FF595E] text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
