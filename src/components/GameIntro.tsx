import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FastForward, Play, Star, Volume2 } from 'lucide-react';
import { CharacterSvg } from './CharacterSvg';
import { INITIAL_CHARACTERS } from '../game/data';
import { INK } from '../game/types';
import { sound } from '../game/sound';

interface GameIntroProps {
  gameName: string;
  subtitle: string;
  durationSec: number;
  onFinish: () => void;
}

const BUNDLED_VOICE_URLS = [
  '/audio/intro-puck.wav',
  '/audio/intro-zephyr.wav',
  '/audio/intro-kore.wav',
];

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = window.atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export const GameIntro: React.FC<GameIntroProps> = ({
  gameName,
  durationSec,
  onFinish,
}) => {
  const safeDuration = Math.max(3, Math.min(15, Math.round(durationSec || 10)));
  const [elapsedMs, setElapsedMs] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [audioLoading, setAudioLoading] = useState(true);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [needsTapHint, setNeedsTapHint] = useState(false);
  const [activeShoutIdx, setActiveShoutIdx] = useState<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const rawBuffersRef = useRef<ArrayBuffer[]>([]);
  const buffersRef = useRef<AudioBuffer[]>([]);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const timersRef = useRef<number[]>([]);
  const startedScheduleRef = useRef(false);
  const mountedRef = useRef(true);

  const luna = INITIAL_CHARACTERS.find((c) => c.id === 'char-luna')!;
  const toby = INITIAL_CHARACTERS.find((c) => c.id === 'char-toby')!;
  const leo = INITIAL_CHARACTERS.find((c) => c.id === 'char-leo')!;

  const stopAllAudio = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    });
    activeSourcesRef.current = [];
    sound.setIntroMusicDuck(false);
    sound.stopIntroMusic();
    sound.stopSpeech();
    setActiveShoutIdx(null);
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        audioCtxRef.current = new Ctx();
      }
    }
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }, []);

  const decodeAllIfNeeded = useCallback(async () => {
    if (buffersRef.current.length > 0) return buffersRef.current;
    if (rawBuffersRef.current.length === 0) return [];
    const ctx = ensureAudioContext();
    if (!ctx) return [];
    const decoded = await Promise.all(
      rawBuffersRef.current.map((ab) => ctx.decodeAudioData(ab.slice(0)))
    );
    if (mountedRef.current) {
      buffersRef.current = decoded;
    }
    return decoded;
  }, [ensureAudioContext]);

  /**
   * Plays ONE crystal-clear kid recording doubled with tight unison harmony
   * (exact same timing so consonants never clash and "¡Mundo Tok!" is unmistakable!).
   */
  const playClearKidCheer = useCallback(
    (voiceIdx: number) => {
      const ctx = ensureAudioContext();
      const buffers = buffersRef.current;
      if (!ctx || buffers.length === 0) return false;
      if (ctx.state !== 'running') {
        setNeedsTapHint(true);
        ctx.resume().catch(() => {});
        return false;
      }

      const buf = buffers[voiceIdx % buffers.length];
      sound.setIntroMusicDuck(true);
      setActiveShoutIdx(voiceIdx % 3);

      // Lead voice center-front at 100% clarity + two soft unison doubles using the SAME take
      const layers = [
        { rate: 1.0, gain: 1.0, pan: 0, offset: 0 },
        { rate: 1.07, gain: 0.34, pan: -0.35, offset: 0.008 },
        { rate: 0.95, gain: 0.28, pan: 0.35, offset: 0.012 },
      ];

      layers.forEach((layer) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = layer.rate;

        const gain = ctx.createGain();
        gain.gain.value = layer.gain;

        if (typeof ctx.createStereoPanner === 'function') {
          const panner = ctx.createStereoPanner();
          panner.pan.value = layer.pan;
          src.connect(gain);
          gain.connect(panner);
          panner.connect(ctx.destination);
        } else {
          src.connect(gain);
          gain.connect(ctx.destination);
        }

        src.start(ctx.currentTime + layer.offset);
        activeSourcesRef.current.push(src);
      });

      const restoreMs = Math.round(buf.duration * 1000) + 180;
      const restoreTimer = window.setTimeout(() => {
        if (!mountedRef.current) return;
        sound.setIntroMusicDuck(false);
        setActiveShoutIdx(null);
      }, restoreMs);
      timersRef.current.push(restoreTimer);
      return true;
    },
    [ensureAudioContext]
  );

  const scheduleShow = useCallback(
    async (fromUserGesture: boolean) => {
      if (!fromUserGesture && startedScheduleRef.current) return;
      startedScheduleRef.current = true;

      stopAllAudio();
      sound.unlock();
      const ctx = ensureAudioContext();
      if (fromUserGesture && ctx && ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // ignore
        }
      }

      if (buffersRef.current.length === 0 && rawBuffersRef.current.length > 0) {
        try {
          await decodeAllIfNeeded();
        } catch {
          // ignore
        }
      }

      const running = Boolean(ctx && ctx.state === 'running');
      setAudioUnlocked(running);
      setNeedsTapHint(!running);

      sound.startIntroMusic();

      if (fromUserGesture) {
        // Immediate crystal-clear cheer when user taps, then follow-up cheers!
        sound.setIntroMusicDuck(true);
        playClearKidCheer(0);
        const t2 = window.setTimeout(() => playClearKidCheer(1), 1950);
        const t3 = window.setTimeout(() => playClearKidCheer(2), 4000);
        const t4 = window.setTimeout(() => playClearKidCheer(0), 6200);
        timersRef.current = [...timersRef.current, t2, t3, t4];
      } else {
        // Automatic timeline aligned with logo slam (0.95s), bounce (2.9s), plane (5.15s) & finale (7.1s)
        const cueSchedule = [
          { ms: 900, duckBeforeMs: 820, voiceIdx: 0 },
          { ms: 2900, duckBeforeMs: 2820, voiceIdx: 1 },
          { ms: 5150, duckBeforeMs: 5070, voiceIdx: 2 },
          { ms: 7100, duckBeforeMs: 7020, voiceIdx: 0 },
        ];
        cueSchedule.forEach((cue) => {
          const td = window.setTimeout(() => sound.setIntroMusicDuck(true), cue.duckBeforeMs);
          const tv = window.setTimeout(() => playClearKidCheer(cue.voiceIdx), cue.ms);
          timersRef.current.push(td, tv);
        });
      }
    },
    [stopAllAudio, ensureAudioContext, decodeAllIfNeeded, playClearKidCheer]
  );

  // Load instant bundled WAVs for "Mundo Tok" (or /api/intro-audio for custom names)
  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;
    const cleanName = gameName.trim() || 'Mundo Tok';
    const isDefaultName = /^mundo\s+tok$/i.test(cleanName);

    const loadVoices = async () => {
      try {
        let arrayBuffers: ArrayBuffer[];
        if (isDefaultName) {
          const responses = await Promise.all(
            BUNDLED_VOICE_URLS.map(async (url) => {
              const res = await fetch(url);
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              return res.arrayBuffer();
            })
          );
          arrayBuffers = responses;
        } else {
          const res = await fetch(`/api/intro-audio?name=${encodeURIComponent(cleanName)}`);
          const payload = (await res.json()) as { voices?: string[]; error?: string };
          if (!res.ok || !Array.isArray(payload.voices) || payload.voices.length === 0) {
            throw new Error(payload.error || 'No se pudo cargar el audio.');
          }
          arrayBuffers = payload.voices.map((b64) => base64ToArrayBuffer(b64));
        }

        if (cancelled) return;
        rawBuffersRef.current = arrayBuffers;

        const ctx = ensureAudioContext();
        if (ctx) {
          const decoded = await Promise.all(
            arrayBuffers.map((ab) => ctx.decodeAudioData(ab.slice(0)))
          );
          if (cancelled) return;
          buffersRef.current = decoded;
          const isRunning = ctx.state === 'running';
          setAudioUnlocked(isRunning);
          setNeedsTapHint(!isRunning);
        }

        setAudioLoading(false);
        setAudioError(null);
      } catch (err) {
        if (cancelled) return;
        setAudioLoading(false);
        setAudioError(err instanceof Error ? err.message : 'Error al cargar las voces.');
      }
    };

    loadVoices();

    return () => {
      cancelled = true;
      mountedRef.current = false;
    };
  }, [gameName, ensureAudioContext]);

  // Attempt auto-start once voices load (works immediately when audio is already unlocked!)
  useEffect(() => {
    if (audioLoading || audioError) return;
    const t = window.setTimeout(() => {
      scheduleShow(false);
    }, 60);
    return () => {
      window.clearTimeout(t);
      stopAllAudio();
    };
  }, [audioLoading, audioError, scheduleShow, stopAllAudio]);

  // 10-second intro countdown
  useEffect(() => {
    const start = Date.now();
    const totalMs = safeDuration * 1000;
    const tick = window.setInterval(() => {
      const next = Date.now() - start;
      setElapsedMs(Math.min(totalMs, next));
      if (next >= totalMs) {
        window.clearInterval(tick);
        stopAllAudio();
        setLeaving(true);
        window.setTimeout(onFinish, 380);
      }
    }, 55);
    return () => window.clearInterval(tick);
  }, [safeDuration, onFinish, stopAllAudio]);

  const handleUserActivateAudio = () => {
    scheduleShow(true);
  };

  const handleSkip = () => {
    if (leaving) return;
    stopAllAudio();
    sound.unlock();
    sound.playPopIn();
    setLeaving(true);
    window.setTimeout(onFinish, 220);
  };

  const progressPct = Math.min(100, (elapsedMs / (safeDuration * 1000)) * 100);
  const remainingSec = Math.max(0, Math.ceil((safeDuration * 1000 - elapsedMs) / 1000));

  const act = elapsedMs < 900 ? 1 : elapsedMs < 6200 ? 2 : 3;
  const logoSlam = elapsedMs >= 850;
  const planeProgress = Math.max(0, Math.min(1.25, (elapsedMs - 850) / 7800));
  const planeLeftPct = -28 + planeProgress * 155;

  const cleanTitle = (gameName.trim() || 'Mundo Tok').toUpperCase();
  const isDefaultMundoTok = /^MUNDO\s+TOK$/i.test(cleanTitle);

  return (
    <div
      onPointerDown={() => {
        if (!audioUnlocked) {
          handleUserActivateAudio();
        }
      }}
      className={`fixed inset-0 z-[150] flex flex-col items-center justify-between overflow-hidden p-4 select-none sm:p-6 ${
        leaving ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          act === 1
            ? 'radial-gradient(circle at 50% 50%, #3A0CA3 0%, #1B0F3A 72%, #0D0620 100%)'
            : act === 2
            ? 'radial-gradient(circle at 50% 44%, #FFD60A 0%, #FF5D8F 44%, #7209B7 100%)'
            : 'radial-gradient(circle at 50% 46%, #00F5D4 0%, #00BBF9 48%, #5A189A 100%)',
        transition: 'background 550ms ease, opacity 360ms ease, transform 360ms ease',
      }}
    >
      {/* Spinning comic spotlight rays */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[200vmax] w-[200vmax] -translate-x-1/2 -translate-y-1/2 opacity-22"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, #FFFFFF 0deg 12deg, transparent 12deg 24deg)',
          animation: act === 2 ? 'spin 12s linear infinite' : 'spin 24s linear infinite',
        }}
      />

      {/* Low-flying Cartoon Airplane pulling the big MUNDO TOK banner */}
      {elapsedMs > 750 && (
        <div
          className="pointer-events-none absolute z-20"
          style={{
            top: '13%',
            left: `${planeLeftPct}%`,
            transform: `translate(-50%, ${Math.sin(elapsedMs / 240) * 10}px) scale(${act === 2 ? 1.06 : 0.96})`,
          }}
        >
          <svg
            width="430"
            height="104"
            viewBox="-290 -44 400 104"
            className="drop-shadow-[0_7px_0_rgba(45,35,46,0.35)]"
          >
            <line
              x1="-112"
              y1="2"
              x2="-48"
              y2="2"
              stroke="#FFD60A"
              strokeWidth="5"
              strokeDasharray="7 4"
            />
            <rect
              x="-274"
              y="-24"
              width="164"
              height="52"
              rx="15"
              fill="#FFFDF7"
              stroke={INK}
              strokeWidth="5"
            />
            <rect
              x="-266"
              y="-17"
              width="148"
              height="38"
              rx="10"
              fill="#FFD60A"
              stroke={INK}
              strokeWidth="3"
            />
            <text
              x="-192"
              y="8"
              textAnchor="middle"
              fontSize={cleanTitle.length > 11 ? '14' : '21'}
              fontWeight="900"
              fill={INK}
            >
              {cleanTitle}
            </text>
            <ellipse cx="0" cy="0" rx="56" ry="20" fill="#FF5D8F" stroke={INK} strokeWidth="5" />
            <path
              d="M -14 0 L -30 32 L 10 32 L 20 0 Z"
              fill="#00F5D4"
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M -44 -4 L -62 -28 L -36 -28 L -22 -12 Z"
              fill="#FFD60A"
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path d="M 16 -8 Q 38 -8 42 2 L 16 2 Z" fill="#E0F7FA" stroke={INK} strokeWidth="3.5" />
            <circle cx="-12" cy="-2" r="5.5" fill="#E0F7FA" stroke={INK} strokeWidth="2.5" />
            <circle cx="5" cy="-2" r="5.5" fill="#E0F7FA" stroke={INK} strokeWidth="2.5" />
            <line
              x1="58"
              y1="-20"
              x2="58"
              y2="20"
              stroke="#FFD60A"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      {/* Sparkling star burst */}
      {logoSlam && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: '9%', top: '28%', color: '#FFD60A', size: 36, delay: '0s' },
            { left: '88%', top: '30%', color: '#00F5D4', size: 38, delay: '0.15s' },
            { left: '16%', top: '66%', color: '#FF70A6', size: 32, delay: '0.3s' },
            { left: '82%', top: '64%', color: '#FFE066', size: 34, delay: '0.2s' },
            { left: '28%', top: '24%', color: '#FFFFFF', size: 24, delay: '0.4s' },
            { left: '72%', top: '22%', color: '#C5A3FF', size: 28, delay: '0.1s' },
          ].map((st, idx) => (
            <div
              key={idx}
              className="animate-bounce absolute"
              style={{
                left: st.left,
                top: st.top,
                animationDelay: st.delay,
                animationDuration: `${1.3 + (idx % 3) * 0.35}s`,
              }}
            >
              <Star
                style={{ width: st.size, height: st.size, fill: st.color }}
                className="text-[#2D232E]"
                strokeWidth={2.6}
              />
            </div>
          ))}
        </div>
      )}

      {/* Top Row: Kids Voices Replay Button + Skip */}
      <div className="relative z-30 flex w-full max-w-4xl items-center justify-between gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleUserActivateAudio();
          }}
          className={`cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black text-[#2D232E] sm:text-sm ${
            audioUnlocked && !audioLoading ? 'bg-[#00F5D4]' : 'bg-[#FFD60A] animate-pulse'
          }`}
          style={{ borderWidth: 3.5 }}
        >
          {audioUnlocked ? (
            <Volume2 className="h-4 w-4 shrink-0" strokeWidth={3} />
          ) : (
            <Play className="h-4 w-4 shrink-0 fill-[#2D232E]" strokeWidth={2.5} />
          )}
          <span>
            {audioLoading
              ? 'Cargando voces...'
              : audioUnlocked
              ? '¡Repetir niños!'
              : '¡Escuchar niños!'}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-black text-[#2D232E] sm:text-sm"
          style={{ borderWidth: 3.5 }}
        >
          <span>Saltar</span>
          <FastForward className="h-4 w-4" strokeWidth={2.8} />
        </button>
      </div>

      {/* Center Stage: "¡MUNDO TOK!" + Cheering Kids! */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center pt-8 text-center">
        {!logoSlam ? (
          <div className="flex flex-col items-center gap-3">
            <div className="animate-ping h-20 w-20 rounded-full bg-[#FFD60A]/60" />
          </div>
        ) : (
          <>
            <div
              className={`animate-pop-in flex flex-col items-center leading-[0.88] transition-transform duration-150 ${
                activeShoutIdx !== null ? 'scale-108' : 'scale-100'
              }`}
              style={{ filter: 'drop-shadow(0 10px 0 #2D232E)' }}
            >
              {isDefaultMundoTok ? (
                <>
                  <span
                    className="text-5xl font-black uppercase tracking-wider text-white sm:text-7xl md:text-8xl"
                    style={{
                      WebkitTextStroke: '6px #2D232E',
                      paintOrder: 'stroke fill',
                      transform: 'rotate(-3deg)',
                    }}
                  >
                    ¡MUNDO
                  </span>
                  <span
                    className="animate-bounce text-6xl font-black uppercase tracking-tight text-[#FFD60A] sm:text-8xl md:text-9xl"
                    style={{
                      WebkitTextStroke: '7px #2D232E',
                      paintOrder: 'stroke fill',
                      transform: 'rotate(2deg)',
                      animationDuration: '1.1s',
                    }}
                  >
                    TOK!
                  </span>
                </>
              ) : (
                <span
                  className="animate-bounce text-5xl font-black uppercase tracking-tight text-[#FFD60A] sm:text-7xl md:text-9xl"
                  style={{
                    WebkitTextStroke: '7px #2D232E',
                    paintOrder: 'stroke fill',
                    animationDuration: '1.1s',
                  }}
                >
                  ¡{cleanTitle}!
                </span>
              )}
            </div>

            {needsTapHint && !audioUnlocked && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUserActivateAudio();
                }}
                className="cartoon-btn animate-bounce mt-4 flex cursor-pointer items-center gap-2 rounded-full bg-[#FFD60A] px-5 py-2.5 text-sm font-black text-[#2D232E] shadow-lg sm:text-base"
                style={{ borderWidth: 4 }}
              >
                <Volume2 className="h-5 w-5 shrink-0" strokeWidth={3} />
                <span>¡Tocá para escuchar "¡MUNDO TOK!"!</span>
              </button>
            )}

            {audioError && (
              <div className="mt-3 rounded-full border-[3px] border-[#2D232E] bg-[#FFD6E0] px-4 py-1 text-xs font-black text-[#2D232E]">
                {audioError}
              </div>
            )}

            {/* Cheering characters jumping together! */}
            <div className="mt-4 flex items-end justify-center gap-2 sm:mt-6 sm:gap-5">
              {luna && (
                <div
                  className={`animate-bounce transition-transform ${activeShoutIdx === 1 ? 'scale-115' : ''}`}
                  style={{ animationDuration: '1.15s' }}
                >
                  <CharacterSvg
                    character={{ ...luna, emotion: 'love', pose: 'stand' }}
                    size={0.62}
                    compact
                  />
                </div>
              )}
              {toby && (
                <div
                  className={`animate-bounce transition-transform ${activeShoutIdx === 0 ? 'scale-115' : ''}`}
                  style={{ animationDuration: '0.95s', animationDelay: '0.12s' }}
                >
                  <CharacterSvg
                    character={{ ...toby, emotion: 'happy', pose: 'stand' }}
                    size={0.78}
                    compact
                  />
                </div>
              )}
              {leo && (
                <div
                  className={`animate-bounce transition-transform ${activeShoutIdx === 2 ? 'scale-115' : ''}`}
                  style={{ animationDuration: '1.08s', animationDelay: '0.24s' }}
                >
                  <CharacterSvg
                    character={{ ...leo, emotion: 'surprised', pose: 'stand' }}
                    size={0.74}
                    compact
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Bottom 10-second progress bar */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-1.5">
        <div className="h-5 w-full overflow-hidden rounded-full border-[4px] border-[#2D232E] bg-white p-0.5 shadow-[0_5px_0_rgba(45,35,46,0.35)] sm:h-6">
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${progressPct}%`,
              background:
                'linear-gradient(90deg, #FF5D8F 0%, #FFD60A 33%, #00F5D4 66%, #9B5DE5 100%)',
            }}
          />
        </div>
        <div className="text-xs font-black tracking-wide text-white drop-shadow-[0_2px_0_#2D232E] sm:text-sm">
          {remainingSec}s
        </div>
      </div>
    </div>
  );
};
