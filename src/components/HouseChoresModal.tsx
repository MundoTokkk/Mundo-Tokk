import React, { useState } from 'react';
import {
  Check,
  Coins,
  Heart,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  FAMILY_BONUS_REWARD,
  HOUSE_CHORES,
  HouseChore,
  PARENT_HELPERS,
} from '../game/economyData';
import { sound } from '../game/sound';

interface HouseChoresModalProps {
  coins: number;
  completedChoreIds: string[];
  helperParentId: string | null;
  familyBonusClaimed: boolean;
  onSelectHelperParent: (parentId: string | null) => void;
  onCompleteChore: (chore: HouseChore, totalEarned: number, withParent: boolean) => void;
  onClaimFamilyBonus: (amount: number) => void;
  onResetDay: () => void;
  onClose: () => void;
}

export const HouseChoresModal: React.FC<HouseChoresModalProps> = ({
  coins,
  completedChoreIds,
  helperParentId,
  familyBonusClaimed,
  onSelectHelperParent,
  onCompleteChore,
  onClaimFamilyBonus,
  onResetDay,
  onClose,
}) => {
  const [tapProgress, setTapProgress] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<string | null>(null);

  const selectedParent = PARENT_HELPERS.find((p) => p.id === helperParentId) ?? null;
  const completedCount = HOUSE_CHORES.filter((c) => completedChoreIds.includes(c.id)).length;
  const allDone = completedCount === HOUSE_CHORES.length;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2600);
  };

  const handleChoreTap = (chore: HouseChore) => {
    if (completedChoreIds.includes(chore.id)) return;
    sound.unlock();
    const next = (tapProgress[chore.id] ?? 0) + 1;
    if (next < 3) {
      sound.playPopIn();
      setTapProgress((prev) => ({ ...prev, [chore.id]: next }));
      return;
    }

    const withParent = Boolean(selectedParent);
    const totalEarned = withParent ? Math.round(chore.reward * 1.5) : chore.reward;
    sound.playCashRain();
    setTapProgress((prev) => ({ ...prev, [chore.id]: 0 }));
    onCompleteChore(chore, totalEarned, withParent);
    showToast(
      withParent
        ? `¡Equipo con ${selectedParent!.role} ${selectedParent!.name}! Ganaste +$${totalEarned}`
        : `¡Muy bien! Ganaste +$${totalEarned} por ${chore.title.toLowerCase()}`
    );
  };

  const handleBonus = () => {
    if (!allDone || familyBonusClaimed) return;
    sound.unlock();
    sound.playBuySuccess();
    onClaimFamilyBonus(FAMILY_BONUS_REWARD);
    showToast(`¡Felicitaciones! Bonus familiar de +$${FAMILY_BONUS_REWARD}`);
  };

  return (
    <div
      className="fixed inset-0 z-[96] flex items-center justify-center bg-[#2D232E]/55 p-3 backdrop-blur-[2px] sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[30px] border-[5px] border-[#2D232E] bg-[#FFFDF7] text-[#2D232E] shadow-[0_12px_0_rgba(45,35,46,0.35)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-[4px] border-[#2D232E] bg-[#00F5D4] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-black text-[#2D232E] sm:text-2xl">
              Tareas en Casa
            </h2>
            <p className="truncate text-xs font-extrabold text-[#2D232E]/80 sm:text-sm">
              ¡Ayudá en familia y ganá monedas para comprar comida! ({completedCount}/
              {HOUSE_CHORES.length})
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full border-[3px] border-[#2D232E] bg-[#FFD60A] px-3 py-1.5 text-sm font-black shadow-[0_3px_0_#2D232E]">
              <Coins className="h-4 w-4" strokeWidth={2.8} />
              <span>${coins.toLocaleString('es-AR')}</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar tareas"
              onClick={() => {
                sound.playUI();
                onClose();
              }}
              className="cartoon-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl bg-white text-[#2D232E]"
            >
              <X className="h-5 w-5" strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Parents Collaborate Selector */}
          <div className="mb-4 rounded-[22px] border-[3.5px] border-[#2D232E] bg-[#FFF4D6] p-3.5">
            <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#2D232E]/80">
              <Users className="h-4 w-4 text-[#FF595E]" strokeWidth={2.8} />
              <span>Elegí quién te ayuda (+50% premio familiar)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PARENT_HELPERS.map((parent) => {
                const active = helperParentId === parent.id;
                return (
                  <button
                    key={parent.id}
                    type="button"
                    onClick={() => {
                      sound.playPopIn();
                      onSelectHelperParent(active ? null : parent.id);
                    }}
                    className={`cartoon-btn flex cursor-pointer items-center gap-2 rounded-2xl px-3 py-2 text-xs font-black transition-transform active:scale-95 ${
                      active
                        ? 'bg-[#FF70A6] text-white'
                        : 'bg-white text-[#2D232E]'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${active ? 'fill-white text-white' : 'text-[#FF70A6]'}`}
                      strokeWidth={2.6}
                    />
                    <span>
                      {parent.role} {parent.name}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active ? 'bg-white/25 text-white' : 'bg-[#FFD60A] text-[#2D232E]'
                      }`}
                    >
                      {parent.bonusLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {toast && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl border-[3px] border-[#2D232E] bg-[#A8E6CF] px-4 py-2.5 text-sm font-black shadow-[0_3px_0_#2D232E]">
              <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2.8} />
              <span>{toast}</span>
            </div>
          )}

          {/* Chores Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {HOUSE_CHORES.map((chore) => {
              const done = completedChoreIds.includes(chore.id);
              const steps = tapProgress[chore.id] ?? 0;
              const payout = selectedParent ? Math.round(chore.reward * 1.5) : chore.reward;

              return (
                <div
                  key={chore.id}
                  className={`flex items-center justify-between gap-3 rounded-[22px] border-[3.5px] border-[#2D232E] p-3 shadow-[0_4px_0_rgba(45,35,46,0.2)] transition-colors ${
                    done ? 'bg-[#E9F9F1]' : 'bg-white'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[3px] border-[#2D232E] text-2xl"
                      style={{ backgroundColor: chore.color }}
                    >
                      {chore.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-black text-[#2D232E]">
                        {chore.title}
                      </div>
                      <div className="text-[11px] font-bold text-[#2D232E]/65">
                        {chore.place} · +${payout}
                      </div>
                      {!done && (
                        <div className="mt-1.5 flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <span
                              key={i}
                              className={`h-2 w-6 rounded-full border border-[#2D232E] transition-colors ${
                                i < steps ? 'bg-[#00F5D4]' : 'bg-[#F3F1F4]'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {done ? (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-[3px] border-[#2D232E] bg-[#06D6A0] text-white">
                      <Check className="h-5 w-5" strokeWidth={3.2} />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleChoreTap(chore)}
                      className="cartoon-btn shrink-0 cursor-pointer rounded-2xl bg-[#FFD60A] px-3 py-2 text-xs font-black text-[#2D232E] active:scale-95"
                    >
                      {steps === 0 ? chore.actionLabel : steps === 1 ? '¡Casi!' : '¡Listo!'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer: Family Bonus + Reset Day */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-[3.5px] border-[#2D232E] bg-[#FFF4D6] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => {
              sound.playUI();
              setTapProgress({});
              onResetDay();
            }}
            className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-black text-[#2D232E]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.8} />
            <span>Nuevo día</span>
          </button>

          <button
            type="button"
            disabled={!allDone || familyBonusClaimed}
            onClick={handleBonus}
            className={`cartoon-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black sm:text-sm ${
              allDone && !familyBonusClaimed
                ? 'cursor-pointer bg-[#FF70A6] text-white animate-pulse'
                : 'cursor-not-allowed bg-[#E5E7EB] text-[#6B7280] shadow-none'
            }`}
          >
            <Sparkles className="h-4 w-4" strokeWidth={2.8} />
            <span>
              {familyBonusClaimed
                ? '¡Bonus familiar cobrado!'
                : allDone
                ? `Cobrar bonus +$${FAMILY_BONUS_REWARD}`
                : `Completá las ${HOUSE_CHORES.length} para bonus`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
