import React, { useState } from 'react';
import {
  Armchair,
  Lamp,
  Paintbrush,
  X,
} from 'lucide-react';
import {
  FloorStyleId,
  FurnitureKind,
  HomeDesignerState,
  WallStyleId,
  WalletState,
} from '../game/types';
import {
  DECOR_PROP_ITEMS,
  DecorPropCatalogItem,
  FLOOR_STYLES,
  FURNITURE_CATALOG,
  WALL_STYLES,
  getDecorPropPrice,
  getFurniturePrice,
} from '../game/designerData';
import { FurnitureSvg } from './FurnitureSvg';
import { PropSvg } from './PropSvg';
import { MillionaireWallet } from './MillionaireWallet';
import { SpriteSheetRegistry } from '../game/spriteSlicer';
import { sound } from '../game/sound';

type CatalogTab = 'surfaces' | 'furniture' | 'decor';

interface HomeDesignerCatalogProps {
  designer: HomeDesignerState;
  activeRoomIndex: 0 | 1 | 2;
  spriteRegistry: SpriteSheetRegistry;
  wallet: WalletState;
  onClaimVipCash: () => void;
  onSelectRoom: (idx: 0 | 1 | 2) => void;
  onChangeWall: (roomIdx: 0 | 1 | 2, wall: WallStyleId) => void;
  onChangeFloor: (roomIdx: 0 | 1 | 2, floor: FloorStyleId) => void;
  onSpawnFurniture: (kind: FurnitureKind, price: number) => void;
  onSpawnDecorProp: (item: DecorPropCatalogItem, price: number) => void;
  onClose: () => void;
  hideSurfaces?: boolean;
}

const ROOM_LABELS: Array<{ idx: 0 | 1 | 2; name: string }> = [
  { idx: 0, name: 'Dormitorio' },
  { idx: 1, name: 'Living' },
  { idx: 2, name: 'Cocina/Baño' },
];

export const HomeDesignerCatalog: React.FC<HomeDesignerCatalogProps> = ({
  designer,
  activeRoomIndex,
  spriteRegistry,
  wallet,
  onClaimVipCash,
  onSelectRoom,
  onChangeWall,
  onChangeFloor,
  onSpawnFurniture,
  onSpawnDecorProp,
  onClose,
  hideSurfaces = false,
}) => {
  const [tab, setTab] = useState<CatalogTab>('furniture');

  const bigFurniture = FURNITURE_CATALOG.filter((f) => f.group === 'furniture');
  const decorFurniture = FURNITURE_CATALOG.filter((f) => f.group === 'decor');
  const curRoom = designer.rooms[activeRoomIndex];

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-3 sm:pb-3">
      <div className="mx-auto max-w-[1060px] overflow-hidden rounded-[22px] sm:rounded-[28px] border-[4px] sm:border-[5px] border-[#2D232E] bg-[#FFFDF7] shadow-[0_8px_0_#2D232E]">
        {/* Top Bar with visual tabs + close */}
        <div className="flex items-center justify-between gap-2 border-b-[4px] border-[#2D232E] bg-[#FFE066] px-2.5 py-2 sm:px-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:gap-2">
            {!hideSurfaces && (
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playUI();
                  setTab('surfaces');
                }}
                className={`cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-[14px] px-2.5 py-1 text-xs font-bold sm:gap-1.5 sm:rounded-[16px] sm:px-3.5 sm:py-1.5 sm:text-sm ${
                  tab === 'surfaces' ? 'bg-[#4CC9F0] text-[#2D232E]' : 'bg-white text-[#2D232E]'
                }`}
              >
                <Paintbrush className="h-4 w-4" strokeWidth={2.9} />
                <span className="whitespace-nowrap">Paredes</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sound.unlock();
                sound.playUI();
                setTab('furniture');
              }}
              className={`cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-[14px] px-2.5 py-1 text-xs font-bold sm:gap-1.5 sm:rounded-[16px] sm:px-3.5 sm:py-1.5 sm:text-sm ${
                tab === 'furniture' ? 'bg-[#FF70A6] text-white' : 'bg-white text-[#2D232E]'
              }`}
            >
              <Armchair className="h-4 w-4" strokeWidth={2.9} />
              <span>Muebles</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.unlock();
                sound.playUI();
                setTab('decor');
              }}
              className={`cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-[14px] px-2.5 py-1 text-xs font-bold sm:gap-1.5 sm:rounded-[16px] sm:px-3.5 sm:py-1.5 sm:text-sm ${
                tab === 'decor' ? 'bg-[#A8E6CF] text-[#2D232E]' : 'bg-white text-[#2D232E]'
              }`}
            >
              <Lamp className="h-4 w-4" strokeWidth={2.9} />
              <span>Decor</span>
            </button>
          </div>

          {tab === 'surfaces' && (
            <div className="flex items-center gap-1.5">
              {ROOM_LABELS.map((r) => (
                <button
                  key={r.idx}
                  type="button"
                  onClick={() => {
                    sound.playUI();
                    onSelectRoom(r.idx);
                  }}
                  className={`cursor-pointer rounded-full border-[3px] border-[#2D232E] px-2.5 py-0.5 text-xs font-bold ${
                    activeRoomIndex === r.idx ? 'bg-[#2D232E] text-white' : 'bg-white text-[#2D232E]'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <MillionaireWallet wallet={wallet} onClaimVipCash={onClaimVipCash} compact />
            <button
              type="button"
              aria-label="Cerrar catálogo"
              onClick={() => {
                sound.unlock();
                sound.playUI();
                onClose();
              }}
              className="cartoon-btn flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#FF595E] text-white"
            >
              <X className="h-5 w-5" strokeWidth={3.2} />
            </button>
          </div>
        </div>

        {/* Horizontal Scrollable Shelf */}
        <div className="flex items-center gap-3 overflow-x-auto px-4 py-3">
          {tab === 'surfaces' && (
            <>
              <div className="flex shrink-0 items-center gap-2 border-r-[3px] border-[#2D232E]/20 pr-3">
                {WALL_STYLES.map((w) => {
                  const active = curRoom.wall === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      title={w.label}
                      onClick={() => {
                        sound.unlock();
                        sound.playMagic();
                        onChangeWall(activeRoomIndex, w.id);
                      }}
                      className={`cartoon-btn flex h-[68px] w-[66px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-[18px] p-1 ${
                        active ? 'ring-4 ring-[#FF70A6]' : ''
                      }`}
                      style={{
                        backgroundColor: w.baseColor,
                        backgroundImage:
                          w.pattern === 'stripes'
                            ? `repeating-linear-gradient(90deg, ${w.baseColor}, ${w.baseColor} 10px, ${w.accentColor} 10px, ${w.accentColor} 20px)`
                            : w.pattern === 'dots'
                            ? `radial-gradient(${w.accentColor} 4px, transparent 4px)`
                            : undefined,
                        backgroundSize: w.pattern === 'dots' ? '16px 16px' : undefined,
                      }}
                    >
                      <span className="mt-auto rounded-full bg-white/85 px-1.5 text-[9px] font-bold text-[#2D232E]">
                        {w.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {FLOOR_STYLES.map((f) => {
                  const active = curRoom.floor === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      title={f.label}
                      onClick={() => {
                        sound.unlock();
                        sound.playPopIn();
                        onChangeFloor(activeRoomIndex, f.id);
                      }}
                      className={`cartoon-btn flex h-[68px] w-[68px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-[18px] p-1 ${
                        active ? 'ring-4 ring-[#4CC9F0]' : ''
                      }`}
                      style={{
                        backgroundColor: f.baseColor,
                        backgroundImage:
                          f.kind === 'tile'
                            ? `linear-gradient(45deg, ${f.accentColor} 25%, transparent 25%), linear-gradient(-45deg, ${f.accentColor} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${f.accentColor} 75%), linear-gradient(-45deg, transparent 75%, ${f.accentColor} 75%)`
                            : f.kind === 'wood'
                            ? `repeating-linear-gradient(0deg, ${f.baseColor}, ${f.baseColor} 12px, ${f.accentColor} 12px, ${f.accentColor} 15px)`
                            : undefined,
                        backgroundSize: f.kind === 'tile' ? '20px 20px' : undefined,
                      }}
                    >
                      <span className="mt-auto rounded-full bg-white/85 px-1.5 text-[9px] font-bold text-[#2D232E]">
                        {f.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'furniture' &&
            bigFurniture.map((item) => {
              const s = Math.min(54 / item.width, 46 / item.height);
              const price = getFurniturePrice(item.kind);
              return (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    onSpawnFurniture(item.kind, price);
                  }}
                  className="cartoon-btn relative flex h-[90px] w-[86px] shrink-0 cursor-pointer flex-col items-center justify-between rounded-[20px] bg-white p-1.5 hover:bg-[#FFF5F9]"
                >
                  <span className="absolute -top-2 -right-2 rounded-full border-[2.5px] border-[#2D232E] bg-[#FFD60A] px-1.5 text-[10px] font-black text-[#2D232E]">
                    ${price}
                  </span>
                  <div className="flex h-[52px] w-full items-center justify-center overflow-hidden">
                    <div style={{ transform: `scale(${s})` }}>
                      <FurnitureSvg kind={item.kind} width={item.width} height={item.height} isOn />
                    </div>
                  </div>
                  <span className="truncate text-[10px] font-bold text-[#2D232E]">
                    {item.label}
                  </span>
                </button>
              );
            })}

          {tab === 'decor' && (
            <>
              {decorFurniture.map((item) => {
                const s = Math.min(52 / item.width, 44 / item.height);
                const price = getFurniturePrice(item.kind);
                return (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      onSpawnFurniture(item.kind, price);
                    }}
                    className="cartoon-btn relative flex h-[86px] w-[80px] sm:h-[90px] sm:w-[86px] shrink-0 cursor-pointer flex-col items-center justify-between rounded-[18px] sm:rounded-[20px] bg-white p-1.5 hover:bg-[#ECFFF7]"
                  >
                    <span className="absolute -top-2 -right-2 rounded-full border-[2.5px] border-[#2D232E] bg-[#FFD60A] px-1.5 text-[10px] font-black text-[#2D232E]">
                      ${price}
                    </span>
                    <div className="flex h-[48px] sm:h-[52px] w-full items-center justify-center overflow-hidden">
                      <div style={{ transform: `scale(${s})` }}>
                        <FurnitureSvg kind={item.kind} width={item.width} height={item.height} isOn />
                      </div>
                    </div>
                    <span className="truncate text-[10px] font-bold text-[#2D232E]">
                      {item.label}
                    </span>
                  </button>
                );
              })}

              {DECOR_PROP_ITEMS.map((item) => {
                const price = getDecorPropPrice(item.propKind);
                return (
                  <button
                    key={item.propKind}
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      onSpawnDecorProp(item, price);
                    }}
                    className="cartoon-btn relative flex h-[86px] w-[80px] sm:h-[90px] sm:w-[86px] shrink-0 cursor-pointer flex-col items-center justify-between rounded-[18px] sm:rounded-[20px] bg-[#FFF8E7] p-1.5 hover:bg-[#FFF1CC]"
                  >
                    <span className="absolute -top-2 -right-2 rounded-full border-[2.5px] border-[#2D232E] bg-[#FFD60A] px-1.5 text-[10px] font-black text-[#2D232E]">
                      ${price}
                    </span>
                    <div className="flex h-[48px] sm:h-[52px] w-full items-center justify-center">
                      <PropSvg
                        kind={item.propKind}
                        scale={0.86}
                        isOn={item.propKind === 'iphone'}
                        sheetImageUrl={spriteRegistry.props[item.propKind]}
                      />
                    </div>
                    <span className="truncate text-[10px] font-bold text-[#2D232E]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
