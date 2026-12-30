import React from 'react';
import { DESIGNER_WORLD_WIDTH, FLOOR_Y, HomeDesignerState, INK, WORLD_HEIGHT } from '../game/types';
import { getFloorStyle, getWallStyle } from '../game/designerData';

interface DesignerBackdropProps {
  designer: HomeDesignerState;
}

const ROOM_WIDTH = DESIGNER_WORLD_WIDTH / 3; // 800px each (Dormitorio, Living, Cocina/Baño)

export const DesignerBackdrop: React.FC<DesignerBackdropProps> = ({ designer }) => {
  return (
    <svg
      width={DESIGNER_WORLD_WIDTH}
      height={WORLD_HEIGHT}
      viewBox={`0 0 ${DESIGNER_WORLD_WIDTH} ${WORLD_HEIGHT}`}
      className="pointer-events-none block select-none"
    >
      <defs>
        {designer.rooms.map((room, i) => {
          const wall = getWallStyle(room.wall);
          if (!wall.pattern) return null;
          const pid = `des-wall-pat-${i}`;
          return (
            <pattern key={pid} id={pid} width="84" height="84" patternUnits="userSpaceOnUse">
              <rect width="84" height="84" fill={wall.baseColor} />
              {wall.pattern === 'stars' && (
                <path
                  d="M 22 10 L 25 18 L 33 19 L 27 24 L 29 32 L 22 27 L 15 32 L 17 24 L 11 19 L 19 18 Z"
                  fill={wall.accentColor}
                  opacity="0.85"
                />
              )}
              {wall.pattern === 'clouds' && (
                <path
                  d="M 18 46 C 18 36 28 32 34 38 C 38 26 56 26 60 38 C 70 36 74 44 68 50 L 22 50 Z"
                  fill={wall.accentColor}
                  opacity="0.9"
                />
              )}
              {wall.pattern === 'stripes' && (
                <rect x="0" y="0" width="32" height="84" fill={wall.accentColor} opacity="0.55" />
              )}
              {wall.pattern === 'dots' && (
                <>
                  <circle cx="20" cy="20" r="8" fill={wall.accentColor} opacity="0.5" />
                  <circle cx="62" cy="62" r="8" fill={wall.accentColor} opacity="0.5" />
                </>
              )}
              {wall.pattern === 'hearts' && (
                <path
                  d="M 42 54 C 24 40 24 24 34 24 C 39 24 42 30 42 30 C 42 30 45 24 50 24 C 60 24 60 40 42 54 Z"
                  fill={wall.accentColor}
                  opacity="0.5"
                />
              )}
              {wall.pattern === 'tiles' && (
                <>
                  <rect x="2" y="2" width="38" height="38" rx="4" fill={wall.accentColor} opacity="0.55" />
                  <rect x="44" y="44" width="38" height="38" rx="4" fill={wall.accentColor} opacity="0.55" />
                </>
              )}
            </pattern>
          );
        })}
      </defs>

      {designer.rooms.map((room, i) => {
        const rx = i * ROOM_WIDTH;
        const wall = getWallStyle(room.wall);
        const floor = getFloorStyle(room.floor);
        const wallFill = wall.pattern ? `url(#des-wall-pat-${i})` : wall.baseColor;
        const floorH = WORLD_HEIGHT - FLOOR_Y;

        return (
          <g key={i} transform={`translate(${rx}, 0)`}>
            {/* Wall */}
            <rect x="0" y="0" width={ROOM_WIDTH} height={FLOOR_Y} fill={wallFill} />

            {/* Sunny Cartoon Window in each empty room */}
            <g transform={`translate(${i === 0 ? 110 : i === 1 ? 260 : 490}, 122)`}>
              <rect x="0" y="0" width="210" height="175" rx="20" fill="#B6E9FF" stroke={INK} strokeWidth="6" />
              <circle cx="156" cy="48" r="22" fill="#FFE066" />
              <path d="M 20 120 Q 52 94 82 118 Q 108 106 130 126 L 20 126 Z" fill="#FFFFFF" opacity="0.9" />
              <line x1="105" y1="0" x2="105" y2="175" stroke={INK} strokeWidth="5.5" />
              <line x1="0" y1="90" x2="210" y2="90" stroke={INK} strokeWidth="5.5" />
              <rect x="-12" y="168" width="234" height="16" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
            </g>

            {/* Ceiling molding */}
            <rect x="0" y="0" width={ROOM_WIDTH} height="22" fill="#FFFFFF" opacity="0.6" />
            {/* Baseboard */}
            <rect x="0" y={FLOOR_Y - 22} width={ROOM_WIDTH} height="22" fill="#FFFFFF" stroke={INK} strokeWidth="4" />

            {/* Floor */}
            <rect x="0" y={FLOOR_Y} width={ROOM_WIDTH} height={floorH} fill={floor.baseColor} />
            {floor.kind === 'wood' && (
              <g stroke={floor.accentColor} strokeWidth="3.5" opacity="0.8">
                <line x1="0" y1={FLOOR_Y + 34} x2={ROOM_WIDTH} y2={FLOOR_Y + 34} />
                <line x1="0" y1={FLOOR_Y + 70} x2={ROOM_WIDTH} y2={FLOOR_Y + 70} />
                <line x1="0" y1={FLOOR_Y + 106} x2={ROOM_WIDTH} y2={FLOOR_Y + 106} />
                {[120, 280, 460, 650].map((px) => (
                  <line key={px} x1={px} y1={FLOOR_Y} x2={px - 22} y2={FLOOR_Y + floorH} opacity="0.45" />
                ))}
              </g>
            )}
            {floor.kind === 'rug' && (
              <g stroke={floor.accentColor} strokeWidth="3" strokeDasharray="6 10" opacity="0.6">
                <line x1="0" y1={FLOOR_Y + 26} x2={ROOM_WIDTH} y2={FLOOR_Y + 26} />
                <line x1="0" y1={FLOOR_Y + 62} x2={ROOM_WIDTH} y2={FLOOR_Y + 62} />
                <line x1="0" y1={FLOOR_Y + 98} x2={ROOM_WIDTH} y2={FLOOR_Y + 98} />
              </g>
            )}
            {floor.kind === 'tile' && (
              <g>
                {Array.from({ length: 10 }).map((_, col) => (
                  <React.Fragment key={col}>
                    {col % 2 === 0 && (
                      <rect
                        x={col * 80}
                        y={FLOOR_Y}
                        width="80"
                        height="68"
                        fill={floor.accentColor}
                        opacity="0.7"
                      />
                    )}
                    {col % 2 === 1 && (
                      <rect
                        x={col * 80}
                        y={FLOOR_Y + 68}
                        width="80"
                        height="68"
                        fill={floor.accentColor}
                        opacity="0.7"
                      />
                    )}
                  </React.Fragment>
                ))}
              </g>
            )}

            {/* Floor horizon border */}
            <line x1="0" y1={FLOOR_Y} x2={ROOM_WIDTH} y2={FLOOR_Y} stroke={INK} strokeWidth="5" />

            {/* Soft room divider post */}
            {i > 0 && (
              <rect
                x="-8"
                y="0"
                width="16"
                height={WORLD_HEIGHT}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth="4.5"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};
