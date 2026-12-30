import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gamepad2, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import { INITIAL_CHARACTERS } from '../game/data';
import { CharacterSvg } from './CharacterSvg';
import { PropSvg } from './PropSvg';
import { SpriteSheetRegistry } from '../game/spriteSlicer';
import { PropKind } from '../game/types';
import { sound } from '../game/sound';

type DifficultyId = 'easy' | 'medium' | 'hard';

interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  short: string;
  pairs: number;
  cols: string;
  tvCols: string;
  tvPairs: number;
  reward: number;
  color: string;
}

const DIFFICULTIES: DifficultyConfig[] = [
  { id: 'easy', label: 'Fácil (6 pares)', short: 'Fácil', pairs: 6, cols: 'grid-cols-4', tvPairs: 4, tvCols: 'grid-cols-4', reward: 100, color: '#06D6A0' },
  { id: 'medium', label: 'Medio (8 pares)', short: 'Medio', pairs: 8, cols: 'grid-cols-4', tvPairs: 6, tvCols: 'grid-cols-6', reward: 180, color: '#FFD60A' },
  { id: 'hard', label: 'Experto (10 pares)', short: 'Difícil', pairs: 10, cols: 'grid-cols-5', tvPairs: 8, tvCols: 'grid-cols-8', reward: 300, color: '#FF5D8F' },
];

type CardContent =
  | { kind: 'char'; charId: string; label: string; bg: string }
  | { kind: 'prop'; propKind: PropKind; label: string; bg: string };

interface MemoCard {
  uid: string;
  pairKey: string;
  content: CardContent;
}

const CARD_POOL: Array<{ pairKey: string; content: CardContent }> = [
  { pairKey: 'char-luna', content: { kind: 'char', charId: 'char-luna', label: 'Luna', bg: '#FFE5EC' } },
  { pairKey: 'char-toby', content: { kind: 'char', charId: 'char-toby', label: 'Toby', bg: '#FFF3B0' } },
  { pairKey: 'char-leo', content: { kind: 'char', charId: 'char-leo', label: 'Leo', bg: '#E0F7FA' } },
  { pairKey: 'prop-pizza', content: { kind: 'prop', propKind: 'pizza', label: 'Pizza', bg: '#FFEDD5' } },
  { pairKey: 'prop-cupcake', content: { kind: 'prop', propKind: 'cupcake', label: 'Cupcake', bg: '#FCE7F3' } },
  { pairKey: 'prop-crown', content: { kind: 'prop', propKind: 'crown', label: 'Corona', bg: '#FEF9C3' } },
  { pairKey: 'prop-diamond', content: { kind: 'prop', propKind: 'diamond', label: 'Diamante', bg: '#CFFAFE' } },
  { pairKey: 'prop-icecream', content: { kind: 'prop', propKind: 'icecream', label: 'Helado', bg: '#EDE9FE' } },
  { pairKey: 'prop-duck', content: { kind: 'prop', propKind: 'rubberduck', label: 'Patito', bg: '#FEF08A' } },
  { pairKey: 'prop-guitar', content: { kind: 'prop', propKind: 'guitar', label: 'Guitarra', bg: '#DCFCE7' } },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(pairsCount: number): MemoCard[] {
  const chosen = CARD_POOL.slice(0, pairsCount);
  const doubled: MemoCard[] = [];
  chosen.forEach((item) => {
    doubled.push({ uid: `${item.pairKey}-a`, pairKey: item.pairKey, content: item.content });
    doubled.push({ uid: `${item.pairKey}-b`, pairKey: item.pairKey, content: item.content });
  });
  return shuffle(doubled);
}

interface MemotestModalProps {
  spriteRegistry: SpriteSheetRegistry;
  embedded?: boolean;
  onWinCoins: (amount: number) => void;
  onClose: () => void;
}

export const MemotestModal: React.FC<MemotestModalProps> = ({
  spriteRegistry,
  embedded = false,
  onWinCoins,
  onClose,
}) => {
  const [difficultyId, setDifficultyId] = useState<DifficultyId>('easy');
  const difficulty = DIFFICULTIES.find((d) => d.id === difficultyId) ?? DIFFICULTIES[0];
  const pairsCount = embedded ? difficulty.tvPairs : difficulty.pairs;

  const [deck, setDeck] = useState<MemoCard[]>(() => buildDeck(pairsCount));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bonusCoins, setBonusCoins] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);
  const rewardGivenRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const flipBackRef = useRef<number | null>(null);

  const charById = useMemo(() => new Map(INITIAL_CHARACTERS.map((c) => [c.id, c])), []);

  const resetGame = useCallback(
    (nextDiffId: DifficultyId) => {
      const cfg = DIFFICULTIES.find((d) => d.id === nextDiffId) ?? DIFFICULTIES[0];
      if (flipBackRef.current) {
        window.clearTimeout(flipBackRef.current);
        flipBackRef.current = null;
      }
      setDifficultyId(nextDiffId);
      setDeck(buildDeck(embedded ? cfg.tvPairs : cfg.pairs));
      setFlippedIds([]);
      setMatchedKeys([]);
      setMoves(0);
      setStreak(0);
      setBonusCoins(0);
      setSeconds(0);
      setLocked(false);
      setWon(false);
      rewardGivenRef.current = false;
    },
    [embedded]
  );

  useEffect(() => {
    if (won) return;
    timerRef.current = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [won, difficultyId]);

  useEffect(() => {
    return () => {
      if (flipBackRef.current) window.clearTimeout(flipBackRef.current);
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const handleFlip = (card: MemoCard) => {
    if (locked || won) return;
    if (matchedKeys.includes(card.pairKey)) return;
    if (flippedIds.includes(card.uid)) return;

    sound.unlock();
    sound.playUI();

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    setMoves((m) => m + 1);
    setLocked(true);

    const first = deck.find((c) => c.uid === nextFlipped[0]);
    if (first && first.pairKey === card.pairKey) {
      const nextStreak = streak + 1;
      const streakExtra = nextStreak >= 2 ? 15 : 0;
      setStreak(nextStreak);
      if (streakExtra > 0) {
        setBonusCoins((b) => b + streakExtra);
      }

      const nextMatched = [...matchedKeys, card.pairKey];
      setMatchedKeys(nextMatched);
      setFlippedIds([]);
      setLocked(false);
      sound.playMagic();

      if (nextMatched.length === pairsCount && !rewardGivenRef.current) {
        rewardGivenRef.current = true;
        const totalPrize = difficulty.reward + bonusCoins + streakExtra;
        setWon(true);
        sound.playCrumpetReveal();
        onWinCoins(totalPrize);
      }
    } else {
      setStreak(0);
      flipBackRef.current = window.setTimeout(() => {
        sound.playDrop();
        setFlippedIds([]);
        setLocked(false);
      }, 650);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const totalReward = difficulty.reward + bonusCoins;

  // === EMBEDDED INSIDE THE LIVING ROOM SMART TV SCREEN (412×212px) ===
  if (embedded) {
    return (
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full flex-col overflow-hidden rounded-[12px] bg-gradient-to-b from-[#24163A] via-[#3B1F68] to-[#1B0F3A] text-white select-none"
      >
        {/* Slim TV Game Header */}
        <div className="flex h-[28px] shrink-0 items-center justify-between gap-1 border-b-2 border-[#FFD60A] bg-[#1F1235] px-2">
          <div className="flex items-center gap-1">
            {DIFFICULTIES.map((d) => {
              const active = d.id === difficultyId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playUI();
                    resetGame(d.id);
                  }}
                  className={`cursor-pointer rounded-full border border-[#2D232E] px-2 py-0.5 text-[9px] font-black leading-none text-[#2D232E] transition-transform active:scale-95 ${
                    active ? 'ring-1 ring-white' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: active ? d.color : '#FFFFFF' }}
                >
                  {d.short}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-[9px] font-black">
            <span className="text-[#00F5D4]">{matchedKeys.length}/{pairsCount}</span>
            <span className="text-[#FFD60A]">{formatTime(seconds)}</span>
            <button
              type="button"
              aria-label="Mezclar"
              onClick={() => {
                sound.unlock();
                sound.playUI();
                resetGame(difficultyId);
              }}
              className="flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-full bg-[#FFD60A] text-[#2D232E]"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={3} />
            </button>
            <button
              type="button"
              aria-label="Cerrar juego de la TV"
              onClick={() => {
                sound.unlock();
                sound.playUI();
                onClose();
              }}
              className="flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-full bg-[#FF5D8F] text-white"
            >
              <X className="h-3 w-3" strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* Play Area inside the TV bezel (strictly bounded so ALL cards stay completely visible!) */}
        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden p-1.5">
          {won ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-[#FFD60A] bg-[#1F1235]/90 text-center">
              <div className="flex items-center gap-1.5 text-lg font-black text-[#00F5D4]">
                <Trophy className="h-5 w-5 text-[#FFD60A]" strokeWidth={2.8} />
                <span>¡Ganaste! +${totalReward}</span>
              </div>
              <div className="text-[10px] font-extrabold text-white/85">
                {moves} movimientos · {formatTime(seconds)}
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resetGame(difficultyId)}
                  className="cursor-pointer rounded-full border-2 border-[#2D232E] bg-[#FFD60A] px-3 py-1 text-[10px] font-black text-[#2D232E] active:scale-95"
                >
                  Otra vez
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextDiff: DifficultyId =
                      difficultyId === 'easy'
                        ? 'medium'
                        : difficultyId === 'medium'
                        ? 'hard'
                        : 'easy';
                    resetGame(nextDiff);
                  }}
                  className="cursor-pointer rounded-full border-2 border-[#2D232E] bg-[#FF5D8F] px-3 py-1 text-[10px] font-black text-white active:scale-95"
                >
                  Otro nivel
                </button>
              </div>
            </div>
          ) : (
            <div
              className="grid h-full min-h-0 w-full min-w-0 gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${pairsCount}, minmax(0, 1fr))`,
                gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
              }}
            >
              {deck.map((card) => {
                const isMatched = matchedKeys.includes(card.pairKey);
                const isFaceUp = isMatched || flippedIds.includes(card.uid);
                const charData =
                  card.content.kind === 'char'
                    ? charById.get(card.content.charId)
                    : undefined;
                const isCompactCard = difficultyId === 'hard';

                return (
                  <button
                    key={card.uid}
                    type="button"
                    aria-label={isFaceUp ? card.content.label : 'Carta oculta'}
                    onClick={() => handleFlip(card)}
                    className={`relative h-full min-h-0 w-full min-w-0 cursor-pointer overflow-hidden rounded-[9px] border-[2.5px] border-[#2D232E] transition-transform duration-150 ${
                      isMatched
                        ? 'scale-95 ring-2 ring-[#06D6A0]'
                        : isFaceUp
                        ? 'ring-2 ring-[#FFD60A]'
                        : 'bg-gradient-to-br from-[#FF5D8F] via-[#9B5DE5] to-[#00BBF9] hover:scale-103 active:scale-95'
                    }`}
                    style={{ backgroundColor: isFaceUp ? card.content.bg : undefined }}
                  >
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                      {isFaceUp ? (
                        card.content.kind === 'char' && charData ? (
                          <div className={isCompactCard ? 'scale-[0.20]' : difficultyId === 'medium' ? 'scale-[0.26]' : 'scale-[0.31]'}>
                            <CharacterSvg
                              character={{ ...charData, emotion: 'happy', pose: 'stand' }}
                              size={1}
                              compact
                            />
                          </div>
                        ) : card.content.kind === 'prop' ? (
                          <PropSvg
                            kind={card.content.propKind}
                            scale={isCompactCard ? 0.5 : difficultyId === 'medium' ? 0.64 : 0.82}
                            sheetImageUrl={spriteRegistry.props[card.content.propKind]}
                          />
                        ) : null
                      ) : (
                        <span className={`${isCompactCard ? 'text-sm' : 'text-xl'} font-black text-white drop-shadow-[0_1.5px_0_#2D232E]`}>
                          ?
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // === FULL ARCADE MODAL (used from Gamer PC on Floor 3) ===
  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#1A0E2E]/78 p-2 backdrop-blur-[2px] sm:p-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="relative flex max-h-[94dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-[26px] border-[5px] border-[#2D232E] bg-gradient-to-b from-[#2B174A] via-[#3B1F68] to-[#24163A] shadow-[0_12px_0_rgba(18,10,32,0.6)]">
        {/* Top Arcade Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b-[4px] border-[#2D232E] bg-[#FFD60A] px-3 py-2 sm:px-4 sm:py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-[3px] border-[#2D232E] bg-[#FF5D8F] text-white">
              <Gamepad2 className="h-5 w-5" strokeWidth={2.9} />
            </div>
            <div className="leading-tight">
              <div className="text-base font-black text-[#2D232E] sm:text-lg">
                Memotest · Mundo Tok
              </div>
              <div className="text-[11px] font-extrabold text-[#2D232E]/75">
                ¡Encontrá los pares y ganá monedas!
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar Memotest"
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

        {/* Difficulty Selector + Stats Strip */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 pt-2.5 pb-1.5 sm:px-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {DIFFICULTIES.map((d) => {
              const active = d.id === difficultyId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playUI();
                    resetGame(d.id);
                  }}
                  className={`cartoon-btn cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-black text-[#2D232E] sm:px-3 sm:text-xs ${
                    active ? 'ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{
                    borderWidth: 2.5,
                    backgroundColor: active ? d.color : '#FFFDF7',
                  }}
                >
                  {d.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-black text-white">
            <span className="rounded-full border-2 border-[#00F5D4] bg-[#1F1235] px-2.5 py-0.5 text-[#00F5D4]">
              Mov: {moves}
            </span>
            <span className="rounded-full border-2 border-[#FFD60A] bg-[#1F1235] px-2.5 py-0.5 text-[#FFD60A]">
              {formatTime(seconds)}
            </span>
            {streak >= 2 && (
              <span className="animate-pulse rounded-full border-2 border-[#FF5D8F] bg-[#FF5D8F] px-2 py-0.5 text-white">
                x{streak} 🔥
              </span>
            )}
          </div>
        </div>

        {/* Card Board or Victory Celebration */}
        <div className="relative flex-1 overflow-y-auto px-3 pt-1 pb-3 sm:px-4 sm:pb-4">
          {won ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[22px] border-[4px] border-[#FFD60A] bg-[#1F1235]/90 px-4 py-6 text-center">
              <div className="flex h-16 w-16 animate-bounce items-center justify-center rounded-full border-[4px] border-[#2D232E] bg-[#FFD60A] text-[#2D232E]">
                <Trophy className="h-9 w-9" strokeWidth={2.8} />
              </div>
              <div className="text-2xl font-black text-[#00F5D4] sm:text-3xl">
                ¡Ganaste! 🎉
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-black text-white">
                <span className="rounded-full border-2 border-white/30 bg-white/10 px-3 py-1">
                  ⏱ {formatTime(seconds)}
                </span>
                <span className="rounded-full border-2 border-white/30 bg-white/10 px-3 py-1">
                  👆 {moves} movimientos
                </span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full border-[3.5px] border-[#2D232E] bg-[#06D6A0] px-5 py-2 text-lg font-black text-[#2D232E]">
                <Sparkles className="h-5 w-5" strokeWidth={2.8} />
                <span>+${totalReward} monedas</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => resetGame(difficultyId)}
                  className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FFD60A] px-5 py-2 text-sm font-black text-[#2D232E]"
                  style={{ borderWidth: 3.5 }}
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={3} />
                  <span>Jugar otra vez</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextDiff: DifficultyId =
                      difficultyId === 'easy'
                        ? 'medium'
                        : difficultyId === 'medium'
                        ? 'hard'
                        : 'easy';
                    resetGame(nextDiff);
                  }}
                  className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FF5D8F] px-5 py-2 text-sm font-black text-white"
                  style={{ borderWidth: 3.5 }}
                >
                  <span>Otro nivel</span>
                </button>
              </div>
            </div>
          ) : (
            <div className={`grid ${difficulty.cols} gap-2 sm:gap-2.5`}>
              {deck.map((card) => {
                const isMatched = matchedKeys.includes(card.pairKey);
                const isFaceUp = isMatched || flippedIds.includes(card.uid);
                const charData =
                  card.content.kind === 'char'
                    ? charById.get(card.content.charId)
                    : undefined;

                return (
                  <button
                    key={card.uid}
                    type="button"
                    aria-label={isFaceUp ? card.content.label : 'Carta oculta'}
                    onClick={() => handleFlip(card)}
                    className={`cartoon-btn relative flex aspect-[4/4.2] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[16px] p-1 transition-all duration-150 ${
                      isMatched
                        ? 'scale-95 ring-4 ring-[#06D6A0]'
                        : isFaceUp
                        ? 'scale-100 ring-3 ring-[#FFD60A]'
                        : 'bg-gradient-to-br from-[#FF5D8F] via-[#9B5DE5] to-[#00BBF9] hover:scale-103 active:scale-95'
                    }`}
                    style={{
                      borderWidth: 3.5,
                      backgroundColor: isFaceUp ? card.content.bg : undefined,
                    }}
                  >
                    {isFaceUp ? (
                      <>
                        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-5 flex items-center justify-center overflow-hidden">
                          {card.content.kind === 'char' && charData ? (
                            <div className="scale-[0.42] sm:scale-[0.48]">
                              <CharacterSvg
                                character={{ ...charData, emotion: 'happy', pose: 'stand' }}
                                size={1}
                                compact
                              />
                            </div>
                          ) : card.content.kind === 'prop' ? (
                            <PropSvg
                              kind={card.content.propKind}
                              scale={1.04}
                              sheetImageUrl={spriteRegistry.props[card.content.propKind]}
                            />
                          ) : null}
                        </div>
                        <span className="absolute right-1 bottom-1 left-1 truncate rounded-full bg-white/85 px-1.5 py-0.5 text-center text-[10px] font-black text-[#2D232E]">
                          {card.content.label}
                        </span>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-white drop-shadow-[0_2px_0_#2D232E]">
                        <span className="text-2xl font-black sm:text-3xl">?</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer quick restart */}
        {!won && (
          <div className="flex shrink-0 items-center justify-between border-t-[3px] border-white/15 bg-[#1B0F3A] px-3 py-2 text-[11px] font-extrabold text-[#FFD60A] sm:px-4">
            <span>
              Pares: {matchedKeys.length}/{pairsCount} · Premio: ${totalReward}
            </span>
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                sound.playUI();
                resetGame(difficultyId);
              }}
              className="cartoon-btn flex cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-black text-[#2D232E]"
              style={{ borderWidth: 2.5 }}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={3} />
              <span>Mezclar</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
