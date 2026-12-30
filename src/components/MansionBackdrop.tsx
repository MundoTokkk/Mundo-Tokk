import React from 'react';
import { INK, SceneInteractiveState, WORLD_HEIGHT } from '../game/types';

export const MANSION_WIDTH = 2400;

export const RGB_COLORS = ['#FF5D8F', '#00F5D4', '#FFD60A', '#9B5DE5', '#00BBF9', '#4ADE80'];

export const FLOOR_LABELS: Record<1 | 2 | 3, { short: string; full: string }> = {
  1: { short: '1 · Living', full: 'Piso 1 · Living y Piscina' },
  2: { short: '2 · Suite', full: 'Piso 2 · Suite y Baño' },
  3: { short: '3 · Gamer', full: 'Piso 3 · Gamer y Terraza' },
};

interface MansionBackdropProps {
  interactive: SceneInteractiveState;
  elevatorOpen?: boolean;
  elevatorMoving?: 'up' | 'down' | null;
}

export const MansionBackdrop: React.FC<MansionBackdropProps> = ({
  interactive,
  elevatorOpen = true,
  elevatorMoving = null,
}) => {
  const floor = interactive.mansionFloor ?? 1;
  const rgbColor = RGB_COLORS[interactive.rgbColorIdx % RGB_COLORS.length];
  const floorShiftY =
    elevatorMoving === 'up' ? 240 : elevatorMoving === 'down' ? -240 : 0;

  return (
    <svg
      width={MANSION_WIDTH}
      height={WORLD_HEIGHT}
      viewBox={`0 0 ${MANSION_WIDTH} ${WORLD_HEIGHT}`}
      className="pointer-events-none block select-none"
    >
      <defs>
        <linearGradient id="skyPoolGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
        <linearGradient id="poolWaterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00C4FF" />
          <stop offset="55%" stopColor="#0096E6" />
          <stop offset="100%" stopColor="#0077C2" />
        </linearGradient>
        <linearGradient id="rooftopSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5A189A" />
          <stop offset="45%" stopColor="#9D4EDD" />
          <stop offset="78%" stopColor="#FF70A6" />
          <stop offset="100%" stopColor="#FFD166" />
        </linearGradient>
        <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE566" />
          <stop offset="50%" stopColor="#FFB703" />
          <stop offset="100%" stopColor="#FB8500" />
        </linearGradient>
        <clipPath id="elevatorDoorClip">
          <rect x="24" y="88" width="172" height="432" rx="10" />
        </clipPath>
      </defs>

      {/* Dark luxury shaft backdrop visible behind floors while the elevator travels vertically */}
      <rect x="0" y="0" width={MANSION_WIDTH} height={WORLD_HEIGHT} fill="#1F1235" />

      {/* Floor Rooms (slide vertically while riding the elevator!) */}
      <g
        style={{
          transform: `translateY(${floorShiftY}px)`,
          transition: elevatorMoving
            ? 'transform 460ms cubic-bezier(0.45, 0, 0.55, 1)'
            : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {floor === 1 && renderFloor1(interactive)}
        {floor === 2 && renderFloor2(interactive)}
        {floor === 3 && renderFloor3(interactive, rgbColor)}

        {/* Diegetic brass directional signs near the hallway edges pointing to the elevator */}
        <g transform="translate(886, 118)" opacity="0.92">
          <rect x="0" y="0" width="146" height="36" rx="12" fill="#24163A" stroke="#FFD60A" strokeWidth="3.5" />
          <text x="73" y="23" textAnchor="middle" fontSize="13" fontWeight="900" fill="#00F5D4">
            ASCENSOR →
          </text>
        </g>
        <g transform="translate(1358, 118)" opacity="0.92">
          <rect x="0" y="0" width="146" height="36" rx="12" fill="#24163A" stroke="#FFD60A" strokeWidth="3.5" />
          <text x="73" y="23" textAnchor="middle" fontSize="13" fontWeight="900" fill="#00F5D4">
            ← ASCENSOR
          </text>
        </g>
      </g>

      {/* Vertical speed streaks while the elevator is moving between floors */}
      {elevatorMoving && (
        <g opacity="0.55">
          {[1045, 1068, 1332, 1355].map((sx, idx) => (
            <line
              key={sx}
              x1={sx}
              y1={idx % 2 === 0 ? 40 : 180}
              x2={sx}
              y2={idx % 2 === 0 ? 320 : 520}
              stroke="#FFD60A"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="24 28"
            />
          ))}
        </g>
      )}

      {/* === CENTRAL PANORAMIC GLASS ELEVATOR WITH ANIMATED SLIDING DOORS === */}
      <g transform="translate(1090, 56)">
        {/* Golden luxury frame */}
        <rect x="0" y="0" width="220" height="546" rx="22" fill="#24163A" stroke={INK} strokeWidth="6" />
        <rect x="10" y="10" width="200" height="526" rx="16" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />

        {/* Clear readable header showing current floor + 3 glowing floor LEDs */}
        <rect x="18" y="20" width="184" height="54" rx="14" fill="#24163A" stroke={INK} strokeWidth="4" />
        <text x="98" y="41" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#FFD60A">
          {elevatorMoving === 'up'
            ? '▲ SUBIENDO...'
            : elevatorMoving === 'down'
            ? '▼ BAJANDO...'
            : 'ASCENSOR'}
        </text>
        <text x="98" y="63" textAnchor="middle" fontSize="18" fontWeight="900" fill="#00F5D4">
          {FLOOR_LABELS[floor].short}
        </text>
        {/* Vertical floor LED stack (3 top, 2 middle, 1 bottom) */}
        {[3, 2, 1].map((led, idx) => (
          <circle
            key={led}
            cx="182"
            cy={31 + idx * 14}
            r="4.5"
            fill={floor === led ? '#00F5D4' : '#475569'}
            stroke={floor === led ? '#FFFFFF' : 'none'}
            strokeWidth="1.5"
          />
        ))}

        {/* Elevator Cozy Interior Cabin (always visible behind open glass doors!) */}
        <rect x="24" y="88" width="172" height="432" rx="10" fill="#FFF8EE" stroke={INK} strokeWidth="4" />
        {/* Warm interior back mirror panel */}
        <rect x="44" y="128" width="132" height="210" rx="12" fill="#DCEEFB" stroke="#FFD60A" strokeWidth="5" />
        <path d="M 58 148 L 92 148 L 58 228 Z" fill="#FFFFFF" opacity="0.65" />
        {/* Ceiling spotlight glow */}
        <ellipse cx="110" cy="106" rx="48" ry="11" fill="#FFE066" className="animate-lamp-glow" />
        <polygon points="62,106 158,106 190,260 30,260" fill="#FFE066" opacity="0.16" />
        {/* Golden interior wall panel & handrail */}
        <rect x="26" y="346" width="168" height="148" fill="#F6E6D0" />
        <line x1="36" y1="368" x2="184" y2="368" stroke="#FFB703" strokeWidth="10" strokeLinecap="round" />
        <line x1="36" y1="368" x2="184" y2="368" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.35" />
        {/* Red-coral plush carpet floor */}
        <rect x="26" y="492" width="168" height="26" rx="6" fill="#FF5D8F" stroke={INK} strokeWidth="3.5" />
        {/* Small "SUBIR / ENTRAR" floor cue when doors are open */}
        {elevatorOpen && !elevatorMoving && (
          <g transform="translate(110, 456)" opacity="0.82">
            <rect x="-46" y="-13" width="92" height="24" rx="12" fill="#00F5D4" stroke={INK} strokeWidth="2.5" />
            <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill={INK}>
              ENTRAR
            </text>
          </g>
        )}

        {/* Sliding Glass Doors (animate cleanly apart when open!) */}
        <g clipPath="url(#elevatorDoorClip)">
          {/* Left Sliding Glass Door */}
          <g
            style={{
              transform: elevatorOpen ? 'translateX(-72px)' : 'translateX(0px)',
              transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect x="24" y="88" width="86" height="432" fill="#90E0EF" fillOpacity="0.62" stroke={INK} strokeWidth="4" />
            <rect x="28" y="92" width="78" height="424" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.55" />
            <path d="M 38 118 L 72 118 L 38 228 Z" fill="#FFFFFF" opacity="0.55" />
            {/* Door handle strip */}
            <rect x="94" y="250" width="8" height="72" rx="4" fill="#FFD60A" stroke={INK} strokeWidth="2.5" />
          </g>

          {/* Right Sliding Glass Door */}
          <g
            style={{
              transform: elevatorOpen ? 'translateX(72px)' : 'translateX(0px)',
              transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect x="110" y="88" width="86" height="432" fill="#90E0EF" fillOpacity="0.62" stroke={INK} strokeWidth="4" />
            <rect x="114" y="92" width="78" height="424" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.55" />
            <path d="M 142 250 L 182 250 L 136 420 L 118 420 Z" fill="#FFFFFF" opacity="0.4" />
            {/* Door handle strip */}
            <rect x="118" y="250" width="8" height="72" rx="4" fill="#FFD60A" stroke={INK} strokeWidth="2.5" />
          </g>
        </g>

        {/* Hanging golden elevator cables above shaft */}
        <line x1="88" y1="-56" x2="88" y2="10" stroke="#FFD60A" strokeWidth="6" />
        <line x1="132" y1="-56" x2="132" y2="10" stroke="#FFD60A" strokeWidth="6" />
      </g>
    </svg>
  );
};

function renderFloor1(interactive: SceneInteractiveState) {
  const ch = interactive.tvChannel; // 0 = off, 1 = cartoons, 2 = soccer, 3 = music show
  return (
    <g>
      {/* Left Wall: Luxury Living Room (0..1090) */}
      <rect x="0" y="0" width="1090" height="545" fill="#F8EFFF" />
      {[50, 290, 530, 770].map((x) => (
        <rect
          key={x}
          x={x}
          y="46"
          width="210"
          height="395"
          rx="16"
          fill="#FFFFFF"
          fillOpacity="0.5"
          stroke="#FFD60A"
          strokeWidth="4"
        />
      ))}
      <rect x="0" y="545" width="1090" height="175" fill="#FFFDF7" stroke={INK} strokeWidth="5" />
      {[120, 260, 400, 540, 680, 820, 960].map((x) => (
        <line key={x} x1={x} y1="545" x2={x - 50} y2="720" stroke="#E5D4F7" strokeWidth="3" />
      ))}
      <rect x="0" y="528" width="1090" height="22" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />

      {/* Crystal Chandelier */}
      <g transform="translate(540, 0)">
        <line x1="0" y1="0" x2="0" y2="62" stroke={INK} strokeWidth="5" />
        <ellipse cx="0" cy="70" rx="88" ry="18" fill="url(#goldGrad)" stroke={INK} strokeWidth="4.5" />
        {[-60, -30, 0, 30, 60].map((dx) => (
          <circle key={dx} cx={dx} cy="86" r="10" fill="#FFF3B0" stroke={INK} strokeWidth="3" className="animate-lamp-glow" />
        ))}
      </g>

      {/* === GIANT SMART TV (4 animated channels!) === */}
      <g transform="translate(220, 148)">
        {ch > 0 && (
          <rect
            x="-16"
            y="-16"
            width="472"
            height="272"
            rx="28"
            fill={ch === 1 ? '#4CC9F0' : ch === 2 ? '#4ADE80' : '#FF5D8F'}
            className="animate-lamp-glow"
          />
        )}
        <rect x="0" y="0" width="440" height="240" rx="22" fill="#1F1235" stroke="url(#goldGrad)" strokeWidth="10" />
        <rect x="14" y="14" width="412" height="212" rx="14" fill={ch === 0 ? '#111827' : '#000000'} stroke={INK} strokeWidth="4" />

        {ch === 0 && (
          <g>
            <line x1="48" y1="42" x2="185" y2="178" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" opacity="0.08" />
            <text x="220" y="128" textAnchor="middle" fontSize="22" fontWeight="700" fill="#64748B">
              TV APAGADA
            </text>
          </g>
        )}

        {ch === 1 && (
          <g className="animate-screen-on">
            <rect x="14" y="14" width="412" height="212" rx="14" fill="#72DDF7" />
            <rect x="14" y="162" width="412" height="64" rx="8" fill="#4ADE80" />
            <circle cx="360" cy="64" r="28" fill="#FFD60A" stroke={INK} strokeWidth="4" className="animate-heart" />
            <g className="animate-cloud-slow" transform="translate(115, 62)">
              <circle cx="-18" cy="0" r="18" fill="#FFFFFF" />
              <circle cx="4" cy="-10" r="22" fill="#FFFFFF" />
              <circle cx="24" cy="2" r="16" fill="#FFFFFF" />
            </g>
            <g transform="translate(215, 138)" className="animate-heart">
              <circle cx="0" cy="0" r="34" fill="#FF70A6" stroke={INK} strokeWidth="4" />
              <circle cx="-11" cy="-6" r="5" fill={INK} />
              <circle cx="11" cy="-6" r="5" fill={INK} />
              <path d="M -10 8 Q 0 18 10 8" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            </g>
            <rect x="28" y="26" width="112" height="26" rx="13" fill="#FF5D8F" stroke={INK} strokeWidth="2.5" />
            <text x="84" y="45" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
              DIBUJITOS
            </text>
          </g>
        )}

        {ch === 2 && (
          <g className="animate-screen-on">
            <rect x="14" y="14" width="412" height="212" rx="14" fill="#22C55E" />
            <rect x="90" y="14" width="60" height="212" fill="#16A34A" />
            <rect x="210" y="14" width="60" height="212" fill="#16A34A" />
            <rect x="330" y="14" width="60" height="212" fill="#16A34A" />
            <line x1="220" y1="14" x2="220" y2="226" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="220" cy="120" r="42" fill="none" stroke="#FFFFFF" strokeWidth="5" />
            <rect x="14" y="72" width="38" height="96" fill="none" stroke="#FFFFFF" strokeWidth="5" />
            <rect x="388" y="72" width="38" height="96" fill="none" stroke="#FFFFFF" strokeWidth="5" />
            <g className="animate-wave" transform="translate(220, 120)">
              <circle cx="0" cy="0" r="22" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
              <polygon points="0,-10 9,-3 6,8 -6,8 -9,-3" fill={INK} />
            </g>
            <rect x="148" y="24" width="144" height="30" rx="10" fill="#1F1235" stroke="#FFD60A" strokeWidth="3" />
            <text x="220" y="45" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFD60A">
              GOL  3 - 2
            </text>
          </g>
        )}

        {ch === 3 && (
          <g className="animate-screen-on">
            <rect x="14" y="14" width="412" height="212" rx="14" fill="#240046" />
            <polygon points="80,14 20,226 160,226" fill="#00F5D4" opacity="0.28" className="animate-lamp-glow" />
            <polygon points="220,14 130,226 310,226" fill="#FF5D8F" opacity="0.34" className="animate-lamp-glow" />
            <polygon points="360,14 280,226 426,226" fill="#FFD60A" opacity="0.28" className="animate-lamp-glow" />
            {[54, 98, 142, 186, 230, 274, 318, 362].map((bx, i) => (
              <rect
                key={bx}
                x={bx}
                y={104}
                width="26"
                height="110"
                rx="8"
                fill={['#FF5D8F', '#FFD60A', '#00F5D4', '#9B5DE5'][i % 4]}
                className={`animate-eq-${(i % 4) + 1}`}
              />
            ))}
            <text x="220" y="72" textAnchor="middle" fontSize="26" fontWeight="900" fill="#FFFFFF">
              ♪ SHOW VIP ♪
            </text>
          </g>
        )}

        <circle cx="408" cy="233" r="4.5" fill={ch > 0 ? '#00F5D4' : '#FF595E'} />
      </g>

      {/* Luxury TV Console */}
      <rect x="180" y="408" width="520" height="62" rx="16" fill="#24163A" stroke={INK} strokeWidth="5" />
      <rect x="196" y="422" width="150" height="34" rx="8" fill="#9B5DE5" stroke="#FFD60A" strokeWidth="3" />
      <rect x="365" y="422" width="150" height="34" rx="8" fill="#9B5DE5" stroke="#FFD60A" strokeWidth="3" />
      <rect x="534" y="422" width="150" height="34" rx="8" fill="#9B5DE5" stroke="#FFD60A" strokeWidth="3" />

      {/* Big Designer Turquoise/Coral Velvet Sofa */}
      <g transform="translate(750, 412)">
        <rect x="0" y="20" width="290" height="118" rx="30" fill="#00BBF9" stroke={INK} strokeWidth="5" />
        <rect x="16" y="72" width="258" height="48" rx="18" fill="#72EFDD" stroke={INK} strokeWidth="4" />
        <rect x="24" y="34" width="60" height="52" rx="16" fill="#FF5D8F" stroke={INK} strokeWidth="4" transform="rotate(-8 54 60)" />
        <rect x="206" y="34" width="60" height="52" rx="16" fill="#FFD60A" stroke={INK} strokeWidth="4" transform="rotate(8 236 60)" />
        <rect x="20" y="130" width="20" height="22" rx="6" fill="url(#goldGrad)" stroke={INK} strokeWidth="3.5" />
        <rect x="250" y="130" width="20" height="22" rx="6" fill="url(#goldGrad)" stroke={INK} strokeWidth="3.5" />
      </g>

      {/* Luxury Rug & Glass-Gold Coffee Table */}
      <ellipse cx="440" cy="612" rx="260" ry="38" fill="#FFD60A" fillOpacity="0.4" stroke={INK} strokeWidth="4" />
      <g transform="translate(335, 502)">
        <rect x="0" y="18" width="210" height="24" rx="10" fill="#E0F7FA" stroke="url(#goldGrad)" strokeWidth="6" />
        <rect x="24" y="42" width="16" height="56" rx="5" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />
        <rect x="170" y="42" width="16" height="56" rx="5" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />
      </g>

      {/* === Marble Kitchen (1310..1860) === */}
      <rect x="1310" y="0" width="550" height="545" fill="#FFF8EE" />
      <rect x="1310" y="545" width="550" height="175" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      {/* Kitchen backsplash cute pastel tiles */}
      {[1340, 1400, 1460, 1520, 1580, 1640, 1700, 1760].map((tx, i) => (
        <rect
          key={tx}
          x={tx}
          y="340"
          width="52"
          height="38"
          rx="6"
          fill={['#E0F7FA', '#FFE5EC', '#FFF3B0'][i % 3]}
          stroke="#E2E8F0"
          strokeWidth="2.5"
        />
      ))}

      {/* Gold/White Marble Island */}
      <rect x="1510" y="445" width="300" height="118" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <rect x="1496" y="432" width="328" height="28" rx="10" fill="url(#goldGrad)" stroke={INK} strokeWidth="5" />
      <path d="M 1530 480 Q 1580 510 1630 475" fill="none" stroke="#CBD5E1" strokeWidth="4" />
      <path d="M 1690 520 Q 1740 490 1790 525" fill="none" stroke="#CBD5E1" strokeWidth="4" />

      {/* === GOLD LUXURY FRIDGE PACKED WITH REAL RECOGNIZABLE FOOD & DRINKS! === */}
      <g transform="translate(1334, 210)">
        <rect x="0" y="0" width="148" height="335" rx="22" fill="url(#goldGrad)" stroke={INK} strokeWidth="5.5" />
        {interactive.fridgeOpen ? (
          <g>
            {/* Glowing cool white fridge interior */}
            <rect x="10" y="12" width="128" height="311" rx="15" fill="#EAF9FF" stroke={INK} strokeWidth="4" />
            {/* Interior fridge light */}
            <ellipse cx="74" cy="24" rx="34" ry="8" fill="#FFF3B0" opacity="0.9" />

            {/* TOP FREEZER COMPARTMENT (14..118) */}
            <rect x="14" y="34" width="120" height="82" rx="8" fill="#D5F3FF" stroke="#90E0EF" strokeWidth="3" />
            {/* Ice cubes */}
            <rect x="26" y="84" width="22" height="22" rx="5" fill="#FFFFFF" stroke="#48CAE4" strokeWidth="3" />
            <rect x="52" y="86" width="20" height="20" rx="5" fill="#FFFFFF" stroke="#48CAE4" strokeWidth="3" />
            {/* Cute pink & mint ice pops */}
            <rect x="88" y="64" width="18" height="36" rx="9" fill="#FF70A6" stroke={INK} strokeWidth="3" />
            <line x1="97" y1="100" x2="97" y2="112" stroke="#D4A373" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="110" y="60" width="18" height="40" rx="9" fill="#06D6A0" stroke={INK} strokeWidth="3" />
            <line x1="119" y1="100" x2="119" y2="112" stroke="#D4A373" strokeWidth="4.5" strokeLinecap="round" />
            {/* Ice cream tub */}
            <rect x="24" y="44" width="52" height="30" rx="7" fill="#FFCCE5" stroke={INK} strokeWidth="3" />
            <rect x="21" y="40" width="58" height="9" rx="4" fill="#FF5D8F" stroke={INK} strokeWidth="2.5" />

            {/* SHELF 1: Milk carton, Juice bottle & Cheese wedge */}
            <line x1="12" y1="186" x2="136" y2="186" stroke="#90E0EF" strokeWidth="6" />
            {/* Milk carton */}
            <rect x="24" y="134" width="32" height="50" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
            <polygon points="24,134 40,122 56,134" fill="#90E0EF" stroke={INK} strokeWidth="3" />
            <rect x="24" y="152" width="32" height="16" fill="#3A86FF" />
            {/* Orange juice bottle */}
            <rect x="66" y="140" width="22" height="44" rx="7" fill="#FF9F1C" stroke={INK} strokeWidth="3" />
            <rect x="70" y="130" width="14" height="10" rx="3" fill="#FF595E" stroke={INK} strokeWidth="2.5" />
            {/* Swiss cheese wedge */}
            <polygon points="96,184 128,184 128,154 96,170" fill="#FFD60A" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="114" cy="176" r="4" fill="#FB8500" />
            <circle cx="122" cy="166" r="3" fill="#FB8500" />

            {/* SHELF 2: Cupcake, Strawberry & Soda cans */}
            <line x1="12" y1="248" x2="136" y2="248" stroke="#90E0EF" strokeWidth="6" />
            {/* Cupcake with cherry */}
            <polygon points="24,246 56,246 52,226 28,226" fill="#F4A261" stroke={INK} strokeWidth="3" />
            <ellipse cx="40" cy="222" rx="18" ry="12" fill="#FF85A1" stroke={INK} strokeWidth="3" />
            <circle cx="40" cy="208" r="5" fill="#FF3B6B" stroke={INK} strokeWidth="2.2" />
            {/* Soda cans */}
            <rect x="68" y="210" width="20" height="36" rx="5" fill="#00F5D4" stroke={INK} strokeWidth="3" />
            <rect x="94" y="210" width="20" height="36" rx="5" fill="#FF5D8F" stroke={INK} strokeWidth="3" />
            {/* Egg */}
            <ellipse cx="124" cy="236" rx="8" ry="10" fill="#FFF8DC" stroke={INK} strokeWidth="2.5" />

            {/* BOTTOM CRISPER DRAWER: Fresh Red Apples, Broccoli & Carrot */}
            <rect x="18" y="260" width="112" height="54" rx="10" fill="#FFFFFF" fillOpacity="0.65" stroke="#48CAE4" strokeWidth="3.5" />
            {/* Red Apple */}
            <circle cx="38" cy="288" r="14" fill="#FF595E" stroke={INK} strokeWidth="3" />
            <ellipse cx="42" cy="272" rx="6" ry="3.5" fill="#4ADE80" stroke={INK} strokeWidth="2" transform="rotate(-25 42 272)" />
            {/* Green Apple */}
            <circle cx="64" cy="291" r="12" fill="#4ADE80" stroke={INK} strokeWidth="3" />
            {/* Orange Carrot */}
            <polygon points="82,298 118,284 114,302" fill="#FF9F1C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M 116 290 L 124 282" stroke="#4ADE80" strokeWidth="4" strokeLinecap="round" />

            {/* Swung-open Gold Door on Right edge (opens into kitchen, never touches elevator!) */}
            <rect x="148" y="10" width="44" height="315" rx="12" fill="url(#goldGrad)" stroke={INK} strokeWidth="5" />
            <rect x="156" y="74" width="28" height="10" rx="4" fill="#FFFFFF" opacity="0.7" />
            <rect x="160" y="48" width="12" height="26" rx="4" fill="#FF595E" stroke={INK} strokeWidth="2.5" />
            <rect x="156" y="190" width="28" height="10" rx="4" fill="#FFFFFF" opacity="0.7" />
            <rect x="162" y="160" width="14" height="30" rx="4" fill="#FFD60A" stroke={INK} strokeWidth="2.5" />
          </g>
        ) : (
          <g>
            <line x1="0" y1="134" x2="148" y2="134" stroke={INK} strokeWidth="5" />
            <rect x="20" y="58" width="14" height="46" rx="7" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
            <rect x="20" y="166" width="14" height="64" rx="7" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
            {/* Cute fridge star magnet */}
            <circle cx="96" cy="186" r="13" fill="#FF5D8F" stroke={INK} strokeWidth="3" />
            <circle cx="74" cy="206" r="10" fill="#00F5D4" stroke={INK} strokeWidth="3" />
          </g>
        )}
      </g>

      {/* === UNMISTAKABLE OUTDOOR BACKYARD SWIMMING POOL & JACUZZI (1860..2400) === */}
      {/* Bright blue sunny sky */}
      <rect x="1860" y="0" width="540" height="472" fill="url(#skyPoolGrad)" />
      {/* Happy sunny clouds */}
      <g fill="#FFFFFF" stroke={INK} strokeWidth="3.5" opacity="0.95">
        <path d="M 1930 112 C 1930 92 1954 84 1970 92 C 1982 70 2016 70 2026 94 C 2046 88 2058 106 2048 122 L 1938 122 Z" />
        <path d="M 2180 86 C 2180 68 2202 62 2216 70 C 2226 52 2254 52 2262 72 C 2278 68 2288 82 2280 96 L 2186 96 Z" />
      </g>
      {/* Distant lush green hedge wall */}
      <rect x="1860" y="395" width="540" height="90" fill="#4ADE80" stroke={INK} strokeWidth="4" />
      {[1900, 1965, 2030, 2095, 2160, 2225, 2290, 2355].map((hx) => (
        <circle key={hx} cx={hx} cy="398" r="36" fill="#22C55E" stroke={INK} strokeWidth="3.5" />
      ))}

      {/* Tropical Palm Tree */}
      <g transform="translate(2345, 488)">
        <path d="M 0 0 Q -18 -130 -6 -250" fill="none" stroke="#9E6B43" strokeWidth="28" strokeLinecap="round" />
        <path d="M -6 -250 Q -95 -280 -132 -208" fill="#16A34A" stroke={INK} strokeWidth="4" />
        <path d="M -6 -250 Q 60 -298 112 -220" fill="#22C55E" stroke={INK} strokeWidth="4" />
        <path d="M -6 -250 Q -36 -336 28 -324" fill="#4ADE80" stroke={INK} strokeWidth="4" />
      </g>

      {/* Striped Beach Lounger + Coral Umbrella behind the pool */}
      <g transform="translate(1900, 355)">
        {/* Umbrella */}
        <line x1="60" y1="-88" x2="60" y2="96" stroke="#9E6B43" strokeWidth="8" strokeLinecap="round" />
        <path d="M -18 -46 C -10 -108 130 -108 138 -46 Z" fill="#FF5D8F" stroke={INK} strokeWidth="4.5" />
        <path d="M 32 -46 C 38 -100 82 -100 88 -46 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        {/* Wooden deck chair */}
        <rect x="6" y="72" width="112" height="16" rx="7" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <rect x="8" y="60" width="38" height="14" rx="6" fill="#00F5D4" stroke={INK} strokeWidth="3.5" transform="rotate(-24 20 72)" />
        <line x1="20" y1="88" x2="20" y2="108" stroke="#9E6B43" strokeWidth="6" />
        <line x1="104" y1="88" x2="104" y2="108" stroke="#9E6B43" strokeWidth="6" />
      </g>

      {/* Sunlit Wooden Pool Deck */}
      <rect x="1860" y="472" width="540" height="248" fill="#FDE68A" stroke={INK} strokeWidth="5" />
      {[1920, 1980, 2040, 2100, 2160, 2220, 2280, 2340].map((px) => (
        <line key={px} x1={px} y1="472" x2={px - 22} y2="720" stroke="#F59E0B" strokeWidth="2.5" opacity="0.4" />
      ))}

      {/* === CRYSTAL-CLEAR IN-GROUND SWIMMING POOL === */}
      <g transform="translate(1878, 520)">
        {/* White & turquoise mosaic coping border */}
        <rect x="0" y="0" width="328" height="156" rx="28" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
        {/* Inside blue pool wall rim */}
        <rect x="14" y="14" width="300" height="128" rx="20" fill="#0077C2" stroke={INK} strokeWidth="4" />
        {/* Bright crystal blue water */}
        <rect x="14" y="28" width="300" height="114" rx="18" fill="url(#poolWaterGrad)" />
        {/* Shimmering water wave highlights */}
        <g stroke="#E0F7FA" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" className="animate-wave">
          <path d="M 38 66 Q 68 54 98 66" />
          <path d="M 188 54 Q 218 42 248 54" />
          <path d="M 60 112 Q 96 100 132 112" />
          <path d="M 205 118 Q 238 106 270 118" />
        </g>
        {/* Shiny silver pool ladder dipping into water! */}
        <g transform="translate(262, -16)">
          <path d="M 0 64 L 0 12 C 0 -8 18 -8 18 12 L 18 32" fill="none" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
          <path d="M 0 64 L 0 12 C 0 -8 18 -8 18 12 L 18 32" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
          <path d="M 30 64 L 30 12 C 30 -8 48 -8 48 12 L 48 32" fill="none" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
          <path d="M 30 64 L 30 12 C 30 -8 48 -8 48 12 L 48 32" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
          <line x1="0" y1="44" x2="30" y2="44" stroke="#CBD5E1" strokeWidth="6" />
          <line x1="0" y1="60" x2="30" y2="60" stroke="#CBD5E1" strokeWidth="6" />
        </g>
        {/* Big Pink Flamingo Floatie sitting IN the water! */}
        <g className="animate-wave" transform="translate(132, 74)">
          <ellipse cx="0" cy="14" rx="46" ry="20" fill="#FF5D8F" stroke={INK} strokeWidth="4" />
          <ellipse cx="0" cy="10" rx="22" ry="9" fill="#0096E6" stroke={INK} strokeWidth="3" />
          <path d="M -28 2 Q -38 -42 -12 -46" fill="none" stroke="#FF5D8F" strokeWidth="14" strokeLinecap="round" />
          <circle cx="-10" cy="-46" r="11" fill="#FF5D8F" stroke={INK} strokeWidth="3.5" />
          <polygon points="0,-46 14,-42 0,-38" fill="#FFD60A" stroke={INK} strokeWidth="2.5" />
          <circle cx="-7" cy="-48" r="2.5" fill={INK} />
        </g>
        {/* Tiny pool label plaque on coping */}
        <rect x="114" y="138" width="100" height="22" rx="11" fill="#00F5D4" stroke={INK} strokeWidth="3" />
        <text x="164" y="153" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={INK}>
          PISCINA
        </text>
      </g>

      {/* Cozy Cedar-Wood Hot Tub Jacuzzi with Bubbles! */}
      <g transform="translate(2225, 455)">
        <rect x="0" y="38" width="155" height="90" rx="24" fill="#B45309" stroke={INK} strokeWidth="5" />
        {/* Wooden slats */}
        {[28, 56, 84, 112, 136].map((wx) => (
          <line key={wx} x1={wx} y1="44" x2={wx} y2="122" stroke="#78350F" strokeWidth="3" opacity="0.55" />
        ))}
        <ellipse cx="78" cy="40" rx="70" ry="18" fill="#00F5D4" stroke={INK} strokeWidth="4" />
        {interactive.jacuzziBubbles && (
          <g>
            {[35, 62, 92, 118].map((bx, i) => (
              <circle
                key={bx}
                cx={bx}
                cy={28 - (i % 2) * 8}
                r={14 + (i % 2) * 4}
                fill="#FFFFFF"
                stroke="#72EFDD"
                strokeWidth="3"
                className="animate-steam"
              />
            ))}
          </g>
        )}
      </g>

      {/* Clear Sliding Glass Patio Door frame */}
      <line x1="1860" y1="0" x2="1860" y2="545" stroke="#FFFFFF" strokeWidth="14" opacity="0.82" />
      <line x1="1860" y1="0" x2="1860" y2="545" stroke={INK} strokeWidth="3" opacity="0.4" />
    </g>
  );
}

function renderFloor2(interactive: SceneInteractiveState) {
  return (
    <g>
      <rect x="0" y="0" width="1090" height="545" fill={interactive.lampBedOn ? '#FFF0FA' : '#2C1B47'} />
      <rect x="0" y="545" width="1090" height="175" fill="#FFCCE5" stroke={INK} strokeWidth="5" />
      <rect x="0" y="528" width="1090" height="22" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />

      {/* King VIP Bed */}
      <g transform="translate(80, 355)">
        <rect x="0" y="0" width="380" height="195" rx="26" fill="url(#goldGrad)" stroke={INK} strokeWidth="5.5" />
        <rect x="18" y="18" width="344" height="90" rx="20" fill="#9B5DE5" stroke={INK} strokeWidth="4" />
        <rect x="34" y="88" width="102" height="52" rx="18" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <rect x="244" y="88" width="102" height="52" rx="18" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <rect x="132" y="96" width="116" height="44" rx="16" fill="#FFD60A" stroke={INK} strokeWidth="4" />
        <rect x="10" y="128" width="360" height="90" rx="20" fill="#FF5D8F" stroke={INK} strokeWidth="5" />
        <rect x="10" y="122" width="360" height="30" rx="12" fill="#FF99C8" stroke={INK} strokeWidth="4" />
      </g>

      {/* Bedside Mood Lamp */}
      <g transform="translate(490, 415)">
        {interactive.lampBedOn && <circle cx="35" cy="24" r="65" fill="#FFE066" className="animate-lamp-glow" />}
        <rect x="18" y="64" width="34" height="68" rx="8" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />
        <path d="M 10 12 L 60 12 L 72 64 L -2 64 Z" fill={interactive.lampBedOn ? '#FFE066' : '#64748B'} stroke={INK} strokeWidth="4.5" />
      </g>

      {/* Walk-in Dressing Room + Hollywood Lit Vanity Mirror */}
      <g transform="translate(615, 165)">
        <rect x="0" y="0" width="215" height="365" rx="22" fill="#24163A" stroke="url(#goldGrad)" strokeWidth="6" />
        <line x1="20" y1="78" x2="195" y2="78" stroke="#FFD60A" strokeWidth="7" strokeLinecap="round" />
        <path d="M 38 84 L 78 84 L 94 230 L 22 230 Z" fill="#FF5D8F" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M 100 84 L 138 84 L 152 245 L 88 245 Z" fill="#00F5D4" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <rect x="150" y="86" width="42" height="106" rx="10" fill="#9B5DE5" stroke={INK} strokeWidth="4" />
        <polygon points="75,46 85,22 98,38 110,16 122,38 135,22 145,46" fill="#FFD60A" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      </g>

      <g transform="translate(868, 225)">
        <rect x="0" y="0" width="180" height="220" rx="24" fill="#FFFFFF" stroke="url(#goldGrad)" strokeWidth="7" />
        <rect x="16" y="16" width="148" height="188" rx="16" fill="#E0F7FA" stroke={INK} strokeWidth="4" />
        {[24, 62, 100, 138].map((bx) => (
          <React.Fragment key={bx}>
            <circle cx={bx + 8} cy="12" r="7" fill="#FFE066" stroke={INK} strokeWidth="2.5" className="animate-lamp-glow" />
            <circle cx={bx + 8} cy="208" r="7" fill="#FFE066" stroke={INK} strokeWidth="2.5" className="animate-lamp-glow" />
          </React.Fragment>
        ))}
        <rect x="-12" y="218" width="204" height="102" rx="14" fill="#FF99C8" stroke={INK} strokeWidth="5" />
      </g>

      {/* Right Side: Golden Luxury Bathroom */}
      <rect x="1310" y="0" width="1090" height="545" fill="#E8FBF8" />
      {[1500, 1700, 1900, 2100, 2300].map((x) => (
        <line key={x} x1={x} y1="0" x2={x} y2="545" stroke="#B5EAE2" strokeWidth="3" />
      ))}
      <rect x="1310" y="545" width="1090" height="175" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <rect x="1310" y="528" width="1090" height="22" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />

      <g transform="translate(1480, 415)">
        {interactive.bathtubBubbles && (
          <g>
            {[60, 120, 185, 250, 305].map((bx, i) => (
              <circle
                key={bx}
                cx={bx}
                cy={32 - (i % 2) * 14}
                r={26 + (i % 2) * 8}
                fill="#FFFFFF"
                stroke="#72EFDD"
                strokeWidth="3.5"
                className="animate-steam"
              />
            ))}
          </g>
        )}
        <path
          d="M 10 46 L 350 46 L 322 146 C 318 160 302 164 282 164 L 78 164 C 58 164 42 160 38 146 Z"
          fill="url(#goldGrad)"
          stroke={INK}
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <rect x="0" y="34" width="360" height="22" rx="11" fill="#FFF3B0" stroke={INK} strokeWidth="5" />
        <ellipse cx="90" cy="166" rx="16" ry="12" fill="#24163A" stroke={INK} strokeWidth="4" />
        <ellipse cx="270" cy="166" rx="16" ry="12" fill="#24163A" stroke={INK} strokeWidth="4" />
      </g>

      <g transform="translate(1995, 428)">
        <rect x="14" y="6" width="52" height="72" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
        <rect x="8" y="2" width="64" height="16" rx="8" fill="url(#goldGrad)" stroke={INK} strokeWidth="4" />
        <path d="M 38 72 L 106 72 C 110 102 90 120 66 120 L 50 120 L 50 150 L 18 150 L 18 82 Z" fill="#FFFFFF" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <ellipse cx="72" cy="72" rx="34" ry="10" fill={interactive.toiletOpen ? '#72DDF7' : '#E0F7FA'} stroke={INK} strokeWidth="4" />
      </g>
    </g>
  );
}

function renderFloor3(interactive: SceneInteractiveState, rgbColor: string) {
  return (
    <g>
      <rect x="0" y="0" width="1090" height="545" fill="#1F1235" />
      {[120, 260, 400, 540, 680, 820].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={i % 2 === 0 ? 78 : 112}
          width="96"
          height="96"
          rx="18"
          fill="#2D1B4E"
          stroke={i % 2 === 0 ? rgbColor : '#00F5D4'}
          strokeWidth="4"
        />
      ))}
      <rect x="0" y="545" width="1090" height="175" fill="#311B52" stroke={INK} strokeWidth="5" />
      <rect x="0" y="534" width="1090" height="12" fill={rgbColor} className="animate-lamp-glow" />

      {/* Streamer RGB Ring Light */}
      <g transform="translate(865, 225)">
        <line x1="62" y1="120" x2="62" y2="320" stroke="#94A3B8" strokeWidth="10" strokeLinecap="round" />
        <ellipse cx="62" cy="322" rx="48" ry="12" fill="#2B2D42" stroke={INK} strokeWidth="4" />
        <circle cx="62" cy="62" r="76" fill={rgbColor} opacity="0.28" className="animate-lamp-glow" />
        <circle cx="62" cy="62" r="56" fill="none" stroke={rgbColor} strokeWidth="18" />
        <circle cx="62" cy="62" r="56" fill="none" stroke="#FFFFFF" strokeWidth="6" opacity="0.7" />
      </g>

      {/* Dual-Screen Gaming PC Desk */}
      <g transform="translate(210, 325)">
        <rect x="0" y="138" width="460" height="24" rx="10" fill="#24163A" stroke={rgbColor} strokeWidth="5" />
        <rect x="26" y="162" width="24" height="92" rx="6" fill="#3D405B" stroke={INK} strokeWidth="4" />
        <rect x="410" y="162" width="24" height="92" rx="6" fill="#3D405B" stroke={INK} strokeWidth="4" />
        <rect x="65" y="12" width="146" height="106" rx="12" fill="#111827" stroke={interactive.pcOn ? rgbColor : INK} strokeWidth="5" />
        {interactive.pcOn && (
          <rect x="76" y="24" width="124" height="82" rx="8" fill="#00BBF9" className="animate-screen-on" />
        )}
        <rect x="228" y="12" width="146" height="106" rx="12" fill="#111827" stroke={interactive.pcOn ? '#00F5D4' : INK} strokeWidth="5" />
        {interactive.pcOn && (
          <rect x="239" y="24" width="124" height="82" rx="8" fill="#FF5D8F" className="animate-screen-on" />
        )}
        <rect x="388" y="26" width="60" height="112" rx="10" fill="#1F2937" stroke={INK} strokeWidth="4" />
        <circle cx="418" cy="64" r="16" fill={interactive.pcOn ? rgbColor : '#475569'} className="animate-lamp-glow" />
        <circle cx="418" cy="106" r="16" fill={interactive.pcOn ? '#00F5D4' : '#475569'} className="animate-lamp-glow" />
      </g>

      <g transform="translate(80, 495)">
        <ellipse cx="64" cy="48" rx="62" ry="44" fill="#FF5D8F" stroke={INK} strokeWidth="5" />
        <ellipse cx="48" cy="36" rx="22" ry="12" fill="#FF99C8" opacity="0.6" />
      </g>
      <g transform="translate(690, 495)">
        <ellipse cx="64" cy="48" rx="62" ry="44" fill="#00F5D4" stroke={INK} strokeWidth="5" />
        <ellipse cx="48" cy="36" rx="22" ry="12" fill="#FFFFFF" opacity="0.5" />
      </g>

      {/* Sunset VIP Rooftop Terrace */}
      <rect x="1310" y="0" width="1090" height="545" fill="url(#rooftopSkyGrad)" />
      {[1410, 1590, 1780, 1980, 2190, 2320].map((sx, i) => (
        <circle key={sx} cx={sx} cy={70 + (i % 3) * 44} r={5} fill="#FFF3B0" className="animate-twinkle" />
      ))}
      <rect x="1360" y="290" width="110" height="255" fill="#240046" />
      <rect x="1495" y="210" width="130" height="335" fill="#3C096C" />
      <rect x="1655" y="265" width="145" height="280" fill="#240046" />
      <rect x="1840" y="190" width="150" height="355" fill="#3C096C" />
      <rect x="2030" y="260" width="135" height="285" fill="#240046" />
      <rect x="2200" y="230" width="150" height="315" fill="#3C096C" />
      <rect x="1310" y="425" width="1090" height="120" fill="#FFFFFF" opacity="0.22" stroke="#FFFFFF" strokeWidth="6" />
      <rect x="1310" y="545" width="1090" height="175" fill="#DDA15E" stroke={INK} strokeWidth="5" />
      <g transform="translate(1785, 118)">
        <rect x="-86" y="-36" width="172" height="68" rx="34" fill="#24163A" stroke="#00F5D4" strokeWidth="6" />
        <text x="0" y="12" textAnchor="middle" fontSize="34" fontWeight="900" fill="#FFD60A">
          VIP
        </text>
      </g>
      <g transform="translate(1545, 435)">
        <rect x="0" y="24" width="260" height="96" rx="28" fill="#FFD60A" stroke={INK} strokeWidth="5" />
        <rect x="18" y="64" width="224" height="40" rx="16" fill="#FFF3B0" stroke={INK} strokeWidth="4" />
      </g>
    </g>
  );
}

/**
 * Foreground water rims & tub front walls rendered IN FRONT of characters
 * who are swimming in the pool or soaking in the jacuzzi / bathtub!
 */
export const MansionWaterForeground: React.FC<{
  floor: 1 | 2 | 3;
  interactive: SceneInteractiveState;
}> = ({ floor, interactive }) => {
  if (floor === 3) return null;

  return (
    <svg
      width={MANSION_WIDTH}
      height={WORLD_HEIGHT}
      viewBox={`0 0 ${MANSION_WIDTH} ${WORLD_HEIGHT}`}
      className="pointer-events-none select-none"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="poolFrontWaterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#29B6F6" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#0288D1" stopOpacity="0.82" />
        </linearGradient>
        <linearGradient id="tubFrontGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE566" />
          <stop offset="50%" stopColor="#FFB703" />
          <stop offset="100%" stopColor="#FB8500" />
        </linearGradient>
      </defs>

      {floor === 1 && (
        <g>
          {/* Swimming Pool Front Translucent Water + Coping Edge (characters stand behind!) */}
          <g transform="translate(1878, 520)">
            {/* Translucent shimmering water covering legs/waist inside the pool */}
            <path
              d="M 14 58 Q 89 48 164 58 Q 239 68 314 58 L 314 128 Q 314 142 300 142 L 28 142 Q 14 142 14 128 Z"
              fill="url(#poolFrontWaterGrad)"
            />
            <g stroke="#E0F7FA" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.82" className="animate-wave">
              <path d="M 32 76 Q 64 66 96 76" />
              <path d="M 140 84 Q 178 72 216 84" />
              <path d="M 232 72 Q 262 62 292 72" />
              <path d="M 58 112 Q 96 100 134 112" />
              <path d="M 192 118 Q 228 106 264 118" />
            </g>
            {/* Front white mosaic coping lip */}
            <path
              d="M 0 126 Q 0 156 28 156 L 300 156 Q 328 156 328 126 L 314 126 Q 314 142 300 142 L 28 142 Q 14 142 14 126 Z"
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Front plaque */}
            <rect x="114" y="138" width="100" height="22" rx="11" fill="#00F5D4" stroke={INK} strokeWidth="3" />
            <text x="164" y="153" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={INK}>
              PISCINA
            </text>
          </g>

          {/* Cedar-Wood Jacuzzi Front Wall & Water Rim (so characters sit INSIDE!) */}
          <g transform="translate(2225, 455)">
            {/* Front half of turquoise bubbling water surface */}
            <path
              d="M 8 40 A 70 18 0 0 0 148 40 A 70 18 0 0 0 8 40 Z"
              fill="#00F5D4"
              fillOpacity="0.6"
              stroke="none"
            />
            {/* Solid cedar wood front tub wall */}
            <rect x="0" y="42" width="155" height="86" rx="22" fill="#B45309" stroke={INK} strokeWidth="5" />
            {[28, 56, 84, 112, 136].map((wx) => (
              <line key={wx} x1={wx} y1="48" x2={wx} y2="122" stroke="#78350F" strokeWidth="3" opacity="0.55" />
            ))}
            {/* Front wooden rim arc */}
            <path
              d="M 6 42 Q 78 62 150 42"
              fill="none"
              stroke="#D97706"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M 6 42 Q 78 62 150 42"
              fill="none"
              stroke={INK}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {interactive.jacuzziBubbles && (
              <g>
                {[32, 66, 98, 126].map((bx, i) => (
                  <circle
                    key={bx}
                    cx={bx}
                    cy={38 - (i % 2) * 5}
                    r={11 + (i % 2) * 3}
                    fill="#FFFFFF"
                    stroke="#72EFDD"
                    strokeWidth="2.5"
                    className="animate-steam"
                  />
                ))}
              </g>
            )}
          </g>
        </g>
      )}

      {floor === 2 && (
        /* Golden Luxury Bathtub Front Wall & Bubbles (so characters sit INSIDE!) */
        <g transform="translate(1480, 415)">
          <path
            d="M 10 46 L 350 46 L 322 146 C 318 160 302 164 282 164 L 78 164 C 58 164 42 160 38 146 Z"
            fill="url(#tubFrontGoldGrad)"
            stroke={INK}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Gleaming front lip */}
          <rect x="0" y="34" width="360" height="22" rx="11" fill="#FFF3B0" stroke={INK} strokeWidth="5" />
          {/* Front feet */}
          <ellipse cx="90" cy="166" rx="16" ry="12" fill="#24163A" stroke={INK} strokeWidth="4" />
          <ellipse cx="270" cy="166" rx="16" ry="12" fill="#24163A" stroke={INK} strokeWidth="4" />
          {interactive.bathtubBubbles && (
            <g>
              {[56, 108, 165, 224, 278, 314].map((bx, i) => (
                <circle
                  key={bx}
                  cx={bx}
                  cy={30 - (i % 2) * 6}
                  r={18 + (i % 2) * 6}
                  fill="#FFFFFF"
                  stroke="#72EFDD"
                  strokeWidth="3"
                  className="animate-steam"
                />
              ))}
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

