import React, { useRef, useState } from 'react';
import {
  Cookie,
  CupSoda,
  ImagePlus,
  Package,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { CharacterState, PropCategory, PropItem } from '../game/types';
import { sound } from '../game/sound';

type UploadTab = 'characters' | 'props';
type UploadPropKind = 'toy' | 'food' | 'drink';

interface PngUploaderModalProps {
  pngCharacters: CharacterState[];
  pngProps: PropItem[];
  activeSceneName?: string;
  onAddCharacter: (dataUrl: string) => void;
  onDeleteCharacter: (charId: string) => void;
  onAddProp: (dataUrl: string, category: PropCategory) => void;
  onDeleteProp: (propId: string) => void;
  onClose: () => void;
}

async function resizeImageToDataUrl(file: File, maxSize: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Archivo de imagen inválido'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        // Preserve alpha transparency as PNG first; fallback to WebP if very large
        const pngUrl = canvas.toDataURL('image/png');
        if (pngUrl.length > 260_000) {
          const webpUrl = canvas.toDataURL('image/webp', 0.85);
          resolve(webpUrl.length < pngUrl.length ? webpUrl : pngUrl);
        } else {
          resolve(pngUrl);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const PngUploaderModal: React.FC<PngUploaderModalProps> = ({
  pngCharacters,
  pngProps,
  activeSceneName,
  onAddCharacter,
  onDeleteCharacter,
  onAddProp,
  onDeleteProp,
  onClose,
}) => {
  const [tab, setTab] = useState<UploadTab>('characters');
  const [propCategory, setPropCategory] = useState<UploadPropKind>('toy');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setBusy(true);
    try {
      sound.unlock();
      if (tab === 'characters') {
        const dataUrl = await resizeImageToDataUrl(file, 260);
        onAddCharacter(dataUrl);
      } else {
        const dataUrl = await resizeImageToDataUrl(file, 150);
        onAddProp(dataUrl, propCategory);
      }
      sound.playMagic();
    } catch {
      setErrorMsg('Usá una imagen PNG, WebP o JPG válida.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D232E]/55 p-4 backdrop-blur-[2px]"
      onClick={() => {
        sound.unlock();
        sound.playUI();
        onClose();
      }}
    >
      <div
        className="animate-scene-enter relative flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-[32px] border-[5px] border-[#2D232E] bg-[#FFFDF7] shadow-[0_10px_0_#2D232E]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-[4px] border-[#2D232E] bg-[#FFE066] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-[3.5px] border-[#2D232E] bg-[#FFFFFF]">
              <ImagePlus className="h-6 w-6 text-[#FF595E]" strokeWidth={2.8} />
            </div>
            <div>
              <h2 className="text-xl font-bold leading-tight text-[#2D232E]">
                Mis PNG
              </h2>
              <p className="text-xs font-semibold text-[#2D232E]/75">
                {activeSceneName ? `Agregar en ${activeSceneName}` : 'Personajes y objetos propios'}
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
        <div className="grid grid-cols-2 gap-3 px-5 pt-4">
          <button
            type="button"
            onClick={() => {
              sound.unlock();
              sound.playUI();
              setTab('characters');
              setErrorMsg(null);
            }}
            className={`cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-[20px] py-2.5 text-base font-bold transition-colors ${
              tab === 'characters'
                ? 'bg-[#FF70A6] text-white'
                : 'bg-[#F3EFE6] text-[#2D232E]'
            }`}
          >
            <UserPlus className="h-5 w-5" strokeWidth={3} />
            <span>Personajes ({pngCharacters.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.unlock();
              sound.playUI();
              setTab('props');
              setErrorMsg(null);
            }}
            className={`cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-[20px] py-2.5 text-base font-bold transition-colors ${
              tab === 'props'
                ? 'bg-[#4CC9F0] text-[#2D232E]'
                : 'bg-[#F3EFE6] text-[#2D232E]'
            }`}
          >
            <Package className="h-5 w-5" strokeWidth={3} />
            <span>Objetos ({pngProps.length})</span>
          </button>
        </div>

        {/* Hidden shared file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/webp,image/jpeg"
          onChange={handleFileSelected}
          className="hidden"
        />

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Prop Category Picker (visual icons only!) */}
          {tab === 'props' && (
            <div className="mb-4 flex items-center justify-center gap-2.5">
              {(
                [
                  { id: 'toy', label: 'Objeto', icon: Package, color: '#FFE066' },
                  { id: 'food', label: 'Comida', icon: Cookie, color: '#FF9F1C' },
                  { id: 'drink', label: 'Bebida', icon: CupSoda, color: '#72DDF7' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = propCategory === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      sound.playUI();
                      setPropCategory(item.id);
                    }}
                    className={`cartoon-btn flex cursor-pointer items-center gap-2 rounded-[18px] px-4 py-2 text-sm font-bold text-[#2D232E] ${
                      active ? 'ring-4 ring-[#2D232E]/20' : 'opacity-70'
                    }`}
                    style={{ backgroundColor: active ? item.color : '#FFFFFF' }}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.8} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Upload Trigger Card */}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              sound.unlock();
              sound.playPopIn();
              fileInputRef.current?.click();
            }}
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[26px] border-[4px] border-dashed border-[#2D232E]/50 bg-[#F4F9FF] px-6 py-6 transition-transform hover:scale-[1.01] hover:border-[#2D232E] active:scale-[0.99] disabled:opacity-60"
          >
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full border-[4px] border-[#2D232E] shadow-[0_4px_0_#2D232E]"
              style={{
                backgroundColor: tab === 'characters' ? '#FF70A6' : '#4CC9F0',
              }}
            >
              <Upload className="h-7 w-7 text-white" strokeWidth={3} />
            </div>
            <span className="text-lg font-bold text-[#2D232E]">
              {busy
                ? 'Cargando...'
                : tab === 'characters'
                ? 'Subir PNG de personaje'
                : 'Subir PNG de objeto'}
            </span>
          </button>

          {errorMsg && (
            <p className="mt-2.5 text-center text-sm font-bold text-[#FF595E]">
              {errorMsg}
            </p>
          )}

          {/* Gallery Grid */}
          <div className="mt-5">
            {tab === 'characters' ? (
              pngCharacters.length === 0 ? (
                <p className="py-6 text-center text-sm font-bold text-[#2D232E]/45">
                  Todavía no subiste personajes PNG.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {pngCharacters.map((ch) => (
                    <div
                      key={ch.id}
                      className="relative flex aspect-[3/4] items-end justify-center overflow-hidden rounded-[22px] border-[4px] border-[#2D232E] bg-[#FFF0F6] p-2 shadow-[0_4px_0_#2D232E]"
                    >
                      <img
                        src={ch.customImageUrl}
                        alt={ch.name}
                        className="h-full w-full object-contain"
                      />
                      <button
                        type="button"
                        aria-label="Eliminar personaje"
                        onClick={() => {
                          sound.unlock();
                          sound.playDrop();
                          onDeleteCharacter(ch.id);
                        }}
                        className="absolute top-1.5 right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-[3px] border-[#2D232E] bg-[#FF595E] text-white shadow-[0_2px_0_#2D232E] active:translate-y-0.5"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={3} />
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : pngProps.length === 0 ? (
              <p className="py-6 text-center text-sm font-bold text-[#2D232E]/45">
                Todavía no subiste objetos PNG.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {pngProps.map((prop) => (
                  <div
                    key={prop.id}
                    className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-[22px] border-[4px] border-[#2D232E] bg-[#EDF9FF] p-2 shadow-[0_4px_0_#2D232E]"
                  >
                    <img
                      src={prop.customImageUrl || prop.wrappedImageUrl}
                      alt="Objeto PNG"
                      className="h-[74%] w-[74%] object-contain"
                    />
                    <span className="mt-1 rounded-full border-2 border-[#2D232E] bg-white px-2 text-[10px] font-bold uppercase text-[#2D232E]">
                      {prop.category === 'food'
                        ? 'Comida'
                        : prop.category === 'drink'
                        ? 'Bebida'
                        : 'Objeto'}
                    </span>
                    <button
                      type="button"
                      aria-label="Eliminar objeto"
                      onClick={() => {
                        sound.unlock();
                        sound.playDrop();
                        onDeleteProp(prop.id);
                      }}
                      className="absolute top-1.5 right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-[3px] border-[#2D232E] bg-[#FF595E] text-white shadow-[0_2px_0_#2D232E] active:translate-y-0.5"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={3} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
