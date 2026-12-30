import React from 'react';
import { INK, SceneInteractiveState, WORLD_HEIGHT, WORLD_WIDTH } from '../game/types';

interface PetDaycareBackdropProps {
  interactive: SceneInteractiveState;
}

export const PetDaycareBackdrop: React.FC<PetDaycareBackdropProps> = ({ interactive }) => {
  return (
    <svg
      width={WORLD_WIDTH}
      height={WORLD_HEIGHT}
      viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
      className="pointer-events-none block select-none"
    >
      {/* Sunny mint-cream interior wall */}
      <rect x="0" y="0" width={WORLD_WIDTH} height="545" fill="#E8FFF6" />
      {/* Cute pastel wainscot panel */}
      <rect x="0" y="340" width={WORLD_WIDTH} height="205" fill="#FFF3B0" opacity="0.55" />
      <rect x="0" y="336" width={WORLD_WIDTH} height="16" fill="#06D6A0" stroke={INK} strokeWidth="4" />

      {/* Floor */}
      <rect x="0" y="545" width={WORLD_WIDTH} height="175" fill="#FDE68A" stroke={INK} strokeWidth="5" />
      {[160, 340, 520, 700, 880, 1060, 1240, 1420, 1600, 1780, 1960, 2140, 2320].map((px) => (
        <line key={px} x1={px} y1="545" x2={px - 36} y2="720" stroke="#F59E0B" strokeWidth="2.5" opacity="0.35" />
      ))}

      {/* Playful paw prints across wall */}
      {[160, 420, 960, 1340, 1900, 2180].map((px, i) => (
        <g key={px} transform={`translate(${px}, ${140 + (i % 2) * 58})`} fill="#06D6A0" opacity="0.28">
          <ellipse cx="0" cy="0" rx="16" ry="13" />
          <circle cx="-16" cy="-16" r="7" />
          <circle cx="0" cy="-22" r="7" />
          <circle cx="16" cy="-16" r="7" />
        </g>
      ))}

      {/* Big Sign Banner */}
      <g transform="translate(1200, 92)">
        <rect x="-210" y="-42" width="420" height="80" rx="40" fill="#FF70A6" stroke={INK} strokeWidth="6" />
        <rect x="-194" y="-30" width="388" height="56" rx="28" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
        <text x="0" y="10" textAnchor="middle" fontSize="34" fontWeight="900" fill={INK}>
          🐾 GUARDERÍA MASCOTAS 🐾
        </text>
      </g>

      {/* Big sunny garden window */}
      <g transform="translate(180, 155)">
        <rect x="0" y="0" width="290" height="190" rx="24" fill="#72DDF7" stroke={INK} strokeWidth="6" />
        <circle cx="230" cy="54" r="28" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
        <rect x="0" y="138" width="290" height="52" rx="14" fill="#4ADE80" />
        <line x1="145" y1="0" x2="145" y2="190" stroke={INK} strokeWidth="5" />
        <line x1="0" y1="95" x2="290" y2="95" stroke={INK} strokeWidth="5" />
      </g>

      {/* === LEFT: Cozy Pet Cushions & Toy Playpen === */}
      <g transform="translate(140, 480)">
        <ellipse cx="95" cy="56" rx="92" ry="34" fill="#FF5D8F" stroke={INK} strokeWidth="5" />
        <ellipse cx="95" cy="50" rx="68" ry="22" fill="#FF99C8" stroke={INK} strokeWidth="3.5" />
      </g>
      <g transform="translate(360, 482)">
        <ellipse cx="90" cy="54" rx="88" ry="32" fill="#00BBF9" stroke={INK} strokeWidth="5" />
        <ellipse cx="90" cy="48" rx="64" ry="20" fill="#72EFDD" stroke={INK} strokeWidth="3.5" />
      </g>

      {/* Colorful Cat Tower */}
      <g transform="translate(610, 225)">
        <rect x="52" y="160" width="28" height="175" rx="8" fill="#DDA15E" stroke={INK} strokeWidth="4" />
        <rect x="132" y="95" width="28" height="240" rx="8" fill="#DDA15E" stroke={INK} strokeWidth="4" />
        <rect x="10" y="140" width="112" height="24" rx="10" fill="#FF99C8" stroke={INK} strokeWidth="4" />
        <rect x="92" y="74" width="112" height="24" rx="10" fill="#9B5DE5" stroke={INK} strokeWidth="4" />
        <rect x="0" y="325" width="215" height="26" rx="12" fill="#06D6A0" stroke={INK} strokeWidth="5" />
        {/* Little hanging ball toy */}
        <line x1="185" y1="98" x2="185" y2="148" stroke={INK} strokeWidth="3" />
        <circle cx="185" cy="154" r="14" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
      </g>

      {/* === CENTER: Vet Check-Up & Grooming Table === */}
      <g transform="translate(960, 385)">
        <rect x="18" y="68" width="24" height="118" rx="8" fill="#94A3B8" stroke={INK} strokeWidth="4" />
        <rect x="278" y="68" width="24" height="118" rx="8" fill="#94A3B8" stroke={INK} strokeWidth="4" />
        <rect x="0" y="42" width="320" height="32" rx="14" fill="#00F5D4" stroke={INK} strokeWidth="5" />
        <rect x="18" y="32" width="284" height="16" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        {/* Cute heart monitor screen behind */}
        <g transform="translate(88, -110)">
          <rect x="0" y="0" width="144" height="96" rx="16" fill="#1F1235" stroke="#FFD60A" strokeWidth="5" />
          <path d="M 18 52 L 50 52 L 62 28 L 78 72 L 92 42 L 104 52 L 126 52" fill="none" stroke="#4ADE80" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="72" y="84" textAnchor="middle" fontSize="11" fontWeight="900" fill="#00F5D4">
            ♥ SANO Y FELIZ
          </text>
        </g>
      </g>

      {/* === RIGHT: Treats Shelf & Food Bowls === */}
      <g transform="translate(1430, 210)">
        <rect x="0" y="0" width="260" height="335" rx="20" fill="#FFF8EE" stroke={INK} strokeWidth="5.5" />
        <rect x="14" y="16" width="232" height="44" rx="12" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
        <text x="130" y="45" textAnchor="middle" fontSize="20" fontWeight="900" fill={INK}>
          PREMIOS Y JUGUETES
        </text>
        <line x1="16" y1="138" x2="244" y2="138" stroke="#DDA15E" strokeWidth="10" strokeLinecap="round" />
        <line x1="16" y1="228" x2="244" y2="228" stroke="#DDA15E" strokeWidth="10" strokeLinecap="round" />
        {/* Cute jars of treats */}
        {[46, 114, 182].map((jx, idx) => (
          <rect
            key={jx}
            x={jx}
            y="84"
            width="42"
            height="50"
            rx="10"
            fill={['#FF70A6', '#06D6A0', '#4CC9F0'][idx]}
            stroke={INK}
            strokeWidth="3.5"
          />
        ))}
        {/* Food & Water Bowls on floor */}
        <g transform="translate(26, 294)">
          <path d="M 0 0 L 76 0 L 66 30 L 10 30 Z" fill="#FF595E" stroke={INK} strokeWidth="4" />
          <ellipse cx="38" cy="0" rx="34" ry="8" fill="#8B5A2B" stroke={INK} strokeWidth="3" />
        </g>
        <g transform="translate(150, 294)">
          <path d="M 0 0 L 76 0 L 66 30 L 10 30 Z" fill="#00BBF9" stroke={INK} strokeWidth="4" />
          <ellipse cx="38" cy="0" rx="34" ry="8" fill="#72DDF7" stroke={INK} strokeWidth="3" />
        </g>
      </g>

      {/* === FAR RIGHT: Bubble Pet Bath Tub (back layer) === */}
      <g transform="translate(1840, 415)">
        <rect x="0" y="34" width="320" height="128" rx="34" fill="#FFFFFF" stroke={INK} strokeWidth="5.5" />
        <ellipse cx="160" cy="40" rx="146" ry="20" fill="#72DDF7" stroke={INK} strokeWidth="4" />
        {interactive.bathtubBubbles && (
          <g>
            {[55, 110, 165, 220, 270].map((bx, i) => (
              <circle
                key={bx}
                cx={bx}
                cy={24 - (i % 2) * 8}
                r={22 + (i % 2) * 6}
                fill="#FFFFFF"
                stroke="#72EFDD"
                strokeWidth="3"
                className="animate-steam"
              />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
};

/** Front rim of the Pet Bath Tub so pets & characters sit INSIDE the bubbles! */
export const PetDaycareForeground: React.FC<{
  interactive: SceneInteractiveState;
}> = ({ interactive }) => (
  <svg
    width={WORLD_WIDTH}
    height={WORLD_HEIGHT}
    viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
    className="pointer-events-none select-none"
    style={{ display: 'block' }}
  >
    <g transform="translate(1840, 415)">
      <path
        d="M 8 46 L 312 46 L 288 148 C 282 162 266 164 248 164 L 72 164 C 54 164 38 162 32 148 Z"
        fill="#FF99C8"
        stroke={INK}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <rect x="0" y="34" width="320" height="22" rx="11" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <text x="160" y="114" textAnchor="middle" fontSize="22" fontWeight="900" fill="#FFFFFF">
        BAÑO MASCOTAS
      </text>
      {interactive.bathtubBubbles && (
        <g>
          {[56, 116, 180, 240, 278].map((bx, i) => (
            <circle
              key={bx}
              cx={bx}
              cy={32 - (i % 2) * 6}
              r={18 + (i % 2) * 5}
              fill="#FFFFFF"
              stroke="#72EFDD"
              strokeWidth="3"
              className="animate-steam"
            />
          ))}
        </g>
      )}
    </g>
  </svg>
);
