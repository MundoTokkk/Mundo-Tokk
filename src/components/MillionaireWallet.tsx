import React, { useState } from 'react';
import { Banknote, Coins, Gem } from 'lucide-react';
import { WalletState } from '../game/types';
import { sound } from '../game/sound';

interface MillionaireWalletProps {
  wallet: WalletState;
  onClaimVipCash: () => void;
  pulseVip?: boolean;
  compact?: boolean;
}

interface BillParticle {
  id: number;
  leftPct: number;
  dur: number;
  delay: number;
  rot: number;
}

export const MillionaireWallet: React.FC<MillionaireWalletProps> = ({
  wallet,
  onClaimVipCash,
  pulseVip = false,
  compact = false,
}) => {
  const [bills, setBills] = useState<BillParticle[]>([]);

  const handleVipClick = () => {
    sound.unlock();
    sound.playCashRain();
    onClaimVipCash();

    const batchId = Date.now();
    const newBills: BillParticle[] = Array.from({ length: 18 }).map((_, i) => ({
      id: batchId + i,
      leftPct: 6 + Math.random() * 88,
      dur: 1.3 + Math.random() * 0.9,
      delay: Math.random() * 0.35,
      rot: (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 200),
    }));
    setBills((prev) => [...prev, ...newBills]);
    window.setTimeout(() => {
      const ids = new Set(newBills.map((b) => b.id));
      setBills((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 2600);
  };

  return (
    <>
      <div
        className={`flex items-center gap-1.5 rounded-full border-[3.5px] border-[#2D232E] bg-[#24163A]/92 shadow-[0_5px_0_rgba(45,35,46,0.35)] backdrop-blur-xs sm:gap-2 ${
          compact ? 'px-2 py-1' : 'px-2.5 py-1.5 sm:px-3.5 sm:py-2'
        }`}
      >
        {/* Coins */}
        <div className="flex items-center gap-1 rounded-full bg-[#FFD60A] px-2 py-0.5 text-[#2D232E] border-[2.5px] border-[#2D232E] sm:px-2.5">
          <Coins className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4 sm:h-5 sm:w-5'} strokeWidth={2.9} />
          <span className={compact ? 'text-xs font-extrabold' : 'text-xs font-extrabold sm:text-base'}>
            ${wallet.coins.toLocaleString('es-AR')}
          </span>
        </div>

        {/* Diamonds */}
        <div className="flex items-center gap-1 rounded-full bg-[#00F5D4] px-2 py-0.5 text-[#2D232E] border-[2.5px] border-[#2D232E] sm:px-2.5">
          <Gem className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4 sm:h-5 sm:w-5'} strokeWidth={2.8} />
          <span className={compact ? 'text-xs font-extrabold' : 'text-xs font-extrabold sm:text-base'}>
            {wallet.diamonds}
          </span>
        </div>

        {/* Cajero VIP (+$1,000) */}
        <button
          type="button"
          onClick={handleVipClick}
          title="Cajero VIP +$1,000"
          className={`cartoon-btn flex cursor-pointer items-center gap-1 rounded-full bg-gradient-to-r from-[#FF5D8F] to-[#FFB703] px-2.5 py-0.5 text-white sm:px-3 sm:py-1 ${
            pulseVip ? 'animate-bounce ring-4 ring-[#FFD60A]' : ''
          }`}
          style={{ borderWidth: 3 }}
        >
          <Banknote className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4 sm:h-5 sm:w-5'} strokeWidth={2.8} />
          <span className={compact ? 'text-[11px] font-extrabold whitespace-nowrap' : 'text-[11px] font-extrabold whitespace-nowrap sm:text-sm'}>
            +$1,000
          </span>
        </button>
      </div>

      {/* Money Rain Overlay */}
      {bills.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-[1000] overflow-hidden">
          {bills.map((b) => (
            <div
              key={b.id}
              className="animate-bill-rain absolute top-0 flex h-8 w-14 items-center justify-center rounded-lg border-[3px] border-[#2D232E] bg-[#4ADE80] text-sm font-black text-[#14532D] shadow-md"
              style={
                {
                  left: `${b.leftPct}%`,
                  '--bdur': `${b.dur}s`,
                  '--bdelay': `${b.delay}s`,
                  '--brot': `${b.rot}deg`,
                } as React.CSSProperties
              }
            >
              $
            </div>
          ))}
        </div>
      )}
    </>
  );
};
