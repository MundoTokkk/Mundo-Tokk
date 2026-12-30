import React, { useEffect, useRef, useState } from 'react';
import { Camera, Download, Sparkles, X } from 'lucide-react';
import { CharacterState } from '../game/types';
import { sound } from '../game/sound';

const STICKER_STAMPS = ['⭐', '🎉', '❤️', '👑', '🌈', '🐶', '🍕', '✨'];

interface PolaroidCameraModalProps {
  sceneName: string;
  charactersInRoom: CharacterState[];
  isNight: boolean;
  isParty: boolean;
  onClose: () => void;
}

export const PolaroidCameraModal: React.FC<PolaroidCameraModalProps> = ({
  sceneName,
  charactersInRoom,
  isNight,
  isParty,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedStickers, setSelectedStickers] = useState<string[]>(['⭐', '🎉']);
  const [caption, setCaption] = useState(`¡Día genial en ${sceneName}!`);
  const [flash, setFlash] = useState(true);

  useEffect(() => {
    sound.unlock();
    sound.playPopIn();
    const t = window.setTimeout(() => setFlash(false), 320);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 600;
    const H = 640;
    canvas.width = W;
    canvas.height = H;

    // White Polaroid frame
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#2D232E';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);

    // Inner photo backdrop
    const px = 34;
    const py = 34;
    const pw = W - 68;
    const ph = 450;
    const grad = ctx.createLinearGradient(px, py, px, py + ph);
    if (isParty) {
      grad.addColorStop(0, '#5A189A');
      grad.addColorStop(0.5, '#FF5D8F');
      grad.addColorStop(1, '#FFD60A');
    } else if (isNight) {
      grad.addColorStop(0, '#1B0F3A');
      grad.addColorStop(0.6, '#3C096C');
      grad.addColorStop(1, '#2EC4B6');
    } else {
      grad.addColorStop(0, '#4CC9F0');
      grad.addColorStop(0.65, '#FFF3B0');
      grad.addColorStop(1, '#FFCCE5');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(px, py, pw, ph);

    // Floor strip
    ctx.fillStyle = isNight ? '#311B52' : '#FFE066';
    ctx.fillRect(px, py + ph - 76, pw, 76);

    // Scene badge inside photo
    ctx.fillStyle = '#24163A';
    ctx.beginPath();
    ctx.roundRect(px + 18, py + 18, 220, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#FFD60A';
    ctx.font = 'bold 20px Fredoka, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`📍 ${sceneName}`, px + 34, py + 46);

    // Characters posing inside the Polaroid!
    const crew = charactersInRoom.slice(0, 5);
    if (crew.length === 0) {
      ctx.fillStyle = '#2D232E';
      ctx.font = 'bold 26px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('¡Mundo Tok!', W / 2, py + 230);
    } else {
      const gap = pw / (crew.length + 1);
      crew.forEach((ch, idx) => {
        const cx = px + gap * (idx + 1);
        const cy = py + ph - 92;
        // Cute cartoon avatar circle + outfit body
        ctx.fillStyle = ch.outfitColor || '#FF5D8F';
        ctx.strokeStyle = '#2D232E';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(cx - 32, cy - 68, 64, 72, 22);
        ctx.fill();
        ctx.stroke();
        // Head
        ctx.fillStyle = ch.skinColor || '#FFDFC4';
        ctx.beginPath();
        ctx.arc(cx, cy - 102, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Hair cap
        ctx.fillStyle = ch.hairColor || '#3B2314';
        ctx.beginPath();
        ctx.arc(cx, cy - 112, 33, Math.PI, Math.PI * 2);
        ctx.fill();
        // Eyes & smile
        ctx.fillStyle = '#2D232E';
        ctx.beginPath();
        ctx.arc(cx - 11, cy - 100, 4.5, 0, Math.PI * 2);
        ctx.arc(cx + 11, cy - 100, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy - 92, 11, 0, Math.PI);
        ctx.stroke();
        // Name tag
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(cx - 36, cy + 12, 72, 26, 13);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#2D232E';
        ctx.font = 'bold 14px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ch.name.slice(0, 9), cx, cy + 30);
      });
    }

    // Photo border
    ctx.strokeStyle = '#2D232E';
    ctx.lineWidth = 6;
    ctx.strokeRect(px, py, pw, ph);

    // Sticker stamps placed cleanly along corners
    const positions = [
      [px + 42, py + ph - 38],
      [px + pw - 42, py + 48],
      [px + pw - 48, py + ph - 38],
      [px + 50, py + 112],
      [px + pw / 2, py + 74],
      [px + 96, py + 146],
    ];
    ctx.font = '46px sans-serif';
    ctx.textAlign = 'center';
    selectedStickers.slice(0, positions.length).forEach((st, i) => {
      ctx.fillText(st, positions[i][0], positions[i][1]);
    });

    // Caption & Mundo Tok watermark on bottom Polaroid lip
    ctx.fillStyle = '#2D232E';
    ctx.font = 'bold 28px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption.slice(0, 28), W / 2, 542);

    ctx.fillStyle = '#9B5DE5';
    ctx.font = 'bold 18px Fredoka, sans-serif';
    const dateStr = new Date().toLocaleDateString('es-AR');
    ctx.fillText(`★ MUNDO TOK · ${dateStr} ★`, W / 2, 594);
  }, [sceneName, charactersInRoom, isNight, isParty, selectedStickers, caption]);

  const toggleSticker = (st: string) => {
    sound.unlock();
    sound.playPopIn();
    setSelectedStickers((prev) =>
      prev.includes(st) ? prev.filter((x) => x !== st) : [...prev.slice(-5), st]
    );
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    sound.unlock();
    sound.playMagic();
    const link = document.createElement('a');
    link.download = `mundo-tok-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-[#1A0E2E]/82 p-2 backdrop-blur-[2px] sm:p-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {flash && (
        <div className="pointer-events-none fixed inset-0 z-[140] bg-white opacity-90 transition-opacity duration-300" />
      )}
      <div className="flex max-h-[94dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-[26px] border-[5px] border-[#2D232E] bg-[#FFFDF7] shadow-[0_12px_0_rgba(18,10,32,0.55)]">
        <div className="flex shrink-0 items-center justify-between border-b-[4px] border-[#2D232E] bg-[#00BBF9] px-4 py-2.5 text-white">
          <div className="flex items-center gap-2">
            <Camera className="h-6 w-6" strokeWidth={2.9} />
            <span className="text-base font-black sm:text-lg">Foto Polaroid</span>
          </div>
          <button
            type="button"
            aria-label="Cerrar cámara"
            onClick={onClose}
            className="cartoon-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#2D232E]"
            style={{ borderWidth: 3 }}
          >
            <X className="h-5 w-5" strokeWidth={3} />
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center gap-2.5 overflow-y-auto p-3 sm:p-4">
          <canvas
            ref={canvasRef}
            className="max-h-[340px] w-auto max-w-full rounded-xl shadow-[0_6px_0_rgba(45,35,46,0.2)]"
          />

          <input
            type="text"
            value={caption}
            maxLength={28}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full max-w-xs rounded-full border-[3px] border-[#2D232E] bg-white px-3 py-1 text-center text-xs font-black text-[#2D232E]"
          />

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {STICKER_STAMPS.map((st) => {
              const active = selectedStickers.includes(st);
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => toggleSticker(st)}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#2D232E] text-lg transition-transform active:scale-90 ${
                    active ? 'bg-[#FFD60A] scale-110' : 'bg-white'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-center gap-2 border-t-[4px] border-[#2D232E] bg-[#FFF3B0] px-4 py-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="cartoon-btn flex cursor-pointer items-center gap-2 rounded-full bg-[#06D6A0] px-6 py-2 text-sm font-black text-[#2D232E]"
            style={{ borderWidth: 3.5 }}
          >
            <Download className="h-4 w-4" strokeWidth={3} />
            <Sparkles className="h-4 w-4" strokeWidth={2.8} />
            <span>Guardar foto</span>
          </button>
        </div>
      </div>
    </div>
  );
};
