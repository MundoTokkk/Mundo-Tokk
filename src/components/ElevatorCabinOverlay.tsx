import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BedDouble,
  DoorClosed,
  DoorOpen,
  Gamepad2,
  Sofa,
} from 'lucide-react';
import { CharacterState, PropItem } from '../game/types';
import { CharacterSvg } from './CharacterSvg';
import { PropSvg } from './PropSvg';
import { SpriteSheetRegistry } from '../game/spriteSlicer';
import { sound } from '../game/sound';

interface ElevatorCabinOverlayProps {
  currentFloor: 1 | 2 | 3;
  passengers: CharacterState[];
  propsList: PropItem[];
  spriteRegistry: SpriteSheetRegistry;
  onArriveFloor: (targetFloor: 1 | 2 | 3) => void;
  onExit: (finalFloor: 1 | 2 | 3) => void;
}

const FLOOR_INFO: Record<
  1 | 2 | 3,
  {
    name: string;
    short: string;
    bg: string;
    Icon: typeof Sofa;
    badgeBg: string;
  }
> = {
  3: {
    name: 'Gamer y Terraza',
    short: 'Gamer',
    bg: 'linear-gradient(180deg, #3C096C 0%, #9D4EDD 52%, #FF70A6 100%)',
    Icon: Gamepad2,
    badgeBg: 'bg-[#9B5DE5] text-white',
  },
  2: {
    name: 'Suite y Baño',
    short: 'Suite',
    bg: 'linear-gradient(180deg, #FFF0FA 0%, #FFCCE5 58%, #E8FBF8 100%)',
    Icon: BedDouble,
    badgeBg: 'bg-[#FF70A6] text-white',
  },
  1: {
    name: 'Living y Piscina',
    short: 'Living',
    bg: 'linear-gradient(180deg, #F8EFFF 0%, #DCEEFB 58%, #7DD3FC 100%)',
    Icon: Sofa,
    badgeBg: 'bg-[#FFD60A] text-[#2D232E]',
  },
};

export const ElevatorCabinOverlay: React.FC<ElevatorCabinOverlayProps> = ({
  currentFloor,
  passengers,
  propsList,
  spriteRegistry,
  onArriveFloor,
  onExit,
}) => {
  const [doorsOpen, setDoorsOpen] = useState(true);
  const [displayFloor, setDisplayFloor] = useState<1 | 2 | 3>(currentFloor);
  const [targetFloor, setTargetFloor] = useState<1 | 2 | 3 | null>(null);
  const [movingDir, setMovingDir] = useState<'up' | 'down' | null>(null);
  const [arrivedBounce, setArrivedBounce] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    setDisplayFloor(currentFloor);
  }, [currentFloor]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handlePressFloor = (fl: 1 | 2 | 3) => {
    if (movingDir) return;
    sound.unlock();
    sound.playElevatorButton();

    if (fl === displayFloor) {
      if (!doorsOpen) {
        sound.playDoor();
        setDoorsOpen(true);
      }
      return;
    }

    clearTimers();
    const startFloor = displayFloor;
    const dir: 'up' | 'down' = fl > startFloor ? 'up' : 'down';
    const steps = Math.abs(fl - startFloor);

    setTargetFloor(fl);
    setDoorsOpen(false);
    sound.playDoor();

    const tStart = window.setTimeout(() => {
      setMovingDir(dir);
      sound.playElevatorHum(steps === 2 ? 1.25 : 0.78);

      if (steps === 2) {
        const tMid = window.setTimeout(() => {
          setDisplayFloor(2);
        }, 560);
        timersRef.current.push(tMid);
      }

      const rideMs = steps === 2 ? 1220 : 760;
      const tArrive = window.setTimeout(() => {
        setMovingDir(null);
        setDisplayFloor(fl);
        setTargetFloor(null);
        onArriveFloor(fl);
        sound.playElevator();
        setArrivedBounce((b) => b + 1);

        const tOpen = window.setTimeout(() => {
          setDoorsOpen(true);
        }, 240);
        timersRef.current.push(tOpen);
      }, rideMs);
      timersRef.current.push(tArrive);
    }, 360);

    timersRef.current.push(tStart);
  };

  const handleToggleDoors = (open: boolean) => {
    if (movingDir) return;
    sound.unlock();
    sound.playElevatorButton();
    if (open !== doorsOpen) {
      sound.playDoor();
      setDoorsOpen(open);
    }
  };

  const handleExit = () => {
    if (movingDir) return;
    sound.unlock();
    if (!doorsOpen) {
      setDoorsOpen(true);
      sound.playDoor();
      const t = window.setTimeout(() => onExit(displayFloor), 300);
      timersRef.current.push(t);
      return;
    }
    sound.playDoor();
    onExit(displayFloor);
  };

  const info = FLOOR_INFO[displayFloor];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1A0E2E]/45 p-3 backdrop-blur-[1.5px]"
      onPointerDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) {
          handleExit();
        }
      }}
    >
      {/* Tall sleek elevator matching the exact proportions of the drawn elevator (220×546) */}
      <div
        className={`relative flex flex-col overflow-hidden rounded-[26px] border-[6px] border-[#2D232E] bg-[#24163A] p-[10px] shadow-[0_14px_0_rgba(18,10,32,0.5)] ${
          movingDir ? 'animate-cabin-ride' : ''
        }`}
        style={{
          height: 'min(590px, 88dvh)',
          aspectRatio: '220 / 546',
          minWidth: 228,
          maxWidth: '90vw',
        }}
      >
        {/* Golden luxury frame matching MansionBackdrop.tsx */}
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[18px] border-[4px] border-[#2D232E] bg-gradient-to-b from-[#FFE566] via-[#FFB703] to-[#FFA200] p-2">
          {/* Header screen matching drawn elevator */}
          <div className="relative mb-2 flex h-[54px] shrink-0 items-center justify-between rounded-[13px] border-[4px] border-[#2D232E] bg-[#24163A] px-2.5">
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1 text-[10px] font-extrabold tracking-wide text-[#FFD60A] uppercase">
                {movingDir === 'up' && (
                  <ArrowUp className="h-3.5 w-3.5 animate-bounce text-[#00F5D4]" strokeWidth={3.2} />
                )}
                {movingDir === 'down' && (
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#FF70A6]" strokeWidth={3.2} />
                )}
                <span>
                  {movingDir === 'up'
                    ? 'Subiendo'
                    : movingDir === 'down'
                    ? 'Bajando'
                    : 'Ascensor'}
                </span>
              </div>
              <div className="truncate text-sm font-black text-[#00F5D4]">
                {displayFloor} · {info.short}
              </div>
            </div>

            {/* 3 vertical glowing LEDs (3 top, 2 middle, 1 bottom) */}
            <div className="flex flex-col items-center gap-1 pr-0.5">
              {([3, 2, 1] as const).map((led) => (
                <span
                  key={led}
                  className={`h-2.5 w-2.5 rounded-full border ${
                    displayFloor === led
                      ? 'border-white bg-[#00F5D4] shadow-[0_0_8px_#00F5D4]'
                      : 'border-transparent bg-[#475569]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Interior Cabin Window + Buttons mounted INSIDE the cabin wall */}
          <div className="relative flex flex-1 flex-col overflow-hidden rounded-[12px] border-[4px] border-[#2D232E] bg-[#FFF8EE]">
            {/* Ceiling spotlight */}
            <div className="pointer-events-none absolute top-1.5 left-1/2 z-0 h-4 w-24 -translate-x-1/2 rounded-full bg-[#FFE066] shadow-[0_10px_28px_rgba(255,224,102,0.85)]" />

            {/* Background mirror / outside floor peek / shaft animation */}
            <div className="relative flex-1 overflow-hidden">
              {movingDir ? (
                <div
                  className={`absolute inset-0 ${
                    movingDir === 'up' ? 'animate-shaft-up' : 'animate-shaft-down'
                  }`}
                  style={{
                    backgroundColor: '#1E1138',
                    backgroundImage:
                      'repeating-linear-gradient(180deg, rgba(255,214,10,0.25) 0px, rgba(255,214,10,0.25) 14px, transparent 14px, transparent 74px)',
                  }}
                >
                  <div className="absolute inset-x-0 top-12 flex justify-center px-2">
                    <div className="flex items-center gap-1 rounded-full border-[3px] border-[#2D232E] bg-[#FFD60A] px-2.5 py-1 text-[11px] font-black text-[#2D232E] shadow">
                      {movingDir === 'up' ? (
                        <ArrowUp className="h-3.5 w-3.5" strokeWidth={3.2} />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5" strokeWidth={3.2} />
                      )}
                      <span>Piso {targetFloor}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-start pt-5"
                  style={{ background: info.bg }}
                >
                  {/* Warm interior mirror frame centered behind passengers */}
                  <div className="h-[52%] w-[64%] rounded-xl border-[4px] border-[#FFD60A] bg-[#DCEEFB]/80 shadow-inner" />
                  {/* Lower wood/cream panel & golden handrail */}
                  <div className="mt-auto h-[34%] w-full bg-[#F6E6D0]/88">
                    <div className="mx-2 mt-4 h-2 rounded-full border-2 border-[#2D232E]/35 bg-gradient-to-b from-[#FFE566] to-[#FFB703]" />
                  </div>
                </div>
              )}

              {/* Passengers standing on the coral carpet inside the narrow cabin (left/center area) */}
              {passengers.length > 0 && (
                <div
                  key={arrivedBounce}
                  className={`pointer-events-none absolute right-[60px] bottom-0 left-1 z-20 flex items-end justify-center -space-x-6 ${
                    arrivedBounce > 0 ? 'animate-cartoon-bounce' : ''
                  }`}
                >
                  {passengers.slice(0, 3).map((ch) => {
                    const wornBody = ch.wornBodyItemId
                      ? propsList.find((p) => p.id === ch.wornBodyItemId)
                      : null;
                    const wornFeet = ch.wornFeetItemId
                      ? propsList.find((p) => p.id === ch.wornFeetItemId)
                      : null;
                    const wornHead = ch.wornHeadItemId
                      ? propsList.find((p) => p.id === ch.wornHeadItemId)
                      : null;
                    const wornGlasses = ch.wornGlassesItemId
                      ? propsList.find((p) => p.id === ch.wornGlassesItemId)
                      : null;
                    const s = passengers.length > 1 ? 0.56 : 0.66;
                    const nativeHead =
                      !ch.customImageUrl &&
                      !ch.isPet &&
                      wornHead &&
                      ['crown', 'sunhat', 'bunnyears', 'bluecap'].includes(wornHead.kind);
                    const nativeGlasses =
                      !ch.customImageUrl &&
                      !ch.isPet &&
                      wornGlasses &&
                      ['glasses', 'starglasses', 'heartglasses'].includes(wornGlasses.kind);
                    return (
                      <div key={ch.id} className="relative flex flex-col items-center">
                        <CharacterSvg
                          character={{
                            ...ch,
                            pose: 'stand',
                            emotion: movingDir ? 'surprised' : 'happy',
                          }}
                          size={s}
                          wornBodyKind={wornBody?.kind ?? null}
                          wornFeetKind={wornFeet?.kind ?? null}
                          wornHeadKind={wornHead?.kind ?? null}
                          wornGlassesKind={wornGlasses?.kind ?? null}
                        />
                        {wornGlasses && !nativeGlasses && (
                          <div
                            className="pointer-events-none absolute left-1/2"
                            style={{
                              bottom: 0,
                              transform: `translate(-50%, ${-158 * s}px) translateY(50%)`,
                            }}
                          >
                            <PropSvg
                              kind={wornGlasses.kind}
                              scale={wornGlasses.scale * s}
                              customImageUrl={wornGlasses.customImageUrl}
                              sheetImageUrl={spriteRegistry.props[wornGlasses.kind]}
                            />
                          </div>
                        )}
                        {wornHead && !nativeHead && (
                          <div
                            className="pointer-events-none absolute left-1/2"
                            style={{
                              bottom: 0,
                              transform: `translate(-50%, ${(wornHead.kind === 'bunnyears' ? -206 : -194) * s}px) translateY(50%)`,
                            }}
                          >
                            <PropSvg
                              kind={wornHead.kind}
                              scale={wornHead.scale * (wornHead.kind === 'sunhat' ? 1.3 : 1.1) * s}
                              customImageUrl={wornHead.customImageUrl}
                              sheetImageUrl={spriteRegistry.props[wornHead.kind]}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Sliding glass doors inside the cabin doorway */}
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 border-r-[3px] border-[#2D232E] bg-[#90E0EF]/65 backdrop-blur-[0.5px]"
                style={{
                  transform: doorsOpen ? 'translateX(-88%)' : 'translateX(0%)',
                  transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="absolute top-1/2 right-1.5 h-16 w-2 -translate-y-1/2 rounded-full border-[2px] border-[#2D232E] bg-[#FFD60A]" />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2 border-l-[3px] border-[#2D232E] bg-[#90E0EF]/65 backdrop-blur-[0.5px]"
                style={{
                  transform: doorsOpen ? 'translateX(88%)' : 'translateX(0%)',
                  transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="absolute top-1/2 left-1.5 h-16 w-2 -translate-y-1/2 rounded-full border-[2px] border-[#2D232E] bg-[#FFD60A]" />
              </div>

              {/* Compact brass/dark BUTTON PANEL mounted directly INSIDE the right interior cabin wall */}
              <div className="absolute top-2.5 right-1.5 z-30 flex w-[56px] flex-col items-center gap-1.5 rounded-[14px] border-[3px] border-[#2D232E] bg-gradient-to-b from-[#2E1C4C] to-[#1D1132] px-1 py-2 shadow-[0_4px_0_rgba(45,35,46,0.45)]">
                <div className="text-[8px] font-black tracking-wider text-[#FFD60A] uppercase">
                  Piso
                </div>
                {([3, 2, 1] as const).map((fl) => {
                  const meta = FLOOR_INFO[fl];
                  const isHere = displayFloor === fl && !movingDir;
                  const isTarget = targetFloor === fl;
                  return (
                    <button
                      key={fl}
                      type="button"
                      disabled={Boolean(movingDir)}
                      title={`Piso ${fl}: ${meta.name}`}
                      onClick={() => handlePressFloor(fl)}
                      className={`cartoon-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-base font-black transition-transform active:scale-90 ${
                        isHere
                          ? 'bg-[#00F5D4] text-[#2D232E] ring-2 ring-[#FFD60A]'
                          : isTarget
                          ? 'animate-pulse bg-[#FFD60A] text-[#2D232E] ring-2 ring-white'
                          : `${meta.badgeBg}`
                      }`}
                      style={{ borderWidth: 3 }}
                    >
                      {fl}
                    </button>
                  );
                })}

                <div className="mt-0.5 flex w-full flex-col gap-1 border-t border-white/15 pt-1.5">
                  <button
                    type="button"
                    disabled={Boolean(movingDir)}
                    aria-label="Abrir puertas"
                    title="Abrir puertas"
                    onClick={() => handleToggleDoors(true)}
                    className={`cartoon-btn flex h-7 w-full cursor-pointer items-center justify-center rounded-lg ${
                      doorsOpen ? 'bg-[#4ADE80] text-[#2D232E]' : 'bg-white text-[#2D232E]'
                    }`}
                    style={{ borderWidth: 2.5 }}
                  >
                    <DoorOpen className="h-4 w-4" strokeWidth={2.8} />
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(movingDir)}
                    aria-label="Cerrar puertas"
                    title="Cerrar puertas"
                    onClick={() => handleToggleDoors(false)}
                    className={`cartoon-btn flex h-7 w-full cursor-pointer items-center justify-center rounded-lg ${
                      !doorsOpen ? 'bg-[#FF9F1C] text-[#2D232E]' : 'bg-white text-[#2D232E]'
                    }`}
                    style={{ borderWidth: 2.5 }}
                  >
                    <DoorClosed className="h-4 w-4" strokeWidth={2.8} />
                  </button>
                </div>
              </div>
            </div>

            {/* Plush coral cabin carpet + compact Exit button */}
            <div className="relative z-30 flex h-[38px] shrink-0 items-center justify-center border-t-[3.5px] border-[#2D232E] bg-[#FF5D8F] px-2">
              <button
                type="button"
                disabled={Boolean(movingDir)}
                onClick={handleExit}
                className="cartoon-btn flex h-[26px] w-full cursor-pointer items-center justify-center gap-1 rounded-full bg-[#00F5D4] px-2 text-[11px] font-black text-[#2D232E] disabled:opacity-50"
                style={{ borderWidth: 2.5 }}
              >
                <DoorOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />
                <span>Salir · Piso {displayFloor}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
