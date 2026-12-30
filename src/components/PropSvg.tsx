import React from 'react';
import { INK, PropKind } from '../game/types';

interface PropSvgProps {
  kind: PropKind;
  scale?: number;
  giftColor?: string;
  customImageUrl?: string;
  sheetImageUrl?: string;
  isOn?: boolean;
}

export const PropSvg: React.FC<PropSvgProps> = ({
  kind,
  scale = 1,
  giftColor,
  customImageUrl,
  sheetImageUrl,
  isOn = false,
}) => {
  const s = 54 * scale;
  const imgUrl = customImageUrl || sheetImageUrl;
  // Gift items show their sliced mint gift PNG when not custom-color wrapped by supermarket machine
  const showImage = Boolean(imgUrl) && !(kind === 'gift' && giftColor);
  return (
    <svg
      width={s}
      height={s}
      viewBox="-30 -30 60 60"
      overflow="visible"
      className="pointer-events-none"
    >
      {showImage ? (
        <image
          href={imgUrl}
          x="-28"
          y="-28"
          width="56"
          height="56"
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        renderPropShape(kind, giftColor, isOn)
      )}
    </svg>
  );
};

function renderPropShape(kind: PropKind, giftColor?: string, isOn = false) {
  switch (kind) {
    case 'apple':
      return (
        <g>
          <path d="M 0 -16 Q 2 -24 7 -25" fill="none" stroke="#6D4C41" strokeWidth="4" strokeLinecap="round" />
          <path d="M 2 -19 Q 11 -26 14 -16 Q 6 -13 2 -19 Z" fill="#52B788" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 0 -14 C -18 -20 -24 4 -14 18 C -7 26 0 21 0 21 C 0 21 7 26 14 18 C 24 4 18 -20 0 -14 Z" fill="#FF595E" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="-9" cy="-4" rx="4" ry="7" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 -9 -4)" />
        </g>
      );
    case 'banana':
      return (
        <g>
          <path d="M -18 -14 C -10 14 14 18 22 4 C 14 8 -2 4 -12 -18 Z" fill="#FFD60A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -17 -15 L -13 -20" stroke="#6D4C41" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="22" cy="4" r="3" fill="#6D4C41" />
        </g>
      );
    case 'strawberry':
      return (
        <g>
          <path d="M 0 -14 C -16 -14 -18 8 0 21 C 18 8 16 -14 0 -14 Z" fill="#FF4D6D" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -13 -13 L -4 -7 L 0 -18 L 4 -7 L 13 -13 L 7 -4 L -7 -4 Z" fill="#52B788" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="-6" cy="0" r="2" fill="#FFE066" />
          <circle cx="6" cy="0" r="2" fill="#FFE066" />
          <circle cx="0" cy="7" r="2" fill="#FFE066" />
          <circle cx="-4" cy="12" r="1.7" fill="#FFE066" />
          <circle cx="5" cy="12" r="1.7" fill="#FFE066" />
        </g>
      );
    case 'watermelon':
      return (
        <g>
          <path d="M -23 -4 A 23 23 0 0 0 23 -4 Z" fill="#2A9D8F" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -18 -4 A 18 18 0 0 0 18 -4 Z" fill="#E9F5DB" />
          <path d="M -15 -4 A 15 15 0 0 0 15 -4 Z" fill="#FF595E" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="-6" cy="3" r="2" fill={INK} />
          <circle cx="0" cy="7" r="2" fill={INK} />
          <circle cx="6" cy="3" r="2" fill={INK} />
        </g>
      );
    case 'carrot':
      return (
        <g transform="rotate(30)">
          <path d="M -4 -14 Q -10 -26 -2 -26 Q 0 -20 4 -27 Q 10 -24 4 -14 Z" fill="#52B788" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M -10 -12 C -10 -18 10 -18 10 -12 L 2 22 C 1 25 -1 25 -2 22 Z" fill="#FF7F2A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <line x1="-5" y1="-4" x2="2" y2="-4" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.4" />
          <line x1="-2" y1="6" x2="4" y2="6" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.4" />
        </g>
      );
    case 'broccoli':
      return (
        <g>
          <rect x="-7" y="4" width="14" height="17" rx="5" fill="#95D5B2" stroke={INK} strokeWidth="3.8" />
          <circle cx="-11" cy="-2" r="10" fill="#40916C" stroke={INK} strokeWidth="3.8" />
          <circle cx="11" cy="-2" r="10" fill="#40916C" stroke={INK} strokeWidth="3.8" />
          <circle cx="0" cy="-10" r="12" fill="#52B788" stroke={INK} strokeWidth="3.8" />
        </g>
      );
    case 'burger':
      return (
        <g>
          <rect x="-22" y="8" width="44" height="11" rx="5.5" fill="#F4A261" stroke={INK} strokeWidth="4" />
          <rect x="-24" y="1" width="48" height="9" rx="4.5" fill="#7F4F24" stroke={INK} strokeWidth="3.8" />
          <path d="M -23 -2 Q -14 5 -6 -1 Q 2 5 10 -1 Q 18 5 24 -2 Z" fill="#52B788" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M -20 -1 L -12 7 L -4 -1 L 8 7 L 18 -1 Z" fill="#FFD60A" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M -22 -2 C -22 -22 22 -22 22 -2 Z" fill="#F4A261" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="-8" cy="-11" r="1.8" fill="#FFF3B0" />
          <circle cx="0" cy="-14" r="1.8" fill="#FFF3B0" />
          <circle cx="9" cy="-10" r="1.8" fill="#FFF3B0" />
        </g>
      );
    case 'fries':
      return (
        <g>
          <rect x="-13" y="-22" width="6" height="24" rx="2.5" fill="#FFD60A" stroke={INK} strokeWidth="3" transform="rotate(-10 -10 -10)" />
          <rect x="-4" y="-25" width="6" height="27" rx="2.5" fill="#FFCA3A" stroke={INK} strokeWidth="3" />
          <rect x="4" y="-23" width="6" height="25" rx="2.5" fill="#FFD60A" stroke={INK} strokeWidth="3" transform="rotate(8 7 -10)" />
          <rect x="10" y="-19" width="6" height="22" rx="2.5" fill="#FFB703" stroke={INK} strokeWidth="3" transform="rotate(14 13 -10)" />
          <path d="M -18 -4 L 18 -4 L 13 21 L -13 21 Z" fill="#FF4D4D" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="0" cy="8" r="6" fill="#FFD60A" stroke={INK} strokeWidth="2.6" />
        </g>
      );
    case 'hotdog':
      return (
        <g transform="rotate(-14)">
          <rect x="-24" y="-9" width="48" height="20" rx="10" fill="#F4A261" stroke={INK} strokeWidth="4" />
          <rect x="-26" y="-5" width="52" height="12" rx="6" fill="#D62828" stroke={INK} strokeWidth="3.8" />
          <path d="M -20 1 Q -14 -4 -8 1 Q -2 6 4 1 Q 10 -4 16 1 Q 20 5 22 1" fill="none" stroke="#FFD60A" strokeWidth="3.6" strokeLinecap="round" />
        </g>
      );
    case 'pizza':
      return (
        <g>
          <path d="M 0 -22 L 22 16 Q 0 23 -22 16 Z" fill="#FFD166" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -22 15 Q 0 23 22 15 L 18 22 Q 0 28 -18 22 Z" fill="#E07A5F" stroke={INK} strokeWidth="3.8" strokeLinejoin="round" />
          <circle cx="-5" cy="4" r="4.5" fill="#D62828" stroke={INK} strokeWidth="2.4" />
          <circle cx="7" cy="9" r="4.2" fill="#D62828" stroke={INK} strokeWidth="2.4" />
          <circle cx="1" cy="-6" r="3.6" fill="#D62828" stroke={INK} strokeWidth="2.4" />
        </g>
      );
    case 'donut':
      return (
        <g>
          <circle cx="0" cy="0" r="20" fill="#F4A261" stroke={INK} strokeWidth="4" />
          <path d="M -18 -2 A 18 18 0 1 1 18 -2 Q 12 6 7 0 Q 2 8 -5 1 Q -12 7 -18 -2 Z" fill="#FF70A6" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="7" fill="#FFF8E7" stroke={INK} strokeWidth="3.8" />
          <rect x="-11" y="-11" width="5" height="2.5" rx="1.2" fill="#FFE066" transform="rotate(-25 -8 -10)" />
          <rect x="6" y="-12" width="5" height="2.5" rx="1.2" fill="#70D6FF" transform="rotate(20 8 -10)" />
          <rect x="9" y="-3" width="5" height="2.5" rx="1.2" fill="#FFFFFF" transform="rotate(-40 11 -2)" />
        </g>
      );
    case 'cupcake':
      return (
        <g>
          <path d="M -15 2 L 15 2 L 11 22 L -11 22 Z" fill="#70D6FF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -18 2 C -22 -14 -4 -14 -10 -18 C -4 -22 14 -20 12 -12 C 22 -12 22 2 16 2 Z" fill="#FF85A1" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="0" cy="-21" r="5.5" fill="#FF3B6B" stroke={INK} strokeWidth="3.2" />
        </g>
      );
    case 'icecream':
      return (
        <g>
          <path d="M -11 2 L 11 2 L 0 26 Z" fill="#E9C46A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="-7" cy="-5" r="10.5" fill="#FF85A1" stroke={INK} strokeWidth="3.8" />
          <circle cx="7" cy="-5" r="10.5" fill="#A8E6CF" stroke={INK} strokeWidth="3.8" />
          <circle cx="0" cy="-16" r="10" fill="#FFF3B0" stroke={INK} strokeWidth="3.8" />
          <circle cx="2" cy="-26" r="4" fill="#FF3B6B" stroke={INK} strokeWidth="2.8" />
        </g>
      );
    case 'milk':
      return (
        <g>
          <path d="M -13 -12 L 13 -12 L 13 22 L -13 22 Z" fill="#FFFFFF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -13 -12 L -5 -22 L 13 -22 L 13 -12 Z" fill="#72DDF7" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <rect x="-13" y="2" width="26" height="12" fill="#4CC9F0" />
          <circle cx="0" cy="8" r="4.5" fill="#FFFFFF" />
        </g>
      );
    case 'juice':
      return (
        <g>
          <path d="M 4 -12 L 8 -26 L 14 -24" fill="none" stroke="#FF595E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="-13" y="-12" width="26" height="34" rx="5" fill="#FF9F1C" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="5" r="7.5" fill="#FFE066" stroke={INK} strokeWidth="2.6" />
          <path d="M 0 -2 Q 4 -6 6 -2" fill="none" stroke="#52B788" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'soda':
      return (
        <g>
          <line x1="2" y1="-12" x2="7" y2="-26" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="2" y1="-12" x2="7" y2="-26" stroke="#FF4D6D" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
          <path d="M -13 -10 L 13 -10 L 10 22 L -10 22 Z" fill="#FF4D6D" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <rect x="-15" y="-15" width="30" height="7" rx="3.5" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          <line x1="-6" y1="-10" x2="-4" y2="21" stroke="#FFFFFF" strokeWidth="3.2" opacity="0.6" />
          <line x1="5" y1="-10" x2="3" y2="21" stroke="#FFFFFF" strokeWidth="3.2" opacity="0.6" />
        </g>
      );
    case 'boba':
      return (
        <g>
          <line x1="0" y1="-10" x2="3" y2="-27" stroke="#8338EC" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M -13 -10 L 13 -10 L 10 22 L -10 22 Z" fill="#FDE4CF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <rect x="-15" y="-14" width="30" height="6" rx="3" fill="#FF70A6" stroke={INK} strokeWidth="3.5" />
          <circle cx="-5" cy="16" r="3" fill={INK} />
          <circle cx="1" cy="17" r="3" fill={INK} />
          <circle cx="6" cy="14" r="3" fill={INK} />
          <circle cx="-2" cy="11" r="2.8" fill={INK} />
        </g>
      );
    case 'coffee':
    case 'tea':
      return (
        <g>
          <path d="M 12 -3 C 22 -3 22 13 12 13" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M 12 -3 C 22 -3 22 13 12 13" fill="none" stroke={kind === 'tea' ? '#A8E6CF' : '#FFE066'} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M -13 -10 L 13 -10 L 11 18 C 11 22 -11 22 -11 18 Z" fill={kind === 'tea' ? '#A8E6CF' : '#FFE066'} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="0" cy="-10" rx="13" ry="4" fill={kind === 'tea' ? '#52B788' : '#7F4F24'} stroke={INK} strokeWidth="3" />
          <path d="M -4 -19 Q -8 -24 -4 -28" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <path d="M 4 -19 Q 0 -24 4 -28" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
        </g>
      );
    case 'smoothie':
      return (
        <g>
          <line x1="2" y1="-10" x2="6" y2="-26" stroke="#FF70A6" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M -12 -10 L 12 -10 L 9 22 L -9 22 Z" fill="#80ED99" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -13 -10 C -13 -21 13 -21 13 -10 Z" fill="rgba(255,255,255,0.6)" stroke={INK} strokeWidth="3.5" />
        </g>
      );
    case 'bread':
      return (
        <g transform="rotate(-18)">
          <rect x="-24" y="-9" width="48" height="18" rx="9" fill="#E9C46A" stroke={INK} strokeWidth="4" />
          <line x1="-12" y1="-7" x2="-6" y2="3" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <line x1="-1" y1="-7" x2="5" y2="3" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <line x1="10" y1="-7" x2="16" y2="3" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'cheese':
      return (
        <g>
          <path d="M -22 14 L -22 -4 L 8 -18 L 22 -2 L 22 14 Z" fill="#FFD60A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="-8" cy="4" r="4.5" fill="#F4A261" stroke={INK} strokeWidth="2.4" />
          <circle cx="8" cy="8" r="3.5" fill="#F4A261" stroke={INK} strokeWidth="2.4" />
          <circle cx="6" cy="-5" r="3" fill="#F4A261" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'cookie':
      return (
        <g>
          <circle cx="0" cy="0" r="18" fill="#E9A96A" stroke={INK} strokeWidth="4" />
          <circle cx="-7" cy="-6" r="3.2" fill="#5C3D2E" />
          <circle cx="6" cy="-5" r="3" fill="#5C3D2E" />
          <circle cx="-3" cy="6" r="3.5" fill="#5C3D2E" />
          <circle cx="9" cy="6" r="2.8" fill="#5C3D2E" />
        </g>
      );
    case 'cereal':
      return (
        <g>
          <rect x="-15" y="-22" width="30" height="44" rx="5" fill="#FFB703" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="0" r="9" fill="#FF595E" stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
        </g>
      );
    case 'cake':
      return (
        <g>
          <rect x="-20" y="0" width="40" height="19" rx="5" fill="#FFF3B0" stroke={INK} strokeWidth="4" />
          <path d="M -20 3 Q -12 12 -4 4 Q 4 12 12 4 Q 16 10 20 3 L 20 -6 Q 20 -12 14 -12 L -14 -12 Q -20 -12 -20 -6 Z" fill="#FF85A1" stroke={INK} strokeWidth="3.8" strokeLinejoin="round" />
          <rect x="-2" y="-24" width="4" height="12" rx="2" fill="#70D6FF" stroke={INK} strokeWidth="2.5" />
          <ellipse cx="0" cy="-26" rx="3" ry="4.5" fill="#FFE066" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'cottoncandy':
      return (
        <g>
          <line x1="0" y1="0" x2="0" y2="26" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
          <line x1="0" y1="0" x2="0" y2="26" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <circle cx="-10" cy="-6" r="13" fill="#FF99C8" stroke={INK} strokeWidth="3.8" />
          <circle cx="10" cy="-6" r="13" fill="#FF99C8" stroke={INK} strokeWidth="3.8" />
          <circle cx="0" cy="-16" r="14" fill="#FCF6BD" stroke={INK} strokeWidth="3.8" />
          <circle cx="0" cy="-4" r="13" fill="#FF99C8" />
        </g>
      );
    case 'cucumber':
      return (
        <g>
          <circle cx="-7" cy="2" r="12" fill="#52B788" stroke={INK} strokeWidth="3.8" />
          <circle cx="-7" cy="2" r="8" fill="#B7E4C7" />
          <circle cx="9" cy="-4" r="12" fill="#52B788" stroke={INK} strokeWidth="3.8" />
          <circle cx="9" cy="-4" r="8" fill="#B7E4C7" />
        </g>
      );
    case 'scissors':
      return (
        <g transform="rotate(-30)">
          <rect x="-4" y="-24" width="8" height="28" rx="4" fill="#D6DBE2" stroke={INK} strokeWidth="3.4" transform="rotate(-12)" />
          <rect x="-4" y="-24" width="8" height="28" rx="4" fill="#E9ECEF" stroke={INK} strokeWidth="3.4" transform="rotate(12)" />
          <circle cx="-9" cy="14" r="9" fill="none" stroke="#FF4D8D" strokeWidth="6.5" />
          <circle cx="-9" cy="14" r="9" fill="none" stroke={INK} strokeWidth="2.8" />
          <circle cx="9" cy="14" r="9" fill="none" stroke="#FF4D8D" strokeWidth="6.5" />
          <circle cx="9" cy="14" r="9" fill="none" stroke={INK} strokeWidth="2.8" />
        </g>
      );
    case 'hairdryer':
      return (
        <g>
          <rect x="-4" y="2" width="11" height="22" rx="5" fill="#FF70A6" stroke={INK} strokeWidth="4" transform="rotate(12 2 12)" />
          <path d="M -20 -12 L 14 -16 C 22 -16 22 4 14 4 L -20 0 Z" fill="#C5A3FF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <rect x="-25" y="-12" width="7" height="12" rx="2" fill={INK} />
        </g>
      );
    case 'comb':
      return (
        <g transform="rotate(-25)">
          <rect x="-22" y="-10" width="44" height="10" rx="5" fill="#70D6FF" stroke={INK} strokeWidth="3.8" />
          {[-16, -9, -2, 5, 12, 18].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="12" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          ))}
        </g>
      );
    case 'shampoo':
    case 'spray':
      return (
        <g>
          <rect x="-6" y="-23" width="12" height="9" rx="3" fill={INK} />
          <path d="M 4 -22 L 14 -22" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <rect x="-13" y="-12" width="26" height="34" rx="9" fill={kind === 'shampoo' ? '#A8E6CF' : '#FFD166'} stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="4" r="6" fill="#FFFFFF" opacity="0.7" />
        </g>
      );
    case 'dye-pink':
    case 'dye-blue':
    case 'dye-gold':
    case 'dye-mint': {
      const col =
        kind === 'dye-pink'
          ? '#FF4D8D'
          : kind === 'dye-blue'
          ? '#3A86FF'
          : kind === 'dye-gold'
          ? '#FFBE0B'
          : '#06D6A0';
      return (
        <g>
          <rect x="-5" y="-24" width="10" height="12" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          <rect x="-12" y="-12" width="24" height="34" rx="10" fill={col} stroke={INK} strokeWidth="4" />
          <path d="M 0 -1 L 2 4 L 7 6 L 2 8 L 0 13 L -2 8 L -7 6 L -2 4 Z" fill="#FFFFFF" />
        </g>
      );
    }
    case 'crown':
      return (
        <g>
          <path d="M -22 14 L -24 -10 L -10 2 L 0 -16 L 10 2 L 24 -10 L 22 14 Z" fill="#FFD60A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="0" cy="4" r="4" fill="#FF3B6B" stroke={INK} strokeWidth="2.4" />
          <circle cx="-12" cy="6" r="3" fill="#4CC9F0" stroke={INK} strokeWidth="2" />
          <circle cx="12" cy="6" r="3" fill="#4CC9F0" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'glasses':
      return (
        <g>
          <circle cx="-12" cy="2" r="10" fill="#4CC9F0" stroke={INK} strokeWidth="4" />
          <circle cx="12" cy="2" r="10" fill="#4CC9F0" stroke={INK} strokeWidth="4" />
          <line x1="-2" y1="2" x2="2" y2="2" stroke={INK} strokeWidth="4" />
          <line x1="-22" y1="-2" x2="-26" y2="-8" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <line x1="22" y1="-2" x2="26" y2="-8" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'rubberduck':
      return (
        <g>
          <ellipse cx="0" cy="8" rx="20" ry="13" fill="#FFD60A" stroke={INK} strokeWidth="4" />
          <circle cx="-10" cy="-9" r="12" fill="#FFD60A" stroke={INK} strokeWidth="4" />
          <path d="M -21 -8 L -30 -5 L -21 -2 Z" fill="#FF7F2A" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="-13" cy="-12" r="2.8" fill={INK} />
          <path d="M 2 5 Q 10 2 14 10" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 'soap':
      return (
        <g>
          <rect x="-18" y="-10" width="36" height="24" rx="11" fill="#FF99C8" stroke={INK} strokeWidth="4" />
          <circle cx="14" cy="-14" r="6" fill="#E0F7FA" stroke={INK} strokeWidth="2.8" />
          <circle cx="4" cy="-19" r="4" fill="#E0F7FA" stroke={INK} strokeWidth="2.4" />
        </g>
      );
    case 'toothbrush':
      return (
        <g transform="rotate(-35)">
          <rect x="-22" y="-3" width="44" height="7" rx="3.5" fill="#4CC9F0" stroke={INK} strokeWidth="3.5" />
          <rect x="8" y="-12" width="14" height="9" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <path d="M 9 -13 Q 15 -19 21 -13" fill="none" stroke="#80ED99" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    case 'teddybear':
      return (
        <g>
          <circle cx="-13" cy="-19" r="8" fill="#B07D62" stroke={INK} strokeWidth="3.8" />
          <circle cx="13" cy="-19" r="8" fill="#B07D62" stroke={INK} strokeWidth="3.8" />
          <ellipse cx="0" cy="10" rx="16" ry="15" fill="#B07D62" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="-7" r="15" fill="#B07D62" stroke={INK} strokeWidth="4" />
          <ellipse cx="0" cy="-3" rx="7" ry="5.5" fill="#EDE0D4" />
          <circle cx="-5" cy="-10" r="2.5" fill={INK} />
          <circle cx="5" cy="-10" r="2.5" fill={INK} />
          <circle cx="0" cy="-5" r="2.8" fill={INK} />
          <ellipse cx="0" cy="11" rx="8" ry="8" fill="#EDE0D4" />
        </g>
      );
    case 'rattle':
      return (
        <g transform="rotate(-25)">
          <rect x="-4" y="-4" width="8" height="24" rx="4" fill="#FFE066" stroke={INK} strokeWidth="3.5" />
          <circle cx="0" cy="-10" r="13" fill="#FF70A6" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="-10" r="5" fill="#FFFFFF" />
        </g>
      );
    case 'ball':
      return (
        <g>
          <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
          <path d="M -18 0 A 18 18 0 0 1 0 -18 L 0 0 Z" fill="#FF595E" stroke={INK} strokeWidth="3" />
          <path d="M 18 0 A 18 18 0 0 1 0 18 L 0 0 Z" fill="#4CC9F0" stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="0" r="5.5" fill="#FFE066" stroke={INK} strokeWidth="3" />
        </g>
      );
    case 'book':
      return (
        <g>
          <rect x="-17" y="-20" width="34" height="40" rx="5" fill="#7B4AE2" stroke={INK} strokeWidth="4" />
          <rect x="-17" y="-20" width="8" height="40" rx="3" fill="#5A2FC2" stroke={INK} strokeWidth="3.5" />
          <rect x="-3" y="-10" width="14" height="10" rx="3" fill="#FFE066" stroke={INK} strokeWidth="2.5" />
        </g>
      );
    case 'bouquet':
      return (
        <g>
          <path d="M -12 0 L 12 0 L 6 24 L -6 24 Z" fill="#E9C46A" stroke={INK} strokeWidth="3.8" strokeLinejoin="round" />
          <circle cx="-10" cy="-9" r="9" fill="#FF595E" stroke={INK} strokeWidth="3.4" />
          <circle cx="10" cy="-9" r="9" fill="#FFBE0B" stroke={INK} strokeWidth="3.4" />
          <circle cx="0" cy="-16" r="10" fill="#FF85A1" stroke={INK} strokeWidth="3.4" />
          <circle cx="0" cy="-16" r="3.5" fill="#FFE066" />
        </g>
      );
    case 'bag':
      return (
        <g>
          <path d="M -10 -12 C -10 -24 10 -24 10 -12" fill="none" stroke={INK} strokeWidth="4" />
          <path d="M -16 -12 L 16 -12 L 19 22 L -19 22 Z" fill="#DDA15E" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="0" cy="6" r="6" fill="#52B788" stroke={INK} strokeWidth="2.5" />
        </g>
      );
    case 'bill':
      return (
        <g transform="rotate(-12)">
          <rect x="-22" y="-11" width="44" height="22" rx="4" fill="#80ED99" stroke={INK} strokeWidth="3.8" />
          <circle cx="0" cy="0" r="6" fill="#52B788" stroke={INK} strokeWidth="2.6" />
        </g>
      );
    case 'guitar':
      return (
        <g transform="rotate(-22)">
          <rect x="-4" y="-28" width="8" height="30" rx="3" fill="#B07D62" stroke={INK} strokeWidth="3.5" />
          <rect x="-6" y="-32" width="12" height="7" rx="2.5" fill="#7F4F24" stroke={INK} strokeWidth="3" />
          <ellipse cx="0" cy="12" rx="16" ry="13" fill="#FF7F2A" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="0" r="11" fill="#FF7F2A" stroke={INK} strokeWidth="4" />
          <ellipse cx="0" cy="10" rx="13" ry="11" fill="#FF7F2A" />
          <circle cx="0" cy="4" r="5" fill={INK} />
        </g>
      );
    case 'mic':
      return (
        <g transform="rotate(16)">
          <rect x="-5" y="-4" width="10" height="28" rx="4" fill="#3D405B" stroke={INK} strokeWidth="3.8" />
          <circle cx="0" cy="-12" r="11" fill="#D6DBE2" stroke={INK} strokeWidth="4" />
          <line x1="-10" y1="-12" x2="10" y2="-12" stroke={INK} strokeWidth="2.8" />
        </g>
      );
    case 'pan':
      return (
        <g>
          <rect x="10" y="-4" width="19" height="8" rx="4" fill="#E07A5F" stroke={INK} strokeWidth="3.8" />
          <circle cx="-6" cy="0" r="17" fill="#4A4E69" stroke={INK} strokeWidth="4" />
          <circle cx="-6" cy="0" r="11" fill="#FFFFFF" />
          <circle cx="-4" cy="-1" r="5" fill="#FFD60A" />
        </g>
      );
    case 'balloon':
      return (
        <g>
          <path d="M 0 8 Q -6 18 2 28" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="0" cy="-9" rx="16" ry="19" fill="#FF595E" stroke={INK} strokeWidth="4" />
          <path d="M -4 10 L 4 10 L 0 4 Z" fill="#FF595E" stroke={INK} strokeWidth="3" />
          <ellipse cx="-6" cy="-15" rx="4" ry="7" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 -6 -15)" />
        </g>
      );
    case 'towel':
      return (
        <g>
          <rect x="-20" y="-10" width="40" height="22" rx="10" fill="#E0F7FA" stroke={INK} strokeWidth="4" />
          <ellipse cx="-14" cy="1" rx="6" ry="10" fill="#B2EBF2" stroke={INK} strokeWidth="3.2" />
          <circle cx="-14" cy="1" r="3" fill={INK} opacity="0.25" />
        </g>
      );
    case 'mirror':
      return (
        <g>
          <rect x="-4" y="6" width="8" height="20" rx="4" fill="#FF85A1" stroke={INK} strokeWidth="3.8" />
          <circle cx="0" cy="-7" r="15" fill="#FF85A1" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="-7" r="10.5" fill="#C2F0FF" stroke={INK} strokeWidth="3" />
          <line x1="-5" y1="-13" x2="3" y2="-4" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'diamond':
      return (
        <g>
          <polygon points="-14,-14 14,-14 23,-2 0,22 -23,-2" fill="#4CC9F0" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <polygon points="-10,-14 10,-14 11,-2 0,18 -11,-2" fill="#A6E8FA" />
          <polygon points="0,-14 10,-14 11,-2 0,-2" fill="#FFFFFF" opacity="0.7" />
          <line x1="-22" y1="-2" x2="22" y2="-2" stroke={INK} strokeWidth="2.8" />
          <path d="M 16 -22 L 18 -17 L 23 -15 L 18 -13 L 16 -8 L 14 -13 L 9 -15 L 14 -17 Z" fill="#FFE066" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'goldkey':
      return (
        <g transform="rotate(-32)">
          <circle cx="-13" cy="0" r="11" fill="#FFD60A" stroke={INK} strokeWidth="4" />
          <circle cx="-13" cy="0" r="4.5" fill="#FFF8E7" stroke={INK} strokeWidth="2.8" />
          <rect x="-2" y="-3.8" width="27" height="7.6" rx="3.5" fill="#FFD60A" stroke={INK} strokeWidth="3.6" />
          <rect x="12" y="3" width="5" height="9" rx="2" fill="#FFD60A" stroke={INK} strokeWidth="3.2" />
          <rect x="20" y="3" width="5" height="7" rx="2" fill="#FFD60A" stroke={INK} strokeWidth="3.2" />
        </g>
      );
    case 'joystick':
      return (
        <g>
          {/* Cute game controller */}
          <path
            d="M -22 -4 C -26 6 -26 18 -16 18 C -10 18 -8 10 -4 10 L 4 10 C 8 10 10 18 16 18 C 26 18 26 6 22 -4 C 19 -12 12 -14 0 -14 C -12 -14 -19 -12 -22 -4 Z"
            fill="#3A86FF"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* D-pad */}
          <rect x="-15" y="-5" width="4" height="12" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" />
          <rect x="-19" y="-1" width="12" height="4" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" />
          {/* Buttons */}
          <circle cx="13" cy="-3" r="3" fill="#FFD60A" stroke={INK} strokeWidth="1.6" />
          <circle cx="17" cy="3" r="3" fill="#FF595E" stroke={INK} strokeWidth="1.6" />
          <circle cx="8" cy="3" r="3" fill="#06D6A0" stroke={INK} strokeWidth="1.6" />
        </g>
      );
    case 'gift': {
      const boxCol = giftColor || '#FF70A6';
      return (
        <g>
          {/* Ribbon Bow */}
          <path d="M 0 -14 C -14 -28 -22 -14 -6 -10 Z" fill="#FFD60A" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 0 -14 C 14 -28 22 -14 6 -10 Z" fill="#FFD60A" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          {/* Box body */}
          <rect x="-20" y="-8" width="40" height="30" rx="6" fill={boxCol} stroke={INK} strokeWidth="4" />
          {/* Vertical ribbon */}
          <rect x="-5" y="-8" width="10" height="30" fill="#FFD60A" stroke={INK} strokeWidth="3" />
          {/* Lid */}
          <rect x="-23" y="-15" width="46" height="11" rx="5" fill={boxCol} stroke={INK} strokeWidth="4" />
          <rect x="-5" y="-15" width="10" height="11" fill="#FFD60A" stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="-14" r="4.5" fill="#FFE066" stroke={INK} strokeWidth="2.8" />
        </g>
      );
    }
    case 'crumpet-gamer':
      return (
        <g>
          {/* Secret Gamer Crumpet "Pixel"! */}
          <line x1="-10" y1="-20" x2="-15" y2="-28" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="-15" cy="-28" r="4" fill="#06D6A0" stroke={INK} strokeWidth="2.5" />
          <line x1="10" y1="-20" x2="15" y2="-28" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="15" cy="-28" r="4" fill="#FF70A6" stroke={INK} strokeWidth="2.5" />
          {/* Little feet */}
          <ellipse cx="-10" cy="21" rx="7" ry="4.5" fill="#FFE066" stroke={INK} strokeWidth="3.2" />
          <ellipse cx="10" cy="21" rx="7" ry="4.5" fill="#FFE066" stroke={INK} strokeWidth="3.2" />
          {/* Chubby round body */}
          <path d="M -22 10 C -24 -22 24 -22 22 10 C 20 22 -20 22 -22 10 Z" fill="#9B5DE5" stroke={INK} strokeWidth="4.2" />
          {/* Glowing screen visor face */}
          <rect x="-15" y="-8" width="30" height="17" rx="8" fill="#2D232E" />
          <circle cx="-7" cy="0" r="3.6" fill="#06D6A0" />
          <circle cx="7" cy="0" r="3.6" fill="#06D6A0" />
          <path d="M -4 4 Q 0 8 4 4" fill="none" stroke="#FFE066" strokeWidth="2.6" strokeLinecap="round" />
          {/* Star badge */}
          <circle cx="0" cy="-14" r="4" fill="#FFE066" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'crumpet-royal':
      return (
        <g>
          {/* Secret Royal Crumpet "Doni"! */}
          <ellipse cx="-10" cy="21" rx="7" ry="4.5" fill="#FF595E" stroke={INK} strokeWidth="3.2" />
          <ellipse cx="10" cy="21" rx="7" ry="4.5" fill="#FF595E" stroke={INK} strokeWidth="3.2" />
          {/* Fluffy donut-shaped body */}
          <path d="M -22 10 C -24 -22 24 -22 22 10 C 20 22 -20 22 -22 10 Z" fill="#FF85A1" stroke={INK} strokeWidth="4.2" />
          <ellipse cx="0" cy="11" rx="14" ry="8" fill="#FFF3B0" />
          {/* Mini golden crown */}
          <path d="M -12 -16 L -14 -28 L -5 -22 L 0 -30 L 5 -22 L 14 -28 L 12 -16 Z" fill="#FFD60A" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Cute sparkling face */}
          <circle cx="-8" cy="-3" r="3.8" fill={INK} />
          <circle cx="-9" cy="-4.5" r="1.4" fill="#FFFFFF" />
          <circle cx="8" cy="-3" r="3.8" fill={INK} />
          <circle cx="7" cy="-4.5" r="1.4" fill="#FFFFFF" />
          <ellipse cx="-14" cy="3" rx="4" ry="2.2" fill="#FF3B6B" opacity="0.65" />
          <ellipse cx="14" cy="3" rx="4" ry="2.2" fill="#FF3B6B" opacity="0.65" />
          <path d="M -4 3 Q 0 8 4 3" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'crumpet-magic':
      return (
        <g>
          {/* Secret Starlight Crumpet "Gema"! */}
          {/* Cute fairy wings */}
          <ellipse cx="-24" cy="-2" rx="10" ry="6" fill="#FFFFFF" stroke={INK} strokeWidth="3" transform="rotate(-24 -24 -2)" />
          <ellipse cx="24" cy="-2" rx="10" ry="6" fill="#FFFFFF" stroke={INK} strokeWidth="3" transform="rotate(24 24 -2)" />
          <ellipse cx="-9" cy="21" rx="6.5" ry="4.5" fill="#4CC9F0" stroke={INK} strokeWidth="3.2" />
          <ellipse cx="9" cy="21" rx="6.5" ry="4.5" fill="#4CC9F0" stroke={INK} strokeWidth="3.2" />
          <path d="M -21 10 C -23 -20 23 -20 21 10 C 19 22 -19 22 -21 10 Z" fill="#06D6A0" stroke={INK} strokeWidth="4.2" />
          {/* Gem horn */}
          <polygon points="0,-29 6,-15 -6,-15" fill="#4CC9F0" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Sparkle eyes */}
          <circle cx="-8" cy="-2" r="4.2" fill={INK} />
          <circle cx="-9.5" cy="-3.5" r="1.6" fill="#FFFFFF" />
          <circle cx="8" cy="-2" r="4.2" fill={INK} />
          <circle cx="6.5" cy="-3.5" r="1.6" fill="#FFFFFF" />
          <path d="M -5 4 Q 0 9 5 4" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case 'iphone':
      return (
        <g className={isOn ? 'animate-screen-on' : undefined}>
          {/* Soft glowing halo when ON */}
          {isOn && (
            <rect x="-21" y="-29" width="42" height="58" rx="11" fill="#4CC9F0" opacity="0.34" />
          )}
          {/* Titanium iPhone 18 Pro body */}
          <rect x="-15" y="-24" width="30" height="48" rx="7.5" fill="#B8C0D0" stroke={INK} strokeWidth="3.8" />
          {/* Screen */}
          <rect x="-11.5" y="-20.5" width="23" height="41" rx="5" fill={isOn ? '#3A86FF' : '#252B36'} />
          {isOn ? (
            <g>
              {/* Colorful animated wallpaper */}
              <path d="M -11.5 2 Q 0 -10 11.5 4 L 11.5 20.5 L -11.5 20.5 Z" fill="#FF70A6" opacity="0.88" />
              <circle cx="0" cy="-6" r="5" fill="#FFE066" className="animate-heart" />
              {/* Cute colorful app icons */}
              <rect x="-8" y="3" width="4.5" height="4.5" rx="1.4" fill="#06D6A0" />
              <rect x="-2.2" y="3" width="4.5" height="4.5" rx="1.4" fill="#FFE066" />
              <rect x="3.6" y="3" width="4.5" height="4.5" rx="1.4" fill="#FFFFFF" />
              <rect x="-8" y="10" width="4.5" height="4.5" rx="1.4" fill="#4CC9F0" />
              <rect x="-2.2" y="10" width="4.5" height="4.5" rx="1.4" fill="#FF595E" />
              <rect x="3.6" y="10" width="4.5" height="4.5" rx="1.4" fill="#C5A3FF" />
              {/* Dock bar */}
              <rect x="-6.5" y="17.2" width="13" height="1.8" rx="0.9" fill="#FFFFFF" opacity="0.9" />
            </g>
          ) : (
            <g>
              <line x1="-8" y1="-12" x2="2" y2="-2" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.22" />
              <circle cx="0" cy="0" r="2.2" fill="#FFFFFF" opacity="0.25" />
            </g>
          )}
          {/* Dynamic Island */}
          <rect x="-5" y="-18.5" width="10" height="3.2" rx="1.6" fill={INK} />
          {/* Tiny Pro label dot */}
          <circle cx="0" cy="22.4" r="0.9" fill={INK} opacity="0.4" />
        </g>
      );
    case 'remote':
      return (
        <g transform="rotate(-14)">
          <rect x="-12" y="-23" width="24" height="46" rx="8" fill="#2B2D42" stroke={INK} strokeWidth="3.6" />
          {/* Power button */}
          <circle cx="0" cy="-14" r="4" fill="#FF595E" stroke="#FFFFFF" strokeWidth="1.2" />
          {/* Colorful channel buttons */}
          <circle cx="-5" cy="-4" r="2.8" fill="#4CC9F0" />
          <circle cx="5" cy="-4" r="2.8" fill="#06D6A0" />
          <circle cx="-5" cy="4" r="2.8" fill="#FF70A6" />
          <circle cx="5" cy="4" r="2.8" fill="#FFD60A" />
          {/* D-pad */}
          <circle cx="0" cy="14" r="5.5" fill="#4A4E69" stroke={INK} strokeWidth="1.6" />
          <circle cx="0" cy="14" r="2.2" fill="#E2E8F0" />
        </g>
      );
    default:
      return <circle cx="0" cy="0" r="14" fill="#FFE066" stroke={INK} strokeWidth="4" />;
  }
}
