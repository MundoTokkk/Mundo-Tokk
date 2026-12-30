import React, { useState } from 'react';
import { ClipboardCheck, Coins, Sparkles, Store, X } from 'lucide-react';
import { CharacterState } from '../game/types';
import { FOOD_STALLS, FoodStallId, FoodStallMeta, StallMenuItem } from '../game/economyData';
import { SpriteSheetRegistry } from '../game/spriteSlicer';
import { PropSvg } from './PropSvg';
import { sound } from '../game/sound';

interface FoodStallMenuModalProps {
  stall: FoodStallMeta;
  coins: number;
  vendorChar?: CharacterState | null;
  customers: CharacterState[];
  spriteRegistry: SpriteSheetRegistry;
  onSelectStall: (stallId: FoodStallId) => void;
  onOrderItem: (stall: FoodStallMeta, item: StallMenuItem, buyer: CharacterState | null) => boolean;
  onOpenChores: () => void;
  onClose: () => void;
}

export const FoodStallMenuModal: React.FC<FoodStallMenuModalProps> = ({
  stall,
  coins,
  vendorChar,
  customers,
  spriteRegistry,
  onSelectStall,
  onOrderItem,
  onOpenChores,
  onClose,
}) => {
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>(customers[0]?.id ?? '');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'low'; text: string } | null>(null);

  const selectedBuyer = customers.find((c) => c.id === selectedBuyerId) ?? null;

  const handleBuy = (item: StallMenuItem) => {
    sound.unlock();
    if (coins < item.price) {
      sound.playErrorBuzz();
      setFeedback({
        kind: 'low',
        text: `¡Faltan $${item.price - coins}! Ayudá en casa para ganar monedas.`,
      });
      return;
    }

    const ok = onOrderItem(stall, item, selectedBuyer);
    if (ok) {
      sound.playRegister();
      sound.playBuySuccess();
      const who = selectedBuyer ? selectedBuyer.name : 'Tu pedido';
      setFeedback({
        kind: 'ok',
        text: `¡${who} compró ${item.label}! Miralo en el mostrador.`,
      });
      window.setTimeout(() => {
        setFeedback((cur) => (cur?.kind === 'ok' ? null : cur));
      }, 2400);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#2D232E]/55 p-3 backdrop-blur-[2px] sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[30px] border-[5px] border-[#2D232E] bg-[#FFFDF7] text-[#2D232E] shadow-[0_12px_0_rgba(45,35,46,0.35)]"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 border-b-[4px] border-[#2D232E] px-4 py-3.5 sm:px-6"
          style={{ backgroundColor: stall.color }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[3.5px] border-[#2D232E] shadow-[0_3px_0_#2D232E]"
              style={{ backgroundColor: stall.accent }}
            >
              <Store className="h-6 w-6 text-[#2D232E]" strokeWidth={2.8} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-black text-white drop-shadow-[0_2px_0_#2D232E] sm:text-2xl">
                {stall.name}
              </h2>
              <p className="truncate text-xs font-extrabold text-white/95 sm:text-sm">
                {vendorChar
                  ? `¡Atendiendo: ${vendorChar.name}!`
                  : stall.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full border-[3px] border-[#2D232E] bg-[#FFD60A] px-3 py-1.5 text-sm font-black text-[#2D232E] shadow-[0_3px_0_#2D232E]">
              <Coins className="h-4 w-4" strokeWidth={2.8} />
              <span>${coins.toLocaleString('es-AR')}</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar menú"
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

        {/* Quick Stall Switcher Tabs */}
        <div className="flex items-center gap-2 border-b-[3.5px] border-[#2D232E] bg-[#FFF4D6] px-4 py-2.5 sm:px-6">
          {FOOD_STALLS.map((st) => {
            const active = st.id === stall.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  sound.playUI();
                  setFeedback(null);
                  onSelectStall(st.id);
                }}
                className={`cartoon-btn flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl py-2 text-xs font-black transition-transform active:scale-95 sm:text-sm ${
                  active ? 'text-white' : 'bg-white text-[#2D232E]'
                }`}
                style={active ? { backgroundColor: st.color } : undefined}
              >
                <span>{st.emoji}</span>
                <span>{st.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Who is buying? */}
          {customers.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border-[3px] border-[#2D232E] bg-[#FFF4D6] px-3.5 py-2.5">
              <span className="text-xs font-black uppercase tracking-wide text-[#2D232E]/75">
                ¿Quién compra?
              </span>
              {customers.map((ch) => {
                const active = selectedBuyer?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      sound.playUI();
                      setSelectedBuyerId(ch.id);
                    }}
                    className={`cursor-pointer rounded-full border-[2.5px] border-[#2D232E] px-3 py-1 text-xs font-black transition-transform active:scale-95 ${
                      active
                        ? 'bg-[#00F5D4] text-[#2D232E] shadow-[0_2px_0_#2D232E]'
                        : 'bg-white text-[#2D232E]/75 hover:bg-white/90'
                    }`}
                  >
                    {ch.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-[3px] border-[#2D232E] px-4 py-2.5 text-sm font-black shadow-[0_3px_0_#2D232E] ${
                feedback.kind === 'ok'
                  ? 'bg-[#A8E6CF] text-[#2D232E]'
                  : 'bg-[#FFD6E0] text-[#2D232E]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2.8} />
                {feedback.text}
              </span>
              {feedback.kind === 'low' && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playUI();
                    onOpenChores();
                  }}
                  className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD60A] px-3 py-1 text-xs font-black text-[#2D232E]"
                >
                  <ClipboardCheck className="h-4 w-4" strokeWidth={2.8} />
                  <span>Ganar monedas</span>
                </button>
              )}
            </div>
          )}

          {/* Menu Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {stall.items.map((item) => {
              const canAfford = coins >= item.price;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleBuy(item)}
                  className={`cartoon-btn relative flex cursor-pointer flex-col items-center justify-between rounded-[22px] p-3 text-center transition-transform active:scale-95 ${
                    item.comboItems
                      ? 'bg-[#FFF3B0]'
                      : canAfford
                      ? 'bg-white hover:bg-[#FFF9EC]'
                      : 'bg-[#F3F1F4] opacity-80'
                  }`}
                >
                  {item.badge && (
                    <span className="absolute -top-2.5 right-2 rounded-full border-[2.5px] border-[#2D232E] bg-[#FF595E] px-2 py-0.5 text-[10px] font-black text-white">
                      {item.badge}
                    </span>
                  )}

                  <div className="flex h-20 items-center justify-center">
                    {item.comboItems ? (
                      <div className="flex items-center -space-x-4">
                        {item.comboItems.map((sub, idx) => (
                          <div
                            key={`${item.id}-${sub.kind}-${idx}`}
                            style={{ transform: `scale(0.88) rotate(${(idx - 1) * 8}deg)` }}
                          >
                            <PropSvg
                              kind={sub.kind}
                              scale={0.8}
                              sheetImageUrl={spriteRegistry.props[sub.kind]}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <PropSvg
                        kind={item.kind}
                        scale={1.08}
                        sheetImageUrl={spriteRegistry.props[item.kind]}
                      />
                    )}
                  </div>

                  <div className="mt-1.5 w-full">
                    <div className="truncate text-sm font-black text-[#2D232E]">{item.label}</div>
                    {item.comboItems && (
                      <div className="truncate text-[10px] font-bold text-[#2D232E]/70">
                        {item.comboItems.map((c) => c.label).join(' + ')}
                      </div>
                    )}
                    <div
                      className={`mt-2 flex w-full items-center justify-center gap-1 rounded-xl border-[2.5px] border-[#2D232E] py-1 text-xs font-black ${
                        canAfford ? 'bg-[#00F5D4] text-[#2D232E]' : 'bg-[#E5E7EB] text-[#6B7280]'
                      }`}
                    >
                      <Coins className="h-3.5 w-3.5" strokeWidth={2.8} />
                      <span>Pagar ${item.price}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer tip linking to Chores */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-[3.5px] border-[#2D232E] bg-[#FFF4D6] px-4 py-2.5 sm:px-6">
          <span className="text-xs font-extrabold text-[#2D232E]/80">
            ¿Necesitás más monedas para comprar?
          </span>
          <button
            type="button"
            onClick={() => {
              sound.playUI();
              onOpenChores();
            }}
            className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#00F5D4] px-3 py-1.5 text-xs font-black text-[#2D232E]"
          >
            <ClipboardCheck className="h-4 w-4" strokeWidth={2.8} />
            <span>Hacer tareas en casa</span>
          </button>
        </div>
      </div>
    </div>
  );
};
