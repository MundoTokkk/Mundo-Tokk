import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Armchair,
  BookOpen,
  Camera,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cloud,
  Crown,
  DoorOpen,
  FlipHorizontal2,
  Gamepad2,
  Map as MapIcon,
  Moon,
  Music,
  Paintbrush,
  Palette,
  PartyPopper,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  Tv,
  UserPlus,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CharacterState,
  Emotion,
  FLOOR_Y,
  FloorStyleId,
  FurnitureKind,
  HomeDesignerState,
  Particle,
  PropCategory,
  PropItem,
  PropKind,
  SceneId,
  SceneInteractiveState,
  WORLD_HEIGHT,
  WallStyleId,
  WalletState,
  getSceneWidth,
} from '../game/types';
import {
  SCENE_META,
  SCENE_SEATS,
  SCENE_ZONES,
  getHandOffsets,
  getHeadPosition,
  getMansionSeats,
  getMansionZones,
  getMouthPosition,
} from '../game/data';
import {
  DecorPropCatalogItem,
  buildDesignerSeats,
  getFurnitureMeta,
} from '../game/designerData';
import { CustomBackgrounds, SpriteSheetRegistry } from '../game/spriteSlicer';
import { FoodParkForeground, SceneBackdrop } from './SceneBackdrop';
import { MansionBackdrop, MansionWaterForeground, RGB_COLORS } from './MansionBackdrop';
import { PetDaycareBackdrop, PetDaycareForeground } from './PetDaycareBackdrop';
import { ElevatorCabinOverlay } from './ElevatorCabinOverlay';
import { MemotestModal } from './MemotestModal';
import { CharacterCreatorModal } from './CharacterCreatorModal';
import { StickerAlbumModal } from './StickerAlbumModal';
import { KitchenCookingModal } from './KitchenCookingModal';
import { PolaroidCameraModal } from './PolaroidCameraModal';
import { AlbumState, KITCHEN_RECIPES, SECRET_CRUMPETS } from '../game/albumData';
import { DesignerBackdrop } from './DesignerBackdrop';
import { FurnitureSvg } from './FurnitureSvg';
import { HomeDesignerCatalog } from './HomeDesignerCatalog';
import { MillionaireWallet } from './MillionaireWallet';
import { CharacterSvg, FacePaintStyle } from './CharacterSvg';
import { PropSvg } from './PropSvg';
import { CharacterDock } from './CharacterDock';
import { FoodStallMenuModal } from './FoodStallMenuModal';
import { HouseChoresModal } from './HouseChoresModal';
import {
  FOOD_STALLS,
  FoodStallId,
  FoodStallMeta,
  HOUSE_CHORES,
  StallMenuItem,
} from '../game/economyData';
import { TV_MUSIC_TRACKS, TvMusicTrackId, sound } from '../game/sound';

const EMOTIONS: Emotion[] = ['happy', 'angry', 'surprised', 'sleepy', 'love'];

interface SceneViewProps {
  sceneId: SceneId;
  characters: CharacterState[];
  propsList: PropItem[];
  interactive: SceneInteractiveState;
  muted: boolean;
  onToggleMute: () => void;
  onBackToMap: () => void;
  onUpdateCharacters: React.Dispatch<React.SetStateAction<CharacterState[]>>;
  onUpdateProps: React.Dispatch<React.SetStateAction<PropItem[]>>;
  onUpdateInteractive: (updater: (prev: SceneInteractiveState) => SceneInteractiveState) => void;
  onRefillSceneProps: () => void;
  onOpenAssetManager: () => void;
  onOpenMasterPanel?: () => void;
  spriteRegistry: SpriteSheetRegistry;
  customBackgrounds: CustomBackgrounds;
  initialRoom?: 'living' | 'kitchen' | null;
  viewportCenterXRef?: React.MutableRefObject<number>;
  homeDesigner: HomeDesignerState;
  onUpdateHomeDesigner: React.Dispatch<React.SetStateAction<HomeDesignerState>>;
  wallet: WalletState;
  onClaimVipCash: () => void;
  onEarnCoins?: (amount: number) => void;
  onSpendCoins: (amount: number) => boolean;
  activePlotName?: string;
  completedChoreIds: string[];
  helperParentId: string | null;
  familyBonusClaimed: boolean;
  onSelectHelperParent: (parentId: string | null) => void;
  onCompleteChore: (choreId: string, totalEarned: number) => void;
  onClaimFamilyBonus: (amount: number) => void;
  onResetChoresDay: () => void;
  album: AlbumState;
  onCreateCharacter: (char: Omit<CharacterState, 'id' | 'sceneId' | 'x' | 'y' | 'mansionFloor'>) => void;
  onUnlockCrumpet: (kind: PropKind) => void;
  onUnlockRecipe: (recipeId: string, rewardCoins: number) => void;
}

type DragState =
  | {
      kind: 'pan';
      startClientX: number;
      startScrollX: number;
    }
  | {
      kind: 'char';
      charId: string;
      fromDock: boolean;
      startClientX: number;
      startClientY: number;
      startTime: number;
      offsetX: number;
      offsetY: number;
      moved: boolean;
    }
  | {
      kind: 'prop';
      propId: string;
      startClientX: number;
      startClientY: number;
      offsetX: number;
      offsetY: number;
      moved: boolean;
    }
  | {
      kind: 'furniture';
      furnitureId: string;
      startClientX: number;
      startClientY: number;
      startTime: number;
      offsetX: number;
      offsetY: number;
      lastX: number;
      lastY: number;
      moved: boolean;
    };

export const SceneView: React.FC<SceneViewProps> = ({
  sceneId,
  characters,
  propsList,
  interactive,
  muted,
  onToggleMute,
  onBackToMap,
  onUpdateCharacters,
  onUpdateProps,
  onUpdateInteractive,
  onRefillSceneProps,
  onOpenAssetManager,
  onOpenMasterPanel,
  spriteRegistry,
  customBackgrounds,
  initialRoom,
  viewportCenterXRef,
  homeDesigner,
  onUpdateHomeDesigner,
  wallet,
  onClaimVipCash,
  onEarnCoins,
  onSpendCoins,
  activePlotName,
  completedChoreIds,
  helperParentId,
  familyBonusClaimed,
  onSelectHelperParent,
  onCompleteChore,
  onClaimFamilyBonus,
  onResetChoresDay,
  album,
  onCreateCharacter,
  onUnlockCrumpet,
  onUnlockRecipe,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const [scrollX, setScrollX] = useState(0);
  const [dockOpen, setDockOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [trashHover, setTrashHover] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [magnetTarget, setMagnetTarget] = useState<{
    charId: string;
    hand: 'left' | 'right';
  } | null>(null);
  const [mouthTargetCharId, setMouthTargetCharId] = useState<string | null>(null);
  const [activeDragKind, setActiveDragKind] = useState<
    'none' | 'pan' | 'char' | 'prop' | 'furniture'
  >('none');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [pianoNoteIdx, setPianoNoteIdx] = useState(0);
  const [elevatorOpen, setElevatorOpen] = useState(true);
  const [elevatorMoving, setElevatorMoving] = useState<'up' | 'down' | null>(null);
  const [insideElevator, setInsideElevator] = useState(false);
  const [elevatorPassengerIds, setElevatorPassengerIds] = useState<string[]>([]);
  const [activeStallId, setActiveStallId] = useState<FoodStallId | null>(null);
  const [showChores, setShowChores] = useState(false);
  const [tvMusicTrack, setTvMusicTrack] = useState<TvMusicTrackId>('pop');
  const [tvMusicPlaying, setTvMusicPlaying] = useState(true);
  const [showMemotest, setShowMemotest] = useState(false);
  const [showTvMemotest, setShowTvMemotest] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [showCreator, setShowCreator] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);
  const [showKitchen, setShowKitchen] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isNight, setIsNight] = useState(false);
  const [isParty, setIsParty] = useState(false);
  const [partyMusicPlaying, setPartyMusicPlaying] = useState(false);
  const [paintBrushMode, setPaintBrushMode] = useState(false);
  const [facePaintByCharId, setFacePaintByCharId] = useState<Record<string, FacePaintStyle>>({});
  const [partyBalloons, setPartyBalloons] = useState<
    Array<{ id: string; x: number; y: number; color: string; size: number; dur: number }>
  >([]);
  const [partyFoam, setPartyFoam] = useState<
    Array<{ id: string; x: number; y: number; r: number; tint: string }>
  >([]);

  const dragRef = useRef<DragState | null>(null);
  const justDraggedFromDockRef = useRef(false);
  const zCounterRef = useRef(20);
  const panAnimRef = useRef<number | null>(null);
  const holdPanRef = useRef<number | null>(null);

  // Measure viewport (including mobile visualViewport & orientation changes) & compute crisp scale
  useEffect(() => {
    const updateSize = () => {
      const vv = window.visualViewport;
      setViewport({
        w: vv ? vv.width : window.innerWidth,
        h: vv ? vv.height : window.innerHeight,
      });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    window.visualViewport?.addEventListener('resize', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
      window.visualViewport?.removeEventListener('resize', updateSize);
    };
  }, []);

  const isPortrait = viewport.h > viewport.w;

  const scale = useMemo(() => {
    if (isPortrait) {
      // On portrait phones, show a comfortable ~560px wide room slice instead of over-zooming
      return Math.max(0.45, Math.min(viewport.h / WORLD_HEIGHT, viewport.w / 560));
    }
    // On landscape phones, tablets & PCs, fit the full 720px virtual height edge-to-edge
    return Math.max(0.45, viewport.h / WORLD_HEIGHT);
  }, [viewport.h, viewport.w, isPortrait]);

  const worldOffsetY = useMemo(() => {
    return Math.max(0, (viewport.h - WORLD_HEIGHT * scale) * 0.5);
  }, [viewport.h, scale]);

  const sceneWidth = getSceneWidth(sceneId);

  const maxScroll = useMemo(() => {
    const scaledWorldW = sceneWidth * scale;
    return Math.max(0, scaledWorldW - viewport.w);
  }, [sceneWidth, scale, viewport.w]);

  useEffect(() => {
    if (viewportCenterXRef) {
      viewportCenterXRef.current = (scrollX + viewport.w * 0.5) / scale;
    }
  }, [scrollX, viewport.w, scale, viewportCenterXRef]);

  const clampScroll = useCallback(
    (val: number) => Math.max(0, Math.min(maxScroll, val)),
    [maxScroll]
  );

  // Set initial camera framing per scene (and jump directly to Kitchen when requested!)
  useEffect(() => {
    setCatalogOpen(false);
    setSelectedFurnitureId(null);
    if (sceneId === 'house' && initialRoom === 'kitchen') {
      setScrollX(Math.max(0, Math.min(maxScroll, 1200 * scale)));
      return;
    }
    const ratio = SCENE_META[sceneId].initialScroll;
    setScrollX(Math.max(0, Math.min(maxScroll, maxScroll * ratio)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneId, initialRoom]);

  useEffect(() => {
    setScrollX((prev) => clampScroll(prev));
  }, [clampScroll]);

  const clientToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      const localX = clientX - (rect?.left ?? 0);
      const localY = clientY - (rect?.top ?? 0);
      return {
        x: (localX + scrollX) / scale,
        y: (localY - worldOffsetY) / scale,
      };
    },
    [scrollX, scale, worldOffsetY]
  );

  const spawnParticles = useCallback(
    (
      x: number,
      y: number,
      colors: string[],
      shapes: Particle['shape'][],
      count = 10,
      spread = 70
    ) => {
      const newOnes: Particle[] = Array.from({ length: count }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const dist = spread * (0.55 + Math.random() * 0.65);
        return {
          id: `p-${Date.now()}-${Math.random()}-${i}`,
          x,
          y,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 28,
          rot: (Math.random() - 0.5) * 320,
          color: colors[i % colors.length],
          shape: shapes[i % shapes.length],
          size: 10 + Math.random() * 10,
          duration: 560 + Math.random() * 280,
        };
      });
      setParticles((prev) => [...prev, ...newOnes]);
      window.setTimeout(() => {
        const ids = new Set(newOnes.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 950);
    },
    []
  );

  const mansionFloor = interactive.mansionFloor ?? 1;

  const isTvMusicChannelActive =
    sceneId === 'house' &&
    mansionFloor === 1 &&
    interactive.tvChannel === 3 &&
    !insideElevator &&
    !showTvMemotest;

  // Strictly stop room music & end local party whenever leaving the floor, entering the elevator, or changing scene!
  const prevRoomKeyRef = useRef<string>(`${sceneId}:${mansionFloor}`);
  useEffect(() => {
    const roomKey = `${sceneId}:${mansionFloor}`;
    const changedRoom = prevRoomKeyRef.current !== roomKey;
    prevRoomKeyRef.current = roomKey;
    if (changedRoom || insideElevator) {
      sound.stopTvMusic();
      setTvMusicPlaying(false);
      setPartyMusicPlaying(false);
      if (changedRoom) {
        setIsParty(false);
        setPartyBalloons([]);
        setPartyFoam([]);
        setPaintBrushMode(false);
      }
    }
  }, [sceneId, mansionFloor, insideElevator]);

  useEffect(() => {
    const shouldPlayTv = isTvMusicChannelActive && tvMusicPlaying && !muted;
    const shouldPlayParty = isParty && partyMusicPlaying && !isTvMusicChannelActive && !insideElevator && !muted;
    if (shouldPlayTv) {
      sound.unlock();
      sound.startTvMusic(tvMusicTrack);
    } else if (shouldPlayParty) {
      sound.unlock();
      sound.startTvMusic('pop');
    } else {
      sound.stopTvMusic();
    }
    return () => {
      sound.stopTvMusic();
    };
  }, [isTvMusicChannelActive, tvMusicPlaying, tvMusicTrack, isParty, partyMusicPlaying, insideElevator, muted]);

  const triggerConfetti = useCallback(() => {
    const centerX = scrollX / Math.max(0.01, scale) + viewport.w / Math.max(0.01, scale) / 2;
    const colors = ['#FFD60A', '#FF5D8F', '#00F5D4', '#9B5DE5', '#00BBF9', '#FFFFFF'];
    spawnParticles(centerX - 180, 120, colors, ['star', 'circle'], 16, 175);
    spawnParticles(centerX, 95, colors, ['star', 'heart'], 20, 210);
    spawnParticles(centerX + 180, 120, colors, ['star', 'circle'], 16, 175);
  }, [scrollX, scale, viewport.w, spawnParticles]);

  const spawnPartyBalloons = useCallback(() => {
    const centerX = scrollX / Math.max(0.01, scale) + viewport.w / Math.max(0.01, scale) / 2;
    const palette = ['#FF5D8F', '#FFD60A', '#00F5D4', '#9B5DE5', '#00BBF9', '#06D6A0', '#FF9F1C'];
    const batch = Array.from({ length: 7 }, (_, i) => ({
      id: `balloon-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      x: Math.max(90, Math.min(sceneWidth - 90, centerX + (i - 3) * 115 + (Math.random() - 0.5) * 44)),
      y: 120 + Math.random() * 210,
      color: palette[(i + Math.floor(Math.random() * palette.length)) % palette.length],
      size: 54 + Math.random() * 18,
      dur: 2.6 + Math.random() * 1.4,
    }));
    setPartyBalloons((prev) => [...prev.slice(-14), ...batch]);
  }, [scrollX, scale, viewport.w, sceneWidth]);

  const blastFoamCannon = useCallback(() => {
    sound.playBubble();
    const centerX = scrollX / Math.max(0.01, scale) + viewport.w / Math.max(0.01, scale) / 2;
    const tints = ['#FFFFFF', '#E0F7FA', '#FFE6F2', '#E8FFF6', '#F3E8FF'];
    const batch = Array.from({ length: 18 }, (_, i) => ({
      id: `foam-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      x: Math.max(70, Math.min(sceneWidth - 70, centerX + (Math.random() - 0.5) * 760)),
      y: 445 + Math.random() * 185,
      r: 34 + Math.random() * 34,
      tint: tints[i % tints.length],
    }));
    setPartyFoam((prev) => [...prev.slice(-28), ...batch]);
    spawnParticles(centerX, 460, ['#FFFFFF', '#72EFDD', '#FF99C8'], ['bubble'], 18, 170);
  }, [scrollX, scale, viewport.w, sceneWidth, spawnParticles]);

  const FACE_PAINTS: FacePaintStyle[] = ['neon-stars', 'rainbow', 'kitty', 'lightning', 'hearts'];

  const cycleCharFacePaint = useCallback(
    (char: CharacterState) => {
      sound.playMagic();
      setFacePaintByCharId((prev) => {
        const cur = prev[char.id];
        if (!cur) return { ...prev, [char.id]: FACE_PAINTS[0] };
        const idx = FACE_PAINTS.indexOf(cur);
        if (idx === FACE_PAINTS.length - 1) {
          const next = { ...prev };
          delete next[char.id];
          return next;
        }
        return { ...prev, [char.id]: FACE_PAINTS[idx + 1] };
      });
      spawnParticles(char.x, char.y - 165 * char.scale, ['#00F5D4', '#FF5D8F', '#FFD60A', '#FFFFFF'], ['star'], 12, 85);
    },
    [spawnParticles]
  );

  const paintAllCharsInRoom = useCallback(() => {
    sound.playCrumpetReveal();
    const visible = characters.filter(
      (c) => c.sceneId === sceneId && (sceneId !== 'house' || (c.mansionFloor ?? 1) === mansionFloor)
    );
    setFacePaintByCharId((prev) => {
      const next = { ...prev };
      visible.forEach((c, idx) => {
        next[c.id] = FACE_PAINTS[(idx + Math.floor(Math.random() * FACE_PAINTS.length)) % FACE_PAINTS.length];
      });
      return next;
    });
    visible.forEach((c) => {
      spawnParticles(c.x, c.y - 165 * c.scale, ['#00F5D4', '#FF5D8F', '#FFD60A'], ['star'], 8, 70);
    });
  }, [characters, sceneId, mansionFloor, spawnParticles]);

  const startPartyHere = useCallback(() => {
    sound.unlock();
    sound.playCrumpetReveal();
    setIsNight(true);
    setIsParty(true);
    setPartyMusicPlaying(true);
    setTvMusicPlaying(false);
    spawnPartyBalloons();
    blastFoamCannon();
    triggerConfetti();
  }, [spawnPartyBalloons, blastFoamCannon, triggerConfetti]);

  const stopPartyHere = useCallback(() => {
    sound.stopTvMusic();
    sound.playUI();
    setIsParty(false);
    setPartyMusicPlaying(false);
    setPaintBrushMode(false);
    setPartyBalloons([]);
    setPartyFoam([]);
  }, []);

  const sceneChars = useMemo(
    () =>
      characters.filter(
        (c) =>
          c.sceneId === sceneId &&
          (sceneId !== 'house' || (c.mansionFloor ?? 1) === mansionFloor)
      ),
    [characters, sceneId, mansionFloor]
  );

  const sceneProps = useMemo(
    () =>
      propsList.filter(
        (p) =>
          p.sceneId === sceneId &&
          !p.heldByCharId &&
          !p.wornByCharId &&
          (sceneId !== 'house' || (p.mansionFloor ?? 1) === mansionFloor)
      ),
    [propsList, sceneId, mansionFloor]
  );

  const visibleFurniture = useMemo(
    () =>
      sceneId === 'house'
        ? homeDesigner.items.filter((i) => (i.mansionFloor ?? 1) === mansionFloor)
        : sceneId === 'designer'
        ? homeDesigner.items
        : [],
    [sceneId, homeDesigner.items, mansionFloor]
  );

  const hasCharInElevator = useMemo(
    () =>
      sceneId === 'house' &&
      sceneChars.some((c) => c.x >= 1085 && c.x <= 1315 && c.y >= 420),
    [sceneId, sceneChars]
  );

  const handleEnterElevator = useCallback(
    (extraCharId?: string) => {
      if (sceneId !== 'house' || elevatorMoving) return;
      sound.unlock();
      sound.playDoor();
      const ids = sceneChars
        .filter((c) => c.x >= 1070 && c.x <= 1330)
        .map((c) => c.id);
      if (extraCharId && !ids.includes(extraCharId)) {
        ids.push(extraCharId);
      }
      setElevatorPassengerIds(ids);
      setElevatorOpen(true);
      setCatalogOpen(false);
      setDockOpen(false);
      setInsideElevator(true);
    },
    [sceneId, elevatorMoving, sceneChars]
  );

  const handleElevatorArriveFloor = useCallback(
    (targetFloor: 1 | 2 | 3) => {
      const ridingSet = new Set(elevatorPassengerIds);
      onUpdateCharacters((prev) =>
        prev.map((c) =>
          ridingSet.has(c.id)
            ? { ...c, mansionFloor: targetFloor, bounceKey: c.bounceKey + 1 }
            : c
        )
      );
      onUpdateProps((prev) =>
        prev.map((p) => {
          if (p.sceneId !== 'house') return p;
          const ridingOwner =
            (p.heldByCharId && ridingSet.has(p.heldByCharId)) ||
            (p.wornByCharId && ridingSet.has(p.wornByCharId));
          const looseInElevator =
            !p.heldByCharId &&
            !p.wornByCharId &&
            (p.mansionFloor ?? 1) === mansionFloor &&
            p.x >= 1070 &&
            p.x <= 1330;
          if (ridingOwner || looseInElevator) {
            return { ...p, mansionFloor: targetFloor, bounceKey: p.bounceKey + 1 };
          }
          return p;
        })
      );
      onUpdateInteractive((prev) => ({ ...prev, mansionFloor: targetFloor }));
    },
    [elevatorPassengerIds, mansionFloor, onUpdateCharacters, onUpdateProps, onUpdateInteractive]
  );

  const handleExitElevator = useCallback(
    (finalFloor: 1 | 2 | 3) => {
      setInsideElevator(false);
      setElevatorMoving(null);
      setElevatorOpen(true);
      // Frame the elevator doorway smoothly so you step right out onto the destination floor!
      const targetCam = clampScroll(1200 * scale - viewport.w * 0.5);
      setScrollX(targetCam);
      onUpdateInteractive((prev) => ({ ...prev, mansionFloor: finalFloor }));
      spawnParticles(1200, 420, ['#00F5D4', '#FFD60A', '#FFFFFF'], ['star'], 12, 85);
    },
    [clampScroll, scale, viewport.w, onUpdateInteractive, spawnParticles]
  );

  const elevatorPassengers = useMemo(
    () => characters.filter((c) => elevatorPassengerIds.includes(c.id)),
    [characters, elevatorPassengerIds]
  );

  const handleGoToMansionFloor = useCallback(
    (targetFloor: 1 | 2 | 3) => {
      if (elevatorMoving) return;
      if (targetFloor === mansionFloor) {
        sound.unlock();
        sound.playDoor();
        setElevatorOpen((o) => !o);
        return;
      }
      sound.unlock();
      const dir: 'up' | 'down' = targetFloor > mansionFloor ? 'up' : 'down';

      // Smoothly frame the panoramic elevator while riding
      const targetCam = clampScroll(1200 * scale - viewport.w * 0.5);
      setScrollX(targetCam);

      // Step 1: Close sliding glass doors
      setElevatorOpen(false);
      sound.playElevator();

      // Move every character AND item currently inside the central glass elevator cabin (x: 1070..1330)!
      const ridingCharIds = new Set<string>();
      const charsToRide = characters
        .filter(
          (c) =>
            c.sceneId === 'house' &&
            (c.mansionFloor ?? 1) === mansionFloor &&
            c.x >= 1070 &&
            c.x <= 1330
        )
        .map((c) => c.id);
      charsToRide.forEach((id) => ridingCharIds.add(id));

      // Step 2: Slide rooms vertically while elevator stays steady in the shaft
      window.setTimeout(() => {
        setElevatorMoving(dir);
      }, 170);

      // Step 3: Swap floor mid-ride & bring passengers/items inside the elevator cabin
      window.setTimeout(() => {
        onUpdateCharacters((prev) =>
          prev.map((c) =>
            ridingCharIds.has(c.id)
              ? { ...c, mansionFloor: targetFloor, bounceKey: c.bounceKey + 1 }
              : c
          )
        );
        onUpdateProps((prev) =>
          prev.map((p) => {
            if (p.sceneId !== 'house') return p;
            const ridingOwner =
              (p.heldByCharId && ridingCharIds.has(p.heldByCharId)) ||
              (p.wornByCharId && ridingCharIds.has(p.wornByCharId));
            const looseInElevator =
              !p.heldByCharId &&
              !p.wornByCharId &&
              (p.mansionFloor ?? 1) === mansionFloor &&
              p.x >= 1070 &&
              p.x <= 1330;
            if (ridingOwner || looseInElevator) {
              return { ...p, mansionFloor: targetFloor, bounceKey: p.bounceKey + 1 };
            }
            return p;
          })
        );
        onUpdateInteractive((prev) => ({ ...prev, mansionFloor: targetFloor }));
        spawnParticles(1200, 320, ['#FFD60A', '#00F5D4', '#FF5D8F', '#FFFFFF'], ['star'], 14, 100);
        setElevatorMoving(null);

        // Step 4: Slide glass doors open at the destination floor!
        window.setTimeout(() => {
          setElevatorOpen(true);
          sound.playDoor();
        }, 280);
      }, 620);
    },
    [
      elevatorMoving,
      mansionFloor,
      clampScroll,
      scale,
      viewport.w,
      characters,
      onUpdateCharacters,
      onUpdateProps,
      onUpdateInteractive,
      spawnParticles,
    ]
  );

  // Smooth pan helper for arrows
  const smoothPanBy = useCallback(
    (deltaPx: number) => {
      if (panAnimRef.current) cancelAnimationFrame(panAnimRef.current);
      const start = scrollX;
      const target = clampScroll(start + deltaPx);
      const duration = 280;
      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setScrollX(start + (target - start) * eased);
        if (t < 1) panAnimRef.current = requestAnimationFrame(step);
      };
      panAnimRef.current = requestAnimationFrame(step);
    },
    [scrollX, clampScroll]
  );

  const startHoldPan = (dir: -1 | 1) => {
    sound.unlock();
    sound.playUI();
    smoothPanBy(dir * Math.min(420, viewport.w * 0.45));
    if (holdPanRef.current) window.clearInterval(holdPanRef.current);
    holdPanRef.current = window.setInterval(() => {
      setScrollX((prev) => clampScroll(prev + dir * 28));
    }, 16);
  };

  const stopHoldPan = () => {
    if (holdPanRef.current) {
      window.clearInterval(holdPanRef.current);
      holdPanRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopHoldPan();
      if (panAnimRef.current) cancelAnimationFrame(panAnimRef.current);
    };
  }, []);

  // Mouse wheel horizontal scroll support
  const handleWheel = (e: React.WheelEvent) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    setScrollX((prev) => clampScroll(prev + delta * 0.9));
  };

  // Interactive built-in furniture tap handler
  const handleZoneTap = (zoneType: string, x: number, y: number) => {
    sound.unlock();
    switch (zoneType) {
      case 'fridge':
        sound.playDoorCabinet();
        onUpdateInteractive((prev) => ({ ...prev, fridgeOpen: !prev.fridgeOpen }));
        break;
      case 'wardrobe':
        sound.playDoorCabinet();
        onUpdateInteractive((prev) => ({ ...prev, wardrobeOpen: !prev.wardrobeOpen }));
        break;
      case 'auto-door':
        sound.playDoor();
        onUpdateInteractive((prev) => ({ ...prev, autoDoorOpen: !prev.autoDoorOpen }));
        break;
      case 'cooler-1':
        sound.playDoorCabinet();
        onUpdateInteractive((prev) => ({ ...prev, cooler1Open: !prev.cooler1Open }));
        break;
      case 'cooler-2':
        sound.playDoorCabinet();
        onUpdateInteractive((prev) => ({ ...prev, cooler2Open: !prev.cooler2Open }));
        break;
      case 'tv': {
        const nextCh = (interactive.tvChannel + 1) % 4;
        sound.playTvToggle(nextCh > 0);
        if (nextCh === 3) {
          setTvMusicPlaying(true);
        }
        onUpdateInteractive((prev) => ({ ...prev, tvChannel: nextCh }));
        if (nextCh > 0) {
          spawnParticles(x, y, ['#00F5D4', '#FFD60A', '#FF5D8F', '#4ADE80'], ['star', 'note'], 10, 90);
        }
        break;
      }
      case 'ring-light': {
        const nextIdx = (interactive.rgbColorIdx + 1) % RGB_COLORS.length;
        sound.playMagic();
        onUpdateInteractive((prev) => ({ ...prev, rgbColorIdx: nextIdx }));
        spawnParticles(x, y, [RGB_COLORS[nextIdx], '#FFFFFF', '#FFD60A'], ['star'], 12, 85);
        break;
      }
      case 'jacuzzi': {
        const nextBub = !interactive.jacuzziBubbles;
        sound.playBubble();
        onUpdateInteractive((prev) => ({ ...prev, jacuzziBubbles: nextBub }));
        spawnParticles(x, y - 10, ['#FFFFFF', '#00F5D4', '#72EFDD'], ['bubble'], 14, 80);
        break;
      }
      case 'pc-gamer': {
        sound.playLaptopToggle(true);
        onUpdateInteractive((prev) => ({ ...prev, pcOn: true }));
        spawnParticles(x, y, ['#00BBF9', '#FF5D8F', '#00F5D4'], ['star'], 10, 75);
        setShowMemotest(true);
        break;
      }
      case 'vanity-mirror': {
        sound.playMagic();
        spawnParticles(x, y, ['#FFD60A', '#FFFFFF', '#FF99C8'], ['star', 'heart'], 10, 80);
        break;
      }
      case 'lamp-living':
        sound.playSwitch();
        onUpdateInteractive((prev) => ({ ...prev, lampLivingOn: !prev.lampLivingOn }));
        break;
      case 'lamp-bed':
        sound.playSwitch();
        onUpdateInteractive((prev) => ({ ...prev, lampBedOn: !prev.lampBedOn }));
        break;
      case 'toaster':
        sound.playPopIn();
        onUpdateInteractive((prev) => ({ ...prev, toasterPopped: !prev.toasterPopped }));
        spawnParticles(x, y - 10, ['#FFE066', '#E9C46A'], ['star', 'crumb'], 6, 45);
        break;
      case 'painting':
        sound.playDoorCabinet();
        onUpdateInteractive((prev) => ({
          ...prev,
          paintingOpen: !prev.paintingOpen,
          safeOpen: prev.paintingOpen ? false : prev.safeOpen,
        }));
        spawnParticles(x, y, ['#FFFFFF', '#FFE066'], ['star'], 6, 48);
        break;
      case 'safe':
        if (!interactive.paintingOpen) {
          sound.playDoorCabinet();
          onUpdateInteractive((prev) => ({ ...prev, paintingOpen: true }));
          break;
        }
        if (!interactive.safeOpen) {
          sound.playSafeUnlock();
          onUpdateInteractive((prev) => ({
            ...prev,
            safeOpen: true,
            safeLootSpawned: true,
          }));
          spawnParticles(x, y, ['#4CC9F0', '#FFD60A', '#FFFFFF'], ['star'], 16, 90);
          if (!interactive.safeLootSpawned) {
            onUpdateProps((prev) => [
              ...prev,
              {
                id: `loot-diamond-1-${Date.now()}`,
                sceneId: 'house',
                kind: 'diamond',
                category: 'toy',
                x: 1035,
                y: 176,
                scale: 0.92,
                rotation: 0,
                heldByCharId: null,
                heldHand: null,
                bounceKey: 1,
                zIndex: 80,
              },
              {
                id: `loot-diamond-2-${Date.now()}`,
                sceneId: 'house',
                kind: 'diamond',
                category: 'toy',
                x: 1082,
                y: 172,
                scale: 0.85,
                rotation: 0,
                heldByCharId: null,
                heldHand: null,
                bounceKey: 1,
                zIndex: 81,
              },
              {
                id: `loot-goldkey-${Date.now()}`,
                sceneId: 'house',
                kind: 'goldkey',
                category: 'toy',
                x: 1058,
                y: 228,
                scale: 0.96,
                rotation: 0,
                heldByCharId: null,
                heldHand: null,
                bounceKey: 1,
                zIndex: 82,
              },
            ]);
          }
        } else {
          sound.playDoorCabinet();
          onUpdateInteractive((prev) => ({ ...prev, safeOpen: false }));
        }
        break;
      case 'gift-machine':
        sound.playUI();
        onUpdateInteractive((prev) => ({ ...prev, giftMachineBusy: true }));
        spawnParticles(x, y - 10, ['#FFD60A', '#FF70A6', '#4CC9F0'], ['star'], 8, 55);
        window.setTimeout(
          () => onUpdateInteractive((prev) => ({ ...prev, giftMachineBusy: false })),
          450
        );
        break;
      case 'toilet':
        sound.playFlush();
        onUpdateInteractive((prev) => ({ ...prev, toiletOpen: true, toiletFlushing: true }));
        spawnParticles(x, y + 36, ['#72DDF7', '#FFFFFF', '#4CC9F0'], ['bubble', 'drop'], 14, 65);
        window.setTimeout(() => {
          onUpdateInteractive((prev) => ({
            ...prev,
            toiletFlushing: false,
          }));
        }, 850);
        break;
      case 'bathtub':
        sound.playBubble();
        onUpdateInteractive((prev) => ({ ...prev, bathtubBubbles: !prev.bathtubBubbles }));
        spawnParticles(x, y + 20, ['#FFFFFF', '#9EE7FF'], ['bubble'], 12, 85);
        break;
      case 'scanner':
        sound.playBeep();
        onUpdateInteractive((prev) => ({ ...prev, scannerFlash: true }));
        spawnParticles(x, y, ['#FF595E', '#FFE066'], ['star'], 5, 35);
        window.setTimeout(
          () => onUpdateInteractive((prev) => ({ ...prev, scannerFlash: false })),
          280
        );
        break;
      case 'register':
        sound.playRegister();
        onUpdateInteractive((prev) => ({ ...prev, registerOpen: !prev.registerOpen }));
        spawnParticles(x, y, ['#80ED99', '#FFE066'], ['star'], 8, 55);
        break;
      case 'wash-basin':
        sound.playWater();
        onUpdateInteractive((prev) => ({ ...prev, washWaterOn: !prev.washWaterOn }));
        spawnParticles(x + 20, y + 25, ['#72DDF7', '#FFFFFF'], ['drop', 'bubble'], 10, 48);
        break;
      case 'candles':
        sound.playSwitch();
        onUpdateInteractive((prev) => ({ ...prev, candlesOn: !prev.candlesOn }));
        break;
      case 'radio':
        sound.playPiano(pianoNoteIdx);
        setPianoNoteIdx((n) => (n + 2) % 8);
        onUpdateInteractive((prev) => ({ ...prev, radioPlaying: !prev.radioPlaying }));
        spawnParticles(x, y - 10, ['#FF70A6', '#FFE066', '#4CC9F0'], ['note'], 6, 65);
        break;
      case 'spa-tub':
        sound.playBubble();
        onUpdateInteractive((prev) => ({ ...prev, spaSteamOn: !prev.spaSteamOn }));
        spawnParticles(x, y, ['#FFFFFF', '#B8F2E6'], ['bubble'], 12, 95);
        break;
      case 'stage-lights':
        sound.playSwitch();
        onUpdateInteractive((prev) => ({ ...prev, stageLightsOn: !prev.stageLightsOn }));
        break;
      case 'guitar-stand':
        sound.playGuitar();
        spawnParticles(x, y, ['#4CC9F0', '#FFE066', '#FF70A6'], ['note', 'star'], 8, 70);
        break;
      case 'piano':
        sound.playPiano(pianoNoteIdx);
        setPianoNoteIdx((n) => (n + 1) % 8);
        spawnParticles(x, y - 20, ['#FFE066', '#FF595E', '#4CC9F0'], ['note'], 6, 60);
        break;
      case 'drums':
        sound.playDrum();
        spawnParticles(x, y, ['#FFE066', '#FFFFFF', '#FF595E'], ['star', 'circle'], 10, 75);
        break;
      default:
        break;
    }
  };

  // Home Designer: spawn, flip, delete, surface updates & furniture drag
  const activeRoomIndex = useMemo<0 | 1 | 2>(() => {
    const centerWorldX = (scrollX + viewport.w * 0.5) / scale;
    const idx = Math.floor(centerWorldX / 800);
    return Math.min(2, Math.max(0, idx)) as 0 | 1 | 2;
  }, [scrollX, viewport.w, scale]);

  const handleSelectDesignerRoom = useCallback(
    (idx: 0 | 1 | 2) => {
      const targetCenter = idx * 800 + 400;
      const targetScroll = clampScroll(targetCenter * scale - viewport.w * 0.5);
      setScrollX(targetScroll);
    },
    [clampScroll, scale, viewport.w]
  );

  const handleChangeWall = useCallback(
    (roomIdx: 0 | 1 | 2, wall: WallStyleId) => {
      onUpdateHomeDesigner((prev) => {
        const nextRooms = [...prev.rooms] as HomeDesignerState['rooms'];
        nextRooms[roomIdx] = { ...nextRooms[roomIdx], wall };
        return { ...prev, rooms: nextRooms };
      });
    },
    [onUpdateHomeDesigner]
  );

  const handleChangeFloor = useCallback(
    (roomIdx: 0 | 1 | 2, floor: FloorStyleId) => {
      onUpdateHomeDesigner((prev) => {
        const nextRooms = [...prev.rooms] as HomeDesignerState['rooms'];
        nextRooms[roomIdx] = { ...nextRooms[roomIdx], floor };
        return { ...prev, rooms: nextRooms };
      });
    },
    [onUpdateHomeDesigner]
  );

  const handleSpawnFurniture = useCallback(
    (kind: FurnitureKind, price: number) => {
      if (!onSpendCoins(price)) {
        sound.playErrorBuzz();
        return;
      }
      sound.playBuySuccess();
      const meta = getFurnitureMeta(kind);
      const centerWorldX = (scrollX + viewport.w * 0.5) / scale;
      const spawnX = Math.max(95, Math.min(sceneWidth - 95, centerWorldX + (Math.random() - 0.5) * 60));
      const newId = `furn-${kind}-${Date.now()}-${Math.floor(Math.random() * 999)}`;
      zCounterRef.current += 1;
      const newZ = zCounterRef.current;
      onUpdateHomeDesigner((prev) => ({
        ...prev,
        items: [
          ...prev.items,
          {
            id: newId,
            kind,
            x: spawnX,
            y: meta.defaultY,
            flipped: false,
            isOpen: false,
            isOn: meta.defaultOn ?? false,
            hasBubbles: false,
            bounceKey: 1,
            zIndex: newZ,
            mansionFloor: sceneId === 'house' ? mansionFloor : undefined,
          },
        ],
      }));
      setSelectedFurnitureId(newId);
      spawnParticles(spawnX, meta.defaultY - meta.height * 0.5, ['#FFE066', '#A8E6CF', '#FF70A6'], ['star'], 8, 58);
    },
    [onSpendCoins, scrollX, viewport.w, scale, sceneWidth, sceneId, mansionFloor, onUpdateHomeDesigner, spawnParticles]
  );

  const handleSpawnDecorProp = useCallback(
    (item: DecorPropCatalogItem, price: number) => {
      if (!onSpendCoins(price)) {
        sound.playErrorBuzz();
        return;
      }
      sound.playBuySuccess();
      const centerWorldX = (scrollX + viewport.w * 0.5) / scale;
      const spawnX = Math.max(70, Math.min(sceneWidth - 70, centerWorldX + (Math.random() - 0.5) * 70));
      zCounterRef.current += 1;
      onUpdateProps((prev) => [
        ...prev,
        {
          id: `des-prop-${item.propKind}-${Date.now()}`,
          sceneId: sceneId === 'house' ? 'house' : 'designer',
          mansionFloor: sceneId === 'house' ? mansionFloor : undefined,
          kind: item.propKind,
          category: item.category,
          x: spawnX,
          y: 445,
          scale: item.scale ?? 1.0,
          rotation: 0,
          heldByCharId: null,
          heldHand: null,
          wornByCharId: null,
          bounceKey: 1,
          zIndex: zCounterRef.current,
        },
      ]);
      spawnParticles(spawnX, 435, ['#FFE066', '#FFFFFF', '#FF70A6'], ['star'], 6, 45);
    },
    [onSpendCoins, scrollX, viewport.w, scale, sceneWidth, sceneId, mansionFloor, onUpdateProps, spawnParticles]
  );

  const handleFlipFurniture = useCallback(
    (furnitureId: string) => {
      sound.unlock();
      sound.playUI();
      onUpdateHomeDesigner((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === furnitureId
            ? { ...item, flipped: !item.flipped, bounceKey: item.bounceKey + 1 }
            : item
        ),
      }));
    },
    [onUpdateHomeDesigner]
  );

  const handleDeleteFurniture = useCallback(
    (furnitureId: string) => {
      const target = homeDesigner.items.find((i) => i.id === furnitureId);
      sound.unlock();
      sound.playDrop();
      if (target) {
        const meta = getFurnitureMeta(target.kind);
        spawnParticles(
          target.x,
          target.y - meta.height * 0.45,
          ['#FF595E', '#FFE066', '#FFFFFF'],
          ['star', 'circle'],
          12,
          75
        );
      }
      // Unseat any characters sitting/sleeping on the deleted furniture
      const prefix = `des-seat-${furnitureId}-`;
      onUpdateCharacters((prev) =>
        prev.map((c) =>
          c.seatId && c.seatId.startsWith(prefix)
            ? { ...c, seatId: null, pose: 'stand', y: FLOOR_Y }
            : c
        )
      );
      onUpdateHomeDesigner((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.id !== furnitureId),
      }));
      setSelectedFurnitureId((cur) => (cur === furnitureId ? null : cur));
    },
    [homeDesigner.items, onUpdateCharacters, onUpdateHomeDesigner, spawnParticles]
  );

  const handleFurniturePointerDown = (
    item: HomeDesignerState['items'][number],
    e: React.PointerEvent
  ) => {
    e.stopPropagation();
    sound.unlock();
    sound.playGrab();
    const worldPt = clientToWorld(e.clientX, e.clientY);
    dragRef.current = {
      kind: 'furniture',
      furnitureId: item.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startTime: performance.now(),
      offsetX: worldPt.x - item.x,
      offsetY: worldPt.y - item.y,
      lastX: item.x,
      lastY: item.y,
      moved: false,
    };
    setActiveDragKind('furniture');
    setActiveDragId(item.id);
    setSelectedFurnitureId(item.id);
  };

  // Start panning on empty background
  const handleBackgroundPointerDown = (e: React.PointerEvent) => {
    sound.unlock();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setSelectedFurnitureId(null);
    dragRef.current = {
      kind: 'pan',
      startClientX: e.clientX,
      startScrollX: scrollX,
    };
    setActiveDragKind('pan');
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  // Start dragging a character inside the scene
  const handleCharPointerDown = (char: CharacterState, e: React.PointerEvent) => {
    e.stopPropagation();
    sound.unlock();
    sound.playGrab();
    const worldPt = clientToWorld(e.clientX, e.clientY);
    dragRef.current = {
      kind: 'char',
      charId: char.id,
      fromDock: false,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startTime: performance.now(),
      offsetX: worldPt.x - char.x,
      offsetY: worldPt.y - char.y,
      moved: false,
    };
    setActiveDragKind('char');
    setActiveDragId(char.id);
    onUpdateCharacters((prev) => {
      const updated = prev.map((c) =>
        c.id === char.id
          ? {
              ...c,
              pose: 'stand' as const,
              seatId: null,
            }
          : c
      );
      // Turn bedroom lights back ON when nobody is left sleeping in the double bed
      if (char.seatId === 'house-bed-1' || char.seatId === 'house-bed-2') {
        const stillSleeping = updated.some(
          (c) => c.sceneId === 'house' && (c.seatId === 'house-bed-1' || c.seatId === 'house-bed-2')
        );
        if (!stillSleeping) {
          onUpdateInteractive((i) => ({ ...i, lampBedOn: true }));
        }
      }
      return updated;
    });
  };

  // Start dragging a character directly from the yellow bottom dock!
  const handleStartDockDrag = (charId: string, e: React.PointerEvent) => {
    e.stopPropagation();
    sound.unlock();
    sound.playGrab();
    const worldPt = clientToWorld(e.clientX, e.clientY);
    dragRef.current = {
      kind: 'char',
      charId,
      fromDock: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startTime: performance.now(),
      offsetX: 0,
      offsetY: -70,
      moved: false,
    };
    setActiveDragKind('char');
    setActiveDragId(charId);

    // Move character & any items in their hands into the current scene (and floor in Mansión VIP) immediately
    onUpdateCharacters((prev) =>
      prev.map((c) =>
        c.id === charId
          ? {
              ...c,
              sceneId,
              mansionFloor: sceneId === 'house' ? mansionFloor : c.mansionFloor,
              x: Math.max(70, Math.min(sceneWidth - 70, worldPt.x)),
              y: Math.max(180, Math.min(FLOOR_Y + 45, worldPt.y + 70)),
              pose: 'stand',
              seatId: null,
              bounceKey: c.bounceKey + 1,
            }
          : c
      )
    );
    onUpdateProps((prev) =>
      prev.map((p) =>
        p.heldByCharId === charId || p.wornByCharId === charId
          ? { ...p, sceneId, mansionFloor: sceneId === 'house' ? mansionFloor : p.mansionFloor }
          : p
      )
    );
  };

  // Tap fallback on dock icon: pops character right into center of camera
  const handleSpawnCharacter = (charId: string) => {
    if (justDraggedFromDockRef.current) {
      justDraggedFromDockRef.current = false;
      return;
    }
    sound.unlock();
    sound.playPopIn();
    const centerWorldX = (scrollX + viewport.w * 0.5) / scale;
    const clampedX = Math.max(90, Math.min(sceneWidth - 90, centerWorldX + (Math.random() - 0.5) * 90));
    onUpdateCharacters((prev) =>
      prev.map((c) =>
        c.id === charId
          ? {
              ...c,
              sceneId,
              mansionFloor: sceneId === 'house' ? mansionFloor : c.mansionFloor,
              x: clampedX,
              y: FLOOR_Y,
              pose: 'stand',
              seatId: null,
              bounceKey: c.bounceKey + 1,
            }
          : c
      )
    );
    onUpdateProps((prev) =>
      prev.map((p) =>
        p.heldByCharId === charId || p.wornByCharId === charId
          ? { ...p, sceneId, mansionFloor: sceneId === 'house' ? mansionFloor : p.mansionFloor }
          : p
      )
    );
    spawnParticles(clampedX, FLOOR_Y - 90, ['#FFE066', '#FFFFFF', '#4CC9F0'], ['star'], 8, 65);
  };

  // Start dragging a prop (either loose or held in a character's hand!)
  const handlePropPointerDown = (prop: PropItem, e: React.PointerEvent) => {
    e.stopPropagation();
    sound.unlock();
    sound.playGrab();
    const worldPt = clientToWorld(e.clientX, e.clientY);
    zCounterRef.current += 1;
    const newZ = zCounterRef.current;

    // Detach from character hand OR worn slot if currently equipped
    if (prop.heldByCharId) {
      const holderId = prop.heldByCharId;
      const hand = prop.heldHand;
      onUpdateCharacters((prev) =>
        prev.map((c) =>
          c.id === holderId
            ? {
                ...c,
                leftHandItemId: hand === 'left' ? null : c.leftHandItemId,
                rightHandItemId: hand === 'right' ? null : c.rightHandItemId,
              }
            : c
        )
      );
    }
    if (prop.wornByCharId) {
      const wearerId = prop.wornByCharId;
      onUpdateCharacters((prev) =>
        prev.map((c) =>
          c.id === wearerId
            ? {
                ...c,
                wornHeadItemId: c.wornHeadItemId === prop.id ? null : c.wornHeadItemId,
                wornGlassesItemId: c.wornGlassesItemId === prop.id ? null : c.wornGlassesItemId,
                wornBodyItemId: c.wornBodyItemId === prop.id ? null : c.wornBodyItemId,
                wornFeetItemId: c.wornFeetItemId === prop.id ? null : c.wornFeetItemId,
              }
            : c
        )
      );
    }

    onUpdateProps((prev) =>
      prev.map((p) =>
        p.id === prop.id
          ? {
              ...p,
              heldByCharId: null,
              heldHand: null,
              wornByCharId: null,
              x: worldPt.x,
              y: worldPt.y,
              zIndex: newZ,
            }
          : p
      )
    );

    dragRef.current = {
      kind: 'prop',
      propId: prop.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: 0,
      offsetY: 0,
      moved: false,
    };
    setActiveDragKind('prop');
    setActiveDragId(prop.id);
  };

  // Global pointer move & up listeners so dragging NEVER gets stuck
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      if (drag.kind === 'pan') {
        const dx = e.clientX - drag.startClientX;
        setScrollX(clampScroll(drag.startScrollX - dx));
        return;
      }

      const worldPt = clientToWorld(e.clientX, e.clientY);

      if (drag.kind === 'char') {
        const distMoved = Math.hypot(
          e.clientX - drag.startClientX,
          e.clientY - drag.startClientY
        );
        if (distMoved > 8) drag.moved = true;

        const nextX = Math.max(55, Math.min(sceneWidth - 55, worldPt.x - drag.offsetX));
        const nextY = Math.max(155, Math.min(FLOOR_Y + 65, worldPt.y - drag.offsetY));

        onUpdateCharacters((prev) =>
          prev.map((c) => {
            if (c.id !== drag.charId) return c;
            const facing: 1 | -1 = Math.abs(nextX - c.x) > 1.5 ? (nextX > c.x ? 1 : -1) : c.facing;
            return { ...c, x: nextX, y: nextY, facing, sceneId };
          })
        );
        return;
      }

      if (drag.kind === 'furniture') {
        const distMoved = Math.hypot(
          e.clientX - drag.startClientX,
          e.clientY - drag.startClientY
        );
        if (distMoved > 6) drag.moved = true;

        const nextX = Math.max(55, Math.min(sceneWidth - 55, worldPt.x - drag.offsetX));
        const nextY = Math.max(120, Math.min(690, worldPt.y - drag.offsetY));
        const dx = nextX - drag.lastX;
        const dy = nextY - drag.lastY;
        drag.lastX = nextX;
        drag.lastY = nextY;

        onUpdateHomeDesigner((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === drag.furnitureId ? { ...item, x: nextX, y: nextY } : item
          ),
        }));

        // Carry any seated/sleeping characters along with the moved furniture!
        if (dx !== 0 || dy !== 0) {
          const seatPrefix = `des-seat-${drag.furnitureId}-`;
          onUpdateCharacters((prev) =>
            prev.some((c) => c.seatId?.startsWith(seatPrefix))
              ? prev.map((c) =>
                  c.seatId?.startsWith(seatPrefix) ? { ...c, x: c.x + dx, y: c.y + dy } : c
                )
              : prev
          );
        }

        const overTrash =
          e.clientY > viewport.h - 125 && Math.abs(e.clientX - viewport.w * 0.5) < 92;
        setTrashHover(overTrash);
        return;
      }

      if (drag.kind === 'prop') {
        const distMoved = Math.hypot(
          e.clientX - drag.startClientX,
          e.clientY - drag.startClientY
        );
        if (distMoved > 6) drag.moved = true;

        const nextX = Math.max(32, Math.min(sceneWidth - 32, worldPt.x - drag.offsetX));
        const nextY = Math.max(55, Math.min(FLOOR_Y + 55, worldPt.y - drag.offsetY));

        const draggedProp = propsList.find((p) => p.id === drag.propId);
        onUpdateProps((prev) =>
          prev.map((p) => (p.id === drag.propId ? { ...p, x: nextX, y: nextY } : p))
        );

        if (!draggedProp) return;

        // 1. Check mouth proximity for food & drinks!
        if (draggedProp.category === 'food' || draggedProp.category === 'drink') {
          let foundMouth: string | null = null;
          let bestDist = 78;
          for (const ch of sceneChars) {
            const mp = getMouthPosition(ch);
            const d = Math.hypot(nextX - mp.x, nextY - mp.y);
            if (d < bestDist) {
              bestDist = d;
              foundMouth = ch.id;
            }
          }
          setMouthTargetCharId(foundMouth);
        } else {
          setMouthTargetCharId(null);
        }

        // 2. Check magnetic hand proximity!
        let foundHand: { charId: string; hand: 'left' | 'right' } | null = null;
        let bestHandDist = 66;
        for (const ch of sceneChars) {
          const offsets = getHandOffsets(ch);
          for (const hand of ['right', 'left'] as const) {
            const occupied =
              hand === 'left' ? Boolean(ch.leftHandItemId) : Boolean(ch.rightHandItemId);
            if (occupied) continue;
            const hx = ch.x + offsets[hand].x;
            const hy = ch.y + offsets[hand].y;
            const d = Math.hypot(nextX - hx, nextY - hy);
            if (d < bestHandDist) {
              bestHandDist = d;
              foundHand = { charId: ch.id, hand };
            }
          }
        }
        setMagnetTarget(foundHand);
      }
    };

    const handleUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      setActiveDragKind('none');
      setActiveDragId(null);
      setMouthTargetCharId(null);
      setMagnetTarget(null);
      setTrashHover(false);

      if (drag.kind === 'pan') return;

      const worldPt = clientToWorld(e.clientX, e.clientY);

      if (drag.kind === 'furniture') {
        const overTrash =
          e.clientY > viewport.h - 125 && Math.abs(e.clientX - viewport.w * 0.5) < 92;
        if (overTrash) {
          handleDeleteFurniture(drag.furnitureId);
          return;
        }
        const elapsed = performance.now() - drag.startTime;
        const furn = homeDesigner.items.find((f) => f.id === drag.furnitureId);
        if (!furn) return;
        if (!drag.moved && elapsed < 320) {
          const meta = getFurnitureMeta(furn.kind);
          if (meta.interactiveType === 'fridge' || meta.interactiveType === 'wardrobe') {
            const nextOpen = !furn.isOpen;
            sound.playDoorCabinet();
            onUpdateHomeDesigner((prev) => ({
              ...prev,
              items: prev.items.map((it) =>
                it.id === furn.id ? { ...it, isOpen: nextOpen, bounceKey: it.bounceKey + 1 } : it
              ),
            }));
            if (nextOpen) {
              spawnParticles(furn.x, furn.y - meta.height * 0.5, ['#FFFFFF', '#9EE7FF', '#FFE066'], ['star'], 7, 60);
            }
          } else if (meta.interactiveType === 'tv') {
            const nextOn = !furn.isOn;
            sound.playTvToggle(nextOn);
            onUpdateHomeDesigner((prev) => ({
              ...prev,
              items: prev.items.map((it) =>
                it.id === furn.id ? { ...it, isOn: nextOn, bounceKey: it.bounceKey + 1 } : it
              ),
            }));
            if (nextOn) {
              spawnParticles(furn.x, furn.y - meta.height * 0.55, ['#4CC9F0', '#FF70A6', '#FFE066', '#06D6A0'], ['note', 'star'], 12, 85);
            }
          } else if (meta.interactiveType === 'laptop') {
            const nextOn = !furn.isOn;
            sound.playLaptopToggle(nextOn);
            onUpdateHomeDesigner((prev) => ({
              ...prev,
              items: prev.items.map((it) =>
                it.id === furn.id ? { ...it, isOn: nextOn, bounceKey: it.bounceKey + 1 } : it
              ),
            }));
            if (nextOn) {
              spawnParticles(furn.x, furn.y - meta.height * 0.65, ['#72DDF7', '#FF70A6', '#FFE066'], ['heart', 'star'], 9, 65);
            }
          } else if (meta.interactiveType === 'lamp') {
            const nextOn = !furn.isOn;
            sound.playLampToggle(nextOn);
            onUpdateHomeDesigner((prev) => ({
              ...prev,
              items: prev.items.map((it) =>
                it.id === furn.id ? { ...it, isOn: nextOn, bounceKey: it.bounceKey + 1 } : it
              ),
            }));
            if (nextOn) {
              spawnParticles(furn.x, furn.y - meta.height * 0.72, ['#FFE066', '#FFFFFF'], ['star'], 8, 55);
            }
          } else if (meta.interactiveType === 'stove') {
            const nextOn = !furn.isOn;
            sound.playStoveToggle(nextOn);
            onUpdateHomeDesigner((prev) => ({
              ...prev,
              items: prev.items.map((it) =>
                it.id === furn.id ? { ...it, isOn: nextOn, bounceKey: it.bounceKey + 1 } : it
              ),
            }));
            if (nextOn) {
              spawnParticles(furn.x, furn.y - meta.height * 0.85, ['#FF9F1C', '#FFE066', '#FF595E'], ['circle', 'star'], 10, 62);
            }
          } else if (meta.interactiveType === 'toilet') {
            sound.playFlush();
            spawnParticles(furn.x, furn.y - 54, ['#72DDF7', '#FFFFFF', '#4CC9F0'], ['bubble', 'drop'], 14, 65);
          } else if (meta.interactiveType === 'bathtub') {
            sound.playBubble();
            onUpdateHomeDesigner((prev) => ({
              ...prev,
              items: prev.items.map((it) =>
                it.id === furn.id
                  ? { ...it, hasBubbles: !it.hasBubbles, bounceKey: it.bounceKey + 1 }
                  : it
              ),
            }));
            spawnParticles(furn.x, furn.y - 60, ['#FFFFFF', '#9EE7FF'], ['bubble'], 12, 80);
          }
          return;
        }
        sound.playDrop();
        onUpdateHomeDesigner((prev) => ({
          ...prev,
          items: prev.items.map((it) =>
            it.id === furn.id ? { ...it, bounceKey: it.bounceKey + 1 } : it
          ),
        }));
        return;
      }

      if (drag.kind === 'char') {
        if (drag.fromDock) {
          justDraggedFromDockRef.current = true;
          window.setTimeout(() => {
            justDraggedFromDockRef.current = false;
          }, 120);
        }
        const elapsed = performance.now() - drag.startTime;
        const ch = characters.find((c) => c.id === drag.charId);
        if (!ch) return;

        // Quick tap on character inside scene -> paint face in brush mode, otherwise cycle facial expression!
        if (!drag.fromDock && !drag.moved && elapsed < 320) {
          if (paintBrushMode) {
            cycleCharFacePaint(ch);
            onUpdateCharacters((prev) =>
              prev.map((c) =>
                c.id === ch.id
                  ? { ...c, emotion: 'happy', bounceKey: c.bounceKey + 1 }
                  : c
              )
            );
            return;
          }
          const nextIdx = (EMOTIONS.indexOf(ch.emotion) + 1) % EMOTIONS.length;
          const nextEmotion = EMOTIONS[nextIdx];
          if (ch.isPet) {
            const isCat = ch.archetype === 'pet-cat';
            if (isCat) {
              sound.playCatMeow();
            } else {
              sound.playPetBark();
            }
            onUpdateCharacters((prev) =>
              prev.map((c) =>
                c.id === ch.id
                  ? { ...c, emotion: isCat ? 'love' : 'happy', bounceKey: c.bounceKey + 1 }
                  : c
              )
            );
            spawnParticles(
              ch.x,
              ch.y - 82 * ch.scale,
              isCat ? ['#FF5D8F', '#FFB3C6', '#FFFFFF'] : ['#FFD60A', '#00F5D4', '#FF5D8F'],
              isCat ? ['heart'] : ['star', 'heart'],
              8,
              68
            );
            return;
          } else {
            sound.playEmotion(nextEmotion);
          }
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? { ...c, emotion: nextEmotion, bounceKey: c.bounceKey + 1 }
                : c
            )
          );
          if (nextEmotion === 'love') {
            spawnParticles(ch.x, ch.y - 165 * ch.scale, ['#FF3B6B', '#FF85A1'], ['heart'], 6, 55);
          } else if (nextEmotion === 'surprised') {
            spawnParticles(ch.x, ch.y - 165 * ch.scale, ['#FFE066', '#4CC9F0'], ['star'], 6, 50);
          }
          return;
        }

        // If dropped onto the open bottom yellow elevator dock -> store back!
        if (dockOpen && e.clientY > viewport.h - 108 && e.clientX < viewport.w - 86) {
          sound.playElevator();
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id ? { ...c, sceneId: null, pose: 'stand', seatId: null } : c
            )
          );
          return;
        }

        // Check if dropped near any Seat / Sofa / Bed / Toilet / Cart (including placed furniture in Mi Casa & Mansión VIP!)
        const seats =
          sceneId === 'designer'
            ? buildDesignerSeats(visibleFurniture)
            : sceneId === 'house'
            ? [...getMansionSeats(mansionFloor), ...buildDesignerSeats(visibleFurniture)]
            : SCENE_SEATS[sceneId];
        let matchedSeat = null;
        let bestSeatDist = 92;
        for (const seat of seats) {
          // Ensure seat isn't taken by someone else
          const taken = sceneChars.some((other) => other.id !== ch.id && other.seatId === seat.id);
          if (taken) continue;
          const d = Math.hypot(ch.x - seat.x, ch.y - seat.y);
          if (d < bestSeatDist) {
            bestSeatDist = d;
            matchedSeat = seat;
          }
        }

        if (matchedSeat) {
          sound.playSit();
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    x: matchedSeat!.x,
                    y: matchedSeat!.y,
                    pose: matchedSeat!.pose,
                    seatId: matchedSeat!.id,
                    facing: matchedSeat!.facing ?? c.facing,
                    emotion: matchedSeat!.pose === 'sleep' ? 'sleepy' : c.emotion,
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
          // Open toilet lid automatically if dropped on toilet
          if (matchedSeat.id === 'house-toilet') {
            onUpdateInteractive((prev) => ({ ...prev, toiletOpen: true }));
          }
          // Turn bedroom lights OFF automatically when putting a character to bed!
          if (matchedSeat.id === 'house-bed-1' || matchedSeat.id === 'house-bed-2') {
            onUpdateInteractive((prev) => ({ ...prev, lampBedOn: false }));
          }
          // Water immersion splashes & auto-bubbles for pool, jacuzzi, and bathtub!
          if (matchedSeat.id === 'm1-jacuzzi') {
            sound.playBubble();
            onUpdateInteractive((prev) => ({ ...prev, jacuzziBubbles: true }));
            spawnParticles(matchedSeat.x, matchedSeat.y - 78, ['#FFFFFF', '#00F5D4', '#72EFDD'], ['bubble'], 14, 75);
          } else if (matchedSeat.id === 'm2-tub') {
            sound.playBubble();
            onUpdateInteractive((prev) => ({ ...prev, bathtubBubbles: true }));
            spawnParticles(matchedSeat.x, matchedSeat.y - 78, ['#FFFFFF', '#9EE7FF', '#00F5D4'], ['bubble'], 14, 85);
          } else if (
            matchedSeat.id === 'm1-pool-left' ||
            matchedSeat.id === 'm1-flamingo' ||
            matchedSeat.id === 'm1-pool-right'
          ) {
            sound.playWater();
            spawnParticles(matchedSeat.x, matchedSeat.y - 45, ['#FFFFFF', '#72DDF7', '#00BBF9'], ['bubble', 'drop'], 14, 75);
          }
          // Celebrate playing instruments on the music stage!
          if (matchedSeat.id === 'fp-stage-guitar') {
            sound.playGuitar();
            spawnParticles(matchedSeat.x, matchedSeat.y - 115, ['#FFE066', '#4CC9F0', '#FF70A6'], ['note', 'star'], 8, 65);
          } else if (matchedSeat.id === 'fp-stage-piano') {
            sound.playPiano(pianoNoteIdx);
            setPianoNoteIdx((n) => (n + 1) % 8);
            spawnParticles(matchedSeat.x, matchedSeat.y - 115, ['#FFE066', '#FF5D8F', '#FFFFFF'], ['note', 'star'], 8, 65);
          } else if (matchedSeat.id === 'fp-stage-drums') {
            sound.playDrum();
            spawnParticles(matchedSeat.x, matchedSeat.y - 115, ['#00F5D4', '#FFD60A', '#FF595E'], ['note', 'star'], 8, 65);
          } else if (
            matchedSeat.id !== 'm1-jacuzzi' &&
            matchedSeat.id !== 'm2-tub' &&
            matchedSeat.id !== 'm1-pool-left' &&
            matchedSeat.id !== 'm1-flamingo' &&
            matchedSeat.id !== 'm1-pool-right'
          ) {
            spawnParticles(matchedSeat.x, matchedSeat.y - 35, ['#FFFFFF', '#FFE066'], ['star'], 5, 42);
          }
        } else if (
          sceneId === 'house' &&
          mansionFloor === 1 &&
          ch.x >= 1878 &&
          ch.x <= 2206 &&
          ch.y >= 470 &&
          ch.y <= 676
        ) {
          // Generous drop-anywhere inside the swimming pool!
          const waterX = Math.max(1915, Math.min(2165, ch.x));
          sound.playWater();
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    x: waterX,
                    y: 632,
                    pose: 'sit',
                    seatId: null,
                    emotion: 'happy',
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
          spawnParticles(waterX, 588, ['#FFFFFF', '#72DDF7', '#00BBF9'], ['bubble', 'drop'], 14, 75);
        } else if (
          sceneId === 'house' &&
          mansionFloor === 1 &&
          ch.x >= 2215 &&
          ch.x <= 2390 &&
          ch.y >= 400 &&
          ch.y <= 595
        ) {
          // Generous drop-anywhere into the cedar jacuzzi!
          sound.playBubble();
          onUpdateInteractive((prev) => ({ ...prev, jacuzziBubbles: true }));
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    x: 2303,
                    y: 568,
                    pose: 'sit',
                    seatId: 'm1-jacuzzi',
                    emotion: 'love',
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
          spawnParticles(2303, 495, ['#FFFFFF', '#00F5D4', '#72EFDD'], ['bubble'], 14, 75);
        } else if (
          sceneId === 'house' &&
          mansionFloor === 2 &&
          ch.x >= 1470 &&
          ch.x <= 1850 &&
          ch.y >= 370 &&
          ch.y <= 590
        ) {
          // Generous drop-anywhere into the golden bathtub!
          sound.playBubble();
          onUpdateInteractive((prev) => ({ ...prev, bathtubBubbles: true }));
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    x: 1660,
                    y: 562,
                    pose: 'sit',
                    seatId: 'm2-tub',
                    emotion: 'happy',
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
          spawnParticles(1660, 480, ['#FFFFFF', '#9EE7FF', '#00F5D4'], ['bubble'], 14, 85);
        } else if (
          sceneId === 'petshop' &&
          ch.x >= 1835 &&
          ch.x <= 2165 &&
          ch.y >= 380 &&
          ch.y <= 590
        ) {
          // Generous drop-anywhere into the Guardería Mascotas bubble tub!
          sound.playBubble();
          onUpdateInteractive((prev) => ({ ...prev, bathtubBubbles: true }));
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    x: 2000,
                    y: 556,
                    pose: 'sit',
                    seatId: 'pet-bath-tub',
                    emotion: 'happy',
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
          spawnParticles(2000, 470, ['#FFFFFF', '#FF99C8', '#72EFDD'], ['bubble'], 14, 85);
        } else if (
          sceneId === 'house' &&
          ch.x >= 1090 &&
          ch.x <= 1310 &&
          ch.y >= 260 &&
          ch.y <= 640
        ) {
          // Stepping right INSIDE the elevator cabin view!
          sound.playPopIn();
          setElevatorOpen(true);
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    x: Math.max(1152, Math.min(1248, ch.x)),
                    y: FLOOR_Y - 12,
                    pose: 'stand',
                    seatId: null,
                    emotion: 'happy',
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
          spawnParticles(1200, 480, ['#00F5D4', '#FFD60A', '#FFFFFF'], ['star'], 8, 56);
          handleEnterElevator(ch.id);
        } else if (
          sceneId === 'foodpark' &&
          ch.x >= 1775 &&
          ch.x <= 2310 &&
          ch.y < 558
        ) {
          // Let characters stand right up ON the music stage behind the instruments!
          sound.playDrop();
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    y: 520,
                    pose: 'stand',
                    seatId: null,
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
        } else {
          // Soft landing bounce on floor
          sound.playDrop();
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === ch.id
                ? {
                    ...c,
                    y: Math.max(FLOOR_Y - 12, Math.min(FLOOR_Y + 42, c.y)),
                    pose: 'stand',
                    seatId: null,
                    bounceKey: c.bounceKey + 1,
                  }
                : c
            )
          );
        }
        return;
      }

      if (drag.kind === 'prop') {
        const prop = propsList.find((p) => p.id === drag.propId);
        if (!prop) return;

        // Play instrument sound on tap!
        if (!drag.moved && prop.category === 'instrument') {
          if (prop.kind === 'guitar') {
            sound.playGuitar();
          } else {
            sound.playPiano(pianoNoteIdx);
            setPianoNoteIdx((n) => (n + 1) % 8);
          }
          spawnParticles(prop.x, prop.y - 16, ['#FFE066', '#FF70A6', '#4CC9F0'], ['note'], 7, 55);
        }
        // Play cute salon tool sound on tap!
        if (!drag.moved && prop.kind === 'scissors') {
          sound.playScissors();
        }
        if (!drag.moved && prop.kind === 'hairdryer') {
          sound.playHairDryer();
          spawnParticles(prop.x - 25, prop.y, ['#FFFFFF', '#C2F0FF'], ['bubble'], 6, 48);
        }
        if (!drag.moved && prop.kind === 'rubberduck') {
          sound.playPopIn();
        }
        // Tapping the Smart TV Remote cycles the giant TV's 4 animated channels!
        if (!drag.moved && prop.kind === 'remote') {
          const nextCh = (interactive.tvChannel + 1) % 4;
          sound.playTvToggle(nextCh > 0);
          onUpdateInteractive((prev) => ({ ...prev, tvChannel: nextCh }));
          spawnParticles(
            prop.x,
            prop.y - 16,
            ['#00F5D4', '#FFD60A', '#FF5D8F'],
            ['star', 'note'],
            8,
            58
          );
          if (sceneId === 'house' && mansionFloor === 1) {
            spawnParticles(440, 268, ['#00F5D4', '#FFD60A', '#FF5D8F', '#4ADE80'], ['star'], 12, 95);
          }
          return;
        }
        // Tapping the iPhone 18 Pro turns screen ON/OFF with chime & sparkles!
        if (!drag.moved && prop.kind === 'iphone') {
          const nextOn = !prop.isOn;
          sound.playPhoneToggle(nextOn);
          onUpdateProps((prev) =>
            prev.map((p) =>
              p.id === prop.id ? { ...p, isOn: nextOn, bounceKey: p.bounceKey + 1 } : p
            )
          );
          if (nextOn) {
            spawnParticles(
              prop.x,
              prop.y - 18,
              ['#4CC9F0', '#FF70A6', '#FFE066', '#06D6A0'],
              ['star', 'heart', 'note'],
              10,
              65
            );
          }
          return;
        }
        // Tapping a secret Crumpet makes it chirp happily!
        if (!drag.moved && prop.category === 'crumpet') {
          sound.playCrumpetChirp();
          onUpdateProps((prev) =>
            prev.map((p) => (p.id === prop.id ? { ...p, bounceKey: p.bounceKey + 1 } : p))
          );
          spawnParticles(prop.x, prop.y - 16, ['#FF70A6', '#FFE066', '#06D6A0'], ['heart', 'star'], 8, 60);
          return;
        }
        // Tapping a wrapped gift opens it with confetti!
        if (!drag.moved && prop.kind === 'gift' && prop.wrappedKind) {
          sound.playGiftOpen();
          spawnParticles(
            prop.x,
            prop.y,
            ['#FFD60A', '#FF70A6', '#4CC9F0', '#06D6A0', '#FFFFFF'],
            ['star', 'circle'],
            18,
            95
          );
          onUpdateProps((prev) =>
            prev.map((p) =>
              p.id === prop.id
                ? {
                    ...p,
                    kind: p.wrappedKind!,
                    category: p.wrappedCategory ?? 'toy',
                    dyeColor: p.wrappedDyeColor,
                    customImageUrl: p.wrappedImageUrl,
                    wrappedKind: undefined,
                    wrappedCategory: undefined,
                    wrappedDyeColor: undefined,
                    wrappedImageUrl: undefined,
                    giftColor: undefined,
                    bounceKey: p.bounceKey + 1,
                  }
                : p
            )
          );
          return;
        }

        // 0. Supermarket Gift Wrapping Machine -> wraps ANY dropped object in gift paper with bow!
        if (
          sceneId === 'supermarket' &&
          prop.kind !== 'gift' &&
          prop.x >= 295 &&
          prop.x <= 455 &&
          prop.y >= 312 &&
          prop.y <= 585
        ) {
          const giftColors = ['#FF70A6', '#4CC9F0', '#9B5DE5', '#06D6A0', '#FF595E'];
          const boxColor = giftColors[Math.floor(Math.random() * giftColors.length)];
          sound.playGiftWrap();
          onUpdateInteractive((prev) => ({ ...prev, giftMachineBusy: true }));
          spawnParticles(375, 458, ['#FFD60A', boxColor, '#FFFFFF'], ['star', 'circle'], 16, 85);
          onUpdateProps((prev) =>
            prev.map((p) =>
              p.id === prop.id
                ? {
                    ...p,
                    kind: 'gift',
                    category: 'toy',
                    wrappedKind: prop.kind,
                    wrappedCategory: prop.category,
                    wrappedDyeColor: prop.dyeColor,
                    wrappedImageUrl: prop.customImageUrl,
                    customImageUrl: undefined,
                    giftColor: boxColor,
                    x: 375,
                    y: 472,
                    bounceKey: p.bounceKey + 1,
                  }
                : p
            )
          );
          window.setTimeout(
            () => onUpdateInteractive((prev) => ({ ...prev, giftMachineBusy: false })),
            550
          );
          return;
        }

        // 1. Hair dye on character head -> magically change hair color!
        if (prop.category === 'dye' && prop.dyeColor) {
          for (const ch of sceneChars) {
            const hp = getHeadPosition(ch);
            if (Math.hypot(prop.x - hp.x, prop.y - hp.y) < 92) {
              sound.playMagic();
              onUpdateCharacters((prev) =>
                prev.map((c) =>
                  c.id === ch.id
                    ? {
                        ...c,
                        hairColor: prop.dyeColor!,
                        emotion: 'love',
                        bounceKey: c.bounceKey + 1,
                      }
                    : c
                )
              );
              spawnParticles(hp.x, hp.y, [prop.dyeColor!, '#FFE066', '#FFFFFF'], ['star', 'heart'], 14, 78);
              break;
            }
          }
        }

        // 1b. Salon hair dryer on head -> messes up hair!
        if (prop.kind === 'hairdryer') {
          for (const ch of sceneChars) {
            const hp = getHeadPosition(ch);
            if (Math.hypot(prop.x - hp.x, prop.y - hp.y) < 95) {
              sound.playHairDryer();
              onUpdateCharacters((prev) =>
                prev.map((c) =>
                  c.id === ch.id
                    ? {
                        ...c,
                        messyHair: true,
                        emotion: 'surprised',
                        bounceKey: c.bounceKey + 1,
                      }
                    : c
                )
              );
              spawnParticles(hp.x, hp.y, ['#FFFFFF', '#C2F0FF', '#FFE066'], ['bubble', 'star'], 12, 85);
              break;
            }
          }
        }

        // 1c. Comb or scissors on head -> tidies messy hair!
        if (prop.kind === 'comb' || prop.kind === 'scissors') {
          for (const ch of sceneChars) {
            const hp = getHeadPosition(ch);
            if (ch.messyHair && Math.hypot(prop.x - hp.x, prop.y - hp.y) < 95) {
              sound.playScissors();
              onUpdateCharacters((prev) =>
                prev.map((c) =>
                  c.id === ch.id
                    ? {
                        ...c,
                        messyHair: false,
                        emotion: 'happy',
                        bounceKey: c.bounceKey + 1,
                      }
                    : c
                )
              );
              spawnParticles(hp.x, hp.y, ['#FFE066', '#FFFFFF', '#FF85A1'], ['star'], 10, 68);
              break;
            }
          }
        }

        // 1c-pet. Playing with a cat or dog using a toy -> meow / bark + hearts/stars!
        if (prop.category === 'toy') {
          for (const ch of sceneChars) {
            if (!ch.isPet) continue;
            if (Math.hypot(prop.x - ch.x, prop.y - (ch.y - 45 * ch.scale)) < 98) {
              const isCat = ch.archetype === 'pet-cat';
              if (isCat) {
                sound.playCatMeow();
              } else {
                sound.playPetBark();
              }
              onUpdateCharacters((prev) =>
                prev.map((c) =>
                  c.id === ch.id
                    ? { ...c, emotion: isCat ? 'love' : 'happy', bounceKey: c.bounceKey + 1 }
                    : c
                )
              );
              spawnParticles(
                ch.x,
                ch.y - 84 * ch.scale,
                isCat ? ['#FF5D8F', '#FFB3C6', '#FFFFFF'] : ['#FFD60A', '#00F5D4', '#FF5D8F'],
                isCat ? ['heart'] : ['star', 'heart'],
                10,
                75
              );
              break;
            }
          }
        }

        // 1d. Wearable clothes & accessories (head, glasses, body, feet) -> snap ONTO character!
        if (prop.wearSlot) {
          for (const ch of sceneChars) {
            const s = ch.scale;
            const sitShift = ch.pose === 'sit' || ch.pose === 'toilet' ? 22 * s : 0;
            const targetPt =
              prop.wearSlot === 'head'
                ? getHeadPosition(ch)
                : prop.wearSlot === 'glasses'
                ? { x: ch.x, y: ch.y - (ch.isBaby ? 95 : ch.isPet ? 60 : 156) * s + sitShift }
                : prop.wearSlot === 'feet'
                ? { x: ch.x, y: ch.y - 14 * s }
                : { x: ch.x, y: ch.y - (ch.isBaby ? 40 : ch.isPet ? 30 : 92) * s + sitShift };

            const charTop = ch.y - (ch.isBaby ? 132 : ch.isPet ? 95 : 210) * s + sitShift;
            const withinBody =
              Math.abs(prop.x - ch.x) < 92 && prop.y >= charTop - 25 && prop.y <= ch.y + 24;
            const maxDist = prop.wearSlot === 'body' ? 120 : 108;
            if (withinBody || Math.hypot(prop.x - targetPt.x, prop.y - targetPt.y) < maxDist) {
              const slotField =
                prop.wearSlot === 'head'
                  ? 'wornHeadItemId'
                  : prop.wearSlot === 'glasses'
                  ? 'wornGlassesItemId'
                  : prop.wearSlot === 'feet'
                  ? 'wornFeetItemId'
                  : 'wornBodyItemId';
              const previousItemId = ch[slotField];

              sound.playMagic();
              onUpdateCharacters((prev) =>
                prev.map((c) =>
                  c.id === ch.id
                    ? {
                        ...c,
                        [slotField]: prop.id,
                        emotion: 'love',
                        bounceKey: c.bounceKey + 1,
                      }
                    : c
                )
              );
              onUpdateProps((prev) =>
                prev.map((p) => {
                  if (p.id === prop.id) {
                    return {
                      ...p,
                      wornByCharId: ch.id,
                      heldByCharId: null,
                      heldHand: null,
                      bounceKey: p.bounceKey + 1,
                    };
                  }
                  if (previousItemId && p.id === previousItemId) {
                    return {
                      ...p,
                      wornByCharId: null,
                      x: ch.x + 68,
                      y: Math.min(FLOOR_Y + 4, ch.y - 24),
                    };
                  }
                  return p;
                })
              );
              spawnParticles(
                targetPt.x,
                targetPt.y,
                ['#FFE066', '#FF70A6', '#4CC9F0', '#FFFFFF'],
                ['star', 'heart'],
                10,
                68
              );
              return;
            }
          }
        }

        // 2. Food or Drink near mouth -> Auto Eat / Drink with chewing + crumbs!
        if (prop.category === 'food' || prop.category === 'drink') {
          let targetChar: CharacterState | null = null;
          let bestDist = 92;
          for (const ch of sceneChars) {
            const mp = getMouthPosition(ch);
            const torsoY = ch.y - 100 * ch.scale;
            const dMouth = Math.hypot(prop.x - mp.x, prop.y - mp.y);
            const dBody = Math.hypot(prop.x - ch.x, prop.y - torsoY) + 12;
            const d = Math.min(dMouth, dBody);
            if (d < bestDist) {
              bestDist = d;
              targetChar = ch;
            }
          }
          if (targetChar) {
            const mp = getMouthPosition(targetChar);
            const isDrink = prop.category === 'drink';
            if (isDrink) {
              sound.playDrink();
              spawnParticles(mp.x, mp.y, ['#72DDF7', '#FFE066', '#FFFFFF'], ['drop', 'star'], 12, 65);
            } else {
              sound.playEat();
              spawnParticles(mp.x, mp.y, ['#E9C46A', '#FF70A6', '#FFE066'], ['crumb', 'star'], 14, 70);
            }
            const eaterId = targetChar.id;
            onUpdateCharacters((prev) =>
              prev.map((c) =>
                c.id === eaterId ? { ...c, isChewing: true, isMouthOpen: false } : c
              )
            );
            // Remove consumed food item!
            onUpdateProps((prev) => prev.filter((p) => p.id !== prop.id));
            window.setTimeout(() => {
              onUpdateCharacters((prev) =>
                prev.map((c) =>
                  c.id === eaterId ? { ...c, isChewing: false, emotion: 'happy' } : c
                )
              );
            }, 680);
            return;
          }
        }

        // 3. Magnetic Hand Snap!
        let snapTarget: { charId: string; hand: 'left' | 'right' } | null = null;
        let bestHandDist = 68;
        for (const ch of sceneChars) {
          const offsets = getHandOffsets(ch);
          for (const hand of ['right', 'left'] as const) {
            const occupied =
              hand === 'left' ? Boolean(ch.leftHandItemId) : Boolean(ch.rightHandItemId);
            if (occupied) continue;
            const hx = ch.x + offsets[hand].x;
            const hy = ch.y + offsets[hand].y;
            const d = Math.hypot(worldPt.x - hx, worldPt.y - hy);
            if (d < bestHandDist) {
              bestHandDist = d;
              snapTarget = { charId: ch.id, hand };
            }
          }
        }

        if (snapTarget) {
          sound.playMagnetSnap();
          onUpdateCharacters((prev) =>
            prev.map((c) =>
              c.id === snapTarget!.charId
                ? {
                    ...c,
                    leftHandItemId: snapTarget!.hand === 'left' ? prop.id : c.leftHandItemId,
                    rightHandItemId: snapTarget!.hand === 'right' ? prop.id : c.rightHandItemId,
                  }
                : c
            )
          );
          onUpdateProps((prev) =>
            prev.map((p) =>
              p.id === prop.id
                ? {
                    ...p,
                    heldByCharId: snapTarget!.charId,
                    heldHand: snapTarget!.hand,
                    bounceKey: p.bounceKey + 1,
                  }
                : p
            )
          );
          const owner = sceneChars.find((c) => c.id === snapTarget!.charId);
          if (owner) {
            const off = getHandOffsets(owner)[snapTarget.hand];
            spawnParticles(owner.x + off.x, owner.y + off.y, ['#FFE066', '#FFFFFF'], ['star'], 6, 38);

            // Check SECRET CRUMPET COMBOS when BOTH hands hold items!
            const otherHandItemId =
              snapTarget.hand === 'left' ? owner.rightHandItemId : owner.leftHandItemId;
            if (otherHandItemId) {
              const otherProp = propsList.find((p) => p.id === otherHandItemId);
              if (otherProp) {
                const pair = new Set([prop.kind, otherProp.kind]);
                let crumpetKind: PropKind | null = null;
                if (pair.has('pizza') && pair.has('joystick')) {
                  crumpetKind = 'crumpet-crown';
                } else if (pair.has('cupcake') && pair.has('gift')) {
                  crumpetKind = 'crumpet-cat';
                } else if (pair.has('donut') && pair.has('crown')) {
                  crumpetKind = 'crumpet-duck';
                } else if (pair.has('milk') && pair.has('teddybear')) {
                  crumpetKind = 'crumpet-cloud';
                } else if (pair.has('apple') && pair.has('radio')) {
                  crumpetKind = 'crumpet-frog';
                } else if (
                  pair.has('diamond') &&
                  (pair.has('icecream') || pair.has('cupcake'))
                ) {
                  crumpetKind = 'crumpet-dragon';
                }

                if (crumpetKind) {
                  sound.playCrumpetReveal();
                  const fxX = owner.x;
                  const fxY = owner.y - 160 * owner.scale;
                  // Triple fireworks burst!
                  spawnParticles(
                    fxX,
                    fxY - 30,
                    ['#FFD60A', '#FF70A6', '#4CC9F0', '#06D6A0', '#9B5DE5'],
                    ['star', 'circle'],
                    20,
                    125
                  );
                  window.setTimeout(() => {
                    spawnParticles(
                      fxX - 85,
                      fxY - 65,
                      ['#FF595E', '#FFD60A', '#FFFFFF'],
                      ['star', 'heart'],
                      16,
                      95
                    );
                  }, 180);
                  window.setTimeout(() => {
                    spawnParticles(
                      fxX + 85,
                      fxY - 55,
                      ['#06D6A0', '#4CC9F0', '#FFE066'],
                      ['star', 'heart'],
                      16,
                      95
                    );
                  }, 340);

                  // Free both hands and spawn the adorable secret Crumpet!
                  const consumedIds = new Set([prop.id, otherProp.id]);
                  const crumpetId = `crumpet-${crumpetKind}-${Date.now()}`;
                  onUpdateCharacters((prev) =>
                    prev.map((c) =>
                      c.id === owner.id
                        ? {
                            ...c,
                            leftHandItemId: null,
                            rightHandItemId: null,
                            emotion: 'love',
                            bounceKey: c.bounceKey + 1,
                          }
                        : c
                    )
                  );
                  onUpdateProps((prev) => [
                    ...prev.filter((p) => !consumedIds.has(p.id)),
                    {
                      id: crumpetId,
                      sceneId,
                      kind: crumpetKind!,
                      category: 'crumpet',
                      x: owner.x + 88,
                      y: Math.min(FLOOR_Y + 6, owner.y - 40),
                      scale: 1.18,
                      rotation: 0,
                      heldByCharId: null,
                      heldHand: null,
                      bounceKey: 1,
                      zIndex: 95,
                    },
                  ]);
                  onUnlockCrumpet(crumpetKind);
                }
              }
            }
          }
          return;
        }

        // 4. Normal drop with bounce
        sound.playDrop();
        onUpdateProps((prev) =>
          prev.map((p) =>
            p.id === prop.id ? { ...p, bounceKey: p.bounceKey + 1 } : p
          )
        );
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [
    clampScroll,
    clientToWorld,
    characters,
    propsList,
    sceneChars,
    sceneId,
    sceneWidth,
    dockOpen,
    viewport.h,
    viewport.w,
    onUpdateCharacters,
    onUpdateProps,
    onUpdateInteractive,
    onUpdateHomeDesigner,
    homeDesigner.items,
    handleDeleteFurniture,
    handleEnterElevator,
    spawnParticles,
    pianoNoteIdx,
    interactive.tvChannel,
    mansionFloor,
    visibleFurniture,
  ]);

  const zones = sceneId === 'house' ? getMansionZones(mansionFloor) : SCENE_ZONES[sceneId];
  const canScrollLeft = scrollX > 12;
  const canScrollRight = scrollX < maxScroll - 12;
  const activeStall = activeStallId
    ? FOOD_STALLS.find((s) => s.id === activeStallId) ?? null
    : null;
  const pendingChoresCount = HOUSE_CHORES.filter((c) => !completedChoreIds.includes(c.id)).length;

  const handleOrderFoodItem = useCallback(
    (stall: FoodStallMeta, item: StallMenuItem, buyer: CharacterState | null): boolean => {
      if (!onSpendCoins(item.price)) return false;

      const itemsToSpawn = item.comboItems ?? [
        { kind: item.kind, category: item.category, label: item.label },
      ];
      const now = Date.now();
      const spread = itemsToSpawn.length > 1 ? 42 : 0;

      onUpdateProps((prev) => [
        ...prev,
        ...itemsToSpawn.map((entry, idx) => {
          zCounterRef.current += 1;
          const offset = (idx - (itemsToSpawn.length - 1) / 2) * spread;
          return {
            id: `stall-${stall.id}-${entry.kind}-${now}-${idx}`,
            sceneId: 'foodpark' as const,
            kind: entry.kind,
            category: entry.category,
            x: stall.dropX + offset,
            y: stall.dropY - (idx % 2) * 8,
            scale: entry.kind === 'pizza' || entry.kind === 'cupcake' ? 1.06 : 0.96,
            rotation: 0,
            heldByCharId: null,
            heldHand: null,
            wornByCharId: null,
            bounceKey: 1,
            zIndex: zCounterRef.current,
            label: entry.label,
          };
        }),
      ]);

      spawnParticles(
        stall.dropX,
        stall.dropY - 22,
        ['#FFD60A', '#00F5D4', '#FF70A6', '#FFFFFF'],
        ['star', 'heart'],
        14,
        85
      );

      if (buyer) {
        onUpdateCharacters((prev) =>
          prev.map((c) =>
            c.id === buyer.id ? { ...c, emotion: 'love', bounceKey: c.bounceKey + 1 } : c
          )
        );
      }
      return true;
    },
    [onSpendCoins, onUpdateProps, onUpdateCharacters, spawnParticles]
  );

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      className="touch-canvas animate-scene-enter relative h-full w-full overflow-hidden bg-[#8FD8FF]"
    >
      {/* Scaled Panoramic World Layer */}
      <div
        onPointerDown={handleBackgroundPointerDown}
        className={`relative h-full ${activeDragKind === 'pan' ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          width: sceneWidth,
          height: WORLD_HEIGHT,
          transformOrigin: 'top left',
          transform: `translate3d(${-scrollX}px, ${worldOffsetY}px, 0) scale(${scale})`,
        }}
      >
        {/* Architectural Scene Backdrop */}
        {sceneId === 'designer' ? (
          <DesignerBackdrop designer={homeDesigner} />
        ) : sceneId === 'house' ? (
          <MansionBackdrop
            interactive={interactive}
            elevatorOpen={elevatorOpen}
            elevatorMoving={elevatorMoving}
          />
        ) : sceneId === 'petshop' ? (
          <PetDaycareBackdrop interactive={interactive} />
        ) : (
          <SceneBackdrop
            sceneId={sceneId}
            interactive={interactive}
            customBackgrounds={customBackgrounds}
          />
        )}

        {/* Clickable Elevator Door Area (tap to step RIGHT INSIDE the elevator!) */}
        {sceneId === 'house' && (
          <button
            type="button"
            aria-label="Entrar al ascensor"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handleEnterElevator();
            }}
            className="absolute z-10 cursor-pointer rounded-xl bg-transparent transition-colors hover:bg-white/15"
            style={{ left: 1114, top: 144, width: 172, height: 432 }}
          />
        )}

        {/* Clear "Entrar" Button mounted on the Elevator Doorway */}
        {sceneId === 'house' && (
          <button
            type="button"
            aria-label="Entrar al ascensor"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handleEnterElevator();
            }}
            className={`cartoon-btn absolute z-30 flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-2xl bg-[#00F5D4] px-3.5 py-2 text-xs font-black text-[#2D232E] whitespace-nowrap ${
              hasCharInElevator ? 'ring-4 ring-[#FFD60A] animate-pulse' : ''
            }`}
            style={{ left: 1200, top: 152, borderWidth: 3 }}
          >
            <DoorOpen className="h-4 w-4 shrink-0" strokeWidth={3} />
            <span>Entrar</span>
          </button>
        )}

        {/* Placed Functional Furniture inside "Mi Casa" & on every floor of "Mansión VIP" */}
        {(sceneId === 'designer' || sceneId === 'house') &&
          visibleFurniture.map((item) => {
            const meta = getFurnitureMeta(item.kind);
            const isDraggingThis = activeDragKind === 'furniture' && activeDragId === item.id;
            const isSelected = selectedFurnitureId === item.id && activeDragKind !== 'furniture';
            const zIndex = isDraggingThis
              ? 920
              : meta.isBgDecor
              ? 5
              : meta.isWallItem
              ? 12
              : Math.max(20, Math.round(item.y) - 90);

            return (
              <div
                key={item.id}
                onPointerDown={(e) => handleFurniturePointerDown(item, e)}
                className="absolute cursor-grab active:cursor-grabbing"
                style={{
                  left: item.x,
                  top: item.y,
                  width: meta.width,
                  height: meta.height,
                  zIndex,
                  transform: 'translate(-50%, -100%)',
                  touchAction: 'none',
                }}
              >
                <div
                  key={`${item.id}-${item.bounceKey}`}
                  className={`${
                    isDraggingThis
                      ? 'scale-105 opacity-95 drop-shadow-[0_12px_0_rgba(45,35,46,0.18)]'
                      : item.bounceKey > 0
                      ? 'animate-cartoon-bounce'
                      : ''
                  } ${isSelected ? 'rounded-2xl ring-4 ring-dashed ring-[#FF70A6]/90 ring-offset-2' : ''}`}
                >
                  <div
                    style={{
                      transform: `scaleX(${item.flipped ? -1 : 1})`,
                      transformOrigin: 'center center',
                    }}
                  >
                    <FurnitureSvg
                      kind={item.kind}
                      width={meta.width}
                      height={meta.height}
                      isOpen={item.isOpen}
                      isOn={item.isOn}
                      hasBubbles={item.hasBubbles}
                    />
                  </div>
                </div>

                {/* Floating Flip & Delete controls for selected furniture */}
                {isSelected && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="pointer-events-auto absolute -top-12 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-full border-[3.5px] border-[#2D232E] bg-white px-2 py-1 shadow-[0_4px_0_#2D232E]"
                  >
                    <button
                      type="button"
                      aria-label="Voltear mueble"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFlipFurniture(item.id);
                      }}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#2D232E] bg-[#4CC9F0] text-[#2D232E] active:scale-90"
                    >
                      <FlipHorizontal2 className="h-4 w-4" strokeWidth={2.9} />
                    </button>
                    <button
                      type="button"
                      aria-label="Borrar mueble"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFurniture(item.id);
                      }}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#2D232E] bg-[#FF595E] text-white active:scale-90"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2.9} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

        {/* Interactive Clickable Furniture Zones (doors, TV, lamps, secret painting/safe, gift machine, instruments!) */}
        {zones.map((z) => {
          // Hide safe hitbox while painting covers it, and shift painting hitbox when slid left!
          if (z.type === 'safe' && !interactive.paintingOpen) return null;
          const left =
            z.type === 'painting' && interactive.paintingOpen ? z.x - 118 : z.x;
          return (
            <button
              key={z.id}
              type="button"
              aria-label={z.type}
              onPointerDown={(e) => {
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleZoneTap(z.type, left + z.width / 2, z.y + z.height / 2);
              }}
              className="absolute cursor-pointer rounded-2xl bg-transparent transition-colors hover:bg-white/10 active:bg-white/20"
              style={{
                left,
                top: z.y,
                width: z.width,
                height: z.height,
                zIndex: z.type === 'painting' ? 15 : 10,
              }}
            />
          );
        })}

        {/* Embedded Memotest playing literally INSIDE the Smart TV Screen (Mansión VIP Piso 1) */}
        {sceneId === 'house' && mansionFloor === 1 && showTvMemotest && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute overflow-hidden rounded-[12px]"
            style={{ left: 234, top: 162, width: 412, height: 212, zIndex: 830 }}
          >
            <MemotestModal
              embedded
              spriteRegistry={spriteRegistry}
              onWinCoins={(amount) => {
                onEarnCoins?.(amount);
                spawnParticles(440, 268, ['#FFD60A', '#00F5D4', '#FF5D8F', '#FFFFFF'], ['star'], 18, 130);
              }}
              onClose={() => setShowTvMemotest(false)}
            />
          </div>
        )}

        {/* Always-active Smart TV Remote Bar directly below the TV (Mansión VIP Piso 1) */}
        {sceneId === 'house' && mansionFloor === 1 && !showTvMemotest && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute flex -translate-x-1/2 flex-col items-center gap-1.5 rounded-[20px] border-[4px] border-[#2D232E] bg-[#24163A]/95 px-2.5 py-2 shadow-[0_7px_0_rgba(45,35,46,0.5)]"
            style={{ left: 440, top: 392, width: 454, zIndex: 825 }}
          >
            <div className="grid w-full grid-cols-5 gap-1">
              {(
                [
                  { ch: 0, label: 'Apagar', emoji: '⏻', bg: '#64748B' },
                  { ch: 1, label: 'Dibujos', emoji: '🎨', bg: '#00BBF9' },
                  { ch: 2, label: 'Fútbol', emoji: '⚽', bg: '#06D6A0' },
                  { ch: 3, label: 'Música', emoji: '🎵', bg: '#FF5D8F' },
                ] as const
              ).map((item) => {
                const active = interactive.tvChannel === item.ch;
                return (
                  <button
                    key={item.ch}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.unlock();
                      sound.playTvToggle(item.ch > 0);
                      if (item.ch === 3) {
                        setTvMusicPlaying(true);
                      } else {
                        setTvMusicPlaying(false);
                        sound.stopTvMusic();
                      }
                      onUpdateInteractive((prev) => ({ ...prev, tvChannel: item.ch }));
                      if (item.ch > 0) {
                        spawnParticles(440, 260, [item.bg, '#FFD60A', '#FFFFFF'], ['star', 'note'], 8, 85);
                      }
                    }}
                    className={`cartoon-btn flex cursor-pointer flex-col items-center justify-center rounded-xl py-1 text-[10px] font-black transition-transform active:scale-95 ${
                      active ? 'text-white ring-2 ring-[#FFD60A]' : 'bg-[#FFFDF7] text-[#2D232E]'
                    }`}
                    style={{
                      borderWidth: 2.5,
                      backgroundColor: active ? item.bg : undefined,
                    }}
                  >
                    <span className="text-xs leading-none">{item.emoji}</span>
                    <span className="mt-0.5 leading-none">{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sound.unlock();
                  sound.playTvToggle(true);
                  setTvMusicPlaying(false);
                  sound.stopTvMusic();
                  setShowTvMemotest(true);
                  setScrollX(clampScroll(440 * scale - viewport.w * 0.5));
                }}
                className="cartoon-btn flex cursor-pointer flex-col items-center justify-center rounded-xl bg-[#9B5DE5] py-1 text-[10px] font-black text-white ring-2 ring-[#FFD60A] transition-transform active:scale-95"
                style={{ borderWidth: 2.5 }}
              >
                <span className="text-xs leading-none">🧠</span>
                <span className="mt-0.5 leading-none">Memotest</span>
              </button>
            </div>

            {interactive.tvChannel === 3 && (
              <div className="w-full space-y-1 pt-0.5">
                <div className="flex w-full items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-1 text-[10px] font-black text-[#00F5D4]">
                    <Music className="h-3.5 w-3.5 animate-bounce text-[#FFD60A]" strokeWidth={3} />
                    <span>¡Elegí tu canción!</span>
                  </div>
                  <button
                    type="button"
                    aria-label={tvMusicPlaying ? 'Pausar música' : 'Reproducir música'}
                    onClick={() => {
                      sound.unlock();
                      sound.playUI();
                      setTvMusicPlaying((p) => !p);
                    }}
                    className="cartoon-btn flex h-6 cursor-pointer items-center gap-1 rounded-full bg-[#FFD60A] px-2.5 text-[10px] font-black text-[#2D232E]"
                    style={{ borderWidth: 2 }}
                  >
                    {tvMusicPlaying ? (
                      <Pause className="h-3 w-3 fill-[#2D232E]" strokeWidth={2.5} />
                    ) : (
                      <Play className="h-3 w-3 fill-[#2D232E]" strokeWidth={2.5} />
                    )}
                    <span>{tvMusicPlaying ? 'Pausa' : 'Play'}</span>
                  </button>
                </div>
                <div className="grid w-full grid-cols-4 gap-1">
                  {TV_MUSIC_TRACKS.map((track) => {
                    const selected = tvMusicTrack === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          sound.unlock();
                          sound.playUI();
                          setTvMusicTrack(track.id);
                          setTvMusicPlaying(true);
                          spawnParticles(440, 260, [track.color, '#FFD60A', '#FFFFFF'], ['note', 'star'], 8, 95);
                        }}
                        className={`cartoon-btn flex cursor-pointer items-center justify-center gap-1 rounded-lg px-1 py-1 text-[10px] font-black transition-transform active:scale-95 ${
                          selected ? 'text-white ring-2 ring-[#FFD60A]' : 'bg-[#FFFDF7] text-[#2D232E]'
                        }`}
                        style={{
                          borderWidth: 2,
                          backgroundColor: selected ? track.color : undefined,
                        }}
                      >
                        <span className="leading-none">{track.emoji}</span>
                        <span className="truncate leading-none">{track.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick "Cocinar" Button right on Mansión VIP Floor 1 Kitchen Island */}
        {sceneId === 'house' && mansionFloor === 1 && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              sound.unlock();
              sound.playPopIn();
              setShowKitchen(true);
            }}
            className="cartoon-btn absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-1.5 rounded-full bg-[#FF9F1C] px-4 py-1.5 text-xs font-black text-white ring-3 ring-[#FFD60A] whitespace-nowrap"
            style={{ left: 1660, top: 416, zIndex: 820, borderWidth: 3 }}
          >
            <ChefHat className="h-4 w-4 shrink-0" strokeWidth={2.9} />
            <span>¡Cocinar!</span>
          </button>
        )}

        {/* Floating Memotest Button right on the Gamer PC (Mansión VIP Piso 3) */}
        {sceneId === 'house' && mansionFloor === 3 && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              sound.unlock();
              sound.playPopIn();
              onUpdateInteractive((prev) => ({ ...prev, pcOn: true }));
              setShowMemotest(true);
            }}
            className="cartoon-btn animate-pulse absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-2 rounded-full bg-[#00F5D4] px-5 py-2 text-sm font-black text-[#2D232E] ring-4 ring-[#FFD60A] whitespace-nowrap"
            style={{ left: 440, top: 306, zIndex: 820, borderWidth: 3.5 }}
          >
            <Gamepad2 className="h-5 w-5 shrink-0" strokeWidth={2.9} />
            <span>¡Jugar Memotest!</span>
          </button>
        )}

        {/* Quick Music Channel placeholder removed — merged into Smart TV Remote Bar above */}

        {/* Characters in Scene */}
        {sceneChars
          .slice()
          .sort((a, b) => a.y - b.y)
          .map((char) => {
            const isDraggingThis = activeDragKind === 'char' && activeDragId === char.id;
            const leftHeld = char.leftHandItemId
              ? propsList.find((p) => p.id === char.leftHandItemId)
              : null;
            const rightHeld = char.rightHandItemId
              ? propsList.find((p) => p.id === char.rightHandItemId)
              : null;
            const handOffsets = getHandOffsets(char);
            const highlightHand =
              magnetTarget && magnetTarget.charId === char.id ? magnetTarget.hand : null;

            return (
              <div
                key={char.id}
                onPointerDown={(e) => handleCharPointerDown(char, e)}
                className="absolute cursor-grab active:cursor-grabbing"
                style={{
                  left: char.x,
                  top: char.y,
                  zIndex: isDraggingThis ? 900 : Math.round(char.y),
                  transform: `translate(-50%, -100%)`,
                  touchAction: 'none',
                }}
              >
                {/* Soft grounding shadow */}
                <div
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-[#2D232E]/22 transition-transform duration-150"
                  style={{
                    bottom: -6,
                    width: (char.isPet ? 72 : 84) * char.scale,
                    height: 16,
                    transform: isDraggingThis
                      ? 'translateX(-50%) scale(1.22, 0.7)'
                      : 'translateX(-50%) scale(1)',
                  }}
                />
                <div
                  key={`${char.id}-${char.bounceKey}`}
                  className={`${
                    isDraggingThis
                      ? 'scale-105'
                      : char.isChewing
                      ? 'animate-chew'
                      : isParty && char.pose !== 'sleep'
                      ? 'animate-party-dance'
                      : char.bounceKey > 0
                      ? 'animate-cartoon-bounce'
                      : 'animate-idle'
                  }`}
                  style={
                    isParty && char.pose !== 'sleep'
                      ? { animationDelay: `${(char.name.length % 5) * 0.12}s` }
                      : undefined
                  }
                >
                  <div
                    style={{
                      transform: `scaleX(${char.isPet ? char.facing : 1})`,
                      transformOrigin: 'center bottom',
                    }}
                  >
                    <CharacterSvg
                      character={char}
                      size={char.scale}
                      highlightHand={highlightHand}
                      mouthAnticipate={mouthTargetCharId === char.id}
                      facePaint={facePaintByCharId[char.id] ?? null}
                      wornBodyKind={
                        char.wornBodyItemId
                          ? propsList.find((p) => p.id === char.wornBodyItemId)?.kind ?? null
                          : null
                      }
                      wornFeetKind={
                        char.wornFeetItemId
                          ? propsList.find((p) => p.id === char.wornFeetItemId)?.kind ?? null
                          : null
                      }
                      wornHeadKind={
                        char.wornHeadItemId
                          ? propsList.find((p) => p.id === char.wornHeadItemId)?.kind ?? null
                          : null
                      }
                      wornGlassesKind={
                        char.wornGlassesItemId
                          ? propsList.find((p) => p.id === char.wornGlassesItemId)?.kind ?? null
                          : null
                      }
                    />
                  </div>

                  {/* === WORN CLOTHES & ACCESSORIES (native fit on ALL vector characters, draggable right off!) === */}
                  {(() => {
                    const s = char.scale;
                    const sitShift = char.pose === 'sit' || char.pose === 'toilet' ? 22 * s : 0;
                    const wornBody = char.wornBodyItemId
                      ? propsList.find((p) => p.id === char.wornBodyItemId)
                      : null;
                    const wornFeet = char.wornFeetItemId
                      ? propsList.find((p) => p.id === char.wornFeetItemId)
                      : null;
                    const wornGlasses = char.wornGlassesItemId
                      ? propsList.find((p) => p.id === char.wornGlassesItemId)
                      : null;
                    const wornHead = char.wornHeadItemId
                      ? propsList.find((p) => p.id === char.wornHeadItemId)
                      : null;
                    const nativeFittedBody =
                      !char.customImageUrl &&
                      !char.isPet &&
                      wornBody &&
                      ['rainbowshirt', 'hoodie', 'overalls', 'backpack'].includes(wornBody.kind);
                    const nativeFittedFeet =
                      !char.customImageUrl &&
                      !char.isPet &&
                      wornFeet &&
                      wornFeet.kind === 'sneakers';
                    const nativeFittedGlasses =
                      !char.customImageUrl &&
                      !char.isPet &&
                      wornGlasses &&
                      ['glasses', 'starglasses', 'heartglasses'].includes(wornGlasses.kind);
                    const nativeFittedHead =
                      !char.customImageUrl &&
                      !char.isPet &&
                      wornHead &&
                      ['crown', 'sunhat', 'bunnyears', 'bluecap'].includes(wornHead.kind);

                    const bodyY = (char.isBaby ? -38 : char.isPet ? -30 : -88) * s + sitShift;
                    const glassesY = (char.isBaby ? -95 : char.isPet ? -60 : -158) * s + sitShift;
                    const headY =
                      (char.isBaby
                        ? wornHead?.kind === 'bunnyears'
                          ? -128
                          : -120
                        : char.isPet
                        ? -86
                        : wornHead?.kind === 'bunnyears'
                        ? -206
                        : -194) *
                        s +
                      sitShift;

                    return (
                      <>
                        {wornBody && (
                          <div
                            onPointerDown={(e) => handlePropPointerDown(wornBody, e)}
                            title={wornBody.label ? `Quitar ${wornBody.label}` : 'Quitar ropa'}
                            className={`pointer-events-auto absolute cursor-grab active:cursor-grabbing ${
                              nativeFittedBody ? 'opacity-0' : ''
                            }`}
                            style={{
                              left: '50%',
                              bottom: 0,
                              transform: `translate(0px, ${bodyY}px) translate(-50%, 50%)`,
                            }}
                          >
                            <PropSvg
                              kind={wornBody.kind}
                              scale={wornBody.scale * (wornBody.kind === 'backpack' ? 0.92 : 1.0) * s}
                              giftColor={wornBody.giftColor}
                              customImageUrl={wornBody.customImageUrl}
                              sheetImageUrl={spriteRegistry.props[wornBody.kind]}
                            />
                          </div>
                        )}
                        {wornFeet && (
                          <div
                            onPointerDown={(e) => handlePropPointerDown(wornFeet, e)}
                            title="Quitar zapatillas"
                            className={`pointer-events-auto absolute cursor-grab active:cursor-grabbing ${
                              nativeFittedFeet ? 'opacity-0' : ''
                            }`}
                            style={{
                              left: '50%',
                              bottom: 0,
                              transform: `translate(0px, ${-10 * s}px) translate(-50%, 50%)`,
                            }}
                          >
                            <PropSvg
                              kind={wornFeet.kind}
                              scale={wornFeet.scale * 0.95 * s}
                              customImageUrl={wornFeet.customImageUrl}
                              sheetImageUrl={spriteRegistry.props[wornFeet.kind]}
                            />
                          </div>
                        )}
                        {wornGlasses && (
                          <div
                            onPointerDown={(e) => handlePropPointerDown(wornGlasses, e)}
                            title={wornGlasses.label ? `Quitar ${wornGlasses.label}` : 'Quitar lentes'}
                            className={`pointer-events-auto absolute cursor-grab active:cursor-grabbing ${
                              nativeFittedGlasses ? 'opacity-0' : ''
                            }`}
                            style={{
                              left: '50%',
                              bottom: 0,
                              transform: `translate(0px, ${glassesY}px) translate(-50%, 50%)`,
                            }}
                          >
                            <PropSvg
                              kind={wornGlasses.kind}
                              scale={wornGlasses.scale * 1.05 * s}
                              customImageUrl={wornGlasses.customImageUrl}
                              sheetImageUrl={spriteRegistry.props[wornGlasses.kind]}
                            />
                          </div>
                        )}
                        {wornHead && (
                          <div
                            onPointerDown={(e) => handlePropPointerDown(wornHead, e)}
                            title={wornHead.label ? `Quitar ${wornHead.label}` : 'Quitar sombrero'}
                            className={`pointer-events-auto absolute cursor-grab active:cursor-grabbing ${
                              nativeFittedHead ? 'opacity-0' : ''
                            }`}
                            style={{
                              left: '50%',
                              bottom: 0,
                              transform: `translate(0px, ${headY}px) translate(-50%, 50%)`,
                            }}
                          >
                            <PropSvg
                              kind={wornHead.kind}
                              scale={wornHead.scale * (wornHead.kind === 'sunhat' ? 1.38 : 1.15) * s}
                              customImageUrl={wornHead.customImageUrl}
                              sheetImageUrl={spriteRegistry.props[wornHead.kind]}
                            />
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* Held item in LEFT magnetic hand */}
                  {leftHeld && (
                    <div
                      onPointerDown={(e) => handlePropPointerDown(leftHeld, e)}
                      className="pointer-events-auto absolute cursor-grab active:cursor-grabbing"
                      style={{
                        left: '50%',
                        bottom: 0,
                        transform: `translate(${handOffsets.left.x}px, ${handOffsets.left.y}px) translate(-50%, 50%)`,
                      }}
                    >
                      <PropSvg
                        kind={leftHeld.kind}
                        scale={leftHeld.scale * 0.92}
                        giftColor={leftHeld.giftColor}
                        customImageUrl={leftHeld.customImageUrl}
                        sheetImageUrl={spriteRegistry.props[leftHeld.kind]}
                        isOn={leftHeld.isOn}
                      />
                    </div>
                  )}

                  {/* Held item in RIGHT magnetic hand */}
                  {rightHeld && (
                    <div
                      onPointerDown={(e) => handlePropPointerDown(rightHeld, e)}
                      className="pointer-events-auto absolute cursor-grab active:cursor-grabbing"
                      style={{
                        left: '50%',
                        bottom: 0,
                        transform: `translate(${handOffsets.right.x}px, ${handOffsets.right.y}px) translate(-50%, 50%)`,
                      }}
                    >
                      <PropSvg
                        kind={rightHeld.kind}
                        scale={rightHeld.scale * 0.92}
                        giftColor={rightHeld.giftColor}
                        customImageUrl={rightHeld.customImageUrl}
                        sheetImageUrl={spriteRegistry.props[rightHeld.kind]}
                        isOn={rightHeld.isOn}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}

        {/* Loose Draggable Props in Scene */}
        {sceneProps.map((prop) => {
          const isDraggingThis = activeDragKind === 'prop' && activeDragId === prop.id;
          return (
            <div
              key={prop.id}
              onPointerDown={(e) => handlePropPointerDown(prop, e)}
              className="absolute cursor-grab active:cursor-grabbing"
              style={{
                left: prop.x,
                top: prop.y,
                zIndex: isDraggingThis ? 950 : 620 + (prop.zIndex % 200),
                transform: 'translate(-50%, -50%)',
                touchAction: 'none',
              }}
            >
              <div
                key={`${prop.id}-${prop.bounceKey}`}
                className={`${
                  isDraggingThis
                    ? 'scale-115 drop-shadow-[0_10px_0_rgba(45,35,46,0.18)]'
                    : prop.bounceKey > 0
                    ? 'animate-cartoon-bounce'
                    : ''
                } transition-transform duration-100`}
              >
                <PropSvg
                  kind={prop.kind}
                  scale={prop.scale}
                  giftColor={prop.giftColor}
                  customImageUrl={prop.customImageUrl}
                  sheetImageUrl={spriteRegistry.props[prop.kind]}
                  isOn={prop.isOn}
                />
              </div>
            </div>
          );
        })}

        {/* Foreground Water & Tub Rim Layer in Mansión VIP (so characters sit INSIDE pool, jacuzzi & bathtub!) */}
        {sceneId === 'house' && (mansionFloor === 1 || mansionFloor === 2) && (
          <div
            className="pointer-events-none absolute top-0 left-0"
            style={{ zIndex: 636 }}
          >
            <MansionWaterForeground floor={mansionFloor} interactive={interactive} />
          </div>
        )}

        {/* Foreground Pet Bubble Bath Tub in Guardería Mascotas */}
        {sceneId === 'petshop' && (
          <div
            className="pointer-events-none absolute top-0 left-0"
            style={{ zIndex: 636 }}
          >
            <PetDaycareForeground interactive={interactive} />
          </div>
        )}

        {/* Interactive Party Foam Cannon Clouds (tap to pop bubbles!) */}
        {isParty &&
          partyFoam.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-label="Espuma de fiesta"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                sound.unlock();
                sound.playBubble();
                spawnParticles(f.x, f.y, ['#FFFFFF', '#00F5D4', '#FF99C8'], ['bubble', 'star'], 8, 70);
                setPartyFoam((prev) => prev.filter((item) => item.id !== f.id));
              }}
              className="animate-foam-puff absolute cursor-pointer rounded-full border-[3px] border-white/90 shadow-[0_6px_14px_rgba(255,255,255,0.45)] transition-transform active:scale-75"
              style={{
                left: f.x,
                top: f.y,
                width: f.r * 2,
                height: f.r * 1.45,
                background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${f.tint} 72%, rgba(255,255,255,0.75) 100%)`,
                opacity: 0.9,
                zIndex: 642,
              }}
            />
          ))}

        {/* Interactive Floating Party Balloons (TAP TO POP for confetti + coins!) */}
        {isParty &&
          partyBalloons.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-label="Explotar globo"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                sound.unlock();
                sound.playPopIn();
                onEarnCoins?.(10);
                spawnParticles(b.x, b.y, [b.color, '#FFD60A', '#FFFFFF'], ['star', 'circle'], 16, 130);
                setPartyBalloons((prev) => prev.filter((item) => item.id !== b.id));
              }}
              className="animate-party-balloon absolute cursor-pointer transition-transform hover:scale-115 active:scale-75"
              style={
                {
                  left: b.x,
                  top: b.y,
                  zIndex: 885,
                  transform: 'translate(-50%, -50%)',
                  '--bdur': `${b.dur}s`,
                } as React.CSSProperties
              }
            >
              <svg width={b.size} height={b.size * 1.45} viewBox="-34 -40 68 96" className="drop-shadow-[0_5px_0_rgba(45,35,46,0.28)]">
                <path d="M 0 26 Q -8 40 2 52" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                <polygon points="-5,28 5,28 0,21" fill={b.color} stroke="#2D232E" strokeWidth="2.5" />
                <ellipse cx="0" cy="-4" rx="26" ry="30" fill={b.color} stroke="#2D232E" strokeWidth="4" />
                <ellipse cx="-9" cy="-14" rx="6" ry="10" fill="#FFFFFF" opacity="0.55" transform="rotate(-20 -9 -14)" />
              </svg>
            </button>
          ))}

        {/* Night Lighting Mood Overlay (+ glowing pool/jacuzzi lights in Mansión VIP!) */}
        {isNight && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{ zIndex: 920, backgroundColor: 'rgba(24, 14, 58, 0.36)' }}
          >
            {sceneId === 'house' && mansionFloor === 1 && (
              <>
                <div
                  className="absolute rounded-full blur-2xl"
                  style={{
                    left: 1870,
                    top: 500,
                    width: 340,
                    height: 150,
                    background: 'radial-gradient(circle, rgba(0,245,212,0.5) 0%, rgba(0,187,249,0.0) 72%)',
                  }}
                />
                <div
                  className="absolute rounded-full blur-2xl"
                  style={{
                    left: 2210,
                    top: 430,
                    width: 180,
                    height: 130,
                    background: 'radial-gradient(circle, rgba(255,214,10,0.45) 0%, rgba(255,93,143,0.0) 72%)',
                  }}
                />
              </>
            )}
          </div>
        )}

        {/* Foreground Counters & Instruments Layer in Food Park (so vendors & musicians stand behind!) */}
        {sceneId === 'foodpark' && !customBackgrounds?.foodpark && (
          <div
            className="pointer-events-none absolute top-0 left-0"
            style={{ zIndex: 552 }}
          >
            <FoodParkForeground />
          </div>
        )}

        {/* BIG unmissable "VER MENÚ" boards mounted right on each Food Park stall front counter! */}
        {sceneId === 'foodpark' &&
          FOOD_STALLS.map((stall) => {
            const vendorHere = sceneChars.find(
              (c) => c.seatId && stall.vendorSeatIds.includes(c.seatId)
            );
            return (
              <button
                key={stall.id}
                type="button"
                aria-label={`Ver menú de ${stall.name}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  sound.unlock();
                  sound.playPopIn();
                  setActiveStallId(stall.id);
                }}
                className="cartoon-btn animate-pulse absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-[20px] px-4 py-2 text-center text-white whitespace-nowrap shadow-[0_6px_0_#2D232E] ring-4 ring-[#FFD60A] transition-transform hover:scale-108 active:scale-95"
                style={{
                  left: stall.buttonX,
                  top: stall.buttonY,
                  zIndex: 820,
                  backgroundColor: stall.color,
                  borderWidth: 4,
                  minWidth: stall.id === 'truck' ? 168 : 132,
                }}
              >
                <span className="flex items-center gap-1.5 text-sm font-black tracking-wide sm:text-base">
                  <span>{stall.emoji}</span>
                  <span>VER MENÚ</span>
                </span>
                <span className="text-[11px] font-extrabold text-[#FFF8DC]">
                  {vendorHere ? `Atiende: ${vendorHere.name}` : '¡Tocá para pedir!'}
                </span>
              </button>
            );
          })}

        {/* Particle Effects Layer (Crumbs, Stars, Hearts, Notes, Bubbles) */}
        <div className="pointer-events-none absolute inset-0 z-[990]">
          {particles.map((pt) => (
            <div
              key={pt.id}
              className="animate-particle absolute"
              style={
                {
                  left: pt.x,
                  top: pt.y,
                  '--dx': `${pt.dx}px`,
                  '--dy': `${pt.dy}px`,
                  '--rot': `${pt.rot}deg`,
                  '--dur': `${pt.duration}ms`,
                } as React.CSSProperties
              }
            >
              {pt.shape === 'heart' ? (
                <span style={{ fontSize: pt.size + 8, color: pt.color }}>♥</span>
              ) : pt.shape === 'note' ? (
                <span
                  style={{
                    fontSize: pt.size + 12,
                    color: pt.color,
                    fontWeight: 700,
                    WebkitTextStroke: '1.5px #2D232E',
                  }}
                >
                  ♪
                </span>
              ) : pt.shape === 'star' ? (
                <svg width={pt.size + 8} height={pt.size + 8} viewBox="-12 -12 24 24">
                  <path
                    d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z"
                    fill={pt.color}
                    stroke="#2D232E"
                    strokeWidth="2.5"
                  />
                </svg>
              ) : (
                <div
                  className="rounded-full border-2 border-[#2D232E]"
                  style={{
                    width: pt.size,
                    height: pt.size,
                    backgroundColor: pt.color,
                    opacity: pt.shape === 'bubble' ? 0.78 : 1,
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Party Mode Disco Ball & Colorful Spotlight Beams (Viewport Overlay) */}
      {isParty && (
        <div className="pointer-events-none fixed inset-0 z-[32] overflow-hidden">
          <div
            className="absolute -top-24 left-1/2 h-[140vh] w-56 origin-top -translate-x-1/2 -rotate-[26deg] animate-pulse opacity-25"
            style={{ background: 'linear-gradient(180deg, #FF5D8F 0%, transparent 78%)' }}
          />
          <div
            className="absolute -top-24 left-1/2 h-[140vh] w-56 origin-top -translate-x-1/2 rotate-[26deg] animate-pulse opacity-25"
            style={{ background: 'linear-gradient(180deg, #00F5D4 0%, transparent 78%)' }}
          />
          <div
            className="absolute -top-24 left-1/2 h-[140vh] w-44 origin-top -translate-x-1/2 opacity-20"
            style={{ background: 'linear-gradient(180deg, #FFD60A 0%, transparent 75%)' }}
          />
          {/* Cute Hanging Disco Ball */}
          <div className="absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
            <div className="h-6 w-1 bg-[#2D232E]" />
            <div className="relative h-14 w-14 animate-spin rounded-full border-[3.5px] border-[#2D232E] bg-gradient-to-br from-white via-[#00F5D4] to-[#FF5D8F] shadow-[0_0_24px_rgba(255,214,10,0.8)] [animation-duration:4s]">
              <div className="absolute inset-2 rounded-full border-2 border-white/70" />
              <div className="absolute top-1/2 left-0 h-0.5 w-full bg-white/70" />
              <div className="absolute top-0 left-1/2 h-full w-0.5 bg-white/70" />
            </div>
          </div>
        </div>
      )}

      {/* Floating Night Party Interactive Toolbar (Globos, Espuma, Pintar, Confeti, Música, Salir) */}
      {isParty && !insideElevator && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="animate-pop-in fixed bottom-[max(5.1rem,calc(env(safe-area-inset-bottom)+4.6rem))] left-1/2 z-[45] flex max-w-[96vw] -translate-x-1/2 items-center gap-1.5 overflow-x-auto rounded-[24px] border-[4px] border-[#2D232E] bg-[#24163A]/95 px-2.5 py-1.5 shadow-[0_8px_0_rgba(18,10,32,0.5)] sm:gap-2 sm:px-3"
        >
          <button
            type="button"
            onClick={() => {
              sound.unlock();
              sound.playPopIn();
              spawnPartyBalloons();
            }}
            className="cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-2xl bg-[#FF5D8F] px-2.5 py-1.5 text-xs font-black text-white"
            style={{ borderWidth: 3 }}
          >
            <span>🎈</span>
            <span>Globos</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.unlock();
              blastFoamCannon();
            }}
            className="cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-2xl bg-[#00BBF9] px-2.5 py-1.5 text-xs font-black text-white"
            style={{ borderWidth: 3 }}
          >
            <Cloud className="h-4 w-4 fill-white/40" strokeWidth={2.8} />
            <span>Espuma</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.unlock();
              const nextBrush = !paintBrushMode;
              setPaintBrushMode(nextBrush);
              if (nextBrush) {
                paintAllCharsInRoom();
              } else {
                sound.playUI();
              }
            }}
            className={`cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-2xl px-2.5 py-1.5 text-xs font-black ${
              paintBrushMode
                ? 'bg-[#00F5D4] text-[#2D232E] ring-2 ring-[#FFD60A]'
                : 'bg-[#9B5DE5] text-white'
            }`}
            style={{ borderWidth: 3 }}
          >
            <Palette className="h-4 w-4" strokeWidth={2.8} />
            <span>{paintBrushMode ? '¡Pintar!' : 'Pintarse'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.unlock();
              sound.playPopIn();
              triggerConfetti();
            }}
            className="cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-2xl bg-[#FFD60A] px-2.5 py-1.5 text-xs font-black text-[#2D232E]"
            style={{ borderWidth: 3 }}
          >
            <PartyPopper className="h-4 w-4" strokeWidth={2.8} />
            <span>Confeti</span>
          </button>
          <button
            type="button"
            aria-label={partyMusicPlaying ? 'Silenciar música fiesta' : 'Poner música fiesta'}
            onClick={() => {
              sound.unlock();
              sound.playUI();
              setPartyMusicPlaying((p) => !p);
            }}
            className={`cartoon-btn flex shrink-0 cursor-pointer items-center gap-1 rounded-2xl px-2.5 py-1.5 text-xs font-black ${
              partyMusicPlaying ? 'bg-[#06D6A0] text-[#2D232E]' : 'bg-white text-[#2D232E]'
            }`}
            style={{ borderWidth: 3 }}
          >
            <Music className="h-4 w-4" strokeWidth={2.8} />
            <span>{partyMusicPlaying ? 'Pausa' : 'Música'}</span>
          </button>
          <button
            type="button"
            aria-label="Terminar fiesta"
            onClick={stopPartyHere}
            className="cartoon-btn flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF595E] text-white"
            style={{ borderWidth: 3 }}
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>
      )}

      {/* === FLOATING ICONIC HUD (100% Visual, Zero Complex Menus) === */}

      {/* Top-Left: Return to World Map Button */}
      <button
        type="button"
        aria-label="Mapa"
        onClick={() => {
          sound.unlock();
          sound.stopTvMusic();
          sound.playMapOpen();
          onBackToMap();
        }}
        className="cartoon-btn fixed top-[max(0.65rem,env(safe-area-inset-top))] left-[max(0.65rem,env(safe-area-inset-left))] z-40 flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-[16px] bg-[#FFFFFF] text-[#2D232E] sm:h-[60px] sm:w-[60px] sm:rounded-[20px]"
      >
        <MapIcon className="h-6 w-6 text-[#FF595E] sm:h-8 sm:w-8" strokeWidth={2.8} />
      </button>

      {/* Top-Right: Designer Catalog (in Mi Casa), Organizar (Gear), Refill Food & Mute Toggle */}
      <div className="fixed top-[max(0.65rem,env(safe-area-inset-top))] right-[max(0.65rem,env(safe-area-inset-right))] z-40 flex items-center gap-1.5 sm:gap-2.5">
        {(sceneId === 'designer' || sceneId === 'house') && (
          <button
            type="button"
            aria-label="Construir y decorar"
            title="Construir y decorar"
            onClick={() => {
              sound.unlock();
              sound.playElevator();
              setDockOpen(false);
              setCatalogOpen((o) => !o);
            }}
            className={`cartoon-btn flex h-[46px] cursor-pointer items-center justify-center gap-1 rounded-[15px] px-2.5 sm:h-[54px] sm:gap-1.5 sm:rounded-[18px] sm:px-3 ${
              catalogOpen ? 'bg-[#FFD60A] text-[#2D232E]' : 'bg-[#FF70A6] text-white'
            }`}
          >
            <Armchair className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.8} />
            <Paintbrush className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.8} />
          </button>
        )}
        {onOpenMasterPanel && (
          <button
            type="button"
            aria-label="Panel Maestro"
            title="Panel Maestro"
            onClick={() => {
              sound.unlock();
              sound.playElevator();
              onOpenMasterPanel();
            }}
            className="cartoon-btn flex h-[46px] cursor-pointer items-center justify-center gap-1 rounded-[15px] bg-[#FFD60A] px-2.5 text-xs font-black text-[#2D232E] sm:h-[54px] sm:rounded-[18px] sm:px-3 sm:text-sm"
          >
            <Crown className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" strokeWidth={2.9} />
            <span className="hidden md:inline">Maestro</span>
          </button>
        )}
        <button
          type="button"
          aria-label="Organizar"
          title="Organizar"
          onClick={() => {
            sound.unlock();
            sound.playElevator();
            onOpenAssetManager();
          }}
          className="cartoon-btn flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-[15px] bg-[#C5A3FF] text-[#2D232E] sm:h-[54px] sm:w-[54px] sm:rounded-[18px]"
        >
          <Settings className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.9} />
        </button>
        {sceneId !== 'designer' && (
          <button
            type="button"
            aria-label="Reponer comida"
            title="Reponer comida"
            onClick={() => {
              sound.unlock();
              sound.playMagic();
              onRefillSceneProps();
            }}
            className="cartoon-btn flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-[15px] bg-[#A8E6CF] text-[#2D232E] sm:h-[54px] sm:w-[54px] sm:rounded-[18px]"
          >
            <RotateCcw className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={3} />
          </button>
        )}
        {/* Streamlined ✨ Más Expandable Menu (Creator, Kitchen, Album, Camera, Day/Night, Party!) */}
        <div className="relative">
          <button
            type="button"
            aria-label="Más herramientas divertidas"
            title="Más"
            onClick={() => {
              sound.unlock();
              sound.playUI();
              setMoreMenuOpen((o) => !o);
            }}
            className={`cartoon-btn flex h-[46px] cursor-pointer items-center justify-center gap-1 rounded-[15px] px-2.5 text-xs font-black sm:h-[54px] sm:rounded-[18px] sm:px-3 sm:text-sm ${
              moreMenuOpen || isParty || isNight
                ? 'bg-[#FF5D8F] text-white'
                : 'bg-[#00F5D4] text-[#2D232E]'
            }`}
          >
            {moreMenuOpen ? (
              <X className="h-5 w-5 shrink-0" strokeWidth={3} />
            ) : (
              <Sparkles className="h-5 w-5 shrink-0" strokeWidth={2.9} />
            )}
            <span className="hidden sm:inline">Más</span>
          </button>

          {moreMenuOpen && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="animate-pop-in absolute top-[calc(100%+10px)] right-0 z-50 grid w-[258px] grid-cols-3 gap-2 rounded-[24px] border-[4.5px] border-[#2D232E] bg-[#FFFDF7] p-2.5 shadow-[0_10px_0_rgba(45,35,46,0.35)]"
            >
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playPopIn();
                  setMoreMenuOpen(false);
                  setShowCreator(true);
                }}
                className="cartoon-btn flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-[#FF70A6] py-2.5 text-[11px] font-black text-white"
              >
                <UserPlus className="h-5 w-5" strokeWidth={2.8} />
                <span>Personaje</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playPopIn();
                  setMoreMenuOpen(false);
                  setShowKitchen(true);
                }}
                className="cartoon-btn flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-[#FF9F1C] py-2.5 text-[11px] font-black text-white"
              >
                <ChefHat className="h-5 w-5" strokeWidth={2.8} />
                <span>Cocina</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playPopIn();
                  setMoreMenuOpen(false);
                  setShowAlbum(true);
                }}
                className="cartoon-btn relative flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-[#9B5DE5] py-2.5 text-[11px] font-black text-white"
              >
                <BookOpen className="h-5 w-5" strokeWidth={2.8} />
                <span>Álbum</span>
                <span className="absolute -top-1.5 -right-1.5 rounded-full border-2 border-[#2D232E] bg-[#FFD60A] px-1 text-[9px] font-black text-[#2D232E]">
                  {album.unlockedCrumpets.length + album.unlockedRecipes.length}/
                  {SECRET_CRUMPETS.length + KITCHEN_RECIPES.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playPopIn();
                  setMoreMenuOpen(false);
                  setShowCamera(true);
                }}
                className="cartoon-btn flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-[#00BBF9] py-2.5 text-[11px] font-black text-white"
              >
                <Camera className="h-5 w-5" strokeWidth={2.8} />
                <span>Foto</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  sound.playSwitch();
                  setIsNight((v) => !v);
                }}
                className={`cartoon-btn flex cursor-pointer flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-black ${
                  isNight ? 'bg-[#FFD60A] text-[#2D232E]' : 'bg-[#3C096C] text-white'
                }`}
              >
                {isNight ? (
                  <Sun className="h-5 w-5" strokeWidth={2.8} />
                ) : (
                  <Moon className="h-5 w-5" strokeWidth={2.8} />
                )}
                <span>{isNight ? 'Día' : 'Noche'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  if (isParty) {
                    stopPartyHere();
                  } else {
                    startPartyHere();
                  }
                }}
                className={`cartoon-btn flex cursor-pointer flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-black ${
                  isParty ? 'bg-[#06D6A0] text-[#2D232E]' : 'bg-[#FF5D8F] text-white'
                }`}
              >
                <PartyPopper className="h-5 w-5" strokeWidth={2.8} />
                <span>{isParty ? 'Parar' : 'Fiesta'}</span>
              </button>
            </div>
          )}
        </div>

        {isParty && (
          <button
            type="button"
            aria-label="Lanzar confeti"
            title="¡Confeti!"
            onClick={() => {
              sound.unlock();
              sound.playPopIn();
              triggerConfetti();
            }}
            className="cartoon-btn flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-[15px] bg-[#FFD60A] text-[#2D232E] sm:h-[54px] sm:w-[54px] sm:rounded-[18px]"
          >
            <PartyPopper className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.9} />
          </button>
        )}

        <button
          type="button"
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          onClick={() => {
            onToggleMute();
          }}
          className="cartoon-btn flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-[15px] bg-[#FFFFFF] text-[#2D232E] sm:h-[54px] sm:w-[54px] sm:rounded-[18px]"
        >
          {muted ? (
            <VolumeX className="h-5 w-5 text-[#FF595E] sm:h-6 sm:w-6" strokeWidth={3} />
          ) : (
            <Volume2 className="h-5 w-5 text-[#2EC4B6] sm:h-6 sm:w-6" strokeWidth={3} />
          )}
        </button>
      </div>

      {/* Lateral Pan Arrow Buttons */}
      {canScrollLeft && (
        <button
          type="button"
          aria-label="Izquierda"
          onPointerDown={() => startHoldPan(-1)}
          onPointerUp={stopHoldPan}
          onPointerLeave={stopHoldPan}
          onPointerCancel={stopHoldPan}
          className="cartoon-btn fixed top-1/2 left-[max(0.5rem,env(safe-area-inset-left))] z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#2D232E] sm:h-14 sm:w-14"
        >
          <ChevronLeft className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={3.4} />
        </button>
      )}
      {canScrollRight && (
        <button
          type="button"
          aria-label="Derecha"
          onPointerDown={() => startHoldPan(1)}
          onPointerUp={stopHoldPan}
          onPointerLeave={stopHoldPan}
          onPointerCancel={stopHoldPan}
          className="cartoon-btn fixed top-1/2 right-[max(0.5rem,env(safe-area-inset-right))] z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#2D232E] sm:h-14 sm:w-14"
        >
          <ChevronRight className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={3.4} />
        </button>
      )}

      {/* Subtle panoramic scroll position bar at top center (hidden on very narrow mobile screens to avoid HUD overlap) */}
      {maxScroll > 20 && (() => {
        const thumbPct = Math.max(18, Math.min(90, (viewport.w / (sceneWidth * scale)) * 100));
        const travelPct = ((100 - thumbPct) / thumbPct) * 100;
        const progress = scrollX / Math.max(1, maxScroll);
        return (
          <div className="pointer-events-none fixed top-5 left-1/2 z-30 hidden h-3 w-40 -translate-x-1/2 overflow-hidden rounded-full border-[3px] border-[#2D232E] bg-white/80 sm:block">
            <div
              className="h-full rounded-full bg-[#FFD60A]"
              style={{
                width: `${thumbPct}%`,
                transform: `translateX(${progress * travelPct}%)`,
              }}
            />
          </div>
        );
      })()}

      {/* Red Trash Bin Drop Zone (appears when dragging placed furniture in Mi Casa) */}
      {activeDragKind === 'furniture' && (
        <div
          className={`pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex h-[74px] w-[74px] -translate-x-1/2 items-center justify-center rounded-[22px] border-[4.5px] border-[#2D232E] shadow-[0_8px_0_#2D232E] transition-all duration-150 sm:h-[86px] sm:w-[86px] sm:rounded-[26px] sm:border-[5px] ${
            trashHover
              ? 'scale-120 bg-[#E63946] text-white'
              : 'scale-100 bg-[#FF595E] text-white'
          }`}
        >
          <Trash2 className="h-9 w-9 sm:h-11 sm:w-11" strokeWidth={2.9} />
        </div>
      )}

      {/* Compact Wallet Pill + Menú Comida (in Food Park) + Tareas en Casa button */}
      {(sceneId === 'designer' || sceneId === 'house' || sceneId === 'foodpark') && !catalogOpen && (
        <div className="fixed top-[max(0.65rem,env(safe-area-inset-top))] left-[max(4.4rem,calc(env(safe-area-inset-left)+3.7rem))] z-40 flex items-center gap-1.5 sm:left-[max(5.2rem,calc(env(safe-area-inset-left)+4.6rem))] sm:gap-2">
          <MillionaireWallet wallet={wallet} onClaimVipCash={onClaimVipCash} compact />
          {sceneId === 'foodpark' && (
            <button
              type="button"
              aria-label="Abrir menú de comida"
              title="Menú de comida"
              onClick={() => {
                sound.unlock();
                sound.playPopIn();
                setActiveStallId('truck');
              }}
              className="cartoon-btn flex h-[42px] cursor-pointer items-center gap-1.5 rounded-full bg-[#FF595E] px-3 text-xs font-black text-white sm:h-[46px] sm:px-4 sm:text-sm"
            >
              <UtensilsCrossed className="h-4 w-4 shrink-0" strokeWidth={2.9} />
              <span>Menú</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Tareas en casa para ganar monedas"
            title="Tareas en casa"
            onClick={() => {
              sound.unlock();
              sound.playUI();
              setShowChores(true);
            }}
            className="cartoon-btn flex h-[42px] cursor-pointer items-center gap-1.5 rounded-full bg-[#00F5D4] px-2.5 text-xs font-black text-[#2D232E] sm:h-[46px] sm:px-3.5 sm:text-sm"
          >
            <ClipboardCheck className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.8} />
            <span className="hidden sm:inline">Tareas</span>
            {pendingChoresCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full border-[2px] border-[#2D232E] bg-[#FFD60A] px-1 text-[10px] font-black text-[#2D232E]">
                {pendingChoresCount}
              </span>
            )}
          </button>
          {sceneId === 'designer' && activePlotName && (
            <span className="hidden rounded-full border-[3px] border-[#2D232E] bg-white px-3 py-1 text-sm font-extrabold text-[#2D232E] shadow-[0_3px_0_#2D232E] md:inline-block">
              {activePlotName}
            </span>
          )}
        </div>
      )}

      {/* Home Designer Catalog Drawer (also available on every floor of Mansión VIP!) */}
      {(sceneId === 'designer' || sceneId === 'house') && catalogOpen && activeDragKind !== 'furniture' && (
        <HomeDesignerCatalog
          designer={homeDesigner}
          activeRoomIndex={activeRoomIndex}
          spriteRegistry={spriteRegistry}
          wallet={wallet}
          onClaimVipCash={onClaimVipCash}
          onSelectRoom={handleSelectDesignerRoom}
          onChangeWall={handleChangeWall}
          onChangeFloor={handleChangeFloor}
          onSpawnFurniture={handleSpawnFurniture}
          onSpawnDecorProp={handleSpawnDecorProp}
          onClose={() => setCatalogOpen(false)}
          hideSurfaces={sceneId === 'house'}
        />
      )}

      {/* Bottom Yellow Elevator Character Dock */}
      {!insideElevator && !((sceneId === 'designer' || sceneId === 'house') && catalogOpen) && (
        <CharacterDock
          characters={characters}
          currentSceneId={sceneId}
          isOpen={dockOpen}
          onToggle={() => {
            setCatalogOpen(false);
            setDockOpen((o) => !o);
          }}
          onSpawnCharacter={handleSpawnCharacter}
          onStartDockDrag={handleStartDockDrag}
          isDraggingChar={activeDragKind === 'char'}
        />
      )}

      {/* Full-Screen Inside-Elevator Cabin View */}
      {sceneId === 'house' && insideElevator && (
        <ElevatorCabinOverlay
          currentFloor={mansionFloor}
          passengers={elevatorPassengers}
          propsList={propsList}
          spriteRegistry={spriteRegistry}
          onArriveFloor={handleElevatorArriveFloor}
          onExit={handleExitElevator}
        />
      )}

      {/* Food Park Stall Menu & Pay-to-Order Modal */}
      {activeStall && (
        <FoodStallMenuModal
          stall={activeStall}
          coins={wallet.coins}
          vendorChar={sceneChars.find(
            (c) => c.seatId && activeStall.vendorSeatIds.includes(c.seatId)
          )}
          customers={sceneChars.filter(
            (c) => !c.isPet && !(c.seatId && activeStall.vendorSeatIds.includes(c.seatId))
          )}
          spriteRegistry={spriteRegistry}
          onSelectStall={(id) => setActiveStallId(id)}
          onOrderItem={handleOrderFoodItem}
          onOpenChores={() => {
            setActiveStallId(null);
            setShowChores(true);
          }}
          onClose={() => setActiveStallId(null)}
        />
      )}

      {/* House Chores & Family Rewards Modal */}
      {showChores && (
        <HouseChoresModal
          coins={wallet.coins}
          completedChoreIds={completedChoreIds}
          helperParentId={helperParentId}
          familyBonusClaimed={familyBonusClaimed}
          onSelectHelperParent={onSelectHelperParent}
          onCompleteChore={(chore, totalEarned) => {
            onCompleteChore(chore.id, totalEarned);
          }}
          onClaimFamilyBonus={onClaimFamilyBonus}
          onResetDay={onResetChoresDay}
          onClose={() => setShowChores(false)}
        />
      )}

      {/* Memotest Mini-Game Modal (ages 6-9, awards coins!) */}
      {showMemotest && (
        <MemotestModal
          spriteRegistry={spriteRegistry}
          onWinCoins={(amount) => {
            onEarnCoins?.(amount);
          }}
          onClose={() => setShowMemotest(false)}
        />
      )}

      {/* Custom Character Creator Studio */}
      {showCreator && (
        <CharacterCreatorModal
          onCreateCharacter={(charData) => {
            onCreateCharacter(charData);
            triggerConfetti();
          }}
          onClose={() => setShowCreator(false)}
        />
      )}

      {/* Sticker Album (Secrets + Recipes Collection) */}
      {showAlbum && (
        <StickerAlbumModal
          album={album}
          spriteRegistry={spriteRegistry}
          onClose={() => setShowAlbum(false)}
        />
      )}

      {/* Magic Kitchen Recipe Cooking Modal */}
      {showKitchen && (
        <KitchenCookingModal
          unlockedRecipeIds={album.unlockedRecipes}
          spriteRegistry={spriteRegistry}
          onCookedDish={({
            recipeId,
            kind,
            category,
            rewardCoins,
          }: {
            recipeId?: string;
            kind: PropKind;
            category: PropCategory;
            label: string;
            rewardCoins: number;
          }) => {
            const dishX =
              sceneId === 'house' && mansionFloor === 1
                ? 1660
                : Math.max(
                    120,
                    scrollX / Math.max(0.01, scale) + viewport.w / Math.max(0.01, scale) / 2
                  );
            const dishY = sceneId === 'house' && mansionFloor === 1 ? 458 : 475;
            onUpdateProps((prev) => [
              ...prev,
              {
                id: `cooked-${Date.now()}`,
                sceneId,
                kind,
                category,
                x: dishX,
                y: dishY,
                scale: 1.08,
                rotation: 0,
                heldByCharId: null,
                heldHand: null,
                wornByCharId: null,
                bounceKey: 1,
                zIndex: 98,
              },
            ]);
            if (recipeId) {
              onUnlockRecipe(recipeId, rewardCoins);
            } else if (rewardCoins > 0) {
              onEarnCoins?.(rewardCoins);
            }
            spawnParticles(dishX, dishY - 30, ['#FFD60A', '#FF5D8F', '#00F5D4', '#FFFFFF'], ['star'], 16, 120);
          }}
          onClose={() => setShowKitchen(false)}
        />
      )}

      {/* Polaroid Photo Camera Studio */}
      {showCamera && (
        <PolaroidCameraModal
          sceneName={SCENE_META[sceneId].name}
          charactersInRoom={sceneChars}
          isNight={isNight}
          isParty={isParty}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
};
