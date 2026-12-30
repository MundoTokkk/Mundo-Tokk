import React from 'react';
import { CharacterState, INK, PropKind } from '../game/types';

export type FacePaintStyle = 'neon-stars' | 'rainbow' | 'kitty' | 'lightning' | 'hearts';

interface CharacterSvgProps {
  character: CharacterState;
  size?: number;
  highlightHand?: 'left' | 'right' | null;
  mouthAnticipate?: boolean;
  compact?: boolean;
  wornBodyKind?: PropKind | null;
  wornFeetKind?: PropKind | null;
  wornHeadKind?: PropKind | null;
  wornGlassesKind?: PropKind | null;
  facePaint?: FacePaintStyle | null;
}

export const CharacterSvg: React.FC<CharacterSvgProps> = ({
  character,
  size = 1,
  highlightHand = null,
  mouthAnticipate = false,
  compact = false,
  wornBodyKind = null,
  wornFeetKind = null,
  wornHeadKind = null,
  wornGlassesKind = null,
  facePaint = null,
}) => {
  const {
    archetype,
    skinColor,
    hairColor,
    outfitColor,
    accentColor,
    emotion,
    pose,
    isMouthOpen,
    isChewing,
    isPet,
    isBaby,
  } = character;

  const mouthOpen = isMouthOpen || mouthAnticipate;
  const effectiveEmotion = isChewing ? 'happy' : mouthAnticipate ? 'surprised' : emotion;
  const isSeated = pose === 'sit' || pose === 'toilet';
  const isSleeping = pose === 'sleep' && !compact;

  // Render user-uploaded PNG character!
  if (character.customImageUrl) {
    const bodyShiftY = isSeated ? 22 : 0;
    return (
      <svg
        width={126 * size}
        height={226 * size}
        viewBox="-63 -218 126 226"
        overflow="visible"
        className="pointer-events-none"
      >
        <g transform={isSleeping ? 'translate(0, -42) rotate(-90)' : undefined}>
          <g transform={`translate(0, ${bodyShiftY})`}>
            <image
              href={character.customImageUrl}
              x="-58"
              y="-208"
              width="116"
              height="208"
              preserveAspectRatio="xMidYMax meet"
            />
            {character.messyHair && renderMessyHair(hairColor)}
            {facePaint && renderFacePaint(facePaint, -158)}
            {highlightHand === 'left' && (
              <circle
                cx="-40"
                cy="-86"
                r="18"
                fill="rgba(255, 224, 102, 0.45)"
                stroke="#FFB703"
                strokeWidth="4"
                className="animate-magnet"
              />
            )}
            {highlightHand === 'right' && (
              <circle
                cx="40"
                cy="-86"
                r="18"
                fill="rgba(255, 224, 102, 0.45)"
                stroke="#FFB703"
                strokeWidth="4"
                className="animate-magnet"
              />
            )}
          </g>
        </g>
        {(emotion === 'sleepy' || isSleeping) && !compact && (
          <g className="animate-zzz" transform={`translate(22, ${isSleeping ? -75 : -190})`}>
            <text
              x="0"
              y="0"
              fontSize="24"
              fontWeight="700"
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth="4"
              paintOrder="stroke fill"
            >
              Z
            </text>
          </g>
        )}
        {emotion === 'love' && !compact && !mouthAnticipate && (
          <g className="animate-heart" transform="translate(26, -206)">
            <path
              d="M 0 8 C -10 0 -14 -9 -6 -12 C -2 -14 0 -9 0 -9 C 0 -9 2 -14 6 -12 C 14 -9 10 0 0 8 Z"
              fill="#FF3B6B"
              stroke={INK}
              strokeWidth="3.2"
            />
          </g>
        )}
        {mouthAnticipate && !compact && (
          <g transform="translate(0, -198)">
            <path
              d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z"
              fill="#FFE066"
              stroke={INK}
              strokeWidth="2.5"
            />
          </g>
        )}
      </svg>
    );
  }

  // Render custom user-created Toca character!
  if (character.custom) {
    return (
      <CustomCharacterSvg
        character={character}
        size={size}
        highlightHand={highlightHand}
        mouthAnticipate={mouthAnticipate}
        compact={compact}
        wornBodyKind={wornBodyKind}
        wornFeetKind={wornFeetKind}
        wornHeadKind={wornHeadKind}
        wornGlassesKind={wornGlassesKind}
        facePaint={facePaint}
      />
    );
  }

  // Render adorable Shiba/Corgi dog pet!
  if (isPet) {
    return (
      <svg
        width={110 * size}
        height={100 * size}
        viewBox="-55 -95 110 100"
        overflow="visible"
        className="pointer-events-none"
      >
        <g transform={isSleeping ? 'translate(0, 14) scale(1.06, 0.84)' : undefined}>
          {/* Tail (curled tall tail for cat, wagging stubby tail for dog!) */}
          {archetype === 'pet-cat' ? (
            <path
              d="M -28 -30 Q -50 -36 -46 -64 Q -43 -76 -34 -72"
              fill="none"
              stroke={INK}
              strokeWidth="13"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M -32 -34 Q -48 -46 -40 -60 Q -32 -52 -24 -40 Z"
              fill={skinColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {archetype === 'pet-cat' && (
            <path
              d="M -28 -30 Q -50 -36 -46 -64 Q -43 -76 -34 -72"
              fill="none"
              stroke={skinColor}
              strokeWidth="6.5"
              strokeLinecap="round"
            />
          )}
          {/* Back legs */}
          <rect
            x="-28"
            y={isSeated ? -18 : -22}
            width="16"
            height={isSeated ? 16 : 22}
            rx="8"
            fill={skinColor}
            stroke={INK}
            strokeWidth="4.5"
          />
          {/* Body */}
          <ellipse cx="-2" cy="-30" rx="32" ry="20" fill={skinColor} stroke={INK} strokeWidth="4.5" />
          {/* Fluffy white belly */}
          <ellipse cx="4" cy="-24" rx="22" ry="11" fill={hairColor} />
          {/* Front legs */}
          <rect
            x="10"
            y={isSeated ? -16 : -22}
            width="15"
            height={isSeated ? 16 : 22}
            rx="7.5"
            fill={hairColor}
            stroke={INK}
            strokeWidth="4.5"
          />
          {/* Collar */}
          <rect x="6" y="-45" width="22" height="9" rx="4.5" fill={outfitColor} stroke={INK} strokeWidth="3.5" />
          <circle cx="24" cy="-36" r="5" fill={accentColor} stroke={INK} strokeWidth="3" />
          {/* Head */}
          <g transform="translate(18, -60)">
            {/* Ears */}
            <path d="M -20 -12 L -25 -34 L -4 -22 Z" fill={skinColor} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M -18 -14 L -20 -26 L -9 -19 Z" fill="#FF9AA2" />
            <path d="M 8 -20 L 22 -36 L 22 -10 Z" fill={skinColor} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M 11 -18 L 18 -27 L 19 -14 Z" fill="#FF9AA2" />
            {/* Face circle */}
            <ellipse cx="0" cy="0" rx="27" ry="23" fill={skinColor} stroke={INK} strokeWidth="4.5" />
            {/* White cheeks & snout */}
            <ellipse cx="4" cy="9" rx="19" ry="12" fill={hairColor} />
            {/* Blush */}
            <ellipse cx="-14" cy="5" rx="5.5" ry="3.2" fill="#FF8FA3" opacity="0.7" />
            <ellipse cx="20" cy="5" rx="5" ry="3" fill="#FF8FA3" opacity="0.7" />
            {/* Eyes */}
            {effectiveEmotion === 'sleepy' || isSleeping ? (
              <>
                <path d="M -12 -3 Q -7 2 -2 -3" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
                <path d="M 8 -3 Q 13 2 18 -3" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
              </>
            ) : effectiveEmotion === 'love' ? (
              <>
                <path d="M -7 2 C -12 -3 -14 -9 -9 -10 C -6 -10 -7 -6 -7 -6 C -7 -6 -6 -10 -3 -10 C 2 -9 -2 -3 -7 2 Z" fill="#FF3B6B" stroke={INK} strokeWidth="2" />
                <path d="M 13 2 C 8 -3 6 -9 11 -10 C 14 -10 13 -6 13 -6 C 13 -6 14 -10 17 -10 C 22 -9 18 -3 13 2 Z" fill="#FF3B6B" stroke={INK} strokeWidth="2" />
              </>
            ) : (
              <>
                <circle cx="-7" cy="-4" r={effectiveEmotion === 'surprised' ? 5 : 4.2} fill={INK} />
                <circle cx="-8.5" cy="-5.5" r="1.6" fill="#FFFFFF" />
                <circle cx="13" cy="-4" r={effectiveEmotion === 'surprised' ? 5 : 4.2} fill={INK} />
                <circle cx="11.5" cy="-5.5" r="1.6" fill="#FFFFFF" />
              </>
            )}
            {effectiveEmotion === 'angry' && (
              <>
                <line x1="-14" y1="-12" x2="-3" y2="-8" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
                <line x1="20" y1="-12" x2="9" y2="-8" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
              </>
            )}
            {/* Nose */}
            {archetype === 'pet-cat' ? (
              <g>
                <polygon points="0,2 8,2 4,7" fill="#FF5D8F" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
                {/* Cute cat whiskers */}
                <line x1="-10" y1="5" x2="-28" y2="2" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
                <line x1="-10" y1="9" x2="-27" y2="11" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
                <line x1="18" y1="5" x2="35" y2="2" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
                <line x1="18" y1="9" x2="34" y2="11" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
              </g>
            ) : (
              <ellipse cx="4" cy="4" rx="5.5" ry="4" fill={INK} />
            )}
            {/* Mouth */}
            {mouthOpen ? (
              <ellipse cx="4" cy="14" rx="7" ry="6.5" fill="#7D2337" stroke={INK} strokeWidth="3" />
            ) : effectiveEmotion === 'angry' ? (
              <path d="M -3 15 Q 4 10 11 15" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
            ) : (
              <path d="M -2 11 Q 2 16 4 11 Q 6 16 10 11" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            )}
          </g>
        </g>
        {/* Magnet ring near dog snout/paw */}
        {highlightHand && (
          <circle
            cx={highlightHand === 'right' ? 34 : -24}
            cy={highlightHand === 'right' ? -42 : -32}
            r="14"
            fill="rgba(255, 224, 102, 0.45)"
            stroke="#FFB703"
            strokeWidth="3.5"
            className="animate-magnet"
          />
        )}
      </svg>
    );
  }

  // Render adorable Baby Leo!
  if (isBaby) {
    return (
      <svg
        width={110 * size}
        height={138 * size}
        viewBox="-55 -132 110 138"
        overflow="visible"
        className="pointer-events-none"
      >
        <g transform={isSleeping ? 'rotate(-88, 0, -45) translate(8, 0)' : isSeated ? 'translate(0, 12)' : undefined}>
          {/* Little feet */}
          <ellipse cx="-14" cy="-6" rx="11" ry="8" fill={wornFeetKind === 'sneakers' ? '#00F5D4' : accentColor} stroke={INK} strokeWidth="4.2" />
          <ellipse cx="14" cy="-6" rx="11" ry="8" fill={wornFeetKind === 'sneakers' ? '#00F5D4' : accentColor} stroke={INK} strokeWidth="4.2" />
          {/* Chubby onesie body (adapts to worn clothing!) */}
          <rect
            x="-26"
            y="-66"
            width="52"
            height="58"
            rx="26"
            fill={
              wornBodyKind === 'hoodie'
                ? '#FF85A1'
                : wornBodyKind === 'overalls'
                ? '#06D6A0'
                : wornBodyKind === 'rainbowshirt'
                ? '#FFD60A'
                : outfitColor
            }
            stroke={INK}
            strokeWidth="4.5"
          />
          {wornBodyKind === 'rainbowshirt' && (
            <>
              <rect x="-22" y="-56" width="44" height="9" rx="4" fill="#FF70A6" />
              <rect x="-24" y="-44" width="48" height="9" rx="4" fill="#06D6A0" />
              <rect x="-22" y="-32" width="44" height="9" rx="4" fill="#4CC9F0" />
            </>
          )}
          {!wornBodyKind && <circle cx="0" cy="-38" r="9" fill="#FFFFFF" opacity="0.55" />}
          {/* Arms */}
          <path
            d="M -24 -52 Q -38 -48 -35 -34"
            fill="none"
            stroke={
              wornBodyKind === 'hoodie'
                ? '#FF85A1'
                : wornBodyKind === 'rainbowshirt'
                ? '#FF70A6'
                : wornBodyKind === 'overalls'
                ? '#FFFFFF'
                : outfitColor
            }
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path d="M -24 -52 Q -38 -48 -35 -34" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity="0.2" />
          <circle cx="-35" cy="-34" r="9" fill={skinColor} stroke={INK} strokeWidth="4" />
          <path
            d="M 24 -52 Q 38 -48 35 -34"
            fill="none"
            stroke={
              wornBodyKind === 'hoodie'
                ? '#FF85A1'
                : wornBodyKind === 'rainbowshirt'
                ? '#FF70A6'
                : wornBodyKind === 'overalls'
                ? '#FFFFFF'
                : outfitColor
            }
            strokeWidth="14"
            strokeLinecap="round"
          />
          <circle cx="35" cy="-34" r="9" fill={skinColor} stroke={INK} strokeWidth="4" />
          {/* Big baby head */}
          <circle cx="0" cy="-94" r="34" fill={skinColor} stroke={INK} strokeWidth="4.5" />
          {/* Cute hair curl */}
          <path
            d="M -6 -126 Q 4 -142 14 -128 Q 6 -120 0 -124"
            fill={hairColor}
            stroke={INK}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-18" cy="-86" r="6" fill="#FF8FA3" opacity="0.65" />
          <circle cx="18" cy="-86" r="6" fill="#FF8FA3" opacity="0.65" />
          {/* Eyes */}
          {renderEyes(effectiveEmotion, -95, 13, isSleeping)}
          {facePaint && renderFacePaint(facePaint, -95)}
          {/* Snug baby glasses when worn */}
          {wornGlassesKind && (
            <g transform="translate(0, 62)">
              {renderWornGlassesProp(wornGlassesKind)}
            </g>
          )}
          {/* Mouth or Pacifier */}
          {mouthOpen ? (
            <ellipse cx="0" cy="-78" rx="9" ry="8" fill="#7D2337" stroke={INK} strokeWidth="3.5" />
          ) : effectiveEmotion === 'angry' ? (
            <path d="M -8 -75 Q 0 -82 8 -75" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          ) : effectiveEmotion === 'surprised' ? (
            <circle cx="0" cy="-78" r="5" fill="#7D2337" stroke={INK} strokeWidth="3" />
          ) : (
            <g>
              <circle cx="0" cy="-79" r="7.5" fill={accentColor} stroke={INK} strokeWidth="3.2" />
              <circle cx="0" cy="-79" r="3" fill="#FF6B6B" stroke={INK} strokeWidth="2.5" />
            </g>
          )}
          {/* Snug baby hat when worn */}
          {wornHeadKind && (
            <g transform="translate(0, 64) scale(0.92)">
              {renderWornHeadProp(wornHeadKind)}
            </g>
          )}
        </g>
        {highlightHand && (
          <circle
            cx={highlightHand === 'left' ? -35 : 35}
            cy={isSeated ? -22 : -34}
            r="16"
            fill="rgba(255, 224, 102, 0.45)"
            stroke="#FFB703"
            strokeWidth="3.5"
            className="animate-magnet"
          />
        )}
      </svg>
    );
  }

  // Standard articulated Toca-style human characters (6 distinct archetypes)
  const bodyShiftY = isSeated ? 22 : 0;

  return (
    <svg
      width={126 * size}
      height={226 * size}
      viewBox="-63 -218 126 226"
      overflow="visible"
      className="pointer-events-none"
    >
      <g
        transform={
          isSleeping
            ? 'translate(0, -42) rotate(-90)'
            : undefined
        }
      >
        {/* Back hair layer for long hairstyles */}
        {archetype === 'girl-pigtails' && (
          <g transform={`translate(0, ${bodyShiftY})`}>
            <circle cx="-42" cy="-164" r="19" fill={hairColor} stroke={INK} strokeWidth="4.5" />
            <circle cx="42" cy="-164" r="19" fill={hairColor} stroke={INK} strokeWidth="4.5" />
            <rect x="-32" y="-173" width="12" height="14" rx="5" fill={accentColor} stroke={INK} strokeWidth="3.5" />
            <rect x="20" y="-173" width="12" height="14" rx="5" fill={accentColor} stroke={INK} strokeWidth="3.5" />
          </g>
        )}
        {archetype === 'girl-curly' && (
          <g transform={`translate(0, ${bodyShiftY})`}>
            <circle cx="-30" cy="-182" r="18" fill={hairColor} stroke={INK} strokeWidth="4.2" />
            <circle cx="30" cy="-182" r="18" fill={hairColor} stroke={INK} strokeWidth="4.2" />
            <circle cx="-38" cy="-158" r="16" fill={hairColor} stroke={INK} strokeWidth="4.2" />
            <circle cx="38" cy="-158" r="16" fill={hairColor} stroke={INK} strokeWidth="4.2" />
            <circle cx="0" cy="-196" r="22" fill={hairColor} stroke={INK} strokeWidth="4.2" />
          </g>
        )}
        {archetype === 'woman-stylist' && (
          <g transform={`translate(0, ${bodyShiftY})`}>
            <path
              d="M -38 -172 C -42 -136 -40 -122 -22 -122 L 22 -122 C 40 -122 42 -136 38 -172 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </g>
        )}
        {archetype === 'grandma' && (
          <g transform={`translate(0, ${bodyShiftY})`}>
            <circle cx="0" cy="-198" r="18" fill={hairColor} stroke={INK} strokeWidth="4.5" />
            <circle cx="-13" cy="-192" r="5" fill={accentColor} stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {/* Legs */}
        {isSeated ? (
          <g>
            {/* Rounded bent legs */}
            <rect x="-22" y="-38" width="18" height="30" rx="9" fill={wornBodyKind === 'overalls' ? '#7DD3FC' : '#4A4E69'} stroke={INK} strokeWidth="3.8" />
            <rect x="4" y="-38" width="18" height="30" rx="9" fill={wornBodyKind === 'overalls' ? '#7DD3FC' : '#4A4E69'} stroke={INK} strokeWidth="3.8" />
            {/* Cute sneakers / shoes */}
            <ellipse cx="-14" cy="-6" rx="13" ry="8" fill={wornFeetKind === 'sneakers' ? '#00F5D4' : accentColor} stroke={INK} strokeWidth="3.8" />
            <ellipse cx="14" cy="-6" rx="13" ry="8" fill={wornFeetKind === 'sneakers' ? '#00F5D4' : accentColor} stroke={INK} strokeWidth="3.8" />
            <path d="M -22 -4 L -6 -4" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M 6 -4 L 22 -4" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <rect x="-20" y="-56" width="16" height="50" rx="8" fill={wornBodyKind === 'overalls' ? '#7DD3FC' : '#4A4E69'} stroke={INK} strokeWidth="3.8" />
            <rect x="4" y="-56" width="16" height="50" rx="8" fill={wornBodyKind === 'overalls' ? '#7DD3FC' : '#4A4E69'} stroke={INK} strokeWidth="3.8" />
            <ellipse cx="-14" cy="-5" rx="13" ry="8" fill={wornFeetKind === 'sneakers' ? '#00F5D4' : accentColor} stroke={INK} strokeWidth="3.8" />
            <ellipse cx="14" cy="-5" rx="13" ry="8" fill={wornFeetKind === 'sneakers' ? '#00F5D4' : accentColor} stroke={INK} strokeWidth="3.8" />
            <path d="M -22 -3 L -6 -3" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M 6 -3 L 22 -3" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Upper body & head */}
        <g transform={`translate(0, ${bodyShiftY})`}>
          {/* Backpack peeking softly behind shoulders when worn */}
          {wornBodyKind === 'backpack' && (
            <g>
              <rect x="-34" y="-116" width="68" height="52" rx="16" fill="#FFD60A" stroke={INK} strokeWidth="3.8" />
            </g>
          )}

          {/* Left arm (sleeve adapts seamlessly to worn clothing!) */}
          {(() => {
            const sleeveColor =
              wornBodyKind === 'hoodie'
                ? '#FF85A1'
                : wornBodyKind === 'rainbowshirt'
                ? '#FF85A1'
                : wornBodyKind === 'overalls'
                ? '#FFFFFF'
                : outfitColor;
            return (
              <>
                <g>
                  <line x1="-24" y1="-108" x2="-39" y2="-86" stroke={INK} strokeWidth="20" strokeLinecap="round" />
                  <line x1="-24" y1="-108" x2="-39" y2="-86" stroke={sleeveColor} strokeWidth="12.5" strokeLinecap="round" />
                  <circle cx="-39" cy="-86" r="9" fill={skinColor} stroke={INK} strokeWidth="3.5" />
                </g>
                <g>
                  <line x1="24" y1="-108" x2="39" y2="-86" stroke={INK} strokeWidth="20" strokeLinecap="round" />
                  <line x1="24" y1="-108" x2="39" y2="-86" stroke={sleeveColor} strokeWidth="12.5" strokeLinecap="round" />
                  <circle cx="39" cy="-86" r="9" fill={skinColor} stroke={INK} strokeWidth="3.5" />
                </g>
              </>
            );
          })()}

          {/* Torso / Outfit — natively renders worn clothes so they FIT the body perfectly! */}
          {wornBodyKind === 'rainbowshirt' ? (
            <g>
              <rect x="-27" y="-124" width="54" height="72" rx="20" fill="#FFFFFF" stroke={INK} strokeWidth="3.8" />
              <clipPath id={`rainbowClip-${character.id}`}>
                <rect x="-25" y="-122" width="50" height="68" rx="18" />
              </clipPath>
              <g clipPath={`url(#rainbowClip-${character.id})`}>
                <rect x="-28" y="-124" width="56" height="14" fill="#FF70A6" />
                <rect x="-28" y="-110" width="56" height="12" fill="#FFD60A" />
                <rect x="-28" y="-98" width="56" height="12" fill="#06D6A0" />
                <rect x="-28" y="-86" width="56" height="12" fill="#4CC9F0" />
                <rect x="-28" y="-74" width="56" height="22" fill="#C5A3FF" />
              </g>
              <rect x="-27" y="-124" width="54" height="72" rx="20" fill="none" stroke={INK} strokeWidth="3.8" />
            </g>
          ) : wornBodyKind === 'hoodie' ? (
            <g>
              <rect x="-28" y="-124" width="56" height="74" rx="21" fill="#FF85A1" stroke={INK} strokeWidth="3.8" />
              <path d="M -16 -122 Q 0 -108 16 -122" fill="#FFB3C6" stroke={INK} strokeWidth="3" />
              <line x1="-6" y1="-114" x2="-6" y2="-98" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <line x1="6" y1="-114" x2="6" y2="-98" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <rect x="-16" y="-86" width="32" height="22" rx="8" fill="#FF6690" stroke={INK} strokeWidth="3" />
            </g>
          ) : wornBodyKind === 'overalls' ? (
            <g>
              <rect x="-27" y="-124" width="54" height="72" rx="19" fill="#FFFFFF" stroke={INK} strokeWidth="3.8" />
              {/* Denim mint bib & straps */}
              <rect x="-16" y="-122" width="7" height="26" fill="#06D6A0" stroke={INK} strokeWidth="2.8" />
              <rect x="9" y="-122" width="7" height="26" fill="#06D6A0" stroke={INK} strokeWidth="2.8" />
              <rect x="-27" y="-98" width="54" height="46" rx="14" fill="#06D6A0" stroke={INK} strokeWidth="3.8" />
              <circle cx="-12.5" cy="-94" r="3.5" fill="#FFD60A" stroke={INK} strokeWidth="2" />
              <circle cx="12.5" cy="-94" r="3.5" fill="#FFD60A" stroke={INK} strokeWidth="2" />
              <rect x="-11" y="-82" width="22" height="16" rx="5" fill="#04B587" stroke={INK} strokeWidth="2.5" />
            </g>
          ) : archetype === 'girl-curly' || archetype === 'girl-pigtails' ? (
            <path
              d="M -25 -122 L 25 -122 L 32 -52 L -32 -52 Z"
              fill={outfitColor}
              stroke={INK}
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
          ) : (
            <rect x="-27" y="-124" width="54" height="72" rx="20" fill={outfitColor} stroke={INK} strokeWidth="3.8" />
          )}

          {/* Cute backpack straps snugly over shoulders when worn */}
          {wornBodyKind === 'backpack' && (
            <>
              <rect x="-22" y="-122" width="8" height="42" rx="4" fill="#FFD60A" stroke={INK} strokeWidth="2.8" />
              <rect x="14" y="-122" width="8" height="42" rx="4" fill="#FFD60A" stroke={INK} strokeWidth="2.8" />
            </>
          )}

          {/* Default Outfit cute details (hidden when wearing custom shirt/hoodie/overalls) */}
          {!wornBodyKind && archetype === 'girl-pigtails' && (
            <>
              <rect x="-15" y="-121" width="6" height="24" fill={accentColor} stroke={INK} strokeWidth="2.5" />
              <rect x="9" y="-121" width="6" height="24" fill={accentColor} stroke={INK} strokeWidth="2.5" />
              <rect x="-18" y="-96" width="36" height="22" rx="6" fill={accentColor} stroke={INK} strokeWidth="3" />
            </>
          )}
          {!wornBodyKind && archetype === 'boy-cap' && (
            <path d="M -8 -96 L 8 -96 L 0 -80 Z" fill={accentColor} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          )}
          {!wornBodyKind && archetype === 'woman-stylist' && (
            <>
              <path d="M -18 -122 Q 0 -106 18 -122" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="0" cy="-94" r="7" fill={accentColor} stroke={INK} strokeWidth="2.8" />
            </>
          )}
          {!wornBodyKind && archetype === 'man-beard' && (
            <>
              <rect x="-26" y="-82" width="52" height="9" fill={accentColor} opacity="0.8" />
              <rect x="-16" y="-110" width="12" height="12" rx="3" fill="#FFFFFF" opacity="0.45" />
            </>
          )}
          {!wornBodyKind && archetype === 'grandma' && (
            <>
              <circle cx="-12" cy="-112" r="4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
              <circle cx="0" cy="-108" r="4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
              <circle cx="12" cy="-112" r="4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
            </>
          )}
          {!wornBodyKind && archetype === 'girl-curly' && (
            <circle cx="0" cy="-86" r="10" fill={accentColor} stroke={INK} strokeWidth="3" />
          )}

          {/* Neck */}
          <rect x="-8" y="-133" width="16" height="13" fill={skinColor} stroke={INK} strokeWidth="3.5" />

          {/* Ears */}
          <circle cx="-37" cy="-157" r="8.5" fill={skinColor} stroke={INK} strokeWidth="3.8" />
          <circle cx="37" cy="-157" r="8.5" fill={skinColor} stroke={INK} strokeWidth="3.8" />

          {/* Cute rounder chubby Toca Boca Head */}
          <ellipse cx="0" cy="-160" rx="38" ry="34.5" fill={skinColor} stroke={INK} strokeWidth="3.8" />

          {/* Beard for Carlos */}
          {archetype === 'man-beard' && (
            <path
              d="M -29 -148 C -29 -122 29 -122 29 -148 L 22 -148 C 18 -134 -18 -134 -22 -148 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          )}

          {/* Cheek blush */}
          <ellipse cx="-20" cy="-149" rx="6.5" ry="3.8" fill="#FF8FA3" opacity="0.68" />
          <ellipse cx="20" cy="-149" rx="6.5" ry="3.8" fill="#FF8FA3" opacity="0.68" />

          {/* Front hair bangs */}
          {archetype === 'girl-pigtails' && (
            <path
              d="M -35 -162 C -34 -198 34 -198 35 -162 C 24 -176 12 -174 4 -168 C -6 -178 -22 -176 -35 -162 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {archetype === 'boy-cap' && (
            <g>
              <path
                d="M -35 -165 C -36 -199 36 -199 35 -165 Z"
                fill={accentColor}
                stroke={INK}
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Cap visor */}
              <path
                d="M -6 -173 L 44 -168 C 46 -160 22 -158 -8 -164 Z"
                fill="#2563EB"
                stroke={INK}
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="-197" r="5" fill="#FFE066" stroke={INK} strokeWidth="3" />
            </g>
          )}
          {archetype === 'woman-stylist' && (
            <path
              d="M -36 -162 C -36 -198 36 -198 36 -162 C 26 -176 4 -180 -10 -168 C -20 -174 -28 -170 -36 -162 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {archetype === 'man-beard' && (
            <path
              d="M -34 -165 C -38 -195 -14 -202 0 -195 C 14 -202 38 -195 34 -165 C 24 -180 -24 -180 -34 -165 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {archetype === 'girl-curly' && (
            <path
              d="M -34 -166 C -26 -196 26 -196 34 -166 C 22 -176 8 -174 0 -178 C -8 -174 -22 -176 -34 -166 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {archetype === 'grandma' && (
            <path
              d="M -35 -162 C -34 -195 34 -195 35 -162 C 22 -178 -22 -178 -35 -162 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}

          {/* Messy hair tufts from hair dryer! */}
          {character.messyHair && renderMessyHair(hairColor)}

          {/* Eyes */}
          {renderEyes(effectiveEmotion, -158, 13, isSleeping)}
          {facePaint && renderFacePaint(facePaint, -158)}

          {/* Glasses for Stylist & Grandma (hidden if wearing custom prop glasses) */}
          {!wornGlassesKind && (archetype === 'woman-stylist' || archetype === 'grandma') && (
            <g fill="rgba(255,255,255,0.22)" stroke={INK} strokeWidth="3.2">
              <circle cx="-13" cy="-157" r="10.5" />
              <circle cx="13" cy="-157" r="10.5" />
              <line x1="-2.5" y1="-157" x2="2.5" y2="-157" />
            </g>
          )}

          {/* Natively fitted worn glasses prop! */}
          {wornGlassesKind && renderWornGlassesProp(wornGlassesKind)}

          {/* Mouth */}
          {mouthOpen ? (
            <g>
              <ellipse cx="0" cy="-140" rx="11" ry="9.5" fill="#7D2337" stroke={INK} strokeWidth="3.8" />
              <ellipse cx="0" cy="-134.5" rx="6" ry="3.5" fill="#FF758F" />
            </g>
          ) : effectiveEmotion === 'angry' ? (
            <path d="M -9 -138 Q 0 -146 9 -138" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          ) : effectiveEmotion === 'surprised' ? (
            <circle cx="0" cy="-140" r="6" fill="#7D2337" stroke={INK} strokeWidth="3.5" />
          ) : effectiveEmotion === 'sleepy' || isSleeping ? (
            <ellipse cx="0" cy="-140" rx="4.5" ry="3.2" fill="#7D2337" stroke={INK} strokeWidth="2.8" />
          ) : effectiveEmotion === 'love' ? (
            <path d="M -9 -142 Q 0 -132 9 -142" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          ) : (
            <path d="M -10 -143 Q 0 -132 10 -143" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          )}

          {/* Natively fitted worn hat/crown prop sitting snugly on head! */}
          {wornHeadKind && renderWornHeadProp(wornHeadKind)}

          {/* Magnetic hand glow indicator */}
          {highlightHand === 'left' && (
            <circle
              cx="-40"
              cy="-86"
              r="18"
              fill="rgba(255, 224, 102, 0.45)"
              stroke="#FFB703"
              strokeWidth="4"
              className="animate-magnet"
            />
          )}
          {highlightHand === 'right' && (
            <circle
              cx="40"
              cy="-86"
              r="18"
              fill="rgba(255, 224, 102, 0.45)"
              stroke="#FFB703"
              strokeWidth="4"
              className="animate-magnet"
            />
          )}
        </g>
      </g>

      {/* Sleeping Zzz particles */}
      {(emotion === 'sleepy' || isSleeping) && !compact && (
        <g className="animate-zzz" transform={`translate(22, ${isSleeping ? -75 : -190})`}>
          <text
            x="0"
            y="0"
            fontSize="24"
            fontWeight="700"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="4"
            paintOrder="stroke fill"
          >
            Z
          </text>
        </g>
      )}

      {/* Love floating heart */}
      {emotion === 'love' && !compact && !mouthAnticipate && (
        <g className="animate-heart" transform="translate(26, -206)">
          <path
            d="M 0 8 C -10 0 -14 -9 -6 -12 C -2 -14 0 -9 0 -9 C 0 -9 2 -14 6 -12 C 14 -9 10 0 0 8 Z"
            fill="#FF3B6B"
            stroke={INK}
            strokeWidth="3.2"
          />
        </g>
      )}

      {/* Mouth open sparkle when food is close */}
      {mouthAnticipate && !compact && (
        <g transform="translate(0, -198)">
          <path
            d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z"
            fill="#FFE066"
            stroke={INK}
            strokeWidth="2.5"
          />
        </g>
      )}
    </svg>
  );
};

function renderFacePaint(style: FacePaintStyle, cy: number) {
  const cheekY = cy + 10;
  if (style === 'neon-stars') {
    return (
      <g pointerEvents="none">
        <path
          d={`M -22 ${cheekY - 6} L -19 ${cheekY - 1} L -14 ${cheekY} L -18 ${cheekY + 3} L -17 ${cheekY + 8} L -22 ${cheekY + 5} L -27 ${cheekY + 8} L -26 ${cheekY + 3} L -30 ${cheekY} L -25 ${cheekY - 1} Z`}
          fill="#00F5D4"
          stroke={INK}
          strokeWidth="1.6"
        />
        <path
          d={`M 22 ${cheekY - 6} L 25 ${cheekY - 1} L 30 ${cheekY} L 26 ${cheekY + 3} L 27 ${cheekY + 8} L 22 ${cheekY + 5} L 17 ${cheekY + 8} L 18 ${cheekY + 3} L 14 ${cheekY} L 19 ${cheekY - 1} Z`}
          fill="#FFD60A"
          stroke={INK}
          strokeWidth="1.6"
        />
        <circle cx="0" cy={cy - 14} r="3.8" fill="#FF5D8F" stroke="#FFFFFF" strokeWidth="1.5" />
      </g>
    );
  }
  if (style === 'rainbow') {
    return (
      <g pointerEvents="none" strokeLinecap="round" fill="none">
        <path d={`M -26 ${cheekY - 3} Q -18 ${cheekY - 7} -11 ${cheekY - 3}`} stroke="#FF5D8F" strokeWidth="3.2" />
        <path d={`M -26 ${cheekY + 1} Q -18 ${cheekY - 3} -11 ${cheekY + 1}`} stroke="#FFD60A" strokeWidth="3.2" />
        <path d={`M -26 ${cheekY + 5} Q -18 ${cheekY + 1} -11 ${cheekY + 5}`} stroke="#00F5D4" strokeWidth="3.2" />
        <path d={`M 11 ${cheekY - 3} Q 18 ${cheekY - 7} 26 ${cheekY - 3}`} stroke="#FF5D8F" strokeWidth="3.2" />
        <path d={`M 11 ${cheekY + 1} Q 18 ${cheekY - 3} 26 ${cheekY + 1}`} stroke="#FFD60A" strokeWidth="3.2" />
        <path d={`M 11 ${cheekY + 5} Q 18 ${cheekY + 1} 26 ${cheekY + 5}`} stroke="#00F5D4" strokeWidth="3.2" />
      </g>
    );
  }
  if (style === 'kitty') {
    return (
      <g pointerEvents="none" strokeLinecap="round">
        <path d={`M -4 ${cy + 6} L 4 ${cy + 6} L 0 ${cy + 10} Z`} fill="#FF5D8F" stroke={INK} strokeWidth="1.5" />
        <line x1="-11" y1={cheekY - 2} x2="-28" y2={cheekY - 5} stroke="#00F5D4" strokeWidth="2.4" />
        <line x1="-11" y1={cheekY + 2} x2="-29" y2={cheekY + 3} stroke="#FF5D8F" strokeWidth="2.4" />
        <line x1="11" y1={cheekY - 2} x2="28" y2={cheekY - 5} stroke="#00F5D4" strokeWidth="2.4" />
        <line x1="11" y1={cheekY + 2} x2="29" y2={cheekY + 3} stroke="#FF5D8F" strokeWidth="2.4" />
      </g>
    );
  }
  if (style === 'lightning') {
    return (
      <g pointerEvents="none">
        <path
          d={`M -20 ${cy - 8} L -13 ${cy - 8} L -18 ${cheekY - 1} L -12 ${cheekY - 1} L -21 ${cheekY + 10} L -18 ${cheekY + 2} L -24 ${cheekY + 2} Z`}
          fill="#00F5D4"
          stroke={INK}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d={`M 20 ${cy - 8} L 26 ${cy - 8} L 21 ${cheekY - 1} L 27 ${cheekY - 1} L 18 ${cheekY + 10} L 21 ${cheekY + 2} L 15 ${cheekY + 2} Z`}
          fill="#FFD60A"
          stroke={INK}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  // hearts
  return (
    <g pointerEvents="none">
      <path
        d={`M -20 ${cheekY + 6} C -26 ${cheekY + 1} -28 ${cheekY - 5} -23 ${cheekY - 6} C -21 ${cheekY - 7} -20 ${cheekY - 4} -20 ${cheekY - 4} C -20 ${cheekY - 4} -19 ${cheekY - 7} -17 ${cheekY - 6} C -12 ${cheekY - 5} -14 ${cheekY + 1} -20 ${cheekY + 6} Z`}
        fill="#FF5D8F"
        stroke="#FFFFFF"
        strokeWidth="1.4"
      />
      <path
        d={`M 20 ${cheekY + 6} C 14 ${cheekY + 1} 12 ${cheekY - 5} 17 ${cheekY - 6} C 19 ${cheekY - 7} 20 ${cheekY - 4} 20 ${cheekY - 4} C 20 ${cheekY - 4} 21 ${cheekY - 7} 23 ${cheekY - 6} C 28 ${cheekY - 5} 26 ${cheekY + 1} 20 ${cheekY + 6} Z`}
        fill="#9B5DE5"
        stroke="#FFFFFF"
        strokeWidth="1.4"
      />
      <circle cx="0" cy={cy - 13} r="2.8" fill="#FFD60A" />
    </g>
  );
}

function renderEyes(emotion: string, cy: number, spread: number, isSleeping: boolean) {
  if (emotion === 'sleepy' || isSleeping) {
    return (
      <>
        <path
          d={`M ${-spread - 6} ${cy} Q ${-spread} ${cy + 6} ${-spread + 6} ${cy}`}
          fill="none"
          stroke={INK}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d={`M ${spread - 6} ${cy} Q ${spread} ${cy + 6} ${spread + 6} ${cy}`}
          fill="none"
          stroke={INK}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (emotion === 'love') {
    return (
      <>
        <path
          d={`M ${-spread} ${cy + 6} C ${-spread - 8} ${cy} ${-spread - 10} ${cy - 8} ${-spread - 3} ${cy - 9} C ${-spread} ${cy - 9} ${-spread} ${cy - 4} ${-spread} ${cy - 4} C ${-spread} ${cy - 4} ${-spread} ${cy - 9} ${-spread + 3} ${cy - 9} C ${-spread + 10} ${cy - 8} ${-spread + 8} ${cy} ${-spread} ${cy + 6} Z`}
          fill="#FF3B6B"
          stroke={INK}
          strokeWidth="2"
        />
        <path
          d={`M ${spread} ${cy + 6} C ${spread - 8} ${cy} ${spread - 10} ${cy - 8} ${spread - 3} ${cy - 9} C ${spread} ${cy - 9} ${spread} ${cy - 4} ${spread} ${cy - 4} C ${spread} ${cy - 4} ${spread} ${cy - 9} ${spread + 3} ${cy - 9} C ${spread + 10} ${cy - 8} ${spread + 8} ${cy} ${spread} ${cy + 6} Z`}
          fill="#FF3B6B"
          stroke={INK}
          strokeWidth="2"
        />
      </>
    );
  }
  const r = emotion === 'surprised' ? 6.4 : 5.4;
  return (
    <>
      <circle cx={-spread} cy={cy} r={r} fill={INK} />
      <circle cx={-spread - 1.8} cy={cy - 2.1} r="2.2" fill="#FFFFFF" />
      <circle cx={-spread + 1.5} cy={cy + 1.8} r="1" fill="#FFFFFF" opacity="0.85" />
      <circle cx={spread} cy={cy} r={r} fill={INK} />
      <circle cx={spread - 1.8} cy={cy - 2.1} r="2.2" fill="#FFFFFF" />
      <circle cx={spread + 1.5} cy={cy + 1.8} r="1" fill="#FFFFFF" opacity="0.85" />
      {emotion === 'angry' && (
        <>
          <line x1={-spread - 8} y1={cy - 9} x2={-spread + 6} y2={cy - 4} stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <line x1={spread + 8} y1={cy - 9} x2={spread - 6} y2={cy - 4} stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </>
  );
}

const CustomCharacterSvg: React.FC<CharacterSvgProps> = ({
  character,
  size = 1,
  highlightHand = null,
  mouthAnticipate = false,
  compact = false,
  wornBodyKind = null,
  wornFeetKind = null,
  wornHeadKind = null,
  wornGlassesKind = null,
  facePaint = null,
}) => {
  const {
    skinColor,
    hairColor,
    outfitColor,
    accentColor,
    emotion,
    pose,
    isMouthOpen,
    isChewing,
    custom,
  } = character;

  if (!custom) return null;

  const mouthOpen = isMouthOpen || mouthAnticipate;
  const effectiveEmotion = isChewing ? 'happy' : mouthAnticipate ? 'surprised' : emotion;
  const isSeated = pose === 'sit' || pose === 'toilet';
  const isSleeping = pose === 'sleep' && !compact;
  const bodyShiftY = isSeated ? 22 : 0;

  const sleeveColor =
    wornBodyKind === 'hoodie'
      ? '#FF85A1'
      : wornBodyKind === 'rainbowshirt'
      ? '#FF85A1'
      : wornBodyKind === 'overalls'
      ? '#FFFFFF'
      : custom.outfitType === 'overall'
      ? '#FFFFFF'
      : outfitColor;
  const pantsFill = wornBodyKind === 'overalls' ? '#7DD3FC' : custom.pantsColor;
  const shoeFill = wornFeetKind === 'sneakers' ? '#00F5D4' : accentColor;

  return (
    <svg
      width={126 * size}
      height={226 * size}
      viewBox="-63 -218 126 226"
      overflow="visible"
      className="pointer-events-none"
    >
      <g transform={isSleeping ? 'translate(0, -42) rotate(-90)' : undefined}>
        {/* Back Hair Layer */}
        <g transform={`translate(0, ${bodyShiftY})`}>
          {custom.hairStyle === 'pigtails' && (
            <>
              <circle cx="-42" cy="-162" r="19" fill={hairColor} stroke={INK} strokeWidth="4.5" />
              <circle cx="42" cy="-162" r="19" fill={hairColor} stroke={INK} strokeWidth="4.5" />
              <rect x="-32" y="-171" width="12" height="14" rx="5" fill={accentColor} stroke={INK} strokeWidth="3.2" />
              <rect x="20" y="-171" width="12" height="14" rx="5" fill={accentColor} stroke={INK} strokeWidth="3.2" />
            </>
          )}
          {custom.hairStyle === 'bob' && (
            <path
              d="M -39 -170 C -44 -134 -40 -122 -22 -122 L 22 -122 C 40 -122 44 -134 39 -170 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {custom.hairStyle === 'long' && (
            <path
              d="M -39 -172 C -46 -116 -46 -78 -28 -76 L 28 -76 C 46 -78 46 -116 39 -172 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}
          {custom.hairStyle === 'curly' && (
            <>
              <circle cx="-32" cy="-182" r="18" fill={hairColor} stroke={INK} strokeWidth="4.2" />
              <circle cx="32" cy="-182" r="18" fill={hairColor} stroke={INK} strokeWidth="4.2" />
              <circle cx="-39" cy="-157" r="16" fill={hairColor} stroke={INK} strokeWidth="4.2" />
              <circle cx="39" cy="-157" r="16" fill={hairColor} stroke={INK} strokeWidth="4.2" />
              <circle cx="0" cy="-196" r="22" fill={hairColor} stroke={INK} strokeWidth="4.2" />
            </>
          )}
          {custom.hairStyle === 'bun' && (
            <>
              <circle cx="0" cy="-200" r="17" fill={hairColor} stroke={INK} strokeWidth="4.5" />
              <rect x="-12" y="-191" width="24" height="7" rx="3.5" fill={accentColor} stroke={INK} strokeWidth="2.8" />
            </>
          )}
          {custom.hairStyle === 'spiky' && (
            <path
              d="M -34 -172 L -44 -192 L -20 -190 L -10 -212 L 4 -194 L 22 -210 L 26 -188 L 44 -190 L 34 -170 Z"
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Legs & Pants */}
        {isSeated ? (
          <g>
            <rect x="-22" y="-36" width="18" height="28" rx="9" fill={pantsFill} stroke={INK} strokeWidth="4.5" />
            <rect x="4" y="-36" width="18" height="28" rx="9" fill={pantsFill} stroke={INK} strokeWidth="4.5" />
            <ellipse cx="-14" cy="-6" rx="12" ry="7.5" fill={shoeFill} stroke={INK} strokeWidth="4" />
            <ellipse cx="14" cy="-6" rx="12" ry="7.5" fill={shoeFill} stroke={INK} strokeWidth="4" />
          </g>
        ) : (
          <g>
            <rect x="-20" y="-56" width="16" height="50" rx="8" fill={pantsFill} stroke={INK} strokeWidth="4.5" />
            <rect x="4" y="-56" width="16" height="50" rx="8" fill={pantsFill} stroke={INK} strokeWidth="4.5" />
            <ellipse cx="-14" cy="-5" rx="12" ry="7.5" fill={shoeFill} stroke={INK} strokeWidth="4" />
            <ellipse cx="14" cy="-5" rx="12" ry="7.5" fill={shoeFill} stroke={INK} strokeWidth="4" />
          </g>
        )}

        {/* Upper body & head */}
        <g transform={`translate(0, ${bodyShiftY})`}>
          {/* Backpack peeking softly behind shoulders when worn */}
          {wornBodyKind === 'backpack' && (
            <rect x="-34" y="-116" width="68" height="52" rx="16" fill="#FFD60A" stroke={INK} strokeWidth="3.8" />
          )}

          {/* Arms */}
          <g>
            <line x1="-25" y1="-108" x2="-40" y2="-86" stroke={INK} strokeWidth="22" strokeLinecap="round" />
            <line x1="-25" y1="-108" x2="-40" y2="-86" stroke={sleeveColor} strokeWidth="13.5" strokeLinecap="round" />
            <circle cx="-40" cy="-86" r="9.5" fill={skinColor} stroke={INK} strokeWidth="4" />
          </g>
          <g>
            <line x1="25" y1="-108" x2="40" y2="-86" stroke={INK} strokeWidth="22" strokeLinecap="round" />
            <line x1="25" y1="-108" x2="40" y2="-86" stroke={sleeveColor} strokeWidth="13.5" strokeLinecap="round" />
            <circle cx="40" cy="-86" r="9.5" fill={skinColor} stroke={INK} strokeWidth="4" />
          </g>

          {/* Outfit Body (native fit for worn clothes!) */}
          {wornBodyKind === 'rainbowshirt' ? (
            <g>
              <rect x="-27" y="-124" width="54" height="72" rx="20" fill="#FFFFFF" stroke={INK} strokeWidth="4.2" />
              <clipPath id={`rainbowClip-c-${character.id}`}>
                <rect x="-25" y="-122" width="50" height="68" rx="18" />
              </clipPath>
              <g clipPath={`url(#rainbowClip-c-${character.id})`}>
                <rect x="-28" y="-124" width="56" height="14" fill="#FF70A6" />
                <rect x="-28" y="-110" width="56" height="12" fill="#FFD60A" />
                <rect x="-28" y="-98" width="56" height="12" fill="#06D6A0" />
                <rect x="-28" y="-86" width="56" height="12" fill="#4CC9F0" />
                <rect x="-28" y="-74" width="56" height="22" fill="#C5A3FF" />
              </g>
              <rect x="-27" y="-124" width="54" height="72" rx="20" fill="none" stroke={INK} strokeWidth="4.2" />
            </g>
          ) : wornBodyKind === 'hoodie' ? (
            <g>
              <rect x="-28" y="-124" width="56" height="74" rx="21" fill="#FF85A1" stroke={INK} strokeWidth="4.2" />
              <path d="M -16 -122 Q 0 -108 16 -122" fill="#FFB3C6" stroke={INK} strokeWidth="3" />
              <line x1="-6" y1="-114" x2="-6" y2="-98" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <line x1="6" y1="-114" x2="6" y2="-98" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <rect x="-16" y="-86" width="32" height="22" rx="8" fill="#FF6690" stroke={INK} strokeWidth="3" />
            </g>
          ) : wornBodyKind === 'overalls' ? (
            <g>
              <rect x="-27" y="-124" width="54" height="72" rx="19" fill="#FFFFFF" stroke={INK} strokeWidth="4.2" />
              <rect x="-16" y="-122" width="7" height="26" fill="#06D6A0" stroke={INK} strokeWidth="2.8" />
              <rect x="9" y="-122" width="7" height="26" fill="#06D6A0" stroke={INK} strokeWidth="2.8" />
              <rect x="-27" y="-98" width="54" height="46" rx="14" fill="#06D6A0" stroke={INK} strokeWidth="4.2" />
              <circle cx="-12.5" cy="-94" r="3.5" fill="#FFD60A" stroke={INK} strokeWidth="2" />
              <circle cx="12.5" cy="-94" r="3.5" fill="#FFD60A" stroke={INK} strokeWidth="2" />
              <rect x="-11" y="-82" width="22" height="16" rx="5" fill="#04B587" stroke={INK} strokeWidth="2.5" />
            </g>
          ) : custom.outfitType === 'dress' ? (
            <>
              <path
                d="M -25 -122 L 25 -122 L 36 -44 L -36 -44 Z"
                fill={outfitColor}
                stroke={INK}
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <rect x="-28" y="-92" width="56" height="8" rx="4" fill={accentColor} stroke={INK} strokeWidth="2.8" />
            </>
          ) : (
            <rect x="-27" y="-124" width="54" height="72" rx="19" fill={custom.outfitType === 'overall' ? '#FFFFFF' : outfitColor} stroke={INK} strokeWidth="4.5" />
          )}

          {/* Cute backpack straps snugly over shoulders when worn */}
          {wornBodyKind === 'backpack' && (
            <>
              <rect x="-22" y="-122" width="8" height="42" rx="4" fill="#FFD60A" stroke={INK} strokeWidth="2.8" />
              <rect x="14" y="-122" width="8" height="42" rx="4" fill="#FFD60A" stroke={INK} strokeWidth="2.8" />
            </>
          )}

          {/* Default Outfit Details (hidden when wearing custom shirt/hoodie/overalls) */}
          {!wornBodyKind && custom.outfitType === 'hoodie' && (
            <>
              <path d="M -18 -122 Q 0 -106 18 -122" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
              <line x1="-7" y1="-112" x2="-7" y2="-92" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="7" y1="-112" x2="7" y2="-92" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M -16 -76 L 16 -76 L 20 -58 L -20 -58 Z" fill="rgba(0,0,0,0.12)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            </>
          )}
          {!wornBodyKind && custom.outfitType === 'overall' && (
            <>
              <rect x="-17" y="-121" width="7" height="28" fill={outfitColor} stroke={INK} strokeWidth="2.8" />
              <rect x="10" y="-121" width="7" height="28" fill={outfitColor} stroke={INK} strokeWidth="2.8" />
              <path d="M -26 -96 L 26 -96 L 26 -64 C 26 -54 18 -52 10 -52 L -10 -52 C -18 -52 -26 -54 -26 -64 Z" fill={outfitColor} stroke={INK} strokeWidth="4" />
              <circle cx="-13.5" cy="-91" r="3" fill={accentColor} stroke={INK} strokeWidth="2" />
              <circle cx="13.5" cy="-91" r="3" fill={accentColor} stroke={INK} strokeWidth="2" />
            </>
          )}
          {!wornBodyKind && custom.outfitType === 'stripes' && (
            <>
              <rect x="-25" y="-108" width="50" height="9" fill="#FFFFFF" opacity="0.82" />
              <rect x="-25" y="-88" width="50" height="9" fill="#FFFFFF" opacity="0.82" />
              <rect x="-25" y="-68" width="50" height="9" fill="#FFFFFF" opacity="0.82" />
            </>
          )}
          {!wornBodyKind && custom.outfitType === 'jacket' && (
            <>
              <rect x="-10" y="-122" width="20" height="68" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
              <line x1="-10" y1="-122" x2="-10" y2="-54" stroke={INK} strokeWidth="3.5" />
              <line x1="10" y1="-122" x2="10" y2="-54" stroke={INK} strokeWidth="3.5" />
              <circle cx="0" cy="-92" r="5" fill={accentColor} stroke={INK} strokeWidth="2" />
            </>
          )}
          {!wornBodyKind && custom.outfitType === 'tshirt' && (
            <path
              d="M 0 -101 L 3 -94 L 10 -94 L 4 -89 L 6 -82 L 0 -86 L -6 -82 L -4 -89 L -10 -94 L -3 -94 Z"
              fill={accentColor}
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          )}

          {/* Neck */}
          <rect x="-8" y="-133" width="16" height="13" fill={skinColor} stroke={INK} strokeWidth="4" />

          {/* Ears */}
          <circle cx="-35" cy="-157" r="8" fill={skinColor} stroke={INK} strokeWidth="4" />
          <circle cx="35" cy="-157" r="8" fill={skinColor} stroke={INK} strokeWidth="4" />

          {/* Head */}
          <circle cx="0" cy="-160" r="35" fill={skinColor} stroke={INK} strokeWidth="4.5" />

          {/* Cheeks: Blush & Freckles */}
          {(custom.cheekStyle === 'blush' || custom.cheekStyle === 'both') && (
            <>
              <ellipse cx="-20" cy="-148" rx="7" ry="4" fill="#FF8FA3" opacity="0.72" />
              <ellipse cx="20" cy="-148" rx="7" ry="4" fill="#FF8FA3" opacity="0.72" />
            </>
          )}
          {(custom.cheekStyle === 'freckles' || custom.cheekStyle === 'both') && (
            <g fill="#B06D46" opacity="0.75">
              <circle cx="-22" cy="-148" r="1.8" />
              <circle cx="-17" cy="-145" r="1.6" />
              <circle cx="-15" cy="-150" r="1.5" />
              <circle cx="22" cy="-148" r="1.8" />
              <circle cx="17" cy="-145" r="1.6" />
              <circle cx="15" cy="-150" r="1.5" />
            </g>
          )}
          {facePaint && renderFacePaint(facePaint, -158)}

          {/* Front Hair Bangs */}
          {custom.hairStyle !== 'bald' && (
            <path
              d={
                custom.hairStyle === 'short' || custom.hairStyle === 'spiky'
                  ? 'M -34 -165 C -36 -198 36 -198 34 -165 C 24 -180 8 -178 0 -170 C -8 -178 -24 -180 -34 -165 Z'
                  : 'M -35 -162 C -34 -198 34 -198 35 -162 C 24 -176 10 -174 2 -167 C -8 -177 -22 -176 -35 -162 Z'
              }
              fill={hairColor}
              stroke={INK}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          )}

          {/* Messy hair tufts from hair dryer! */}
          {character.messyHair && renderMessyHair(hairColor)}

          {/* Eyes (respects emotion override when tapping in scene!) */}
          {renderCustomEyes(
            custom.eyeStyle,
            effectiveEmotion,
            -157,
            13,
            isSleeping
          )}

          {/* Eyebrows */}
          {custom.browStyle !== 'none' && effectiveEmotion !== 'angry' && (
            <g fill="none" stroke={hairColor === '#D6DBE2' ? '#64748B' : INK} strokeLinecap="round">
              {custom.browStyle === 'soft' && (
                <>
                  <path d="M -20 -170 Q -13 -174 -6 -170" strokeWidth="3.2" />
                  <path d="M 6 -170 Q 13 -174 20 -170" strokeWidth="3.2" />
                </>
              )}
              {custom.browStyle === 'thick' && (
                <>
                  <line x1="-20" y1="-170" x2="-7" y2="-170" strokeWidth="5.2" />
                  <line x1="7" y1="-170" x2="20" y2="-170" strokeWidth="5.2" />
                </>
              )}
              {custom.browStyle === 'arched' && (
                <>
                  <path d="M -21 -168 Q -13 -178 -6 -169" strokeWidth="3.6" />
                  <path d="M 6 -169 Q 13 -178 21 -168" strokeWidth="3.6" />
                </>
              )}
              {custom.browStyle === 'angry' && (
                <>
                  <line x1="-20" y1="-173" x2="-6" y2="-167" strokeWidth="4.2" />
                  <line x1="20" y1="-173" x2="6" y2="-167" strokeWidth="4.2" />
                </>
              )}
            </g>
          )}

          {/* Glasses (prop worn overrides creator glasses) */}
          {wornGlassesKind
            ? renderWornGlassesProp(wornGlassesKind)
            : renderCustomGlasses(custom.glassesStyle, custom.glassesColor)}

          {/* Mouth (custom style unless open/chewing/angry/sleepy) */}
          {renderCustomMouth(custom.mouthStyle, mouthOpen, effectiveEmotion, isSleeping)}

          {/* Hats (prop worn overrides creator hat) */}
          {wornHeadKind
            ? renderWornHeadProp(wornHeadKind)
            : renderCustomHat(custom.hatStyle, custom.hatColor, accentColor)}

          {/* Magnetic hand glow indicator */}
          {highlightHand === 'left' && (
            <circle
              cx="-40"
              cy="-86"
              r="18"
              fill="rgba(255, 224, 102, 0.45)"
              stroke="#FFB703"
              strokeWidth="4"
              className="animate-magnet"
            />
          )}
          {highlightHand === 'right' && (
            <circle
              cx="40"
              cy="-86"
              r="18"
              fill="rgba(255, 224, 102, 0.45)"
              stroke="#FFB703"
              strokeWidth="4"
              className="animate-magnet"
            />
          )}
        </g>
      </g>

      {/* Sleep Zzz */}
      {(emotion === 'sleepy' || isSleeping) && !compact && (
        <g className="animate-zzz" transform={`translate(22, ${isSleeping ? -75 : -190})`}>
          <text
            x="0"
            y="0"
            fontSize="24"
            fontWeight="700"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="4"
            paintOrder="stroke fill"
          >
            Z
          </text>
        </g>
      )}
      {emotion === 'love' && !compact && !mouthAnticipate && (
        <g className="animate-heart" transform="translate(26, -206)">
          <path
            d="M 0 8 C -10 0 -14 -9 -6 -12 C -2 -14 0 -9 0 -9 C 0 -9 2 -14 6 -12 C 14 -9 10 0 0 8 Z"
            fill="#FF3B6B"
            stroke={INK}
            strokeWidth="3.2"
          />
        </g>
      )}
      {mouthAnticipate && !compact && (
        <g transform="translate(0, -200)">
          <path
            d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z"
            fill="#FFE066"
            stroke={INK}
            strokeWidth="2.5"
          />
        </g>
      )}
    </svg>
  );
};

function renderCustomEyes(
  style: string,
  emotion: string,
  cy: number,
  spread: number,
  isSleeping: boolean
) {
  if (emotion === 'sleepy' || emotion === 'love' || isSleeping) {
    return renderEyes(emotion, cy, spread, isSleeping);
  }
  if (emotion === 'angry' || emotion === 'surprised') {
    return renderEyes(emotion, cy, spread, false);
  }
  switch (style) {
    case 'happy':
      return (
        <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round">
          <path d={`M ${-spread - 6} ${cy + 2} Q ${-spread} ${cy - 7} ${-spread + 6} ${cy + 2}`} />
          <path d={`M ${spread - 6} ${cy + 2} Q ${spread} ${cy - 7} ${spread + 6} ${cy + 2}`} />
        </g>
      );
    case 'sleepy':
      return (
        <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round">
          <path d={`M ${-spread - 6} ${cy} Q ${-spread} ${cy + 6} ${-spread + 6} ${cy}`} />
          <path d={`M ${spread - 6} ${cy} Q ${spread} ${cy + 6} ${spread + 6} ${cy}`} />
        </g>
      );
    case 'wink':
      return (
        <>
          <circle cx={-spread} cy={cy} r={4.8} fill={INK} />
          <circle cx={-spread - 1.5} cy={cy - 1.8} r="1.7" fill="#FFFFFF" />
          <path
            d={`M ${spread - 6} ${cy + 2} Q ${spread} ${cy - 6} ${spread + 6} ${cy + 2}`}
            fill="none"
            stroke={INK}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      );
    case 'sparkle':
      return (
        <>
          <circle cx={-spread} cy={cy} r={6.2} fill={INK} />
          <circle cx={-spread - 2} cy={cy - 2.2} r="2.4" fill="#FFFFFF" />
          <circle cx={-spread + 2.2} cy={cy + 2} r="1.1" fill="#FFFFFF" />
          <circle cx={spread} cy={cy} r={6.2} fill={INK} />
          <circle cx={spread - 2} cy={cy - 2.2} r="2.4" fill="#FFFFFF" />
          <circle cx={spread + 2.2} cy={cy + 2} r="1.1" fill="#FFFFFF" />
        </>
      );
    case 'cat':
      return (
        <>
          <ellipse cx={-spread} cy={cy} rx="5.2" ry="6.2" fill={INK} />
          <circle cx={-spread - 1.4} cy={cy - 2} r="1.8" fill="#FFFFFF" />
          <line x1={-spread - 5} y1={cy - 5} x2={-spread - 10} y2={cy - 8} stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx={spread} cy={cy} rx="5.2" ry="6.2" fill={INK} />
          <circle cx={spread - 1.4} cy={cy - 2} r="1.8" fill="#FFFFFF" />
          <line x1={spread + 5} y1={cy - 5} x2={spread + 10} y2={cy - 8} stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );
    default:
      return renderEyes('happy', cy, spread, false);
  }
}

function renderCustomMouth(
  style: string,
  mouthOpen: boolean,
  emotion: string,
  isSleeping: boolean
) {
  if (mouthOpen) {
    return (
      <g>
        <ellipse cx="0" cy="-140" rx="11" ry="9.5" fill="#7D2337" stroke={INK} strokeWidth="3.8" />
        <ellipse cx="0" cy="-134.5" rx="6" ry="3.5" fill="#FF758F" />
      </g>
    );
  }
  if (emotion === 'angry') {
    return <path d="M -9 -138 Q 0 -146 9 -138" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />;
  }
  if (emotion === 'sleepy' || isSleeping) {
    return <ellipse cx="0" cy="-140" rx="4.5" ry="3.2" fill="#7D2337" stroke={INK} strokeWidth="2.8" />;
  }
  if (emotion === 'surprised') {
    return <circle cx="0" cy="-140" r="6" fill="#7D2337" stroke={INK} strokeWidth="3.5" />;
  }
  switch (style) {
    case 'grin':
      return (
        <g>
          <path d="M -11 -144 Q 0 -130 11 -144 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
        </g>
      );
    case 'cat':
      return (
        <path d="M -8 -142 Q -4 -135 0 -141 Q 4 -135 8 -142" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      );
    case 'tiny':
      return <line x1="-5" y1="-140" x2="5" y2="-140" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />;
    case 'kiss':
      return (
        <path d="M -3 -143 Q 3 -141 -1 -139 Q 3 -137 -3 -135" fill="none" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
      );
    case 'oh':
      return <circle cx="0" cy="-140" r="5" fill="#7D2337" stroke={INK} strokeWidth="3.2" />;
    default:
      return <path d="M -10 -143 Q 0 -132 10 -143" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />;
  }
}

function renderCustomGlasses(style: string, color: string) {
  if (style === 'none') return null;
  switch (style) {
    case 'round':
      return (
        <g fill="rgba(255,255,255,0.25)" stroke={color} strokeWidth="3.6">
          <circle cx="-13" cy="-157" r="10.5" />
          <circle cx="13" cy="-157" r="10.5" />
          <line x1="-2.5" y1="-157" x2="2.5" y2="-157" />
        </g>
      );
    case 'square':
      return (
        <g fill="rgba(255,255,255,0.25)" stroke={color} strokeWidth="3.6">
          <rect x="-23" y="-166" width="20" height="17" rx="4" />
          <rect x="3" y="-166" width="20" height="17" rx="4" />
          <line x1="-3" y1="-158" x2="3" y2="-158" />
        </g>
      );
    case 'sun':
      return (
        <g stroke={INK} strokeWidth="3.2">
          <path d="M -25 -163 L -3 -163 L -5 -149 Q -14 -144 -23 -150 Z" fill={color} />
          <path d="M 3 -163 L 25 -163 L 23 -150 Q 14 -144 5 -149 Z" fill={color} />
          <line x1="-3" y1="-161" x2="3" y2="-161" strokeWidth="3.5" />
          <line x1="-20" y1="-159" x2="-15" y2="-152" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
        </g>
      );
    case 'heart':
      return (
        <g stroke={INK} strokeWidth="2.8" fill={color}>
          <path d="M -13 -147 C -23 -154 -25 -166 -17 -166 C -13 -166 -13 -161 -13 -161 C -13 -161 -13 -166 -9 -166 C -1 -166 -3 -154 -13 -147 Z" opacity="0.88" />
          <path d="M 13 -147 C 3 -154 1 -166 9 -166 C 13 -166 13 -161 13 -161 C 13 -161 13 -166 17 -166 C 25 -166 23 -154 13 -147 Z" opacity="0.88" />
          <line x1="-3" y1="-159" x2="3" y2="-159" strokeWidth="3.4" />
        </g>
      );
    case 'star':
      return (
        <g stroke={INK} strokeWidth="2.6" fill={color}>
          <path d="M -13 -169 L -10 -161 L -2 -160 L -8 -155 L -6 -147 L -13 -151 L -20 -147 L -18 -155 L -24 -160 L -16 -161 Z" opacity="0.9" />
          <path d="M 13 -169 L 16 -161 L 24 -160 L 18 -155 L 20 -147 L 13 -151 L 6 -147 L 8 -155 L 2 -160 L 10 -161 Z" opacity="0.9" />
          <line x1="-3" y1="-159" x2="3" y2="-159" strokeWidth="3.2" />
        </g>
      );
    default:
      return null;
  }
}

function renderCustomHat(style: string, color: string, accent: string) {
  if (style === 'none') return null;
  switch (style) {
    case 'cap':
      return (
        <g>
          <path d="M -36 -170 C -36 -204 36 -204 36 -170 Z" fill={color} stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
          <path d="M -6 -177 L 45 -172 C 47 -164 22 -162 -8 -168 Z" fill={accent} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="0" cy="-201" r="5" fill={accent} stroke={INK} strokeWidth="3" />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <circle cx="0" cy="-208" r="10" fill={accent} stroke={INK} strokeWidth="4" />
          <path d="M -35 -172 C -34 -208 34 -208 35 -172 Z" fill={color} stroke={INK} strokeWidth="4.5" />
          <rect x="-38" y="-182" width="76" height="16" rx="8" fill={color} stroke={INK} strokeWidth="4.2" />
        </g>
      );
    case 'crown':
      return (
        <g transform="translate(0, -196)">
          <path d="M -22 10 L -24 -14 L -10 -2 L 0 -19 L 10 -2 L 24 -14 L 22 10 Z" fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="0" cy="1" r="4" fill="#FF3B6B" stroke={INK} strokeWidth="2.4" />
        </g>
      );
    case 'bow':
      return (
        <g transform="translate(22, -194) rotate(14)">
          <path d="M 0 0 L -18 -11 C -22 -4 -22 4 -18 11 Z" fill={color} stroke={INK} strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M 0 0 L 18 -11 C 22 -4 22 4 18 11 Z" fill={color} stroke={INK} strokeWidth="3.8" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="6" fill={accent} stroke={INK} strokeWidth="3.2" />
        </g>
      );
    case 'bucket':
      return (
        <g>
          <path d="M -32 -176 L -26 -202 L 26 -202 L 32 -176 Z" fill={color} stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
          <path d="M -46 -172 Q 0 -164 46 -172 Q 36 -184 -36 -184 Z" fill={color} stroke={INK} strokeWidth="4.2" strokeLinejoin="round" />
        </g>
      );
    case 'cat-ears':
      return (
        <g>
          <path d="M -34 -176 L 34 -176" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
          <path d="M -31 -178 L -28 -206 L -10 -186 Z" fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M -25 -184 L -23 -197 L -15 -188 Z" fill="#FFB3C6" />
          <path d="M 31 -178 L 28 -206 L 10 -186 Z" fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M 25 -184 L 23 -197 L 15 -188 Z" fill="#FFB3C6" />
        </g>
      );
    default:
      return null;
  }
}

function renderWornGlassesProp(kind: PropKind) {
  switch (kind) {
    case 'starglasses':
      return (
        <g stroke={INK} strokeWidth="2.8" fill="#FFD60A">
          <path d="M -13 -170 L -9.5 -161 L -1 -160 L -7.5 -154 L -5.5 -146 L -13 -150.5 L -20.5 -146 L -18.5 -154 L -25 -160 L -16.5 -161 Z" opacity="0.94" />
          <path d="M 13 -170 L 16.5 -161 L 25 -160 L 18.5 -154 L 20.5 -146 L 13 -150.5 L 5.5 -146 L 7.5 -154 L 1 -160 L 9.5 -161 Z" opacity="0.94" />
          <line x1="-2.5" y1="-159" x2="2.5" y2="-159" strokeWidth="3.4" />
        </g>
      );
    case 'heartglasses':
      return (
        <g stroke={INK} strokeWidth="2.8" fill="#FF5D8F">
          <path d="M -13 -146 C -24 -154 -26 -167 -17.5 -167 C -13 -167 -13 -161.5 -13 -161.5 C -13 -161.5 -13 -167 -8.5 -167 C 0 -167 -2 -154 -13 -146 Z" opacity="0.92" />
          <path d="M 13 -146 C 2 -154 0 -167 8.5 -167 C 13 -167 13 -161.5 13 -161.5 C 13 -161.5 13 -167 17.5 -167 C 26 -167 24 -154 13 -146 Z" opacity="0.92" />
          <line x1="-3" y1="-159" x2="3" y2="-159" strokeWidth="3.4" />
        </g>
      );
    case 'glasses':
      return (
        <g fill="rgba(76, 201, 240, 0.42)" stroke={INK} strokeWidth="3.6">
          <circle cx="-13" cy="-157" r="11" />
          <circle cx="13" cy="-157" r="11" />
          <line x1="-2" y1="-157" x2="2" y2="-157" />
        </g>
      );
    default:
      return null;
  }
}

function renderWornHeadProp(kind: PropKind) {
  switch (kind) {
    case 'crown':
      return (
        <g transform="translate(0, -193)">
          <path
            d="M -24 10 L -26 -15 L -11 -2 L 0 -21 L 11 -2 L 26 -15 L 24 10 Z"
            fill="#FFD60A"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0" r="4.2" fill="#FF3B6B" stroke={INK} strokeWidth="2.4" />
          <circle cx="-13" cy="2" r="3" fill="#4CC9F0" stroke={INK} strokeWidth="2" />
          <circle cx="13" cy="2" r="3" fill="#4CC9F0" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'sunhat':
      return (
        <g transform="translate(0, -182)">
          <ellipse cx="0" cy="0" rx="52" ry="11" fill="#FDE047" stroke={INK} strokeWidth="4" />
          <path
            d="M -27 -2 C -26 -29 26 -29 27 -2 Z"
            fill="#FACC15"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M -26 -6 Q 0 1 26 -6" fill="none" stroke="#FF5D8F" strokeWidth="7" strokeLinecap="round" />
        </g>
      );
    case 'bunnyears':
      return (
        <g transform="translate(0, -186)">
          <path d="M -30 4 Q 0 -6 30 4" fill="none" stroke="#FF70A6" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="-16" cy="-24" rx="9" ry="26" transform="rotate(-12 -16 -24)" fill="#FFFFFF" stroke={INK} strokeWidth="3.8" />
          <ellipse cx="-16" cy="-24" rx="4.5" ry="16" transform="rotate(-12 -16 -24)" fill="#FFB3C6" />
          <ellipse cx="16" cy="-24" rx="9" ry="26" transform="rotate(12 16 -24)" fill="#FFFFFF" stroke={INK} strokeWidth="3.8" />
          <ellipse cx="16" cy="-24" rx="4.5" ry="16" transform="rotate(12 16 -24)" fill="#FFB3C6" />
        </g>
      );
    case 'bluecap':
      return (
        <g>
          <path
            d="M -36 -170 C -36 -205 36 -205 36 -170 Z"
            fill="#3A86FF"
            stroke={INK}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M -6 -176 L 45 -171 C 47 -163 22 -161 -8 -167 Z"
            fill="#1D4ED8"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="-202" r="4.8" fill="#FFD60A" stroke={INK} strokeWidth="2.8" />
        </g>
      );
    default:
      return null;
  }
}

function renderMessyHair(color: string) {
  return (
    <g fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path d="M -30 -184 L -50 -204 L -20 -196 L -14 -222 L -2 -198 L 14 -220 L 20 -196 L 48 -206 L 34 -182 Z" />
      <path d="M -34 -166 L -54 -158 L -36 -150" />
      <path d="M 34 -166 L 54 -156 L 36 -148" />
    </g>
  );
}


