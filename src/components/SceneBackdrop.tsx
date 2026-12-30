import React from 'react';
import {
  FLOOR_Y,
  FOODPARK_WORLD_WIDTH,
  INK,
  SceneId,
  SceneInteractiveState,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getSceneWidth,
} from '../game/types';
import { CustomBackgrounds, DEFAULT_BG_PATHS } from '../game/spriteSlicer';

interface SceneBackdropProps {
  sceneId: SceneId;
  interactive: SceneInteractiveState;
  customBackgrounds?: CustomBackgrounds;
}

export const SceneBackdrop: React.FC<SceneBackdropProps> = ({
  sceneId,
  interactive,
  customBackgrounds,
}) => {
  const width = getSceneWidth(sceneId);
  return (
    <svg
      width={width}
      height={WORLD_HEIGHT}
      viewBox={`0 0 ${width} ${WORLD_HEIGHT}`}
      className="pointer-events-none block select-none"
    >
      {sceneId === 'house' && <HouseBackdrop s={interactive} bgs={customBackgrounds} />}
      {sceneId === 'supermarket' && (
        customBackgrounds?.supermarket ? (
          <image
            href={customBackgrounds.supermarket}
            x="0"
            y="0"
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <SupermarketBackdrop s={interactive} />
        )
      )}
      {sceneId === 'salon' && (
        customBackgrounds?.salon ? (
          <image
            href={customBackgrounds.salon}
            x="0"
            y="0"
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <SalonBackdrop s={interactive} />
        )
      )}
      {sceneId === 'foodpark' && (
        customBackgrounds?.foodpark ? (
          <image
            href={customBackgrounds.foodpark}
            x="0"
            y="0"
            width={FOODPARK_WORLD_WIDTH}
            height={WORLD_HEIGHT}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <FoodParkBackdrop s={interactive} />
        )
      )}
    </svg>
  );
};

/* =====================================================================
   1. CASA MODERNA (Sala · Cocina · Baño · Dormitorio)
   ===================================================================== */
const HouseBackdrop: React.FC<{ s: SceneInteractiveState; bgs?: CustomBackgrounds }> = ({
  s,
  bgs,
}) => {
  return (
    <g>
      {/* Room 1: User-Provided Cozy Living Room Illustration (0..1200) */}
      <image
        href={bgs?.living || DEFAULT_BG_PATHS.living}
        x="0"
        y="0"
        width="1200"
        height={WORLD_HEIGHT}
        preserveAspectRatio="xMidYMid slice"
      />

      {/* === SECRET SAFE & SLIDING PAINTING inside the Living Room === */}
      <g>
        {/* Steel wall safe hidden behind the painting */}
        <rect x="1010" y="118" width="100" height="88" rx="14" fill="#64748B" stroke={INK} strokeWidth="5" />
        {s.safeOpen ? (
          <g>
            <rect x="1018" y="126" width="84" height="72" rx="10" fill="#1E293B" stroke={INK} strokeWidth="3.8" />
            <rect x="1024" y="160" width="72" height="30" rx="6" fill="#FFE066" opacity="0.3" />
            <rect x="1108" y="120" width="20" height="84" rx="6" fill="#94A3B8" stroke={INK} strokeWidth="4" />
          </g>
        ) : (
          <g>
            <rect x="1018" y="126" width="84" height="72" rx="10" fill="#94A3B8" stroke={INK} strokeWidth="3.8" />
            <circle cx="1052" cy="162" r="16" fill="#E2E8F0" stroke={INK} strokeWidth="3.8" />
            <line x1="1052" y1="150" x2="1052" y2="174" stroke={INK} strokeWidth="3.2" />
            <line x1="1040" y1="162" x2="1064" y2="162" stroke={INK} strokeWidth="3.2" />
            <circle cx="1052" cy="162" r="4.5" fill="#FF595E" stroke={INK} strokeWidth="2.2" />
            <rect x="1078" y="148" width="9" height="26" rx="4.5" fill="#FFD60A" stroke={INK} strokeWidth="3" />
          </g>
        )}

        {/* Sliding framed landscape painting */}
        <g
          style={{
            transform: s.paintingOpen ? 'translateX(-118px)' : 'translateX(0px)',
            transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect x="998" y="110" width="124" height="104" rx="12" fill="#DDA15E" stroke={INK} strokeWidth="5" />
          <rect x="1008" y="120" width="104" height="84" rx="6" fill="#A2E3FF" stroke={INK} strokeWidth="3.8" />
          <circle cx="1086" cy="142" r="10" fill="#FFE066" />
          <polygon points="1008,204 1046,152 1082,204" fill="#52B788" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="1050,204 1084,160 1112,204" fill="#40916C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </g>
      </g>

      {/* Subtle room divider */}
      <rect x="1194" y="0" width="12" height={WORLD_HEIGHT} fill="#FFF8E7" stroke={INK} strokeWidth="4" />

      {/* Room 2: User-Provided Cozy Kitchen Illustration (1200..2400) */}
      <image
        href={bgs?.kitchen || DEFAULT_BG_PATHS.kitchen}
        x="1200"
        y="0"
        width="1200"
        height={WORLD_HEIGHT}
        preserveAspectRatio="xMidYMid slice"
      />

      {/* Room divider to Bathroom & Bedroom */}
      <rect x="2394" y="0" width="12" height={WORLD_HEIGHT} fill="#FFFFFF" stroke={INK} strokeWidth="4" />

      {/* Room 3 & 4 shifted cleanly +1100 to sit right after Kitchen */}
      <g transform="translate(1100, 0)">

      {/* Room 3: Bathroom (1300 - 1790) */}
      <rect x="1300" y="0" width="490" height={FLOOR_Y} fill="#E0F7FA" />
      <rect x="1300" y={FLOOR_Y} width="490" height={WORLD_HEIGHT - FLOOR_Y} fill="#B2EBF2" />
      {/* Tile lines */}
      {[1380, 1460, 1540, 1620, 1700].map((x) => (
        <line key={x} x1={x} y1="0" x2={x} y2={FLOOR_Y} stroke="#B2EBF2" strokeWidth="3" opacity="0.7" />
      ))}
      {/* Mirror */}
      <ellipse cx="1455" cy="280" rx="58" ry="74" fill="#FFFFFF" stroke={INK} strokeWidth="5.5" />
      <ellipse cx="1455" cy="280" rx="46" ry="62" fill="#9EE7FF" />
      <line x1="1428" y1="248" x2="1474" y2="306" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
      {/* Sink */}
      <rect x="1420" y="455" width="70" height="122" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <ellipse cx="1455" cy="452" rx="54" ry="18" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <path d="M 1455 436 L 1455 416 Q 1455 404 1442 404" fill="none" stroke="#94A3B8" strokeWidth="7" strokeLinecap="round" />

      {/* Interactive Toilet (seat slot at 1365) */}
      <g>
        <rect x="1320" y="410" width="42" height="92" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
        <rect x="1328" y="422" width="14" height="8" rx="4" fill="#94A3B8" stroke={INK} strokeWidth="2.5" />
        <path d="M 1326 498 L 1408 498 C 1412 536 1396 550 1372 550 L 1326 550 Z" fill="#FFFFFF" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <rect x="1332" y="548" width="54" height="34" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
        {/* Lid open or closed */}
        {s.toiletOpen ? (
          <rect x="1360" y="422" width="14" height="76" rx="7" fill="#E0F7FA" stroke={INK} strokeWidth="4.5" />
        ) : (
          <rect x="1326" y="490" width="84" height="14" rx="7" fill="#E0F7FA" stroke={INK} strokeWidth="4.5" />
        )}
        {s.toiletFlushing && (
          <circle cx="1370" cy="518" r="18" fill="#4CC9F0" opacity="0.6" className="animate-magnet" />
        )}
      </g>

      {/* Cozy Bathtub (seat slot at 1620) */}
      <g>
        <path d="M 1500 472 L 1742 472 C 1742 560 1700 578 1620 578 C 1542 578 1500 560 1500 472 Z" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
        <rect x="1488" y="460" width="266" height="24" rx="12" fill="#4CC9F0" stroke={INK} strokeWidth="5.5" />
        {/* Golden claw feet */}
        <circle cx="1540" cy="580" r="12" fill="#FFD166" stroke={INK} strokeWidth="4.5" />
        <circle cx="1700" cy="580" r="12" fill="#FFD166" stroke={INK} strokeWidth="4.5" />
        {/* Faucet */}
        <path d="M 1726 460 L 1726 420 Q 1726 402 1696 402" fill="none" stroke="#FFD166" strokeWidth="10" strokeLinecap="round" />
        {/* Bubbles! */}
        {s.bathtubBubbles && (
          <g fill="#FFFFFF" stroke="#9EE7FF" strokeWidth="3">
            <circle cx="1552" cy="456" r="18" />
            <circle cx="1584" cy="448" r="22" />
            <circle cx="1622" cy="454" r="19" />
            <circle cx="1660" cy="450" r="17" />
            <circle cx="1595" cy="408" r="9" className="animate-steam" />
            <circle cx="1645" cy="396" r="7" className="animate-steam" />
          </g>
        )}
      </g>

      {/* Wall divider */}
      <rect x="1784" y="0" width="16" height={WORLD_HEIGHT} fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />

      {/* Room 4: Bedroom (1800 - 2400) */}
      <rect x="1800" y="0" width="600" height={FLOOR_Y} fill="#F3E8FF" />
      <rect x="1800" y={FLOOR_Y} width="600" height={WORLD_HEIGHT - FLOOR_Y} fill="#DDB892" />
      {/* Hanging star garland */}
      <path d="M 1830 140 Q 2100 185 2370 130" fill="none" stroke={INK} strokeWidth="3.5" />
      {[1920, 2040, 2160, 2280].map((x, i) => (
        <circle key={x} cx={x} cy={156 + (i % 2) * 10} r="11" fill={i % 2 === 0 ? '#FFE066' : '#FF85A1'} stroke={INK} strokeWidth="3.5" />
      ))}

      {/* Baby Crib (sleep slot at 1920) */}
      <g>
        <rect x="1848" y="456" width="136" height="114" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="5.5" />
        <rect x="1862" y="512" width="108" height="36" rx="10" fill="#A8E6CF" stroke={INK} strokeWidth="4" />
        {[1874, 1898, 1922, 1946, 1966].map((x) => (
          <line key={x} x1={x} y1="458" x2={x} y2="546" stroke={INK} strokeWidth="4.5" />
        ))}
        <rect x="1842" y="452" width="148" height="16" rx="8" fill="#FFE066" stroke={INK} strokeWidth="4.5" />
      </g>

      {/* Interactive Wardrobe */}
      <g>
        <rect x="2000" y="268" width="100" height="288" rx="16" fill={s.wardrobeOpen ? '#EDE0D4' : '#C5A3FF'} stroke={INK} strokeWidth="5.5" />
        {s.wardrobeOpen ? (
          <g>
            <line x1="2010" y1="382" x2="2090" y2="382" stroke={INK} strokeWidth="4" />
            <line x1="2010" y1="448" x2="2090" y2="448" stroke={INK} strokeWidth="4" />
            <rect x="1974" y="274" width="26" height="278" rx="8" fill="#C5A3FF" stroke={INK} strokeWidth="4.5" />
          </g>
        ) : (
          <g>
            <line x1="2050" y1="268" x2="2050" y2="556" stroke={INK} strokeWidth="4.5" />
            <circle cx="2036" cy="410" r="6" fill="#FFE066" stroke={INK} strokeWidth="3" />
            <circle cx="2064" cy="410" r="6" fill="#FFE066" stroke={INK} strokeWidth="3" />
          </g>
        )}
      </g>

      {/* Cozy Double Bed (sleep slots at 2140 & 2260) */}
      <g>
        <rect x="2102" y="388" width="206" height="132" rx="22" fill="#8338EC" stroke={INK} strokeWidth="6" />
        <rect x="2100" y="458" width="210" height="114" rx="18" fill="#FFFFFF" stroke={INK} strokeWidth="5.5" />
        {/* Pillows */}
        <rect x="2118" y="438" width="76" height="36" rx="16" fill="#FFE066" stroke={INK} strokeWidth="4.5" />
        <rect x="2212" y="438" width="76" height="36" rx="16" fill="#FFE066" stroke={INK} strokeWidth="4.5" />
        {/* Soft Coral Duvet */}
        <rect x="2096" y="486" width="218" height="82" rx="20" fill="#FF758F" stroke={INK} strokeWidth="5.5" />
        <rect x="2096" y="486" width="218" height="22" rx="10" fill="#FFB3C6" stroke={INK} strokeWidth="4.5" />
      </g>

      {/* Nightstand & Bed Lamp */}
      <g>
        <rect x="2306" y="488" width="66" height="90" rx="12" fill="#DDA15E" stroke={INK} strokeWidth="5" />
        {s.lampBedOn && (
          <circle cx="2339" cy="392" r="54" fill="#FFE66D" opacity="0.28" />
        )}
        <rect x="2333" y="422" width="12" height="66" fill="#7F4F24" stroke={INK} strokeWidth="3.8" />
        <path
          d="M 2314 378 L 2364 378 L 2374 422 L 2304 422 Z"
          fill={s.lampBedOn ? '#FFE066' : '#E5E7EB'}
          stroke={INK}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      </g>
      {/* Cozy Nighttime Dim Overlay when Bed Lights are Off */}
      {!s.lampBedOn && (
        <g>
          <rect x="1800" y="0" width="600" height={WORLD_HEIGHT} fill="#1E1B4B" opacity="0.42" />
          <circle cx="1950" cy="95" r="4" fill="#FFE066" className="animate-magnet" />
          <circle cx="2180" cy="74" r="5" fill="#FFFFFF" className="animate-magnet" />
          <circle cx="2295" cy="118" r="3.5" fill="#FFE066" className="animate-magnet" />
          <path d="M 2070 72 A 22 22 0 1 0 2092 104 A 17 17 0 1 1 2070 72 Z" fill="#FFE066" />
        </g>
      )}
      </g>{/* end translate(1100, 0) for Bathroom & Bedroom */}
    </g>
  );
};

/* =====================================================================
   2. SUPERMERCADO (Entrada · Frutas/Panadería · Heladeras · Caja)
   ===================================================================== */
const SupermarketBackdrop: React.FC<{ s: SceneInteractiveState }> = ({ s }) => (
  <g>
    {/* Bright clean mint/cream market backdrop */}
    <rect x="0" y="0" width={WORLD_WIDTH} height={FLOOR_Y} fill="#FFF9EC" />
    <rect x="0" y="0" width={WORLD_WIDTH} height="76" fill="#4CC9F0" />
    {/* Striped banner */}
    {Array.from({ length: 24 }).map((_, i) => (
      <rect key={i} x={i * 100} y="76" width="50" height="26" fill={i % 2 === 0 ? '#FF595E' : '#FFFFFF'} stroke={INK} strokeWidth="3" />
    ))}
    {/* Market floor */}
    <rect x="0" y={FLOOR_Y} width={WORLD_WIDTH} height={WORLD_HEIGHT - FLOOR_Y} fill="#F1F5F9" />
    <line x1="0" y1={FLOOR_Y} x2={WORLD_WIDTH} y2={FLOOR_Y} stroke={INK} strokeWidth="5" />
    {Array.from({ length: 18 }).map((_, i) => (
      <line key={i} x1={i * 140} y1={FLOOR_Y} x2={i * 140 - 40} y2={WORLD_HEIGHT} stroke="#CBD5E1" strokeWidth="3" />
    ))}

    {/* Automatic Sliding Glass Entrance Doors */}
    <g>
      <rect x="82" y="250" width="194" height="335" rx="14" fill="#9EE7FF" stroke={INK} strokeWidth="6" />
      {s.autoDoorOpen ? (
        <g>
          <rect x="128" y="256" width="102" height="323" fill="#89DC77" opacity="0.7" />
          <rect x="82" y="250" width="46" height="335" rx="8" fill="#B8F2E6" stroke={INK} strokeWidth="5" />
          <rect x="230" y="250" width="46" height="335" rx="8" fill="#B8F2E6" stroke={INK} strokeWidth="5" />
        </g>
      ) : (
        <g>
          <rect x="86" y="254" width="93" height="327" fill="#C2F0FF" stroke={INK} strokeWidth="5" />
          <rect x="179" y="254" width="93" height="327" fill="#C2F0FF" stroke={INK} strokeWidth="5" />
          <line x1="112" y1="305" x2="152" y2="395" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.7" />
        </g>
      )}
      <rect x="132" y="206" width="94" height="36" rx="14" fill="#80ED99" stroke={INK} strokeWidth="4.5" />
      <text x="179" y="231" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>
        ABIERTO
      </text>
    </g>

    {/* Waiting Bench (seat slot 215) */}
    <g>
      <rect x="160" y="542" width="110" height="20" rx="10" fill="#DDA15E" stroke={INK} strokeWidth="4.5" />
      <rect x="176" y="562" width="14" height="24" rx="5" fill="#7F4F24" stroke={INK} strokeWidth="4" />
      <rect x="240" y="562" width="14" height="24" rx="5" fill="#7F4F24" stroke={INK} strokeWidth="4" />
    </g>

    {/* === GIFT WRAPPING MACHINE === */}
    <g>
      {/* Machine main cabinet */}
      <rect x="302" y="346" width="146" height="238" rx="22" fill="#FF70A6" stroke={INK} strokeWidth="6" />
      {/* Top golden ribbon bow sign */}
      <g transform="translate(375, 336)">
        <path d="M 0 0 C -18 -26 -30 -4 -8 4 Z" fill="#FFD60A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M 0 0 C 18 -26 30 -4 8 4 Z" fill="#FFD60A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="0" cy="0" r="8" fill="#FFE066" stroke={INK} strokeWidth="3.5" />
      </g>
      {/* Label plate */}
      <rect x="318" y="366" width="114" height="32" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
      <text x="375" y="388" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>
        REGALO
      </text>
      {/* Transparent wrap chamber */}
      <rect x="322" y="414" width="106" height="106" rx="16" fill={s.giftMachineBusy ? '#FFE066' : '#D4F5FF'} stroke={INK} strokeWidth="5" />
      {s.giftMachineBusy && (
        <circle cx="375" cy="467" r="32" fill="#FFFFFF" opacity="0.65" className="animate-magnet" />
      )}
      <line x1="338" y1="430" x2="362" y2="462" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      {/* Drop-in arrow icon */}
      <path d="M 375 436 L 375 478 M 361 464 L 375 480 L 389 464" fill="none" stroke="#FF595E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
      {/* Side ribbon roll */}
      <rect x="448" y="428" width="18" height="44" rx="6" fill="#FFD60A" stroke={INK} strokeWidth="4.2" />
      {/* Bottom decorative buttons */}
      <circle cx="344" cy="552" r="10" fill="#80ED99" stroke={INK} strokeWidth="3.5" />
      <circle cx="375" cy="552" r="10" fill="#FFD60A" stroke={INK} strokeWidth="3.5" />
      <circle cx="406" cy="552" r="10" fill="#4CC9F0" stroke={INK} strokeWidth="3.5" />
    </g>

    {/* Cute Shopping Cart (rideable seat slot at 545!) */}
    <g transform="translate(480, 448)">
      <path d="M 0 0 L 18 0 L 32 82 L 106 82 L 120 22 L 22 22" fill="#E2E8F0" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <line x1="56" y1="22" x2="56" y2="82" stroke={INK} strokeWidth="3.5" />
      <line x1="84" y1="22" x2="84" y2="82" stroke={INK} strokeWidth="3.5" />
      <line x1="28" y1="52" x2="112" y2="52" stroke={INK} strokeWidth="3.5" />
      <rect x="34" y="82" width="70" height="40" fill="none" />
      <circle cx="44" cy="128" r="13" fill="#FF595E" stroke={INK} strokeWidth="4.5" />
      <circle cx="96" cy="128" r="13" fill="#FF595E" stroke={INK} strokeWidth="4.5" />
      <line x1="44" y1="82" x2="44" y2="116" stroke={INK} strokeWidth="5" />
      <line x1="96" y1="82" x2="96" y2="116" stroke={INK} strokeWidth="5" />
    </g>

    {/* Produce Display Stand */}
    <g>
      <rect x="615" y="340" width="235" height="244" rx="18" fill="#80ED99" stroke={INK} strokeWidth="5.5" />
      <rect x="625" y="425" width="215" height="20" rx="8" fill="#DDA15E" stroke={INK} strokeWidth="4.5" />
      <rect x="625" y="502" width="215" height="20" rx="8" fill="#DDA15E" stroke={INK} strokeWidth="4.5" />
      <rect x="635" y="295" width="195" height="44" rx="16" fill="#52B788" stroke={INK} strokeWidth="4.5" />
      <text x="732" y="324" textAnchor="middle" fontSize="20" fontWeight="700" fill="#FFFFFF">
        FRUTAS
      </text>
    </g>

    {/* Bakery Stand */}
    <g>
      <rect x="862" y="340" width="170" height="244" rx="18" fill="#FFE8C2" stroke={INK} strokeWidth="5.5" />
      <rect x="872" y="425" width="150" height="20" rx="8" fill="#C99768" stroke={INK} strokeWidth="4.5" />
      <rect x="872" y="502" width="150" height="20" rx="8" fill="#C99768" stroke={INK} strokeWidth="4.5" />
      <rect x="878" y="295" width="138" height="44" rx="16" fill="#F4A261" stroke={INK} strokeWidth="4.5" />
      <text x="947" y="324" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>
        PAN
      </text>
    </g>

    {/* Interactive Coolers 1 & 2 */}
    <g>
      <rect x="1068" y="246" width="190" height="332" rx="20" fill={s.cooler1Open ? '#E0F7FA' : '#72DDF7'} stroke={INK} strokeWidth="6" />
      <rect x="1080" y="372" width="166" height="12" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      <rect x="1080" y="468" width="166" height="12" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      {!s.cooler1Open && (
        <rect x="1082" y="262" width="162" height="298" rx="12" fill="rgba(255,255,255,0.28)" stroke={INK} strokeWidth="4" />
      )}
    </g>
    <g>
      <rect x="1286" y="246" width="190" height="332" rx="20" fill={s.cooler2Open ? '#E0F7FA' : '#72DDF7'} stroke={INK} strokeWidth="6" />
      <rect x="1298" y="372" width="166" height="12" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      <rect x="1298" y="468" width="166" height="12" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      {!s.cooler2Open && (
        <rect x="1300" y="262" width="162" height="298" rx="12" fill="rgba(255,255,255,0.28)" stroke={INK} strokeWidth="4" />
      )}
    </g>

    {/* Dry Goods Shelf */}
    <g>
      <rect x="1508" y="286" width="180" height="292" rx="16" fill="#FFF3B0" stroke={INK} strokeWidth="5.5" />
      <rect x="1518" y="388" width="160" height="16" rx="6" fill="#FFCA3A" stroke={INK} strokeWidth="4" />
      <rect x="1518" y="476" width="160" height="16" rx="6" fill="#FFCA3A" stroke={INK} strokeWidth="4" />
    </g>

    {/* Checkout Counter, Scanner & Interactive Cash Register */}
    <g>
      {/* Conveyor belt */}
      <rect x="1748" y="462" width="248" height="120" rx="18" fill="#4CC9F0" stroke={INK} strokeWidth="5.5" />
      <rect x="1760" y="446" width="224" height="24" rx="10" fill="#3D405B" stroke={INK} strokeWidth="5" />
      {/* Scanner */}
      <rect x="1816" y="410" width="52" height="40" rx="8" fill={s.scannerFlash ? '#FF595E' : '#E2E8F0'} stroke={INK} strokeWidth="4.5" />
      {s.scannerFlash && (
        <circle cx="1842" cy="402" r="24" fill="#FF595E" opacity="0.35" className="animate-magnet" />
      )}
      {/* Register */}
      <rect x="1882" y="388" width="90" height="62" rx="12" fill="#FFD166" stroke={INK} strokeWidth="5" />
      <rect x="1898" y="358" width="56" height="32" rx="8" fill="#2D232E" stroke={INK} strokeWidth="4" />
      <text x="1926" y="380" textAnchor="middle" fontSize="15" fontWeight="700" fill="#80ED99">
        {s.registerOpen ? '$10' : '---'}
      </text>
      {s.registerOpen && (
        <rect x="1876" y="446" width="102" height="22" rx="6" fill="#80ED99" stroke={INK} strokeWidth="4" />
      )}
      {/* Cashier Stool (seat slot at 1995) */}
      <rect x="1989" y="534" width="12" height="52" rx="5" fill="#3D405B" stroke={INK} strokeWidth="4" />
      <rect x="1965" y="520" width="60" height="20" rx="10" fill="#FF6B6B" stroke={INK} strokeWidth="4.5" />
    </g>

    {/* Flower Shop Corner */}
    <g>
      <rect x="2108" y="485" width="210" height="96" rx="16" fill="#DDA15E" stroke={INK} strokeWidth="5.5" />
      <rect x="2135" y="440" width="56" height="54" rx="10" fill="#A8E6CF" stroke={INK} strokeWidth="4.5" />
      <rect x="2225" y="440" width="56" height="54" rx="10" fill="#FFB3C6" stroke={INK} strokeWidth="4.5" />
      <rect x="2128" y="295" width="168" height="44" rx="16" fill="#FF70A6" stroke={INK} strokeWidth="4.5" />
      <text x="2212" y="324" textAnchor="middle" fontSize="20" fontWeight="700" fill="#FFFFFF">
        FLORES
      </text>
    </g>
  </g>
);

/* =====================================================================
   3. PELUQUERÍA & SPA (Recepción · Lavacabezas · Estilismo · Spa)
   ===================================================================== */
const SalonBackdrop: React.FC<{ s: SceneInteractiveState }> = ({ s }) => (
  <g>
    {/* Pastel Pink Styling Zone + Mint Spa Zone */}
    <rect x="0" y="0" width="1560" height={FLOOR_Y} fill="#FFE5EC" />
    <rect x="1560" y="0" width="840" height={FLOOR_Y} fill="#D8F3DC" />
    {/* Floor */}
    <rect x="0" y={FLOOR_Y} width="1560" height={WORLD_HEIGHT - FLOOR_Y} fill="#FFF5F7" />
    <rect x="1560" y={FLOOR_Y} width="840" height={WORLD_HEIGHT - FLOOR_Y} fill="#E9C46A" />
    <line x1="0" y1={FLOOR_Y} x2={WORLD_WIDTH} y2={FLOOR_Y} stroke={INK} strokeWidth="5" />
    <rect x="1552" y="0" width="16" height={WORLD_HEIGHT} fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />

    {/* Decorative salon arch window */}
    <path d="M 160 340 L 160 180 C 160 105 340 105 340 180 L 340 340 Z" fill="#C2F0FF" stroke={INK} strokeWidth="6" />
    <circle cx="290" cy="195" r="24" fill="#FFFFFF" opacity="0.7" />

    {/* Waiting Sofa (seat slots 205 & 305) */}
    <g>
      <rect x="148" y="446" width="212" height="90" rx="28" fill="#C5A3FF" stroke={INK} strokeWidth="5.5" />
      <rect x="142" y="492" width="224" height="58" rx="18" fill="#D8C2FF" stroke={INK} strokeWidth="5" />
      <rect x="166" y="550" width="14" height="32" rx="5" fill="#7F4F24" stroke={INK} strokeWidth="4" />
      <rect x="330" y="550" width="14" height="32" rx="5" fill="#7F4F24" stroke={INK} strokeWidth="4" />
    </g>

    {/* Towel Cart */}
    <rect x="372" y="458" width="66" height="122" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="4.8" />

    {/* Wash Basin & Reclining Chair (seat slot 590) */}
    <g>
      <rect x="468" y="388" width="90" height="188" rx="18" fill="#A8E6CF" stroke={INK} strokeWidth="5.5" />
      <ellipse cx="526" cy="396" rx="52" ry="22" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      {/* Shower sprayer */}
      <path d="M 484 386 L 484 338 Q 484 318 524 328" fill="none" stroke="#94A3B8" strokeWidth="9" strokeLinecap="round" />
      {s.washWaterOn && (
        <g stroke="#4CC9F0" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="8 8">
          <line x1="518" y1="336" x2="528" y2="394" />
          <line x1="528" y1="336" x2="542" y2="392" />
          <line x1="508" y1="336" x2="514" y2="394" />
        </g>
      )}
      <rect x="546" y="492" width="90" height="58" rx="18" fill="#FF85A1" stroke={INK} strokeWidth="5.5" />
      <rect x="580" y="548" width="22" height="34" fill="#94A3B8" stroke={INK} strokeWidth="4.5" />
    </g>

    {/* Hair Dye Shelf */}
    <rect x="720" y="352" width="142" height="16" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
    <rect x="720" y="440" width="142" height="16" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />

    {/* Styling Station 1 (chair slot 1020) */}
    <StylingStation x={940} chairColor="#FF70A6" />
    {/* Styling Station 2 (chair slot 1320) */}
    <StylingStation x={1240} chairColor="#C5A3FF" />

    {/* Right Dye Shelf */}
    <rect x="1392" y="352" width="140" height="16" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
    <rect x="1392" y="440" width="140" height="16" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />

    {/* Radio on Spa Counter */}
    <g>
      <rect x="1576" y="448" width="120" height="128" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <rect x="1532" y="388" width="84" height="58" rx="14" fill={s.radioPlaying ? '#FFB703' : '#94A3B8'} stroke={INK} strokeWidth="4.8" />
      <circle cx="1556" cy="418" r="14" fill={INK} />
      <circle cx="1592" cy="418" r="14" fill={INK} />
      {s.radioPlaying && (
        <text x="1584" y="370" fontSize="28" fill="#FF4D8D" stroke={INK} strokeWidth="3" paintOrder="stroke fill" className="animate-heart">
          ♪
        </text>
      )}
    </g>

    {/* Spa Candles (interactive) */}
    <g>
      <rect x="1690" y="410" width="22" height="44" rx="5" fill="#FFF3B0" stroke={INK} strokeWidth="4" />
      <rect x="1720" y="396" width="22" height="58" rx="5" fill="#FFB3C6" stroke={INK} strokeWidth="4" />
      {s.candlesOn && (
        <>
          <ellipse cx="1701" cy="396" rx="7" ry="12" fill="#FF9F1C" stroke={INK} strokeWidth="2.5" />
          <ellipse cx="1731" cy="382" rx="7" ry="12" fill="#FF9F1C" stroke={INK} strokeWidth="2.5" />
          <circle cx="1716" cy="392" r="46" fill="#FFE66D" opacity="0.22" />
        </>
      )}
    </g>

    {/* Spa Massage Bed (sleep slot at 1790) */}
    <g>
      <rect x="1696" y="486" width="188" height="44" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="5.5" />
      <rect x="1706" y="468" width="52" height="24" rx="10" fill="#A8E6CF" stroke={INK} strokeWidth="4.2" />
      <rect x="1716" y="530" width="16" height="52" rx="6" fill="#7F4F24" stroke={INK} strokeWidth="4.5" />
      <rect x="1848" y="530" width="16" height="52" rx="6" fill="#7F4F24" stroke={INK} strokeWidth="4.5" />
    </g>

    {/* Tea table */}
    <rect x="1912" y="454" width="96" height="122" rx="16" fill="#DDA15E" stroke={INK} strokeWidth="5" />

    {/* Wooden Spa Hot Tub (seat slot at 2165) */}
    <g>
      <rect x="2028" y="452" width="276" height="128" rx="34" fill="#B07D62" stroke={INK} strokeWidth="6" />
      <rect x="2028" y="492" width="276" height="14" fill="#7F4F24" stroke={INK} strokeWidth="3.5" />
      <ellipse cx="2166" cy="456" rx="126" ry="26" fill="#72DDF7" stroke={INK} strokeWidth="5.5" />
      {s.spaSteamOn && (
        <g stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.85">
          <path d="M 2110 426 Q 2100 400 2114 378" fill="none" className="animate-steam" />
          <path d="M 2170 420 Q 2182 392 2166 368" fill="none" className="animate-steam" />
          <path d="M 2228 428 Q 2218 402 2232 378" fill="none" className="animate-steam" />
        </g>
      )}
    </g>
  </g>
);

const StylingStation: React.FC<{ x: number; chairColor: string }> = ({ x, chairColor }) => (
  <g>
    {/* Lit vanity mirror */}
    <rect x={x} y="196" width="160" height="220" rx="28" fill="#FFE066" stroke={INK} strokeWidth="5.5" />
    <rect x={x + 14} y="210" width="132" height="192" rx="20" fill="#D4F5FF" stroke={INK} strokeWidth="4.5" />
    <line x1={x + 36} y1="242" x2={x + 96} y2="338" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
    {/* Vanity bulbs */}
    {[228, 286, 344].map((by) => (
      <React.Fragment key={by}>
        <circle cx={x + 7} cy={by} r="6.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
        <circle cx={x + 153} cy={by} r="6.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
      </React.Fragment>
    ))}
    {/* Counter */}
    <rect x={x - 66} y="446" width="292" height="22" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
    {/* Swivel Chair */}
    <rect x={x + 36} y="458" width="88" height="72" rx="22" fill={chairColor} stroke={INK} strokeWidth="5.5" />
    <rect x={x + 28} y="502" width="104" height="32" rx="14" fill={chairColor} stroke={INK} strokeWidth="5.5" />
    <rect x={x + 71} y="534" width="18" height="40" fill="#94A3B8" stroke={INK} strokeWidth="4.5" />
    <ellipse cx={x + 80} cy="576" rx="44" ry="10" fill="#CBD5E1" stroke={INK} strokeWidth="4.5" />
  </g>
);

/* =====================================================================
   4. PARQUE DE COMIDAS (Food Truck · Kioskos · Picnic · Escenario)
   ===================================================================== */
const FoodParkBackdrop: React.FC<{ s: SceneInteractiveState }> = ({ s }) => (
  <g>
    {/* Bright cheerful cartoon sky */}
    <rect x="0" y="0" width={WORLD_WIDTH} height="430" fill="#7AD8FF" />
    {/* Happy smiling cartoon sun! */}
    <g transform="translate(1320, 108)">
      <circle cx="0" cy="0" r="68" fill="#FFE66D" opacity="0.36" />
      <circle cx="0" cy="0" r="46" fill="#FFD60A" stroke={INK} strokeWidth="5" />
      <circle cx="-13" cy="-6" r="5" fill={INK} />
      <circle cx="13" cy="-6" r="5" fill={INK} />
      <circle cx="-22" cy="5" r="7" fill="#FF85A1" opacity="0.65" />
      <circle cx="22" cy="5" r="7" fill="#FF85A1" opacity="0.65" />
      <path d="M -12 8 Q 0 22 12 8" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    </g>
    {/* Pastel Cartoon Rainbow over the park */}
    <g fill="none" strokeWidth="16" strokeLinecap="round" opacity="0.88">
      <path d="M 420 420 A 260 220 0 0 1 940 420" stroke="#FF5D8F" />
      <path d="M 436 420 A 244 204 0 0 1 924 420" stroke="#FFD60A" />
      <path d="M 452 420 A 228 188 0 0 1 908 420" stroke="#06D6A0" />
      <path d="M 468 420 A 212 172 0 0 1 892 420" stroke="#4CC9F0" />
      <path d="M 484 420 A 196 156 0 0 1 876 420" stroke="#C5A3FF" />
    </g>
    {/* Fluffy kawaii clouds */}
    <g fill="#FFFFFF" stroke={INK} strokeWidth="4.5">
      <path d="M 190 120 C 190 92 225 82 246 92 C 260 66 305 66 318 94 C 344 88 360 110 348 128 L 200 128 Z" />
      <path d="M 980 105 C 980 77 1015 67 1036 77 C 1050 51 1095 51 1108 79 C 1134 73 1150 95 1138 113 L 990 113 Z" />
      <path d="M 1640 122 C 1640 94 1675 84 1696 94 C 1710 68 1755 68 1768 96 C 1794 90 1810 112 1798 130 L 1650 130 Z" />
    </g>
    {/* Soft rolling hills */}
    <ellipse cx="420" cy="445" rx="520" ry="120" fill="#9BF07F" stroke={INK} strokeWidth="5" />
    <ellipse cx="1450" cy="455" rx="640" ry="135" fill="#7CE068" stroke={INK} strokeWidth="5" />
    <ellipse cx="2250" cy="440" rx="420" ry="120" fill="#9BF07F" stroke={INK} strokeWidth="5" />
    {/* Park grass ground */}
    <rect x="0" y="470" width={WORLD_WIDTH} height={WORLD_HEIGHT - 470} fill="#6ED15C" />
    {/* Cute little park daisies */}
    {[80, 520, 725, 1170, 1410, 1730, 2350].map((fx, i) => (
      <g key={fx} transform={`translate(${fx}, ${492 + (i % 2) * 18})`}>
        <circle cx="-6" cy="0" r="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <circle cx="6" cy="0" r="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <circle cx="0" cy="-6" r="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <circle cx="0" cy="6" r="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <circle cx="0" cy="0" r="5" fill="#FFD60A" stroke={INK} strokeWidth="2" />
      </g>
    ))}
    {/* Warm festival cobblestone promenade */}
    <rect x="0" y={FLOOR_Y - 30} width={WORLD_WIDTH} height={WORLD_HEIGHT - (FLOOR_Y - 30)} fill="#FFF1C9" stroke={INK} strokeWidth="5" />

    {/* Playful triangular bunting flags & glowing bulbs across the whole park! */}
    <path
      d="M 0 185 Q 400 245 800 185 Q 1200 245 1600 185 Q 2000 245 2400 185"
      fill="none"
      stroke={INK}
      strokeWidth="4"
    />
    {Array.from({ length: 19 }).map((_, i) => {
      const lx = i * 130 + 30;
      const ly = 200 + Math.sin(i * 0.9) * 18;
      const colors = ['#FFD60A', '#FF5D8F', '#00F5D4', '#C5A3FF', '#4CC9F0'];
      const c = colors[i % colors.length];
      return (
        <g key={i}>
          <polygon points={`${lx - 18},${ly} ${lx + 18},${ly} ${lx},${ly + 28}`} fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx={lx + 65} cy={ly + 6} r="8" fill="#FFF3B0" stroke={INK} strokeWidth="2.8" />
        </g>
      );
    })}

    {/* Floating party balloons tied to food truck */}
    <g transform="translate(88, 280)" className="animate-balloon">
      <line x1="0" y1="0" x2="-12" y2="-85" stroke={INK} strokeWidth="3" />
      <line x1="0" y1="0" x2="18" y2="-102" stroke={INK} strokeWidth="3" />
      <ellipse cx="-14" cy="-98" rx="18" ry="22" fill="#FF5D8F" stroke={INK} strokeWidth="4" />
      <ellipse cx="20" cy="-115" rx="18" ry="22" fill="#00F5D4" stroke={INK} strokeWidth="4" />
    </g>

    {/* === Burger Food Truck (BACK layer: open interior window so vendors stand INSIDE!) === */}
    <g transform="translate(92, 260)">
      {/* Upper truck roof & side pillars framing the wide serving window */}
      <rect x="0" y="38" width="380" height="190" rx="36" fill="#FFD60A" stroke={INK} strokeWidth="6" />
      {/* Cozy warm truck interior wall visible behind the chef */}
      <rect x="44" y="64" width="292" height="130" rx="18" fill="#2D232E" stroke={INK} strokeWidth="5" />
      <rect x="52" y="72" width="276" height="114" rx="14" fill="#FFF8DC" />
      {/* Subtle kitchen wall tiles & menu board inside the truck */}
      <line x1="52" y1="112" x2="328" y2="112" stroke="#F5E4B8" strokeWidth="3" />
      <line x1="52" y1="148" x2="328" y2="148" stroke="#F5E4B8" strokeWidth="3" />
      <rect x="272" y="80" width="46" height="32" rx="6" fill="#2D232E" stroke="#FFD60A" strokeWidth="2.5" />
      <line x1="280" y1="90" x2="310" y2="90" stroke="#80ED99" strokeWidth="3" strokeLinecap="round" />
      <line x1="280" y1="100" x2="304" y2="100" stroke="#FFE066" strokeWidth="3" strokeLinecap="round" />
      {/* Giant smiling rooftop burger sign! */}
      <g transform="translate(190, 24)">
        <rect x="-58" y="6" width="116" height="18" rx="9" fill="#F4A261" stroke={INK} strokeWidth="5" />
        <rect x="-62" y="-6" width="124" height="15" rx="7" fill="#7F4F24" stroke={INK} strokeWidth="4.5" />
        <path d="M -58 -6 C -58 -52 58 -52 58 -6 Z" fill="#F4A261" stroke={INK} strokeWidth="5" />
        <circle cx="-18" cy="-26" r="4.5" fill={INK} />
        <circle cx="18" cy="-26" r="4.5" fill={INK} />
        <path d="M -10 -18 Q 0 -10 10 -18" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </g>

    {/* Picnic Table 1 (seat slots 515 & 665) */}
    <PicnicTable x={590} umbrellaColor="#FF5D8F" />

    {/* === Pizza & Ice Cream Kiosk (BACK layer: open interior behind vendors!) === */}
    <g>
      <rect x="752" y="346" width="210" height="232" rx="22" fill="#FFF1D6" stroke={INK} strokeWidth="5.5" />
      <rect x="770" y="356" width="174" height="92" rx="14" fill="#FFFDF7" stroke="#F5E1BA" strokeWidth="3" />
      <path d="M 738 346 L 976 346 L 964 292 L 750 292 Z" fill="#FF5D8F" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <text x="857" y="328" textAnchor="middle" fontSize="23" fontWeight="900" fill="#FFFFFF">
        PIZZA
      </text>
      {/* Cute giant pizza slice emblem */}
      <polygon points="857,246 822,292 892,292" fill="#FFD60A" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      <circle cx="850" cy="276" r="5" fill="#FF595E" />
      <circle cx="866" cy="282" r="5" fill="#FF595E" />

      <rect x="976" y="346" width="170" height="232" rx="22" fill="#FFD9E6" stroke={INK} strokeWidth="5.5" />
      <rect x="990" y="356" width="142" height="92" rx="14" fill="#FFF5F8" stroke="#FFC2D4" strokeWidth="3" />
      <path d="M 964 346 L 1158 346 L 1146 292 L 976 292 Z" fill="#00F5D4" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <text x="1061" y="328" textAnchor="middle" fontSize="22" fontWeight="900" fill={INK}>
        HELADO
      </text>
      {/* Giant rooftop ice cream cone */}
      <polygon points="1044,292 1078,292 1061,326" fill="#F4A261" stroke={INK} strokeWidth="4" transform="translate(0, -40)" />
      <circle cx="1061" cy="242" r="22" fill="#FF85A1" stroke={INK} strokeWidth="4.5" />
      <circle cx="1053" cy="236" r="4" fill="#FFFFFF" opacity="0.8" />
      <circle cx="1061" cy="218" r="7" fill="#FF595E" stroke={INK} strokeWidth="3" />
    </g>

    {/* Picnic Table 2 (seat slots 1190 & 1340) */}
    <PicnicTable x={1265} umbrellaColor="#00BBF9" />

    {/* Big Park Tree & Checkered Picnic Blanket (seat slots 1545 & 1640) */}
    <g>
      <rect x="1572" y="250" width="46" height="295" rx="16" fill="#9E6B43" stroke={INK} strokeWidth="5.5" />
      <circle cx="1535" cy="240" r="68" fill="#06D6A0" stroke={INK} strokeWidth="5.5" />
      <circle cx="1655" cy="240" r="68" fill="#4ADE80" stroke={INK} strokeWidth="5.5" />
      <circle cx="1595" cy="185" r="78" fill="#70D678" stroke={INK} strokeWidth="5.5" />
      <circle cx="1548" cy="212" r="10" fill="#FF5D8F" stroke={INK} strokeWidth="3" />
      <circle cx="1638" cy="195" r="10" fill="#FFD60A" stroke={INK} strokeWidth="3" />
      {/* Checkered picnic blanket */}
      <polygon points="1465,625 1720,625 1685,548 1500,548" fill="#FF70A6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <polygon points="1540,625 1645,625 1628,548 1558,548" fill="#FFFFFF" opacity="0.55" />
    </g>

    {/* === Music Festival Stage === */}
    <g>
      {/* Back backdrop wall */}
      <rect x="1786" y="196" width="520" height="330" rx="22" fill="#3A0CA3" stroke={INK} strokeWidth="6" />
      {/* Truss lights bar */}
      <rect x="1776" y="176" width="540" height="28" rx="10" fill="#2D232E" stroke={INK} strokeWidth="5" />
      {s.stageLightsOn && (
        <g opacity="0.26">
          <polygon points="1860,204 1900,204 1995,526 1776,526" fill="#FF70A6" />
          <polygon points="2030,204 2070,204 2165,526 1946,526" fill="#FFE066" />
          <polygon points="2200,204 2240,204 2306,526 2116,526" fill="#4CC9F0" />
        </g>
      )}
      {[1860, 2050, 2220].map((lx, i) => (
        <circle
          key={lx}
          cx={lx}
          cy="198"
          r="14"
          fill={s.stageLightsOn ? ['#FF70A6', '#FFE066', '#4CC9F0'][i] : '#64748B'}
          stroke={INK}
          strokeWidth="4"
        />
      ))}
      {/* Stage floor platform */}
      <rect x="1768" y="516" width="556" height="72" rx="14" fill="#F72585" stroke={INK} strokeWidth="6" />
      <rect x="1768" y="516" width="556" height="20" rx="8" fill="#FFB703" stroke={INK} strokeWidth="4.5" />
    </g>
  </g>
);

/**
 * Foreground layer rendered IN FRONT of characters standing behind the
 * Food Truck counter, Pizza/Helado kiosk counters, and Music Stage instruments!
 */
export const FoodParkForeground: React.FC = () => (
  <svg
    width={FOODPARK_WORLD_WIDTH}
    height={WORLD_HEIGHT}
    viewBox={`0 0 ${FOODPARK_WORLD_WIDTH} ${WORLD_HEIGHT}`}
    className="pointer-events-none block select-none"
  >
    {/* === Burger Food Truck FRONT wall, striped awning, counter ledge & wheels === */}
    <g transform="translate(92, 260)">
      {/* Side pillars to frame the chef inside */}
      <path
        d="M 0 182 L 44 182 L 44 74 C 44 66 48 64 56 64 L 324 64 C 332 64 336 66 336 74 L 336 182 L 380 182 L 380 262 C 380 282 364 298 344 298 L 36 298 C 16 298 0 282 0 262 Z"
        fill="#FFD60A"
        stroke={INK}
        strokeWidth="6"
        strokeLinejoin="round"
        fillRule="evenodd"
      />
      {/* Striped candy awning tucked higher so vendor faces stay 100% visible */}
      <path d="M 28 54 L 352 54 L 340 84 L 40 84 Z" fill="#FF5D8F" stroke={INK} strokeWidth="5" />
      {[84, 152, 220, 288].map((ax) => (
        <rect key={ax} x={ax} y="56" width="34" height="26" fill="#FFFFFF" />
      ))}
      <path d="M 28 54 L 352 54 L 340 84 L 40 84 Z" fill="none" stroke={INK} strokeWidth="5" />
      {/* Serving Counter Ledge */}
      <rect x="28" y="182" width="324" height="22" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      {/* Fun food truck stripe & headlight */}
      <rect x="14" y="232" width="352" height="14" rx="7" fill="#FF5D8F" opacity="0.9" />
      <circle cx="348" cy="248" r="14" fill="#FFF3B0" stroke={INK} strokeWidth="4" />
      {/* Wheels */}
      <circle cx="88" cy="306" r="32" fill="#3D405B" stroke={INK} strokeWidth="6" />
      <circle cx="88" cy="306" r="14" fill="#00F5D4" stroke={INK} strokeWidth="4" />
      <circle cx="294" cy="306" r="32" fill="#3D405B" stroke={INK} strokeWidth="6" />
      <circle cx="294" cy="306" r="14" fill="#00F5D4" stroke={INK} strokeWidth="4" />
    </g>

    {/* === Pizza & Helado Kiosk FRONT Counters (so vendors stand behind!) === */}
    <g>
      <rect x="752" y="448" width="210" height="130" rx="18" fill="#FFFDF7" stroke={INK} strokeWidth="5.5" />
      <rect x="768" y="442" width="178" height="20" rx="8" fill="#FFD60A" stroke={INK} strokeWidth="4.5" />
      <rect x="782" y="486" width="150" height="58" rx="12" fill="#FF5D8F" opacity="0.22" />
      <text x="857" y="526" textAnchor="middle" fontSize="22" fontWeight="900" fill="#FF5D8F">
        PIZZA
      </text>

      <rect x="976" y="448" width="170" height="130" rx="18" fill="#FFE5EC" stroke={INK} strokeWidth="5.5" />
      <rect x="988" y="442" width="146" height="20" rx="8" fill="#FF85A1" stroke={INK} strokeWidth="4.5" />
      <rect x="996" y="486" width="130" height="58" rx="12" fill="#00F5D4" opacity="0.28" />
      <text x="1061" y="526" textAnchor="middle" fontSize="20" fontWeight="900" fill={INK}>
        HELADO
      </text>
    </g>

    {/* === Music Stage Instruments (in FRONT of musicians standing on stage!) === */}
    {/* Guitar on stand */}
    <g transform="translate(1845, 456)">
      <line x1="0" y1="26" x2="0" y2="64" stroke={INK} strokeWidth="5" />
      <ellipse cx="0" cy="4" rx="22" ry="26" fill="#4CC9F0" stroke={INK} strokeWidth="4.5" />
      <circle cx="0" cy="4" r="7" fill="#1E1B4B" stroke={INK} strokeWidth="3" />
      <rect x="-5" y="-54" width="10" height="38" rx="4" fill="#FFE066" stroke={INK} strokeWidth="3.5" />
    </g>

    {/* Playable Piano / Keyboard */}
    <g transform="translate(1920, 428)">
      <rect x="14" y="50" width="10" height="44" fill={INK} />
      <rect x="116" y="50" width="10" height="44" fill={INK} />
      <rect x="0" y="0" width="140" height="56" rx="10" fill="#FF595E" stroke={INK} strokeWidth="5" />
      <rect x="10" y="16" width="120" height="30" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      {[28, 46, 78, 96, 114].map((kx) => (
        <rect key={kx} x={kx} y="16" width="9" height="18" rx="2" fill={INK} />
      ))}
    </g>

    {/* Playable Drum Kit */}
    <g transform="translate(2100, 398)">
      <line x1="20" y1="-16" x2="20" y2="118" stroke={INK} strokeWidth="5" />
      <ellipse cx="20" cy="-16" rx="36" ry="9" fill="#FFE066" stroke={INK} strokeWidth="4.5" />
      <circle cx="88" cy="76" r="46" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
      <circle cx="88" cy="76" r="32" fill="#4CC9F0" stroke={INK} strokeWidth="4.5" />
      <path d="M 88 54 L 94 69 L 110 70 L 97 80 L 101 96 L 88 86 L 75 96 L 79 80 L 66 70 L 82 69 Z" fill="#FFE066" stroke={INK} strokeWidth="3" />
      <rect x="44" y="18" width="38" height="28" rx="8" fill="#FF595E" stroke={INK} strokeWidth="4.5" />
      <rect x="94" y="18" width="38" height="28" rx="8" fill="#FF595E" stroke={INK} strokeWidth="4.5" />
    </g>
  </svg>
);

const PicnicTable: React.FC<{ x: number; umbrellaColor: string }> = ({ x, umbrellaColor }) => (
  <g transform={`translate(${x}, 470)`}>
    {/* Umbrella */}
    <line x1="0" y1="-155" x2="0" y2="105" stroke="#7F4F24" strokeWidth="9" strokeLinecap="round" />
    <path d="M -98 -105 C -92 -175 92 -175 98 -105 Z" fill={umbrellaColor} stroke={INK} strokeWidth="5.5" />
    <path d="M -36 -105 C -32 -165 32 -165 36 -105 Z" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
    {/* Table top */}
    <rect x="-66" y="0" width="132" height="18" rx="8" fill="#DDA15E" stroke={INK} strokeWidth="5" />
    {/* Benches */}
    <rect x="-98" y="48" width="52" height="16" rx="7" fill="#C99768" stroke={INK} strokeWidth="4.5" />
    <rect x="46" y="48" width="52" height="16" rx="7" fill="#C99768" stroke={INK} strokeWidth="4.5" />
    <line x1="-42" y1="18" x2="-74" y2="110" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <line x1="42" y1="18" x2="74" y2="110" stroke={INK} strokeWidth="6" strokeLinecap="round" />
  </g>
);
