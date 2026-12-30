import React, { useEffect, useState } from 'react';
import {
  INK,
  PlotId,
  PlotMeta,
  SceneId,
  WalletState,
  WeatherMode,
} from '../game/types';
import { PLOTS_META } from '../game/designerData';
import { sound } from '../game/sound';

interface WorldMapProps {
  onEnterScene: (sceneId: SceneId, initialRoom?: 'living' | 'kitchen') => void;
  onEnterPlot: (plotId: PlotId) => void;
  charCountByScene: Record<SceneId, number>;
  wallet: WalletState;
  onBuyPlot: (plot: PlotMeta) => boolean;
  onAirplaneReward: () => void;
  weather: WeatherMode;
  muted: boolean;
  customMapBg?: string;
  gameName?: string;
}

interface GiftDrop {
  id: number;
  x: number;
  y: number;
}

interface BurstConfetti {
  id: number;
  x: number;
  y: number;
  color: string;
}

const RAIN_DROPS = Array.from({ length: 32 }).map((_, i) => ({
  id: i,
  x: 35 + ((i * 44) % 1380),
  y: ((i * 73) % 520) - 60,
  dur: 0.72 + (i % 5) * 0.14,
  delay: (i % 8) * 0.12,
}));

const STARS = Array.from({ length: 30 }).map((_, i) => ({
  id: i,
  x: 40 + ((i * 97) % 1360),
  y: 28 + ((i * 53) % 270),
  r: 2 + (i % 3) * 1.4,
  delay: (i % 6) * 0.4,
}));

export const WorldMap: React.FC<WorldMapProps> = ({
  onEnterScene,
  onEnterPlot,
  charCountByScene,
  wallet,
  onBuyPlot,
  onAirplaneReward,
  weather,
  muted,
  customMapBg,
  gameName = 'Mundo Tok',
}) => {
  const [giftDrops, setGiftDrops] = useState<GiftDrop[]>([]);
  const [confetti, setConfetti] = useState<BurstConfetti[]>([]);
  const [shakePlotId, setShakePlotId] = useState<PlotId | null>(null);
  const [rewardToast, setRewardToast] = useState<{ id: number; text: string; x: number; y: number } | null>(null);

  // Soft rain audio synced cleanly with weather & mute state
  useEffect(() => {
    if (weather === 'rain' && !muted) {
      sound.startRainAmbience();
    } else {
      sound.stopRainAmbience();
    }
    return () => {
      sound.stopRainAmbience();
    };
  }, [weather, muted]);

  const handleSelect = (sceneId: SceneId, initialRoom?: 'living' | 'kitchen') => {
    sound.unlock();
    sound.playDoor();
    onEnterScene(sceneId, initialRoom);
  };

  const handlePlaneClick = () => {
    sound.unlock();
    sound.playPlaneChime();
    sound.speakLatinSpanish(`¡${gameName}!`);
    onAirplaneReward();
    const dropId = Date.now();
    const dropX = 620 + (Math.random() - 0.5) * 260;
    setGiftDrops((prev) => [...prev, { id: dropId, x: dropX, y: 175 }]);
    setRewardToast({ id: dropId, text: `¡${gameName}! +$500`, x: dropX, y: 210 });
    const burst = Array.from({ length: 14 }).map((_, i) => ({
      id: dropId + i,
      x: dropX + (Math.random() - 0.5) * 90,
      y: 150 + (Math.random() - 0.5) * 60,
      color: ['#FFD60A', '#00F5D4', '#FF5D8F', '#9B5DE5'][i % 4],
    }));
    setConfetti((prev) => [...prev, ...burst]);
    window.setTimeout(() => {
      setGiftDrops((prev) => prev.filter((g) => g.id !== dropId));
      setRewardToast((cur) => (cur?.id === dropId ? null : cur));
      const ids = new Set(burst.map((b) => b.id));
      setConfetti((prev) => prev.filter((c) => !ids.has(c.id)));
    }, 2400);
  };

  const handlePlotClick = (plot: PlotMeta, cx: number, cy: number) => {
    sound.unlock();
    const unlocked = wallet.unlockedPlots.includes(plot.id);
    if (unlocked) {
      sound.playDoor();
      onEnterPlot(plot.id);
      return;
    }
    const ok = onBuyPlot(plot);
    if (!ok) {
      sound.playErrorBuzz();
      setShakePlotId(plot.id);
      window.setTimeout(() => setShakePlotId((cur) => (cur === plot.id ? null : cur)), 450);
      return;
    }
    // Purchased! Construction confetti burst!
    const bid = Date.now();
    setRewardToast({ id: bid, text: `¡${plot.name}!`, x: cx, y: cy - 85 });
    const burst = Array.from({ length: 20 }).map((_, i) => ({
      id: bid + i,
      x: cx + (Math.random() - 0.5) * 160,
      y: cy - 40 + (Math.random() - 0.5) * 90,
      color: ['#FFD60A', '#00F5D4', '#FF5D8F', '#9B5DE5', '#4ADE80'][i % 5],
    }));
    setConfetti((prev) => [...prev, ...burst]);
    window.setTimeout(() => {
      setRewardToast((cur) => (cur?.id === bid ? null : cur));
      const ids = new Set(burst.map((b) => b.id));
      setConfetti((prev) => prev.filter((c) => !ids.has(c.id)));
    }, 1500);
  };

  if (customMapBg) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#00BBF9] via-[#72EFDD] via-48% to-[#5A189A]">
        <div className="relative aspect-[16/9] max-h-full w-full max-w-full">
          <img
            src={customMapBg}
            alt="Mapa del Mundo"
            className="h-full w-full object-contain select-none"
          />
          <button
            type="button"
            aria-label="Mansión VIP"
            onClick={() => handleSelect('house')}
            className="absolute top-[30%] left-[8%] h-[28%] w-[20%] cursor-pointer rounded-3xl transition-colors hover:bg-white/15 active:bg-white/25"
          />
          <button
            type="button"
            aria-label="Supermercado"
            onClick={() => handleSelect('supermarket')}
            className="absolute top-[22%] left-[39%] h-[28%] w-[22%] cursor-pointer rounded-3xl transition-colors hover:bg-white/15 active:bg-white/25"
          />
          <button
            type="button"
            aria-label="Peluquería & Spa"
            onClick={() => handleSelect('salon')}
            className="absolute top-[30%] left-[70%] h-[28%] w-[22%] cursor-pointer rounded-3xl transition-colors hover:bg-white/15 active:bg-white/25"
          />
          <button
            type="button"
            aria-label="Parque de Comidas"
            onClick={() => handleSelect('foodpark')}
            className="absolute top-[58%] left-[42%] h-[26%] w-[22%] cursor-pointer rounded-3xl transition-colors hover:bg-white/15 active:bg-white/25"
          />
          <button
            type="button"
            aria-label="Mi Casa"
            onClick={() => onEnterPlot('plot-1')}
            className="absolute top-[58%] left-[70%] h-[26%] w-[22%] cursor-pointer rounded-3xl transition-colors hover:bg-white/15 active:bg-white/25"
          />
        </div>
      </div>
    );
  }

  const isNight = weather === 'night';
  const isSunset = weather === 'sunset';
  const isRain = weather === 'rain';
  const isWarmLit = isNight || isSunset;

  const bgGradient = isNight
    ? 'linear-gradient(180deg, #1B0F3A 0%, #3C096C 44%, #240046 58%, #0F172A 100%)'
    : isSunset
    ? 'linear-gradient(180deg, #5A189A 0%, #FF5D8F 38%, #FF9F1C 58%, #3C096C 100%)'
    : isRain
    ? 'linear-gradient(180deg, #33658A 0%, #55A6C4 46%, #26607C 54%, #1A3A52 100%)'
    : 'linear-gradient(180deg, #00BBF9 0%, #72EFDD 46%, #00B4D8 52%, #5A189A 100%)';

  const plotCoords: Array<{ meta: PlotMeta; x: number; y: number }> = [
    { meta: PLOTS_META[0], x: 370, y: 612 },
    { meta: PLOTS_META[1], x: 720, y: 634 },
    { meta: PLOTS_META[2], x: 1070, y: 612 },
  ];

  const windowGlow = isNight ? '#FFE066' : isSunset ? '#FFD166' : '#A6E8FA';

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden transition-all duration-[1600ms]"
      style={{ background: bgGradient }}
    >
      <svg
        viewBox="0 0 1440 810"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full select-none"
      >
        <defs>
          <linearGradient id="goldMapGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE566" />
            <stop offset="50%" stopColor="#FFB703" />
            <stop offset="100%" stopColor="#FF5D8F" />
          </linearGradient>
          <linearGradient id="islandGrassGrad" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={
                isNight ? '#2EC4B6' : isSunset ? '#22C55E' : isRain ? '#45A88C' : '#00F5D4'
              }
            />
            <stop
              offset="100%"
              stopColor={
                isNight ? '#118AB2' : isSunset ? '#0E9F6E' : isRain ? '#2D7D69' : '#4ADE80'
              }
            />
          </linearGradient>
          <linearGradient id="islandCliffGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isNight ? '#4C1D95' : isSunset ? '#9D4EDD' : '#9B5DE5'} />
            <stop offset="100%" stopColor={isNight ? '#240046' : isSunset ? '#5A189A' : '#5A189A'} />
          </linearGradient>
        </defs>

        {/* Night / Dusk Stars */}
        {(isNight || isSunset) &&
          STARS.slice(0, isNight ? STARS.length : 12).map((s) => (
            <circle
              key={s.id}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="#FFF3B0"
              opacity={isNight ? 1 : 0.55}
              className="animate-twinkle"
              style={{ animationDelay: `${s.delay}s` }}
            />
          ))}

        {/* Sun / Setting Sun / Moon */}
        {isNight ? (
          <g transform="translate(1255, 118)">
            <circle cx="0" cy="0" r="66" fill="#FFE066" opacity="0.2" />
            <circle cx="0" cy="0" r="44" fill="#FFF3B0" stroke={INK} strokeWidth="5" />
            <circle cx="16" cy="-12" r="34" fill="#2A0A54" />
          </g>
        ) : isSunset ? (
          <g transform="translate(1140, 226)">
            <circle cx="0" cy="0" r="96" fill="#FF9F1C" opacity="0.32" />
            <circle cx="0" cy="0" r="62" fill="#FF70A6" opacity="0.36" />
            <circle cx="0" cy="0" r="48" fill="#FF9F1C" stroke={INK} strokeWidth="5" />
            <circle cx="-12" cy="-12" r="10" fill="#FFE066" opacity="0.85" />
          </g>
        ) : (
          <g transform="translate(1265, 118)" opacity={isRain ? 0.4 : 1}>
            <circle cx="0" cy="0" r="70" fill="#FFE66D" opacity="0.35" />
            <circle cx="0" cy="0" r="48" fill="#FFD60A" stroke={INK} strokeWidth="5" />
            <circle cx="-13" cy="-13" r="9" fill="#FFF3B0" opacity="0.8" />
          </g>
        )}

        {/* Clouds */}
        <g className="animate-cloud-slow" transform="translate(180, 95)">
          <path
            d="M -60 15 C -60 -8 -36 -18 -20 -10 C -10 -34 28 -34 38 -10 C 60 -16 74 2 64 20 L -50 20 Z"
            fill={isNight ? '#5A189A' : isSunset ? '#FFB3C6' : isRain ? '#94A3B8' : '#FFFFFF'}
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </g>
        <g className="animate-cloud-fast" transform="translate(760, 72) scale(0.9)">
          <path
            d="M -60 15 C -60 -8 -36 -18 -20 -10 C -10 -34 28 -34 38 -10 C 60 -16 74 2 64 20 L -50 20 Z"
            fill={isNight ? '#4C1D95' : isSunset ? '#FFD6A5' : isRain ? '#7E90A6' : '#FFFFFF'}
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </g>
        {isRain && (
          <g className="animate-cloud-slow" transform="translate(1060, 108) scale(1.05)">
            <path
              d="M -60 15 C -60 -8 -36 -18 -20 -10 C -10 -34 28 -34 38 -10 C 60 -16 74 2 64 20 L -50 20 Z"
              fill="#64748B"
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* === CLICKABLE LOW-FLYING AIRPLANE (trails Mundo Tok banner & drops gift box + publicity!) === */}
        <g className="animate-plane-fly" transform="translate(0, 188)">
          <g
            onClick={handlePlaneClick}
            className="cursor-pointer transition-transform hover:scale-110 active:scale-95"
            role="button"
            aria-label={`Tocar avión ${gameName} para regalo`}
          >
            {/* Publicity banner trailing behind airplane */}
            <line x1="-112" y1="2" x2="-48" y2="2" stroke="#FFD60A" strokeWidth="4.5" strokeDasharray="7 4" />
            <rect x="-258" y="-20" width="148" height="44" rx="13" fill="#FFFDF7" stroke={INK} strokeWidth="4" />
            <rect x="-251" y="-14" width="134" height="32" rx="9" fill="#FFD60A" stroke={INK} strokeWidth="2.5" />
            <text x="-184" y="4" textAnchor="middle" fontSize={gameName.length > 12 ? '11.5' : '15'} fontWeight="900" fill={INK}>
              {gameName}
            </text>
            <text x="-184" y="15" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#FF5D8F">
              +$500 · ¡TOCALO!
            </text>
            {/* Airplane body */}
            <ellipse cx="0" cy="0" rx="52" ry="18" fill="#FF5D8F" stroke={INK} strokeWidth="4.5" />
            {/* Wing */}
            <path d="M -14 0 L -28 28 L 8 28 L 18 0 Z" fill="#00F5D4" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            {/* Tail */}
            <path d="M -42 -4 L -58 -26 L -34 -26 L -22 -12 Z" fill="#FFD60A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            {/* Cockpit windows */}
            <path d="M 16 -8 Q 36 -8 40 2 L 16 2 Z" fill="#E0F7FA" stroke={INK} strokeWidth="3" />
            <circle cx="-12" cy="-2" r="5.5" fill="#E0F7FA" stroke={INK} strokeWidth="2.5" />
            <circle cx="4" cy="-2" r="5.5" fill="#E0F7FA" stroke={INK} strokeWidth="2.5" />
            {/* Propeller */}
            <line x1="54" y1="-16" x2="54" y2="16" stroke="#FFD60A" strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>

        {/* Falling Gift Drops from Airplane */}
        {giftDrops.map((g) => (
          <g key={g.id} transform={`translate(${g.x}, ${g.y})`} className="animate-gift-drop pointer-events-none">
            <path d="M -28 -32 Q 0 -64 28 -32 Z" fill="#FF5D8F" stroke={INK} strokeWidth="3.5" />
            <line x1="-22" y1="-32" x2="-10" y2="-8" stroke={INK} strokeWidth="2.5" />
            <line x1="22" y1="-32" x2="10" y2="-8" stroke={INK} strokeWidth="2.5" />
            <rect x="-18" y="-8" width="36" height="32" rx="8" fill="#FFD60A" stroke={INK} strokeWidth="4" />
            <rect x="-5" y="-8" width="10" height="32" fill="#00F5D4" stroke={INK} strokeWidth="2.5" />
            <rect x="-18" y="4" width="36" height="9" fill="#00F5D4" stroke={INK} strokeWidth="2.5" />
          </g>
        ))}

        {/* Ocean Waves */}
        <g className="animate-wave" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity={isNight ? 0.25 : 0.55}>
          <path d="M 65 715 Q 100 702 135 715" />
          <path d="M 1210 738 Q 1245 724 1280 738" />
          <path d="M 50 515 Q 85 503 120 515" />
          <path d="M 1315 550 Q 1350 538 1385 550" />
        </g>

        {/* === SIMULATED 3D FLOATING ISLAND (sways gently!) === */}
        <g className="animate-island-3d">
          {/* Glowing floating shadow ring below island */}
          <ellipse cx="720" cy="768" rx="460" ry="28" fill="#00F5D4" opacity={isNight ? 0.35 : 0.25} />

          {/* 3D Floating Cliff / Underside */}
          <path
            d="M 105 510 C 125 690 410 760 720 760 C 1030 760 1315 690 1335 510 Z"
            fill="url(#islandCliffGrad)"
            stroke={INK}
            strokeWidth="6"
          />
          {/* Gold mineral accents in floating cliff */}
          <polygon points="360,695 405,675 430,715" fill="#FFD60A" opacity="0.5" />
          <polygon points="1030,680 1075,705 1045,730" fill="#00F5D4" opacity="0.45" />

          {/* Grass Rim */}
          <ellipse cx="720" cy="508" rx="626" ry="214" fill={isNight ? '#0E7490' : '#06D6A0'} stroke={INK} strokeWidth="6" />
          {/* Main Vibrant Meadow Surface */}
          <ellipse cx="720" cy="488" rx="604" ry="194" fill="url(#islandGrassGrad)" />

          {/* Glowing Boulevard Paths */}
          <path
            d="M 255 462 C 420 400 1020 400 1185 462"
            fill="none"
            stroke="#FFF3C4"
            strokeWidth="52"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d="M 290 495 C 400 620 1040 620 1150 495"
            fill="none"
            stroke="#FFF3C4"
            strokeWidth="48"
            strokeLinecap="round"
            opacity="0.92"
          />

          {/* Decorative Trees */}
          <CartoonTree x={138} y={472} color={isNight ? '#7209B7' : '#FF5D8F'} scale={0.85} />
          <CartoonTree x={1305} y={472} color={isNight ? '#00BBF9' : '#FFD60A'} scale={0.85} />
          <CartoonTree x={425} y={325} color={isNight ? '#06D6A0' : '#9B5DE5'} scale={0.68} />
          <CartoonTree x={1020} y={325} color={isNight ? '#FF5D8F' : '#00BBF9'} scale={0.68} />

          {/* Street Lanterns (glow warmly at sunset & night!) */}
          <StreetLantern x={485} y={530} lit={isWarmLit} />
          <StreetLantern x={582} y={505} lit={isWarmLit} />
          <StreetLantern x={858} y={505} lit={isWarmLit} />
          <StreetLantern x={955} y={530} lit={isWarmLit} />

          {/* === BUILDING 1: MANSIÓN VIP (3 floors!) === */}
          <g
            transform="translate(265, 388)"
            className="cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            onClick={() => handleSelect('house')}
          >
            <ellipse cx="0" cy="64" rx="118" ry="22" fill="rgba(45,35,46,0.2)" />
            {/* 3-Story Golden-Violet-Turquoise Luxury Mansion */}
            <rect x="-92" y="-128" width="184" height="190" rx="18" fill="#9B5DE5" stroke={INK} strokeWidth="5.5" />
            {/* Turquoise Floor 1 terrace */}
            <rect x="-102" y="10" width="204" height="54" rx="12" fill="#00F5D4" stroke={INK} strokeWidth="5" />
            {/* Golden Floor Trim Lines */}
            <rect x="-96" y="-62" width="192" height="14" rx="6" fill="#FFD60A" stroke={INK} strokeWidth="4" />
            <rect x="-96" y="2" width="192" height="14" rx="6" fill="#FFD60A" stroke={INK} strokeWidth="4" />
            {/* Rooftop VIP Crown Sign */}
            <rect x="-102" y="-142" width="204" height="22" rx="10" fill="url(#goldMapGrad)" stroke={INK} strokeWidth="5" />
            <polygon points="-28,-142 -18,-172 -4,-154 0,-178 4,-154 18,-172 28,-142" fill="#FFD60A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            {/* Central glass elevator shaft visible on facade */}
            <rect x="-24" y="-120" width="48" height="182" rx="8" fill={windowGlow} stroke="#FFD60A" strokeWidth="4.5" />
            {/* Side Floor Windows (glow at night!) */}
            {[-72, 34].map((wx) => (
              <React.Fragment key={wx}>
                <rect x={wx} y="-108" width="38" height="32" rx="8" fill={windowGlow} stroke={INK} strokeWidth="4" />
                <rect x={wx} y="-40" width="38" height="30" rx="8" fill={windowGlow} stroke={INK} strokeWidth="4" />
                <rect x={wx} y="24" width="38" height="28" rx="8" fill={isNight ? '#FFE066' : '#FFFFFF'} stroke={INK} strokeWidth="4" />
              </React.Fragment>
            ))}
            {/* Sign badge */}
            <g transform="translate(0, -198)">
              <rect x="-78" y="-20" width="156" height="36" rx="18" fill="url(#goldMapGrad)" stroke={INK} strokeWidth="4.5" />
              <text x="0" y="6" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>
                Mansión VIP
              </text>
            </g>
            {renderCharCountBadge(charCountByScene.house, 96, -118)}
          </g>

          {/* === BUILDING 2: SUPERMERCADO === */}
          <g
            transform="translate(575, 335)"
            className="cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            onClick={() => handleSelect('supermarket')}
          >
            <ellipse cx="0" cy="60" rx="116" ry="20" fill="rgba(45,35,46,0.2)" />
            <rect x="-102" y="-68" width="204" height="126" rx="14" fill="#FFF8E7" stroke={INK} strokeWidth="5.5" />
            <path d="M -112 -68 L 112 -68 L 104 -32 L -104 -32 Z" fill="#FF5D8F" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
            {[-74, -30, 14, 58].map((x) => (
              <rect key={x} x={x} y="-65" width="20" height="30" fill="#FFFFFF" />
            ))}
            <g transform="translate(0, -104)">
              <circle cx="0" cy="0" r="28" fill="#FFD60A" stroke={INK} strokeWidth="4.5" />
              <path d="M 0 -8 C -12 -12 -15 4 -7 12 C -3 16 0 12 0 12 C 0 12 3 16 7 12 C 15 4 12 -12 0 -8 Z" fill="#FF5D8F" stroke={INK} strokeWidth="3" />
            </g>
            <rect x="-38" y="-10" width="76" height="68" rx="8" fill={windowGlow} stroke={INK} strokeWidth="4.5" />
            <line x1="0" y1="-10" x2="0" y2="58" stroke={INK} strokeWidth="4" />
            <rect x="-86" y="-8" width="36" height="36" rx="8" fill={windowGlow} stroke={INK} strokeWidth="4" />
            <rect x="50" y="-8" width="36" height="36" rx="8" fill={windowGlow} stroke={INK} strokeWidth="4" />
            <g transform="translate(0, -152)">
              <rect x="-74" y="-19" width="148" height="34" rx="17" fill="#00BBF9" stroke={INK} strokeWidth="4.5" />
              <text x="0" y="6" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>
                Supermercado
              </text>
            </g>
            {renderCharCountBadge(charCountByScene.supermarket, 98, -72)}
          </g>

          {/* === BUILDING 3: PELUQUERÍA & SPA === */}
          <g
            transform="translate(875, 335)"
            className="cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            onClick={() => handleSelect('salon')}
          >
            <ellipse cx="0" cy="60" rx="108" ry="20" fill="rgba(45,35,46,0.2)" />
            <rect x="-92" y="-92" width="184" height="150" rx="20" fill="#FF85A1" stroke={INK} strokeWidth="5.5" />
            <path d="M -100 -82 C -100 -126 100 -126 100 -82 Z" fill="#9B5DE5" stroke={INK} strokeWidth="5.5" />
            <rect x="-96" y="-22" width="192" height="20" rx="10" fill="#00F5D4" stroke={INK} strokeWidth="4.5" />
            <rect x="-72" y="8" width="66" height="38" rx="12" fill={windowGlow} stroke={INK} strokeWidth="4.5" />
            <path d="M 16 58 L 16 14 C 16 -4 62 -4 62 14 L 62 58 Z" fill="#FFD60A" stroke={INK} strokeWidth="4.5" />
            <g transform="translate(0, -148)">
              <rect x="-80" y="-19" width="160" height="34" rx="17" fill="#FF5D8F" stroke={INK} strokeWidth="4.5" />
              <text x="0" y="6" textAnchor="middle" fontSize="16.5" fontWeight="800" fill="#FFFFFF">
                Peluquería &amp; Spa
              </text>
            </g>
            {renderCharCountBadge(charCountByScene.salon, 88, -102)}
          </g>

          {/* === BUILDING 4: PARQUE DE COMIDAS === */}
          <g
            transform="translate(1180, 392)"
            className="cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            onClick={() => handleSelect('foodpark')}
          >
            <ellipse cx="0" cy="48" rx="116" ry="20" fill="rgba(45,35,46,0.2)" />
            <rect x="-104" y="10" width="208" height="34" rx="12" fill="#DDA15E" stroke={INK} strokeWidth="5" />
            <rect x="-86" y="-56" width="110" height="68" rx="14" fill="#FFD60A" stroke={INK} strokeWidth="5" />
            <rect x="-74" y="-42" width="64" height="28" rx="8" fill={windowGlow} stroke={INK} strokeWidth="4" />
            <circle cx="-58" cy="14" r="11" fill="#3D405B" stroke={INK} strokeWidth="4" />
            <circle cx="0" cy="14" r="11" fill="#3D405B" stroke={INK} strokeWidth="4" />
            <rect x="30" y="-34" width="58" height="44" rx="10" fill="#FF5D8F" stroke={INK} strokeWidth="4.5" />
            <path d="M 18 -36 C 18 -72 100 -72 100 -36 Z" fill="#00F5D4" stroke={INK} strokeWidth="4.5" />
            <g transform="translate(0, -100)">
              <rect x="-84" y="-19" width="168" height="34" rx="17" fill="#FFB703" stroke={INK} strokeWidth="4.5" />
              <text x="0" y="6" textAnchor="middle" fontSize="16.5" fontWeight="800" fill={INK}>
                Parque de Comidas
              </text>
            </g>
            {renderCharCountBadge(charCountByScene.foodpark, 92, -62)}
          </g>

          {/* === 3 PURCHASABLE "SE VENDE" LAND PLOTS === */}
          {plotCoords.map(({ meta, x, y }) => {
            const unlocked = wallet.unlockedPlots.includes(meta.id);
            const isShaking = shakePlotId === meta.id;
            return (
              <g
                key={meta.id}
                transform={`translate(${x}, ${y})`}
                className={`cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95 ${
                  isShaking ? 'animate-shake' : ''
                }`}
                style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
                onClick={() => handlePlotClick(meta, x, y)}
              >
                <ellipse cx="0" cy="36" rx="104" ry="20" fill="rgba(45,35,46,0.2)" />
                {unlocked ? (
                  /* Unlocked House! */
                  <g>
                    <rect x="-74" y="-34" width="148" height="72" rx="12" fill="#FFFDF7" stroke={INK} strokeWidth="5" />
                    <path d="M -88 -28 L 0 -86 L 88 -28 Z" fill={meta.roofColor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
                    <rect x="-18" y="-2" width="36" height="40" rx="8" fill={meta.accentColor} stroke={INK} strokeWidth="4" />
                    <rect x="-60" y="-12" width="30" height="26" rx="7" fill={windowGlow} stroke={INK} strokeWidth="3.8" />
                    <rect x="30" y="-12" width="30" height="26" rx="7" fill={windowGlow} stroke={INK} strokeWidth="3.8" />
                    <g transform="translate(0, 60)">
                      <rect x="-74" y="-16" width="148" height="32" rx="16" fill={meta.badgeColor} stroke={INK} strokeWidth="4" />
                      <text x="0" y="6" textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
                        {meta.name}
                      </text>
                    </g>
                  </g>
                ) : (
                  /* Locked Plot with "SE VENDE" Sign! */
                  <g>
                    <rect x="-86" y="-20" width="172" height="58" rx="16" fill="#00F5D4" fillOpacity="0.35" stroke={meta.roofColor} strokeWidth="5" strokeDasharray="12 8" />
                    {/* White picket fence posts */}
                    {[-78, -50, -22, 22, 50, 78].map((fx) => (
                      <rect key={fx} x={fx - 4} y="14" width="8" height="24" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
                    ))}
                    <line x1="-82" y1="24" x2="82" y2="24" stroke="#FFFFFF" strokeWidth="5" />
                    {/* Big SE VENDE Signpost */}
                    <rect x="-5" y="-28" width="10" height="58" rx="4" fill="#9E6B43" stroke={INK} strokeWidth="3.5" />
                    <g transform="translate(0, -44) rotate(-5)">
                      <rect x="-68" y="-32" width="136" height="58" rx="14" fill="#FF5D8F" stroke={INK} strokeWidth="4.8" />
                      <text x="0" y="-8" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">
                        SE VENDE
                      </text>
                      <rect x="-46" y="1" width="92" height="22" rx="11" fill="#FFD60A" stroke={INK} strokeWidth="3" />
                      <text x="0" y="17" textAnchor="middle" fontSize="14.5" fontWeight="900" fill={INK}>
                        ${meta.price.toLocaleString('es-AR')}
                      </text>
                    </g>
                    <g transform="translate(0, 60)">
                      <rect x="-72" y="-15" width="144" height="30" rx="15" fill={meta.badgeColor} stroke={INK} strokeWidth="4" />
                      <text x="0" y="6" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={INK}>
                        {meta.name}
                      </text>
                    </g>
                  </g>
                )}
              </g>
            );
          })}

          {/* === BUILDING 5: GUARDERÍA MASCOTAS (foreground center meadow — unmistakable!) === */}
          <g
            transform="translate(720, 466)"
            className="cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            onClick={() => handleSelect('petshop')}
          >
            <ellipse cx="0" cy="48" rx="112" ry="18" fill="rgba(45,35,46,0.24)" />
            {/* Bright cream cottage body */}
            <rect x="-88" y="-46" width="176" height="92" rx="16" fill="#FFFDF7" stroke={INK} strokeWidth="5.5" />
            {/* Coral-pink roof */}
            <path d="M -102 -42 L 0 -102 L 102 -42 Z" fill="#FF5D8F" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
            {/* Striped turquoise awning */}
            <rect x="-92" y="-46" width="184" height="15" rx="7" fill="#00F5D4" stroke={INK} strokeWidth="4" />
            {/* Golden paw medallion on roof */}
            <circle cx="0" cy="-68" r="18" fill="#FFD60A" stroke={INK} strokeWidth="4" />
            <circle cx="0" cy="-62" r="6.5" fill={INK} />
            <circle cx="-7" cy="-72" r="2.8" fill={INK} />
            <circle cx="0" cy="-75" r="2.8" fill={INK} />
            <circle cx="7" cy="-72" r="2.8" fill={INK} />
            {/* Arched door */}
            <path d="M -23 46 L -23 8 C -23 -8 23 -8 23 8 L 23 46 Z" fill="#9B5DE5" stroke={INK} strokeWidth="4.5" />
            <circle cx="13" cy="24" r="3.5" fill="#FFD60A" stroke={INK} strokeWidth="2" />
            {/* Cute pet windows */}
            <rect x="-70" y="-18" width="34" height="34" rx="10" fill={windowGlow} stroke={INK} strokeWidth="4" />
            <text x="-53" y="6" textAnchor="middle" fontSize="18">🐶</text>
            <rect x="36" y="-18" width="34" height="34" rx="10" fill={windowGlow} stroke={INK} strokeWidth="4" />
            <text x="53" y="6" textAnchor="middle" fontSize="18">🐱</text>
            {/* Big unmistakable sign badge */}
            <g transform="translate(0, -124)">
              <rect x="-96" y="-20" width="192" height="38" rx="19" fill="#FF5D8F" stroke={INK} strokeWidth="4.5" />
              <text x="0" y="6" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">
                🐾 Guardería Mascotas
              </text>
            </g>
            {/* ¡NUEVO! star sticker */}
            <g transform="translate(-84, -84) rotate(-12)">
              <rect x="-30" y="-12" width="60" height="24" rx="12" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
              <text x="0" y="5" textAnchor="middle" fontSize="11" fontWeight="900" fill={INK}>
                ¡NUEVO!
              </text>
            </g>
            {renderCharCountBadge(charCountByScene.petshop, 88, -80)}
          </g>
        </g>

        {/* Falling Rain Streaks */}
        {isRain && (
          <g className="pointer-events-none">
            {RAIN_DROPS.map((d) => (
              <line
                key={d.id}
                x1={d.x}
                y1={d.y}
                x2={d.x - 10}
                y2={d.y + 32}
                stroke="#E0F7FA"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.72"
                className="animate-rain"
                style={{
                  animationDuration: `${d.dur}s`,
                  animationDelay: `${d.delay}s`,
                }}
              />
            ))}
          </g>
        )}

        {/* Celebration Confetti & Reward Toast */}
        {confetti.map((c) => (
          <circle
            key={c.id}
            cx={c.x}
            cy={c.y}
            r="9"
            fill={c.color}
            stroke={INK}
            strokeWidth="2.5"
            className="pointer-events-none animate-ping"
          />
        ))}
        {rewardToast && (
          <g transform={`translate(${rewardToast.x}, ${rewardToast.y})`} className="pointer-events-none">
            <rect x="-118" y="-24" width="236" height="48" rx="24" fill="#FFD60A" stroke={INK} strokeWidth="4.5" />
            <text x="0" y="7" textAnchor="middle" fontSize="17.5" fontWeight="900" fill={INK}>
              {rewardToast.text}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

function CartoonTree({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="24" rx="22" ry="7" fill="rgba(45,35,46,0.18)" />
      <rect x="-7" y="-10" width="14" height="34" rx="5" fill="#9E6B43" stroke={INK} strokeWidth="4" />
      <circle cx="-14" cy="-22" r="20" fill={color} stroke={INK} strokeWidth="4.5" />
      <circle cx="14" cy="-22" r="20" fill={color} stroke={INK} strokeWidth="4.5" />
      <circle cx="0" cy="-38" r="24" fill={color} stroke={INK} strokeWidth="4.5" />
      <circle cx="-6" cy="-46" r="7" fill="#FFFFFF" opacity="0.3" />
    </g>
  );
}

function StreetLantern({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {lit && <circle cx="0" cy="-36" r="44" fill="#FFE066" opacity="0.38" className="animate-lamp-glow" />}
      <rect x="-4" y="-28" width="8" height="36" rx="3" fill="#24163A" stroke={INK} strokeWidth="2.5" />
      <circle cx="0" cy="-36" r="11" fill={lit ? '#FFE066' : '#E0F7FA'} stroke={INK} strokeWidth="3.5" />
    </g>
  );
}

function renderCharCountBadge(count: number, x: number, y: number) {
  if (count <= 0) return null;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx="0" cy="0" r="18" fill="#FFD60A" stroke={INK} strokeWidth="4" />
      <text x="0" y="6" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        {count}
      </text>
    </g>
  );
}
