import React, { useState } from 'react';
import { Check, Copy, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { sound } from '../game/sound';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    sound.unlock();
    sound.playUI();
    if (isInstallable) {
      const ok = await install();
      if (!ok) setShowGuide(true);
      return;
    }
    setShowGuide(true);
  };

  const handleCopyLink = async () => {
    sound.unlock();
    sound.playPopIn();
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Instalar juego"
        title="Instalar en celular o PC"
        onClick={handleClick}
        className="cartoon-btn flex h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[16px] bg-[#00F5D4] px-2.5 text-xs font-black text-[#2D232E] sm:h-[50px] sm:rounded-[18px] sm:px-3.5 sm:text-sm"
      >
        <Download className="h-5 w-5 shrink-0" strokeWidth={2.9} />
        <span className="hidden sm:inline">Instalar</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2D232E]/55 p-4 backdrop-blur-[2px]"
          onClick={() => setShowGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop-in w-full max-w-sm rounded-[28px] border-[5px] border-[#2D232E] bg-[#FFFDF7] p-5 text-[#2D232E] shadow-[0_10px_0_rgba(45,35,46,0.35)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-[3px] border-[#2D232E] bg-[#00F5D4]">
                  <Smartphone className="h-6 w-6" strokeWidth={2.8} />
                </div>
                <h3 className="text-lg font-black leading-tight">
                  Instalar Mundo Toca 2D
                </h3>
              </div>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setShowGuide(false)}
                className="cartoon-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#FF595E] text-white"
              >
                <X className="h-5 w-5" strokeWidth={3} />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-4 space-y-2.5 rounded-2xl border-[3px] border-[#2D232E]/15 bg-[#E0F7FA] p-3.5 text-sm font-semibold">
                <p className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFD60A] text-xs font-black">1</span>
                  Tocá el botón <Share className="inline h-4 w-4 text-[#0077C2]" /> <strong>Compartir</strong> en Safari.
                </p>
                <p className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFD60A] text-xs font-black">2</span>
                  Elegí <strong>&ldquo;Agregar a inicio&rdquo;</strong> para abrirlo a pantalla completa horizontal.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5 rounded-2xl border-[3px] border-[#2D232E]/15 bg-[#E0F7FA] p-3.5 text-sm font-semibold">
                <p>
                  <strong>En celular Android (Chrome):</strong> tocá el menú <strong>⋮</strong> y elegí <strong>&ldquo;Instalar app&rdquo;</strong> o <strong>&ldquo;Agregar a la pantalla principal&rdquo;</strong>.
                </p>
                <p>
                  <strong>En compu (Chrome / Edge):</strong> tocá el ícono de <strong>Instalar</strong> en la barra de direcciones.
                </p>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="cartoon-btn flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#FFD60A] py-2.5 text-sm font-black text-[#2D232E]"
              >
                {copied ? <Check className="h-4 w-4" strokeWidth={3} /> : <Copy className="h-4 w-4" strokeWidth={2.8} />}
                <span>{copied ? '¡Enlace copiado!' : 'Copiar enlace'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="cartoon-btn cursor-pointer rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-[#2D232E]"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
