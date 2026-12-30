import React from 'react';
import { FurnitureKind, INK } from '../game/types';

interface FurnitureSvgProps {
  kind: FurnitureKind;
  width: number;
  height: number;
  isOpen?: boolean;
  isOn?: boolean;
  hasBubbles?: boolean;
}

export const FurnitureSvg: React.FC<FurnitureSvgProps> = ({
  kind,
  width,
  height,
  isOpen = false,
  isOn = true,
  hasBubbles = false,
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      overflow="visible"
      className="pointer-events-none block select-none"
    >
      {renderFurniture(kind, isOpen, isOn, hasBubbles)}
    </svg>
  );
};

function renderFurniture(
  kind: FurnitureKind,
  isOpen: boolean,
  isOn: boolean,
  hasBubbles: boolean
) {
  switch (kind) {
    case 'bed-pink':
    case 'bed-mint': {
      const blanket = kind === 'bed-pink' ? '#FF85A1' : '#74C69D';
      const blanketTop = kind === 'bed-pink' ? '#FFB3C6' : '#A8E6CF';
      const frame = kind === 'bed-pink' ? '#F4A261' : '#9E6B43';
      return (
        <g>
          {/* Headboard */}
          <rect x="6" y="8" width="198" height="62" rx="18" fill={frame} stroke={INK} strokeWidth="5" />
          {/* Pillows */}
          <rect x="22" y="34" width="76" height="36" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="4.2" />
          <rect x="112" y="34" width="76" height="36" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="4.2" />
          {/* Mattress & Blanket */}
          <rect x="8" y="54" width="194" height="50" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
          <rect x="8" y="64" width="194" height="40" rx="12" fill={blanket} stroke={INK} strokeWidth="5" />
          <rect x="8" y="60" width="194" height="18" rx="9" fill={blanketTop} stroke={INK} strokeWidth="4" />
          {/* Legs */}
          <rect x="16" y="102" width="16" height="14" rx="5" fill={frame} stroke={INK} strokeWidth="4" />
          <rect x="178" y="102" width="16" height="14" rx="5" fill={frame} stroke={INK} strokeWidth="4" />
        </g>
      );
    }

    case 'crib':
      return (
        <g>
          <rect x="10" y="12" width="112" height="82" rx="12" fill="#FFF3D6" stroke={INK} strokeWidth="5" />
          <rect x="16" y="60" width="100" height="28" rx="8" fill="#A2E3FF" stroke={INK} strokeWidth="4" />
          <rect x="22" y="48" width="40" height="18" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          {/* Wooden rails */}
          {[28, 48, 68, 88, 104].map((x) => (
            <line key={x} x1={x} y1="16" x2={x} y2="66" stroke={INK} strokeWidth="4" />
          ))}
          <rect x="10" y="10" width="112" height="10" rx="5" fill="#DDA15E" stroke={INK} strokeWidth="4" />
          <rect x="18" y="92" width="14" height="14" rx="5" fill="#DDA15E" stroke={INK} strokeWidth="4" />
          <rect x="100" y="92" width="14" height="14" rx="5" fill="#DDA15E" stroke={INK} strokeWidth="4" />
        </g>
      );

    case 'sofa-yellow':
    case 'sofa-pink': {
      const body = kind === 'sofa-yellow' ? '#FFD166' : '#FF99B8';
      const cushion = kind === 'sofa-yellow' ? '#FFE699' : '#FFC2D4';
      const pillow = kind === 'sofa-yellow' ? '#FF70A6' : '#FFE066';
      return (
        <g>
          {/* Backrest */}
          <rect x="16" y="8" width="164" height="62" rx="22" fill={body} stroke={INK} strokeWidth="5" />
          {/* Cushions */}
          <rect x="28" y="52" width="70" height="36" rx="12" fill={cushion} stroke={INK} strokeWidth="4.2" />
          <rect x="98" y="52" width="70" height="36" rx="12" fill={cushion} stroke={INK} strokeWidth="4.2" />
          {/* Cute throw pillow */}
          <rect x="30" y="28" width="36" height="32" rx="10" fill={pillow} stroke={INK} strokeWidth="3.8" transform="rotate(-10 48 44)" />
          {/* Armrests */}
          <rect x="4" y="38" width="30" height="58" rx="14" fill={body} stroke={INK} strokeWidth="5" />
          <rect x="162" y="38" width="30" height="58" rx="14" fill={body} stroke={INK} strokeWidth="5" />
          {/* Base & legs */}
          <rect x="14" y="76" width="168" height="22" rx="10" fill={body} stroke={INK} strokeWidth="5" />
          <rect x="24" y="96" width="14" height="14" rx="5" fill="#9E6B43" stroke={INK} strokeWidth="4" />
          <rect x="158" y="96" width="14" height="14" rx="5" fill="#9E6B43" stroke={INK} strokeWidth="4" />
        </g>
      );
    }

    case 'armchair':
      return (
        <g>
          <rect x="16" y="8" width="80" height="64" rx="22" fill="#90E0EF" stroke={INK} strokeWidth="5" />
          <rect x="20" y="50" width="72" height="34" rx="12" fill="#CAF0F8" stroke={INK} strokeWidth="4" />
          <rect x="4" y="38" width="26" height="56" rx="12" fill="#90E0EF" stroke={INK} strokeWidth="5" />
          <rect x="82" y="38" width="26" height="56" rx="12" fill="#90E0EF" stroke={INK} strokeWidth="5" />
          <rect x="12" y="74" width="88" height="20" rx="9" fill="#90E0EF" stroke={INK} strokeWidth="5" />
          <rect x="22" y="92" width="12" height="14" rx="4" fill="#9E6B43" stroke={INK} strokeWidth="4" />
          <rect x="78" y="92" width="12" height="14" rx="4" fill="#9E6B43" stroke={INK} strokeWidth="4" />
        </g>
      );

    case 'table-wood':
      return (
        <g>
          <rect x="20" y="24" width="16" height="70" rx="6" fill="#B07D52" stroke={INK} strokeWidth="4.5" />
          <rect x="148" y="24" width="16" height="70" rx="6" fill="#B07D52" stroke={INK} strokeWidth="4.5" />
          <rect x="6" y="8" width="172" height="26" rx="10" fill="#DDA15E" stroke={INK} strokeWidth="5" />
          <line x1="20" y1="18" x2="164" y2="18" stroke="#FFE8C2" strokeWidth="3.5" strokeLinecap="round" opacity="0.6" />
        </g>
      );

    case 'chair':
      return (
        <g>
          <rect x="12" y="6" width="48" height="44" rx="12" fill="#A8E6CF" stroke={INK} strokeWidth="4.5" />
          <rect x="16" y="54" width="11" height="38" rx="4" fill="#9E6B43" stroke={INK} strokeWidth="4" />
          <rect x="45" y="54" width="11" height="38" rx="4" fill="#9E6B43" stroke={INK} strokeWidth="4" />
          <rect x="6" y="44" width="60" height="18" rx="8" fill="#A8E6CF" stroke={INK} strokeWidth="4.5" />
        </g>
      );

    case 'desk':
      return (
        <g>
          <rect x="14" y="24" width="14" height="70" rx="5" fill="#7D8597" stroke={INK} strokeWidth="4" />
          <rect x="108" y="24" width="44" height="68" rx="8" fill="#FFE5EC" stroke={INK} strokeWidth="4.5" />
          <rect x="116" y="34" width="28" height="20" rx="4" fill="#FFB3C6" stroke={INK} strokeWidth="3" />
          <rect x="116" y="60" width="28" height="20" rx="4" fill="#FFB3C6" stroke={INK} strokeWidth="3" />
          <rect x="6" y="8" width="150" height="20" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
        </g>
      );

    case 'fridge':
      return (
        <g>
          {/* Body */}
          <rect x="10" y="6" width="98" height="204" rx="22" fill="#FFB3C6" stroke={INK} strokeWidth="5" />
          {isOpen ? (
            <g>
              <rect x="18" y="18" width="82" height="180" rx="14" fill="#E0F7FA" stroke={INK} strokeWidth="4" />
              {/* Shelves */}
              <line x1="20" y1="68" x2="98" y2="68" stroke="#90E0EF" strokeWidth="5" />
              <line x1="20" y1="116" x2="98" y2="116" stroke="#90E0EF" strokeWidth="5" />
              <line x1="20" y1="160" x2="98" y2="160" stroke="#90E0EF" strokeWidth="5" />
              {/* Mini food inside */}
              <rect x="30" y="38" width="16" height="26" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
              <circle cx="72" cy="52" r="10" fill="#FF595E" stroke={INK} strokeWidth="2.5" />
              <rect x="34" y="88" width="28" height="24" rx="6" fill="#FFD166" stroke={INK} strokeWidth="2.5" />
              <circle cx="78" cy="100" r="10" fill="#FF9F1C" stroke={INK} strokeWidth="2.5" />
              {/* Open door flap */}
              <rect x="98" y="12" width="16" height="192" rx="6" fill="#FF85A1" stroke={INK} strokeWidth="4" />
            </g>
          ) : (
            <g>
              <line x1="10" y1="86" x2="108" y2="86" stroke={INK} strokeWidth="4.5" />
              <rect x="82" y="42" width="10" height="28" rx="5" fill="#E2E8F0" stroke={INK} strokeWidth="3.5" />
              <rect x="82" y="106" width="10" height="40" rx="5" fill="#E2E8F0" stroke={INK} strokeWidth="3.5" />
              {/* Cute magnets */}
              <circle cx="38" cy="48" r="10" fill="#FFE066" stroke={INK} strokeWidth="2.8" />
              <path d="M 46 122 C 36 112 42 104 48 111 C 54 104 60 112 50 122 Z" fill="#FF595E" stroke={INK} strokeWidth="2.5" />
            </g>
          )}
        </g>
      );

    case 'stove':
      return (
        <g>
          <rect x="8" y="20" width="116" height="104" rx="14" fill="#A8E6CF" stroke={INK} strokeWidth="5" />
          <rect x="4" y="12" width="124" height="18" rx="8" fill="#F4D3AA" stroke={INK} strokeWidth="5" />
          {/* Burners */}
          <ellipse cx="38" cy="12" rx="16" ry="5" fill={isOn ? '#FF595E' : '#3D405B'} stroke={INK} strokeWidth="2.5" />
          <ellipse cx="94" cy="12" rx="16" ry="5" fill={isOn ? '#FF9F1C' : '#3D405B'} stroke={INK} strokeWidth="2.5" />
          {isOn && (
            <g>
              <path d="M 30 12 Q 38 -12 46 12 Z" fill="#FF9F1C" stroke={INK} strokeWidth="2" className="animate-flame" />
              <path d="M 34 12 Q 38 -3 42 12 Z" fill="#FFE066" className="animate-flame" />
              <path d="M 86 12 Q 94 -12 102 12 Z" fill="#FF595E" stroke={INK} strokeWidth="2" className="animate-flame" />
              <path d="M 90 12 Q 94 -2 98 12 Z" fill="#FFE066" className="animate-flame" />
            </g>
          )}
          {/* Knobs */}
          {[34, 54, 78, 98].map((x) => (
            <circle key={x} cx={x} cy="40" r="6" fill={isOn ? '#FFE066' : '#FFFFFF'} stroke={INK} strokeWidth="3" />
          ))}
          {/* Oven window */}
          <rect x="24" y="56" width="84" height="52" rx="10" fill={isOn ? '#FFB703' : '#334155'} stroke={INK} strokeWidth="4.2" className={isOn ? 'animate-screen-on' : undefined} />
          <rect x="34" y="64" width="64" height="8" rx="4" fill="#FFFFFF" opacity="0.45" />
          <line x1="28" y1="50" x2="104" y2="50" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        </g>
      );

    case 'sink-kitchen':
      return (
        <g>
          <rect x="8" y="24" width="112" height="100" rx="14" fill="#A8E6CF" stroke={INK} strokeWidth="5" />
          <rect x="4" y="16" width="120" height="18" rx="8" fill="#F4D3AA" stroke={INK} strokeWidth="5" />
          <line x1="64" y1="34" x2="64" y2="120" stroke={INK} strokeWidth="3.5" />
          <rect x="48" y="56" width="8" height="22" rx="4" fill="#DDA15E" stroke={INK} strokeWidth="2.5" />
          <rect x="72" y="56" width="8" height="22" rx="4" fill="#DDA15E" stroke={INK} strokeWidth="2.5" />
          {/* Faucet */}
          <path d="M 64 20 L 64 2 Q 64 -8 48 -6" fill="none" stroke="#94A3B8" strokeWidth="8" strokeLinecap="round" />
          <rect x="32" y="14" width="64" height="10" rx="5" fill="#9EE7FF" stroke={INK} strokeWidth="3" />
        </g>
      );

    case 'bathtub':
      return (
        <g>
          {/* Tub bubbles */}
          {hasBubbles && (
            <g>
              <circle cx="48" cy="24" r="16" fill="#FFFFFF" stroke="#90E0EF" strokeWidth="3" />
              <circle cx="80" cy="18" r="20" fill="#FFFFFF" stroke="#90E0EF" strokeWidth="3" />
              <circle cx="116" cy="22" r="18" fill="#FFFFFF" stroke="#90E0EF" strokeWidth="3" />
              <circle cx="148" cy="26" r="14" fill="#FFFFFF" stroke="#90E0EF" strokeWidth="3" />
            </g>
          )}
          {/* Main tub */}
          <path d="M 10 34 L 186 34 L 170 88 C 168 96 160 98 150 98 L 46 98 C 36 98 28 96 26 88 Z" fill="#FFFFFF" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <rect x="6" y="28" width="184" height="14" rx="7" fill="#E0F7FA" stroke={INK} strokeWidth="4.5" />
          {/* Feet */}
          <circle cx="42" cy="98" r="7" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
          <circle cx="154" cy="98" r="7" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
        </g>
      );

    case 'toilet':
      return (
        <g>
          {/* Tank */}
          <rect x="14" y="6" width="38" height="58" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
          <rect x="10" y="4" width="46" height="12" rx="6" fill="#E0F7FA" stroke={INK} strokeWidth="4" />
          <rect x="26" y="22" width="14" height="6" rx="3" fill="#94A3B8" stroke={INK} strokeWidth="2.5" />
          {/* Bowl */}
          <path d="M 32 58 L 84 58 C 86 78 72 88 54 88 L 42 88 L 42 110 L 18 110 L 18 64 Z" fill="#FFFFFF" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <ellipse cx="58" cy="58" rx="26" ry="8" fill={isOpen ? '#72DDF7' : '#E0F7FA'} stroke={INK} strokeWidth="4" />
        </g>
      );

    case 'wardrobe':
      return (
        <g>
          <rect x="10" y="8" width="120" height="206" rx="18" fill="#F4D3AA" stroke={INK} strokeWidth="5" />
          {isOpen ? (
            <g>
              <rect x="20" y="20" width="100" height="182" rx="10" fill="#5C4033" stroke={INK} strokeWidth="4" />
              <line x1="22" y1="54" x2="118" y2="54" stroke="#E2E8F0" strokeWidth="5" />
              {/* Hanging cute clothes */}
              <rect x="30" y="58" width="24" height="52" rx="8" fill="#FF70A6" stroke={INK} strokeWidth="3" />
              <rect x="60" y="58" width="24" height="58" rx="8" fill="#4CC9F0" stroke={INK} strokeWidth="3" />
              <rect x="88" y="58" width="24" height="44" rx="8" fill="#FFE066" stroke={INK} strokeWidth="3" />
              <rect x="28" y="156" width="84" height="36" rx="8" fill="#DDA15E" stroke={INK} strokeWidth="3.5" />
            </g>
          ) : (
            <g>
              <line x1="70" y1="16" x2="70" y2="206" stroke={INK} strokeWidth="4.5" />
              <circle cx="58" cy="112" r="6" fill="#FFD60A" stroke={INK} strokeWidth="3" />
              <circle cx="82" cy="112" r="6" fill="#FFD60A" stroke={INK} strokeWidth="3" />
              <rect x="22" y="24" width="36" height="170" rx="8" fill="#FFE8C2" opacity="0.55" />
              <rect x="82" y="24" width="36" height="170" rx="8" fill="#FFE8C2" opacity="0.55" />
            </g>
          )}
        </g>
      );

    case 'shelf':
      return (
        <g>
          <rect x="8" y="8" width="146" height="172" rx="14" fill="#DDA15E" stroke={INK} strokeWidth="5" />
          {[22, 74, 126].map((y) => (
            <rect key={y} x="18" y={y} width="126" height="42" rx="6" fill="#FFF3D6" stroke={INK} strokeWidth="3.5" />
          ))}
          {/* Cute little decorative books on top shelf */}
          <rect x="26" y="34" width="12" height="28" rx="3" fill="#FF70A6" stroke={INK} strokeWidth="2.5" />
          <rect x="40" y="30" width="12" height="32" rx="3" fill="#4CC9F0" stroke={INK} strokeWidth="2.5" />
          <rect x="54" y="36" width="12" height="26" rx="3" fill="#FFE066" stroke={INK} strokeWidth="2.5" />
        </g>
      );

    case 'lamp-floor':
      return (
        <g>
          {isOn && (
            <polygon points="16,52 62,52 90,180 -12,180" fill="#FFE066" className="animate-lamp-glow" />
          )}
          <line x1="39" y1="54" x2="39" y2="176" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="39" cy="178" rx="22" ry="8" fill="#9E6B43" stroke={INK} strokeWidth="4" />
          <path d="M 16 14 L 62 14 L 72 56 L 6 56 Z" fill={isOn ? '#FFE066' : '#CBD5E1'} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        </g>
      );

    case 'lamp-table':
      return (
        <g>
          {isOn && <circle cx="33" cy="30" r="38" fill="#FFE066" className="animate-lamp-glow" />}
          <rect x="26" y="42" width="14" height="30" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
          <ellipse cx="33" cy="74" rx="18" ry="6" fill="#F4A261" stroke={INK} strokeWidth="3.5" />
          <path d="M 16 10 L 50 10 L 58 44 L 8 44 Z" fill={isOn ? '#FFE066' : '#CBD5E1'} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'painting-heart':
      return (
        <g>
          <rect x="6" y="6" width="104" height="80" rx="12" fill="#DDA15E" stroke={INK} strokeWidth="5" />
          <rect x="16" y="16" width="84" height="60" rx="6" fill="#FFF0F6" stroke={INK} strokeWidth="3.5" />
          <path d="M 58 64 C 34 46 34 26 48 26 C 55 26 58 34 58 34 C 58 34 61 26 68 26 C 82 26 82 46 58 64 Z" fill="#FF70A6" stroke={INK} strokeWidth="3.5" />
        </g>
      );

    case 'painting-rainbow':
      return (
        <g>
          <rect x="6" y="6" width="110" height="82" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
          <rect x="16" y="16" width="90" height="62" rx="6" fill="#DBF2FF" stroke={INK} strokeWidth="3.5" />
          <path d="M 28 70 A 33 33 0 0 1 94 70" fill="none" stroke="#FF595E" strokeWidth="8" strokeLinecap="round" />
          <path d="M 36 70 A 25 25 0 0 1 86 70" fill="none" stroke="#FFE066" strokeWidth="8" strokeLinecap="round" />
          <path d="M 44 70 A 17 17 0 0 1 78 70" fill="none" stroke="#06D6A0" strokeWidth="8" strokeLinecap="round" />
        </g>
      );

    case 'clock':
      return (
        <g>
          <circle cx="38" cy="38" r="32" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
          <circle cx="38" cy="38" r="24" fill="#FFF8E7" />
          <line x1="38" y1="38" x2="38" y2="20" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="38" y1="38" x2="52" y2="42" stroke="#FF595E" strokeWidth="4" strokeLinecap="round" />
          <circle cx="38" cy="38" r="4.5" fill={INK} />
        </g>
      );

    case 'plant-tall':
      return (
        <g>
          <path d="M 41 102 Q 16 74 14 42 Q 38 48 41 96" fill="#52B788" stroke={INK} strokeWidth="4" />
          <path d="M 41 98 Q 66 72 68 38 Q 44 46 41 96" fill="#40916C" stroke={INK} strokeWidth="4" />
          <path d="M 41 92 Q 28 42 41 12 Q 56 42 41 92" fill="#70D678" stroke={INK} strokeWidth="4" />
          <path d="M 22 98 L 60 98 L 54 142 L 28 142 Z" fill="#F4A261" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="18" y="92" width="46" height="12" rx="5" fill="#E07A5F" stroke={INK} strokeWidth="4" />
        </g>
      );

    case 'plant-mini':
      return (
        <g>
          <circle cx="28" cy="24" r="14" fill="#70D678" stroke={INK} strokeWidth="4" />
          <circle cx="18" cy="28" r="9" fill="#52B788" stroke={INK} strokeWidth="3.5" />
          <circle cx="38" cy="28" r="9" fill="#52B788" stroke={INK} strokeWidth="3.5" />
          <path d="M 12 38 L 44 38 L 38 64 L 18 64 Z" fill="#FFB3C6" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'plush-bear':
      return (
        <g>
          <circle cx="20" cy="18" r="10" fill="#B07D62" stroke={INK} strokeWidth="4" />
          <circle cx="52" cy="18" r="10" fill="#B07D62" stroke={INK} strokeWidth="4" />
          <ellipse cx="36" cy="56" rx="22" ry="20" fill="#B07D62" stroke={INK} strokeWidth="4.5" />
          <circle cx="36" cy="30" r="20" fill="#B07D62" stroke={INK} strokeWidth="4.5" />
          <ellipse cx="36" cy="35" rx="9" ry="7" fill="#EDE0D4" />
          <circle cx="28" cy="26" r="3" fill={INK} />
          <circle cx="44" cy="26" r="3" fill={INK} />
          <circle cx="36" cy="32" r="3.2" fill={INK} />
          <path d="M 26 48 L 36 52 L 46 48" stroke="#FF70A6" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'rug-round':
      return (
        <g>
          <ellipse cx="105" cy="32" rx="100" ry="26" fill="#FFCCD9" stroke={INK} strokeWidth="4.5" />
          <ellipse cx="105" cy="32" rx="74" ry="18" fill="#FFE8A3" />
          <ellipse cx="105" cy="32" rx="44" ry="10" fill="#A8E6CF" />
        </g>
      );

    case 'tv':
      return (
        <g>
          {/* Stand */}
          <rect x="66" y="96" width="44" height="16" rx="4" fill="#3D405B" stroke={INK} strokeWidth="4" />
          <rect x="44" y="108" width="88" height="12" rx="6" fill="#3D405B" stroke={INK} strokeWidth="4" />
          {/* Screen Glow when ON */}
          {isOn && (
            <rect x="0" y="0" width="176" height="106" rx="18" fill="#4CC9F0" className="animate-lamp-glow" />
          )}
          {/* TV Frame */}
          <rect x="8" y="6" width="160" height="94" rx="14" fill="#2B2D42" stroke={INK} strokeWidth="5" />
          {/* Display */}
          <rect
            x="16"
            y="14"
            width="144"
            height="78"
            rx="8"
            fill={isOn ? '#4CC9F0' : '#1E222E'}
            className={isOn ? 'animate-screen-on' : undefined}
          />
          {isOn ? (
            <g>
              {/* Bright animated cartoon music/show scene */}
              <path d="M 16 62 Q 52 44 88 58 Q 124 72 160 52 L 160 92 L 16 92 Z" fill="#FF70A6" />
              <circle cx="48" cy="36" r="14" fill="#FFE066" stroke={INK} strokeWidth="2.5" className="animate-heart" />
              {/* Dancing equalizer bars */}
              <rect x="80" y="42" width="12" height="36" rx="4" fill="#FFFFFF" className="animate-eq-1" />
              <rect x="98" y="32" width="12" height="46" rx="4" fill="#FFE066" className="animate-eq-2" />
              <rect x="116" y="46" width="12" height="32" rx="4" fill="#06D6A0" className="animate-eq-3" />
              <rect x="134" y="38" width="12" height="40" rx="4" fill="#9B5DE5" className="animate-eq-4" />
            </g>
          ) : (
            <line x1="28" y1="28" x2="66" y2="66" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.16" />
          )}
          {/* Power LED */}
          <circle cx="154" cy="95" r="3" fill={isOn ? '#06D6A0' : '#FF595E'} />
        </g>
      );

    case 'laptop':
      return (
        <g>
          {isOn && (
            <rect x="6" y="-2" width="84" height="58" rx="12" fill="#A8E6CF" className="animate-lamp-glow" />
          )}
          {/* Lid */}
          <rect x="14" y="6" width="68" height="46" rx="8" fill="#CBD5E1" stroke={INK} strokeWidth="4.2" />
          {/* Screen */}
          <rect
            x="20"
            y="12"
            width="56"
            height="34"
            rx="4"
            fill={isOn ? '#72DDF7' : '#334155'}
            className={isOn ? 'animate-screen-on' : undefined}
          />
          {isOn ? (
            <g>
              <path d="M 48 39 C 35 28 36 18 43 18 C 46 18 48 22 48 22 C 48 22 50 18 53 18 C 60 18 61 28 48 39 Z" fill="#FF70A6" className="animate-heart" />
              <rect x="26" y="18" width="10" height="4" rx="2" fill="#FFE066" className="animate-eq-1" />
              <rect x="60" y="20" width="10" height="4" rx="2" fill="#FFFFFF" className="animate-eq-2" />
            </g>
          ) : (
            <line x1="26" y1="20" x2="40" y2="34" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.2" />
          )}
          {/* Keyboard base */}
          <path d="M 4 50 L 92 50 L 84 68 L 12 68 Z" fill="#E2E8F0" stroke={INK} strokeWidth="4.2" strokeLinejoin="round" />
          <line x1="18" y1="56" x2="78" y2="56" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" strokeDasharray="6 4" />
          <rect x="40" y="61" width="16" height="4" rx="2" fill="#94A3B8" />
        </g>
      );

    default:
      return null;
  }
}
