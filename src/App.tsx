import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CloudRain,
  Crown,
  ImagePlus,
  LogOut,
  Maximize2,
  MessageCircle,
  Minimize2,
  Moon,
  Paintbrush,
  Pause,
  Play,
  RotateCw,
  Settings,
  Sun,
  Sunset,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CharacterState,
  FLOOR_Y,
  HomeDesignerState,
  PlotId,
  PlotMeta,
  PropCategory,
  PropItem,
  PropKind,
  SceneId,
  SceneInteractiveState,
  WalletState,
  WeatherMode,
} from './game/types';
import {
  INITIAL_CHARACTERS,
  INITIAL_INTERACTIVE_STATE,
  SCENE_META,
  createInitialProps,
} from './game/data';
import {
  INITIAL_HOME_DESIGNER_STATE,
  INITIAL_PLOTS_STATE,
  INITIAL_WALLET,
  PLOTS_META,
} from './game/designerData';
import {
  CustomBackgrounds,
  SpriteSheetRegistry,
  loadBuiltInSpriteSheets,
} from './game/spriteSlicer';
import { WorldMap } from './components/WorldMap';
import { SceneView } from './components/SceneView';
import { CharacterCreator } from './components/CharacterCreator';
import { PngUploaderModal } from './components/PngUploaderModal';
import { AssetManagerModal } from './components/AssetManagerModal';
import { MillionaireWallet } from './components/MillionaireWallet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { GameIntro } from './components/GameIntro';
import { MasterAdminPanel } from './components/MasterAdminPanel';
import {
  type AnalyticsScene,
  type AppSettings,
  createSessionId,
  detectDeviceType,
  fetchRemoteAppSettings,
  getOrCreatePlayerId,
  loadCachedAppSettings,
  startPlaySession,
  updatePlaySession,
} from './lib/analytics';
import {
  type AlbumState,
  loadAlbumState,
  saveAlbumState,
} from './game/albumData';
import { sound } from './game/sound';

const STORAGE_KEY = 'mundo_toca_2d_v2';
const CUSTOM_PROPS_KEY = 'mundo_toca_2d_custom_props_v1';
const CUSTOM_BGS_KEY = 'mundo_toca_2d_custom_bgs_v1';
const DESIGNER_STORAGE_KEY = 'mundo_toca_2d_designer_v1';
const PLOTS_STORAGE_KEY = 'mundo_toca_2d_plots_v1';
const WALLET_STORAGE_KEY = 'mundo_toca_2d_wallet_v1';
const MANSION_DECOR_STORAGE_KEY = 'mundo_toca_2d_mansion_decor_v1';
const CHORES_STORAGE_KEY = 'mundo_toca_2d_chores_v1';

interface ChoresState {
  completedChoreIds: string[];
  helperParentId: string | null;
  familyBonusClaimed: boolean;
}

const DEFAULT_CHORES_STATE: ChoresState = {
  completedChoreIds: [],
  helperParentId: null,
  familyBonusClaimed: false,
};

function loadChoresState(): ChoresState {
  try {
    const raw = localStorage.getItem(CHORES_STORAGE_KEY);
    if (!raw) return DEFAULT_CHORES_STATE;
    const parsed = JSON.parse(raw) as Partial<ChoresState>;
    return {
      completedChoreIds: Array.isArray(parsed.completedChoreIds)
        ? parsed.completedChoreIds.filter((id): id is string => typeof id === 'string')
        : [],
      helperParentId: typeof parsed.helperParentId === 'string' ? parsed.helperParentId : null,
      familyBonusClaimed: Boolean(parsed.familyBonusClaimed),
    };
  } catch {
    return DEFAULT_CHORES_STATE;
  }
}

function loadSavedCharacters(): CharacterState[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CHARACTERS;
    const parsed = JSON.parse(raw) as { characters?: CharacterState[] };
    if (!Array.isArray(parsed.characters) || parsed.characters.length === 0) {
      return INITIAL_CHARACTERS;
    }
    const savedById = new Map(parsed.characters.map((c) => [c.id, c]));
    const defaults = INITIAL_CHARACTERS.map((def) => {
      const saved = savedById.get(def.id);
      if (!saved) return def;
      return { ...def, ...saved, isMouthOpen: false, isChewing: false };
    });
    const customs = parsed.characters
      .filter((c) => c.isCustom && c.custom && typeof c.slotIndex === 'number')
      .sort((a, b) => (a.slotIndex ?? 0) - (b.slotIndex ?? 0))
      .slice(0, 3)
      .map((c) => ({ ...c, isMouthOpen: false, isChewing: false }));
    const pngCustoms = parsed.characters
      .filter((c) => c.isCustom && Boolean(c.customImageUrl))
      .map((c) => ({ ...c, isMouthOpen: false, isChewing: false }));
    return [...defaults, ...customs, ...pngCustoms];
  } catch {
    return INITIAL_CHARACTERS;
  }
}

function loadInitialProps(): PropItem[] {
  const base = createInitialProps();
  try {
    const raw = localStorage.getItem(CUSTOM_PROPS_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as PropItem[];
    if (!Array.isArray(parsed)) return base;
    const valid = parsed.filter(
      (p) => p && (p.customImageUrl || p.wrappedImageUrl || p.sceneId === 'designer' || p.id.startsWith('des-prop-'))
    );
    return [...base, ...valid];
  } catch {
    return base;
  }
}

function loadSavedBackgrounds(): CustomBackgrounds {
  try {
    const raw = localStorage.getItem(CUSTOM_BGS_KEY);
    if (!raw) return {};
    return (JSON.parse(raw) as CustomBackgrounds) || {};
  } catch {
    return {};
  }
}

function loadHomeDesignerState(): HomeDesignerState {
  try {
    const raw = localStorage.getItem(DESIGNER_STORAGE_KEY);
    if (!raw) return INITIAL_HOME_DESIGNER_STATE;
    const parsed = JSON.parse(raw) as HomeDesignerState;
    if (!parsed || !Array.isArray(parsed.rooms) || parsed.rooms.length !== 3 || !Array.isArray(parsed.items)) {
      return INITIAL_HOME_DESIGNER_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_HOME_DESIGNER_STATE;
  }
}

function loadWalletState(): WalletState {
  const defaultWallet: WalletState = {
    ...INITIAL_WALLET,
    coins: loadCachedAppSettings().defaultCoins,
  };
  try {
    const raw = localStorage.getItem(WALLET_STORAGE_KEY);
    if (!raw) return defaultWallet;
    const parsed = JSON.parse(raw) as WalletState;
    if (
      !parsed ||
      typeof parsed.coins !== 'number' ||
      typeof parsed.diamonds !== 'number' ||
      !Array.isArray(parsed.unlockedPlots)
    ) {
      return defaultWallet;
    }
    return parsed;
  } catch {
    return defaultWallet;
  }
}

function loadPlotsState(): Record<PlotId, HomeDesignerState> {
  try {
    const raw = localStorage.getItem(PLOTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<PlotId, HomeDesignerState>;
      if (parsed && parsed['plot-1'] && parsed['plot-2'] && parsed['plot-3']) {
        return parsed;
      }
    }
    return {
      ...INITIAL_PLOTS_STATE,
      'plot-1': loadHomeDesignerState(),
    };
  } catch {
    return INITIAL_PLOTS_STATE;
  }
}

function loadMansionDecorState(): HomeDesignerState {
  try {
    const raw = localStorage.getItem(MANSION_DECOR_STORAGE_KEY);
    if (!raw) return INITIAL_HOME_DESIGNER_STATE;
    const parsed = JSON.parse(raw) as HomeDesignerState;
    if (!parsed || !Array.isArray(parsed.rooms) || parsed.rooms.length !== 3 || !Array.isArray(parsed.items)) {
      return INITIAL_HOME_DESIGNER_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_HOME_DESIGNER_STATE;
  }
}

export default function App() {
  const [appSettings, setAppSettings] = useState<AppSettings>(() => loadCachedAppSettings());
  const [showIntro, setShowIntro] = useState<boolean>(() => loadCachedAppSettings().introEnabled);
  const [showMasterPanel, setShowMasterPanel] = useState(false);
  const [dismissedMaintenance, setDismissedMaintenance] = useState<string>('');
  const [activeScene, setActiveScene] = useState<SceneId | null>(null);
  const [initialRoom, setInitialRoom] = useState<'living' | 'kitchen' | null>(null);
  const [showCreator, setShowCreator] = useState(false);
  const [showPngUploader, setShowPngUploader] = useState(false);
  const [showAssetManager, setShowAssetManager] = useState(false);
  const [characters, setCharacters] = useState<CharacterState[]>(loadSavedCharacters);
  const [propsList, setPropsList] = useState<PropItem[]>(loadInitialProps);
  const [interactive, setInteractive] = useState<SceneInteractiveState>(INITIAL_INTERACTIVE_STATE);
  const [plots, setPlots] = useState<Record<PlotId, HomeDesignerState>>(loadPlotsState);
  const [mansionDecor, setMansionDecor] = useState<HomeDesignerState>(loadMansionDecorState);
  const [activePlotId, setActivePlotId] = useState<PlotId>('plot-1');
  const [wallet, setWallet] = useState<WalletState>(loadWalletState);
  const [choresState, setChoresState] = useState<ChoresState>(loadChoresState);
  const [album, setAlbum] = useState<AlbumState>(loadAlbumState);
  const [weather, setWeather] = useState<WeatherMode>('sunny');
  const [autoCycleWeather, setAutoCycleWeather] = useState(true);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    saveAlbumState(album);
  }, [album]);

  // Stop any looping room/TV/party music whenever returning to the world map
  useEffect(() => {
    if (activeScene === null) {
      sound.stopTvMusic();
    }
  }, [activeScene]);

  const sessionIdRef = useRef<string>('');
  const sessionStartRef = useRef<number>(Date.now());
  const sessionReadyRef = useRef<boolean>(false);
  const lastDurationRef = useRef<number>(0);
  const currentSceneRef = useRef<AnalyticsScene>(showIntro ? 'intro' : 'map');

  // Keep browser tab title synced with the configurable game name
  useEffect(() => {
    document.title = appSettings.gameName;
  }, [appSettings.gameName]);

  // Fetch remote game settings once on startup
  useEffect(() => {
    let mounted = true;
    fetchRemoteAppSettings().then((remote) => {
      if (mounted && remote) {
        setAppSettings(remote);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Track anonymous connected player session & playtime in Firestore (30s heartbeat)
  useEffect(() => {
    let cancelled = false;
    const playerId = getOrCreatePlayerId();
    const sessionId = createSessionId();
    const startMs = Date.now();
    sessionIdRef.current = sessionId;
    sessionStartRef.current = startMs;
    lastDurationRef.current = 0;

    const getElapsed = () => {
      const next = Math.max(lastDurationRef.current, Math.floor((Date.now() - startMs) / 1000));
      lastDurationRef.current = next;
      return next;
    };

    startPlaySession(sessionId, playerId, detectDeviceType(), currentSceneRef.current).then(
      (ok) => {
        if (!cancelled && ok) {
          sessionReadyRef.current = true;
        }
      }
    );

    const heartbeat = window.setInterval(() => {
      if (!sessionReadyRef.current || document.hidden) return;
      void updatePlaySession(sessionId, getElapsed(), true, currentSceneRef.current);
    }, 30000);

    const handleVisibility = () => {
      if (!sessionReadyRef.current) return;
      void updatePlaySession(
        sessionId,
        getElapsed(),
        !document.hidden,
        currentSceneRef.current
      );
    };

    const handlePageHide = () => {
      if (!sessionReadyRef.current) return;
      void updatePlaySession(sessionId, getElapsed(), false, currentSceneRef.current);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      cancelled = true;
      window.clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      if (sessionReadyRef.current) {
        void updatePlaySession(sessionId, getElapsed(), false, currentSceneRef.current);
      }
    };
  }, []);

  // Update the player's current scene when entering a room or finishing the intro
  useEffect(() => {
    const nextScene: AnalyticsScene = showIntro ? 'intro' : (activeScene ?? 'map');
    currentSceneRef.current = nextScene;
    if (!sessionReadyRef.current || !sessionIdRef.current) return;
    const elapsed = Math.max(
      lastDurationRef.current,
      Math.floor((Date.now() - sessionStartRef.current) / 1000)
    );
    lastDurationRef.current = elapsed;
    void updatePlaySession(sessionIdRef.current, elapsed, !document.hidden, nextScene);
  }, [activeScene, showIntro]);

  // Living world cycle: Día -> Tarde -> Noche -> Lluvia automatically!
  useEffect(() => {
    if (activeScene !== null || !autoCycleWeather) return;
    const order: WeatherMode[] = ['sunny', 'sunset', 'night', 'rain'];
    const intervalMs = Math.max(5, appSettings.weatherCycleSec) * 1000;
    const id = window.setInterval(() => {
      setWeather((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [activeScene, autoCycleWeather, appSettings.weatherCycleSec]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [hideRotateHint, setHideRotateHint] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [hasExited, setHasExited] = useState(false);
  const [customBackgrounds, setCustomBackgrounds] = useState<CustomBackgrounds>(loadSavedBackgrounds);

  // Track fullscreen & portrait orientation so we can show horizontal fullscreen controls cleanly
  useEffect(() => {
    const syncViewport = () => {
      setIsPortrait(window.innerHeight > window.innerWidth && window.innerWidth < 900);
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    document.addEventListener('fullscreenchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
      document.removeEventListener('fullscreenchange', syncViewport);
    };
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    sound.unlock();
    sound.playUI();
    try {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        }
        const orient = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
        if (orient?.lock) {
          await orient.lock('landscape').catch(() => {});
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted inside some preview iframes
    }
  }, []);

  const handleConfirmExit = useCallback(async () => {
    sound.unlock();
    sound.playDoor();
    setShowExitConfirm(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    setHasExited(true);
    try {
      window.close();
    } catch {
      // Browser may block closing tabs not opened by script
    }
  }, []);

  const whatsappShareUrl = useMemo(() => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = `¡Mirá ${appSettings.gameName}! 🎮🏠 Podés jugarlo a pantalla completa en la compu o instalarlo en el celu: ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [appSettings.gameName]);
  const [spriteRegistry, setSpriteRegistry] = useState<SpriteSheetRegistry>({
    props: {},
    crumpets: {},
    ready: false,
  });
  const viewportCenterXRef = useRef(560);

  // Automatically slice all uploaded white-background sprite sheets into transparent PNGs on startup!
  useEffect(() => {
    let active = true;
    loadBuiltInSpriteSheets().then((reg) => {
      if (active) setSpriteRegistry(reg);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist default + created + uploaded PNG characters automatically
  useEffect(() => {
    try {
      const compact = characters.map((c) => ({
        ...c,
        isMouthOpen: false,
        isChewing: false,
        leftHandItemId: propsList.some((p) => p.id === c.leftHandItemId) ? c.leftHandItemId : null,
        rightHandItemId: propsList.some((p) => p.id === c.rightHandItemId) ? c.rightHandItemId : null,
        wornHeadItemId: propsList.some((p) => p.id === c.wornHeadItemId) ? c.wornHeadItemId : null,
        wornGlassesItemId: propsList.some((p) => p.id === c.wornGlassesItemId) ? c.wornGlassesItemId : null,
        wornBodyItemId: propsList.some((p) => p.id === c.wornBodyItemId) ? c.wornBodyItemId : null,
        wornFeetItemId: propsList.some((p) => p.id === c.wornFeetItemId) ? c.wornFeetItemId : null,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ characters: compact }));
    } catch {
      // Ignore storage quota errors
    }
  }, [characters, propsList]);

  // Persist user-uploaded PNG props and any props placed inside "Mi Casa" or Mansión VIP
  useEffect(() => {
    try {
      const savedProps = propsList.filter(
        (p) =>
          Boolean(p.customImageUrl) ||
          Boolean(p.wrappedImageUrl) ||
          p.sceneId === 'designer' ||
          p.id.startsWith('des-prop-')
      );
      localStorage.setItem(CUSTOM_PROPS_KEY, JSON.stringify(savedProps));
    } catch {
      // Ignore storage quota errors
    }
  }, [propsList]);

  // Persist custom scenario backgrounds
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_BGS_KEY, JSON.stringify(customBackgrounds));
    } catch {
      // Ignore storage quota errors
    }
  }, [customBackgrounds]);

  // Persist all 3 Home Designer plots & Millionaire wallet automatically!
  useEffect(() => {
    try {
      localStorage.setItem(PLOTS_STORAGE_KEY, JSON.stringify(plots));
    } catch {
      // Ignore storage quota errors
    }
  }, [plots]);

  useEffect(() => {
    try {
      localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(wallet));
    } catch {
      // Ignore storage quota errors
    }
  }, [wallet]);

  useEffect(() => {
    try {
      localStorage.setItem(MANSION_DECOR_STORAGE_KEY, JSON.stringify(mansionDecor));
    } catch {
      // Ignore storage quota errors
    }
  }, [mansionDecor]);

  useEffect(() => {
    try {
      localStorage.setItem(CHORES_STORAGE_KEY, JSON.stringify(choresState));
    } catch {
      // Ignore storage quota errors
    }
  }, [choresState]);

  const handleUpdateActivePlot = useCallback<React.Dispatch<React.SetStateAction<HomeDesignerState>>>(
    (updater) => {
      setPlots((prev) => {
        const current = prev[activePlotId];
        const next = typeof updater === 'function' ? updater(current) : updater;
        return { ...prev, [activePlotId]: next };
      });
    },
    [activePlotId]
  );

  const handleClaimVipCash = useCallback(() => {
    setWallet((prev) => ({ ...prev, coins: prev.coins + appSettings.vipCashAmount }));
  }, [appSettings.vipCashAmount]);

  const handleSelectHelperParent = useCallback((parentId: string | null) => {
    setChoresState((prev) => ({ ...prev, helperParentId: parentId }));
  }, []);

  const handleCompleteChore = useCallback((choreId: string, totalEarned: number) => {
    setChoresState((prev) => {
      if (prev.completedChoreIds.includes(choreId)) return prev;
      return {
        ...prev,
        completedChoreIds: [...prev.completedChoreIds, choreId],
      };
    });
    setWallet((prev) => ({ ...prev, coins: prev.coins + totalEarned }));
  }, []);

  const handleClaimFamilyBonus = useCallback((amount: number) => {
    setChoresState((prev) => {
      if (prev.familyBonusClaimed) return prev;
      return { ...prev, familyBonusClaimed: true };
    });
    setWallet((prev) => ({ ...prev, coins: prev.coins + amount }));
  }, []);

  const handleEarnCoins = useCallback((amount: number) => {
    if (amount <= 0) return;
    setWallet((prev) => ({ ...prev, coins: prev.coins + amount }));
  }, []);

  const handleResetChoresDay = useCallback(() => {
    setChoresState((prev) => ({
      ...prev,
      completedChoreIds: [],
      familyBonusClaimed: false,
    }));
  }, []);

  const handleResetLocalProgress = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CUSTOM_PROPS_KEY);
      localStorage.removeItem(CUSTOM_BGS_KEY);
      localStorage.removeItem(DESIGNER_STORAGE_KEY);
      localStorage.removeItem(PLOTS_STORAGE_KEY);
      localStorage.removeItem(WALLET_STORAGE_KEY);
      localStorage.removeItem(MANSION_DECOR_STORAGE_KEY);
      localStorage.removeItem(CHORES_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setCharacters(INITIAL_CHARACTERS);
    setPropsList(createInitialProps());
    setInteractive(INITIAL_INTERACTIVE_STATE);
    setPlots(INITIAL_PLOTS_STATE);
    setMansionDecor(INITIAL_HOME_DESIGNER_STATE);
    setCustomBackgrounds({});
    setChoresState(DEFAULT_CHORES_STATE);
    setWallet({ ...INITIAL_WALLET, coins: appSettings.defaultCoins });
    setActiveScene(null);
    setShowMasterPanel(false);
  }, [appSettings.defaultCoins]);

  const handleAirplaneReward = useCallback(() => {
    setWallet((prev) => ({
      ...prev,
      coins: prev.coins + 500,
      diamonds: prev.diamonds + 10,
    }));
  }, []);

  const handleSpendCoins = useCallback(
    (amount: number): boolean => {
      if (wallet.coins < amount) return false;
      setWallet((prev) => ({ ...prev, coins: Math.max(0, prev.coins - amount) }));
      return true;
    },
    [wallet.coins]
  );

  const handleBuyPlot = useCallback(
    (plot: PlotMeta): boolean => {
      if (wallet.unlockedPlots.includes(plot.id)) return true;
      if (wallet.coins < plot.price) return false;
      sound.playBuySuccess();
      setWallet((prev) => ({
        ...prev,
        coins: prev.coins - plot.price,
        unlockedPlots: [...prev.unlockedPlots, plot.id],
      }));
      return true;
    },
    [wallet.coins, wallet.unlockedPlots]
  );

  const handleEnterPlot = useCallback((plotId: PlotId) => {
    setActivePlotId(plotId);
    setInitialRoom(null);
    setActiveScene('designer');
  }, []);

  const customSlots = useMemo<(CharacterState | null)[]>(() => {
    const slots: (CharacterState | null)[] = [null, null, null];
    for (const c of characters) {
      if (c.isCustom && typeof c.slotIndex === 'number' && c.slotIndex >= 0 && c.slotIndex < 3) {
        slots[c.slotIndex] = c;
      }
    }
    return slots;
  }, [characters]);

  const pngCharacters = useMemo(
    () => characters.filter((c) => c.isCustom && Boolean(c.customImageUrl)),
    [characters]
  );

  const pngProps = useMemo(
    () => propsList.filter((p) => Boolean(p.customImageUrl) || Boolean(p.wrappedImageUrl)),
    [propsList]
  );

  const handleUpdateCustomSlot = useCallback((slotIndex: number, updated: CharacterState | null) => {
    const targetId = `custom-${slotIndex}`;
    if (updated === null) {
      setPropsList((prev) =>
        prev.map((p) =>
          p.heldByCharId === targetId || p.wornByCharId === targetId
            ? { ...p, heldByCharId: null, heldHand: null, wornByCharId: null }
            : p
        )
      );
      setCharacters((prev) => prev.filter((c) => c.id !== targetId));
      return;
    }

    setCharacters((prev) => {
      const exists = prev.some((c) => c.id === targetId);
      if (exists) {
        return prev.map((c) => (c.id === targetId ? updated : c));
      }
      return [...prev, updated];
    });
  }, []);

  const handleAddCharactersFromUrls = useCallback(
    (urls: string[]) => {
      const now = Date.now();
      const targetScene: SceneId = activeScene ?? 'house';
      const newChars: CharacterState[] = urls.map((dataUrl, idx) => ({
        id: `png-char-${now}-${idx}`,
        name: 'PNG',
        archetype: 'girl-pigtails',
        isCustom: true,
        customImageUrl: dataUrl,
        sceneId: activeScene !== null && urls.length === 1 ? targetScene : null,
        x: activeScene !== null ? Math.max(120, viewportCenterXRef.current + idx * 40) : 560,
        y: FLOOR_Y + 6,
        facing: 1,
        emotion: 'happy',
        pose: 'stand',
        scale: 0.96,
        skinColor: '#F7C9A9',
        hairColor: '#FF70A6',
        defaultHairColor: '#FF70A6',
        outfitColor: '#FFE066',
        accentColor: '#4CC9F0',
        leftHandItemId: null,
        rightHandItemId: null,
        isMouthOpen: false,
        isChewing: false,
        seatId: null,
        bounceKey: 1,
      }));
      setCharacters((prev) => [...prev, ...newChars]);
    },
    [activeScene]
  );

  const handleAddPngCharacter = useCallback(
    (dataUrl: string) => handleAddCharactersFromUrls([dataUrl]),
    [handleAddCharactersFromUrls]
  );

  const handleDeletePngCharacter = useCallback((charId: string) => {
    setPropsList((prev) =>
      prev.map((p) =>
        p.heldByCharId === charId || p.wornByCharId === charId
          ? { ...p, heldByCharId: null, heldHand: null, wornByCharId: null }
          : p
      )
    );
    setCharacters((prev) => prev.filter((c) => c.id !== charId));
  }, []);

  const handleAddPngProp = useCallback(
    (dataUrl: string, category: PropCategory) => {
      const targetScene: SceneId = activeScene ?? 'house';
      const spawnX =
        activeScene !== null
          ? Math.max(90, viewportCenterXRef.current + (Math.random() - 0.5) * 80)
          : 540 + (Math.random() - 0.5) * 80;
      const newProp: PropItem = {
        id: `png-prop-${Date.now()}`,
        sceneId: targetScene,
        kind: category === 'food' ? 'cookie' : category === 'drink' ? 'juice' : 'ball',
        category,
        customImageUrl: dataUrl,
        x: spawnX,
        y: activeScene !== null ? 440 : 485,
        scale: 1.08,
        rotation: 0,
        heldByCharId: null,
        heldHand: null,
        wornByCharId: null,
        bounceKey: 1,
        zIndex: 90,
      };
      setPropsList((prev) => [...prev, newProp]);
    },
    [activeScene]
  );

  const handleDeletePngProp = useCallback((propId: string) => {
    setCharacters((prev) =>
      prev.map((c) => ({
        ...c,
        leftHandItemId: c.leftHandItemId === propId ? null : c.leftHandItemId,
        rightHandItemId: c.rightHandItemId === propId ? null : c.rightHandItemId,
        wornHeadItemId: c.wornHeadItemId === propId ? null : c.wornHeadItemId,
        wornGlassesItemId: c.wornGlassesItemId === propId ? null : c.wornGlassesItemId,
        wornBodyItemId: c.wornBodyItemId === propId ? null : c.wornBodyItemId,
        wornFeetItemId: c.wornFeetItemId === propId ? null : c.wornFeetItemId,
      }))
    );
    setPropsList((prev) => prev.filter((p) => p.id !== propId));
  }, []);

  const handleMovePropToScene = useCallback(
    (propId: string, targetScene: SceneId, room?: 'living' | 'kitchen') => {
      const targetX =
        targetScene === 'house'
          ? room === 'kitchen'
            ? 1940 + (Math.random() - 0.5) * 140
            : 520 + (Math.random() - 0.5) * 180
          : targetScene === 'foodpark'
          ? 640 + (Math.random() - 0.5) * 180
          : 920 + (Math.random() - 0.5) * 260;
      const targetY = targetScene === 'foodpark' ? 500 : 465;

      // Clear any character hold/wear reference if moving item across scenes
      setCharacters((prev) =>
        prev.map((c) => ({
          ...c,
          leftHandItemId: c.leftHandItemId === propId ? null : c.leftHandItemId,
          rightHandItemId: c.rightHandItemId === propId ? null : c.rightHandItemId,
          wornHeadItemId: c.wornHeadItemId === propId ? null : c.wornHeadItemId,
          wornGlassesItemId: c.wornGlassesItemId === propId ? null : c.wornGlassesItemId,
          wornBodyItemId: c.wornBodyItemId === propId ? null : c.wornBodyItemId,
          wornFeetItemId: c.wornFeetItemId === propId ? null : c.wornFeetItemId,
        }))
      );
      setPropsList((prev) =>
        prev.map((p) =>
          p.id === propId
            ? {
                ...p,
                sceneId: targetScene,
                x: targetX,
                y: targetY,
                heldByCharId: null,
                heldHand: null,
                wornByCharId: null,
                bounceKey: p.bounceKey + 1,
              }
            : p
        )
      );
    },
    []
  );

  const handleSpawnCrumpet = useCallback(
    (kind: PropKind) => {
      const targetScene: SceneId = activeScene ?? 'house';
      const spawnX =
        activeScene !== null
          ? Math.max(100, viewportCenterXRef.current + (Math.random() - 0.5) * 80)
          : 520 + (Math.random() - 0.5) * 80;
      setPropsList((prev) => [
        ...prev,
        {
          id: `crumpet-${kind}-${Date.now()}`,
          sceneId: targetScene,
          kind,
          category: 'crumpet',
          x: spawnX,
          y: activeScene === 'foodpark' ? 510 : 500,
          scale: 1.24,
          rotation: 0,
          heldByCharId: null,
          heldHand: null,
          wornByCharId: null,
          bounceKey: 1,
          zIndex: 98,
        },
      ]);
    },
    [activeScene]
  );

  const handleSetBackground = useCallback(
    (key: keyof CustomBackgrounds, dataUrl: string | undefined) => {
      setCustomBackgrounds((prev) => {
        const next = { ...prev };
        if (dataUrl) {
          next[key] = dataUrl;
        } else {
          delete next[key];
        }
        return next;
      });
    },
    []
  );

  const handleCreateCustomCharacter = useCallback(
    (charData: Omit<CharacterState, 'id' | 'sceneId' | 'x' | 'y' | 'mansionFloor'>) => {
      const targetScene: SceneId = activeScene ?? 'house';
      const spawnX =
        activeScene !== null
          ? Math.max(120, Math.min(2200, viewportCenterXRef.current + (Math.random() - 0.5) * 90))
          : 560;
      const newChar: CharacterState = {
        ...charData,
        id: `custom-char-${Date.now()}`,
        sceneId: targetScene,
        mansionFloor: targetScene === 'house' ? (interactive.mansionFloor ?? 1) : undefined,
        x: spawnX,
        y: targetScene === 'foodpark' ? FLOOR_Y + 6 : FLOOR_Y,
      };
      setCharacters((prev) => [...prev, newChar]);
    },
    [activeScene, interactive.mansionFloor]
  );

  const handleUnlockCrumpet = useCallback((kind: PropKind) => {
    setAlbum((prev) =>
      prev.unlockedCrumpets.includes(kind)
        ? prev
        : { ...prev, unlockedCrumpets: [...prev.unlockedCrumpets, kind] }
    );
  }, []);

  const handleUnlockRecipe = useCallback(
    (recipeId: string, rewardCoins: number) => {
      setAlbum((prev) => {
        if (prev.unlockedRecipes.includes(recipeId)) return prev;
        return { ...prev, unlockedRecipes: [...prev.unlockedRecipes, recipeId] };
      });
      if (rewardCoins > 0) {
        handleEarnCoins(rewardCoins);
      }
    },
    [handleEarnCoins]
  );

  const charCountByScene = useMemo(() => {
    const counts: Record<SceneId, number> = {
      house: 0,
      supermarket: 0,
      salon: 0,
      foodpark: 0,
      designer: 0,
      petshop: 0,
    };
    for (const c of characters) {
      if (c.sceneId) counts[c.sceneId] += 1;
    }
    return counts;
  }, [characters]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.setMuted(next);
      if (!next) {
        sound.unlock();
        sound.playUI();
      }
      return next;
    });
  }, []);

  const handleRefillSceneProps = useCallback(() => {
    if (!activeScene) return;
    const fresh = createInitialProps().filter((p) => p.sceneId === activeScene);
    setPropsList((prev) => {
      const keptOtherScenes = prev.filter((p) => p.sceneId !== activeScene);
      const keepInCurrent = prev.filter(
        (p) =>
          p.sceneId === activeScene &&
          (p.heldByCharId ||
            p.wornByCharId ||
            p.category === 'crumpet' ||
            p.kind === 'diamond' ||
            p.kind === 'goldkey' ||
            p.kind === 'gift' ||
            Boolean(p.customImageUrl) ||
            Boolean(p.wrappedImageUrl))
      );
      const keptIds = new Set(keepInCurrent.map((p) => p.id));
      return [
        ...keptOtherScenes,
        ...keepInCurrent,
        ...fresh.filter((p) => !keptIds.has(p.id)),
      ];
    });
  }, [activeScene]);

  const customCount = customSlots.filter(Boolean).length;
  const pngTotalCount = pngCharacters.length + pngProps.length;

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#7ED6FF]">
      {activeScene === null ? (
        <>
          <WorldMap
            onEnterScene={(sceneId, room) => {
              setInitialRoom(room ?? null);
              setActiveScene(sceneId);
            }}
            onEnterPlot={handleEnterPlot}
            charCountByScene={charCountByScene}
            wallet={wallet}
            onBuyPlot={handleBuyPlot}
            onAirplaneReward={handleAirplaneReward}
            weather={weather}
            muted={muted}
            customMapBg={customBackgrounds.map}
            gameName={appSettings.gameName}
          />

          {/* Top-Center: Quick Weather Selector (Día / Tarde / Noche / Lluvia + Auto) + Millionaire Wallet */}
          <div className="fixed top-[max(0.65rem,env(safe-area-inset-top))] left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-1.5 sm:flex-row sm:gap-2.5">
            <div className="flex items-center gap-0.5 rounded-full border-[3.5px] border-[#2D232E] bg-white/92 p-1 shadow-[0_4px_0_rgba(45,35,46,0.3)] sm:gap-1">
              {(
                [
                  { id: 'sunny', label: 'Día', Icon: Sun, activeBg: 'bg-[#FFD60A]' },
                  { id: 'sunset', label: 'Tarde', Icon: Sunset, activeBg: 'bg-[#FF9F1C] text-white' },
                  { id: 'night', label: 'Noche', Icon: Moon, activeBg: 'bg-[#9B5DE5] text-white' },
                  { id: 'rain', label: 'Lluvia', Icon: CloudRain, activeBg: 'bg-[#00BBF9] text-white' },
                ] as const
              ).map(({ id, label, Icon, activeBg }) => (
                <button
                  key={id}
                  type="button"
                  aria-label={label}
                  onClick={() => {
                    sound.unlock();
                    sound.playUI();
                    setWeather(id);
                  }}
                  className={`flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-extrabold transition-all sm:px-2.5 sm:text-xs ${
                    weather === id
                      ? `${activeBg} border-[2.5px] border-[#2D232E] shadow-xs`
                      : 'text-[#2D232E]/70 hover:bg-black/5'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.8} />
                  <span className="hidden md:inline">{label}</span>
                </button>
              ))}
              <button
                type="button"
                aria-label={autoCycleWeather ? 'Pausar ciclo automático' : 'Activar ciclo automático'}
                title={autoCycleWeather ? 'Ciclo automático activo (tocá para pausar)' : 'Activar ciclo Día → Tarde → Noche → Lluvia'}
                onClick={() => {
                  sound.unlock();
                  sound.playUI();
                  setAutoCycleWeather((v) => !v);
                }}
                className={`ml-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#2D232E] transition-colors ${
                  autoCycleWeather ? 'bg-[#00F5D4] text-[#2D232E]' : 'bg-white text-[#2D232E]/60'
                }`}
              >
                {autoCycleWeather ? (
                  <Pause className="h-3.5 w-3.5" strokeWidth={3} />
                ) : (
                  <Play className="h-3.5 w-3.5" strokeWidth={3} />
                )}
              </button>
            </div>
            <MillionaireWallet wallet={wallet} onClaimVipCash={handleClaimVipCash} />
            {appSettings.maintenanceMessage &&
              appSettings.maintenanceMessage !== dismissedMaintenance && (
                <div className="flex max-w-[92vw] items-center gap-2 rounded-full border-[3px] border-[#2D232E] bg-[#FFF3B0] px-3 py-1 text-xs font-extrabold text-[#2D232E] shadow-[0_3px_0_rgba(45,35,46,0.28)] sm:hidden">
                  <span className="truncate">{appSettings.maintenanceMessage}</span>
                  <button
                    type="button"
                    aria-label="Cerrar aviso"
                    onClick={() => setDismissedMaintenance(appSettings.maintenanceMessage)}
                    className="cursor-pointer rounded-full p-0.5 hover:bg-black/10"
                  >
                    <X className="h-3 w-3" strokeWidth={3} />
                  </button>
                </div>
              )}
          </div>

          {appSettings.maintenanceMessage &&
            appSettings.maintenanceMessage !== dismissedMaintenance && (
              <div className="fixed top-[4.85rem] left-1/2 z-40 hidden max-w-[80vw] -translate-x-1/2 items-center gap-2 rounded-full border-[3px] border-[#2D232E] bg-[#FFF3B0]/95 px-4 py-1 text-xs font-extrabold text-[#2D232E] shadow-[0_4px_0_rgba(45,35,46,0.25)] sm:flex">
                <span>{appSettings.maintenanceMessage}</span>
                <button
                  type="button"
                  aria-label="Cerrar aviso"
                  onClick={() => setDismissedMaintenance(appSettings.maintenanceMessage)}
                  className="cursor-pointer rounded-full p-0.5 hover:bg-black/10"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={3} />
                </button>
              </div>
            )}

          {/* Top-Left: Character Creator + PNG Uploader Buttons */}
          <div className="fixed top-[max(0.65rem,env(safe-area-inset-top))] left-[max(0.65rem,env(safe-area-inset-left))] z-40 flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              aria-label="Creador de personajes"
              onClick={() => {
                sound.unlock();
                sound.playElevator();
                setShowCreator(true);
              }}
              className="cartoon-btn flex h-[50px] cursor-pointer items-center justify-center rounded-[18px] bg-[#FF70A6] px-2.5 text-white sm:h-[66px] sm:rounded-[22px] sm:px-3.5"
            >
              <div className="relative flex items-center justify-center">
                <User className="h-7 w-7 text-white sm:h-9 sm:w-9" strokeWidth={3} />
                <div className="ml-[-8px] mt-3 flex h-5 w-5 items-center justify-center rounded-full border-[2.5px] border-[#2D232E] bg-[#FFD60A] sm:ml-[-10px] sm:mt-4 sm:h-7 sm:w-7 sm:border-[3px]">
                  <Paintbrush className="h-3 w-3 text-[#2D232E] sm:h-4 sm:w-4" strokeWidth={3} />
                </div>
              </div>
              {customCount > 0 && (
                <span className="ml-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-[2.5px] border-[#2D232E] bg-white px-1 text-xs font-bold text-[#2D232E] sm:ml-2 sm:h-7 sm:min-w-7 sm:border-[3px] sm:px-1.5 sm:text-sm">
                  {customCount}/3
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Subir PNG"
              onClick={() => {
                sound.unlock();
                sound.playElevator();
                setShowPngUploader(true);
              }}
              className="cartoon-btn flex h-[50px] cursor-pointer items-center justify-center rounded-[18px] bg-[#FFE066] px-2.5 text-[#2D232E] sm:h-[66px] sm:rounded-[22px] sm:px-3.5"
            >
              <ImagePlus className="h-6 w-6 sm:h-8 sm:w-8" strokeWidth={2.9} />
              {pngTotalCount > 0 && (
                <span className="ml-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-[2.5px] border-[#2D232E] bg-white px-1 text-xs font-bold text-[#2D232E] sm:ml-2 sm:h-7 sm:min-w-7 sm:border-[3px] sm:px-1.5 sm:text-sm">
                  {pngTotalCount}
                </span>
              )}
            </button>
          </div>

          {/* Top-Right: Panel Maestro (Crown), Organizar (Gear) & Sound Toggle */}
          <div className="fixed top-[max(0.65rem,env(safe-area-inset-top))] right-[max(0.65rem,env(safe-area-inset-right))] z-40 flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              aria-label="Panel Maestro"
              title="Panel Maestro"
              onClick={() => {
                sound.unlock();
                sound.playElevator();
                setShowMasterPanel(true);
              }}
              className="cartoon-btn flex h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-[17px] bg-[#FFD60A] px-3 text-xs font-black text-[#2D232E] sm:h-[56px] sm:rounded-[20px] sm:px-3.5 sm:text-sm"
            >
              <Crown className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" strokeWidth={2.9} />
              <span>Maestro</span>
            </button>
            <button
              type="button"
              aria-label="Organizar"
              title="Organizar"
              onClick={() => {
                sound.unlock();
                sound.playElevator();
                setShowAssetManager(true);
              }}
              className="cartoon-btn flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-[17px] bg-[#C5A3FF] text-[#2D232E] sm:h-[56px] sm:w-[56px] sm:rounded-[20px]"
            >
              <Settings className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2.8} />
            </button>
            <button
              type="button"
              aria-label={muted ? 'Activar sonido' : 'Silenciar'}
              onClick={handleToggleMute}
              className="cartoon-btn flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-[17px] bg-white text-[#2D232E] sm:h-[56px] sm:w-[56px] sm:rounded-[20px]"
            >
              {muted ? (
                <VolumeX className="h-6 w-6 text-[#FF595E] sm:h-7 sm:w-7" strokeWidth={3} />
              ) : (
                <Volume2 className="h-6 w-6 text-[#2EC4B6] sm:h-7 sm:w-7" strokeWidth={3} />
              )}
            </button>
          </div>

          {/* Bottom-Center Action Bar: Fullscreen Horizontal, Install App, WhatsApp Share & Exit */}
          <div className="fixed bottom-[max(0.65rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-2">
            {isPortrait && !hideRotateHint && (
              <div className="flex items-center gap-2 rounded-full border-[3px] border-[#2D232E] bg-[#FFF8E7]/95 px-3 py-1 text-xs font-extrabold text-[#2D232E] shadow-[0_4px_0_rgba(45,35,46,0.28)]">
                <RotateCw className="h-4 w-4 shrink-0 text-[#9B5DE5]" strokeWidth={2.8} />
                <span className="whitespace-nowrap">Girá el celular en horizontal</span>
                <button
                  type="button"
                  aria-label="Ocultar aviso"
                  onClick={() => setHideRotateHint(true)}
                  className="ml-0.5 cursor-pointer rounded-full p-0.5 hover:bg-black/10"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={3} />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa horizontal'}
                title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa horizontal'}
                onClick={handleToggleFullscreen}
                className="cartoon-btn flex h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[16px] bg-[#4CC9F0] px-2.5 text-xs font-black text-[#2D232E] sm:h-[50px] sm:rounded-[18px] sm:px-3.5 sm:text-sm"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-5 w-5 shrink-0" strokeWidth={2.9} />
                ) : (
                  <Maximize2 className="h-5 w-5 shrink-0" strokeWidth={2.9} />
                )}
                <span className="hidden sm:inline">
                  {isFullscreen ? 'Ventana' : 'Completa'}
                </span>
              </button>

              <PWAInstallButton />

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Compartir por WhatsApp"
                title="Compartir por WhatsApp"
                onClick={() => {
                  sound.unlock();
                  sound.playPopIn();
                }}
                className="cartoon-btn flex h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[16px] bg-[#25D366] px-2.5 text-xs font-black text-white sm:h-[50px] sm:rounded-[18px] sm:px-3.5 sm:text-sm"
              >
                <MessageCircle className="h-5 w-5 shrink-0 fill-white/25" strokeWidth={2.9} />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>

              <button
                type="button"
                aria-label="Salir del juego"
                title="Salir"
                onClick={() => {
                  sound.unlock();
                  sound.playUI();
                  setShowExitConfirm(true);
                }}
                className="cartoon-btn flex h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[16px] bg-[#FF595E] px-2.5 text-xs font-black text-white sm:h-[50px] sm:rounded-[18px] sm:px-3.5 sm:text-sm"
              >
                <LogOut className="h-5 w-5 shrink-0" strokeWidth={2.9} />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </div>

          {/* Character Creator Studio Overlay */}
          {showCreator && (
            <CharacterCreator
              customSlots={customSlots}
              onUpdateSlot={handleUpdateCustomSlot}
              onClose={() => setShowCreator(false)}
            />
          )}

          {/* Friendly Exit Confirmation Modal */}
          {showExitConfirm && (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2D232E]/55 p-4 backdrop-blur-[2px]"
              onClick={() => setShowExitConfirm(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="animate-pop-in w-full max-w-sm rounded-[28px] border-[5px] border-[#2D232E] bg-[#FFFDF7] p-6 text-center text-[#2D232E] shadow-[0_10px_0_rgba(45,35,46,0.35)]"
              >
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-[4px] border-[#2D232E] bg-[#FFD60A]">
                  <LogOut className="h-8 w-8 text-[#2D232E]" strokeWidth={2.8} />
                </div>
                <h2 className="text-xl font-black">¿Salir de {appSettings.gameName}?</h2>
                <p className="mt-1.5 text-sm font-semibold text-[#2D232E]/75">
                  ¡Tu casa, tus muebles y tus personajes quedan guardados automáticamente!
                </p>
                <div className="mt-5 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playUI();
                      setShowExitConfirm(false);
                    }}
                    className="cartoon-btn flex-1 cursor-pointer rounded-2xl bg-[#00F5D4] py-2.5 text-sm font-black text-[#2D232E]"
                  >
                    Seguir jugando
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmExit}
                    className="cartoon-btn cursor-pointer rounded-2xl bg-[#FF595E] px-5 py-2.5 text-sm font-black text-white"
                  >
                    Salir
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <SceneView
          sceneId={activeScene}
          initialRoom={initialRoom}
          characters={characters}
          propsList={propsList}
          interactive={interactive}
          muted={muted}
          onToggleMute={handleToggleMute}
          onBackToMap={() => setActiveScene(null)}
          onUpdateCharacters={setCharacters}
          onUpdateProps={setPropsList}
          onUpdateInteractive={(updater) => setInteractive(updater)}
          onRefillSceneProps={handleRefillSceneProps}
          onOpenAssetManager={() => setShowAssetManager(true)}
          onOpenMasterPanel={() => setShowMasterPanel(true)}
          spriteRegistry={spriteRegistry}
          customBackgrounds={customBackgrounds}
          viewportCenterXRef={viewportCenterXRef}
          homeDesigner={activeScene === 'house' ? mansionDecor : plots[activePlotId]}
          onUpdateHomeDesigner={activeScene === 'house' ? setMansionDecor : handleUpdateActivePlot}
          wallet={wallet}
          onClaimVipCash={handleClaimVipCash}
          onEarnCoins={handleEarnCoins}
          onSpendCoins={handleSpendCoins}
          activePlotName={PLOTS_META.find((p) => p.id === activePlotId)?.name}
          completedChoreIds={choresState.completedChoreIds}
          helperParentId={choresState.helperParentId}
          familyBonusClaimed={choresState.familyBonusClaimed}
          onSelectHelperParent={handleSelectHelperParent}
          onCompleteChore={handleCompleteChore}
          onClaimFamilyBonus={handleClaimFamilyBonus}
          onResetChoresDay={handleResetChoresDay}
          album={album}
          onCreateCharacter={handleCreateCustomCharacter}
          onUnlockCrumpet={handleUnlockCrumpet}
          onUnlockRecipe={handleUnlockRecipe}
        />
      )}

      {/* Gear Modal: Organize sliced sprites, spawn Crumpets, replace backgrounds, slice character sheets */}
      {showAssetManager && (
        <AssetManagerModal
          propsList={propsList}
          spriteRegistry={spriteRegistry}
          customBackgrounds={customBackgrounds}
          characters={characters}
          onMovePropToScene={handleMovePropToScene}
          onSpawnCrumpet={handleSpawnCrumpet}
          onSetBackground={handleSetBackground}
          onAddCharactersFromUrls={handleAddCharactersFromUrls}
          onDeletePngCharacter={handleDeletePngCharacter}
          onOpenPngUploader={() => setShowPngUploader(true)}
          onClose={() => setShowAssetManager(false)}
        />
      )}

      {/* Quick PNG Uploader Modal */}
      {showPngUploader && (
        <PngUploaderModal
          pngCharacters={pngCharacters}
          pngProps={pngProps}
          activeSceneName={activeScene ? SCENE_META[activeScene].name : undefined}
          onAddCharacter={handleAddPngCharacter}
          onDeleteCharacter={handleDeletePngCharacter}
          onAddProp={handleAddPngProp}
          onDeleteProp={handleDeletePngProp}
          onClose={() => setShowPngUploader(false)}
        />
      )}
      {/* Goodbye screen after confirming Salir */}
      {hasExited && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#8FD8FF] p-4">
          <div className="animate-pop-in w-full max-w-sm rounded-[30px] border-[5px] border-[#2D232E] bg-[#FFFDF7] p-7 text-center text-[#2D232E] shadow-[0_12px_0_rgba(45,35,46,0.3)]">
            <img
              src="/pwa-192x192.png"
              alt={appSettings.gameName}
              className="mx-auto mb-3 h-24 w-24 rounded-[26px] border-[4px] border-[#2D232E] shadow-sm"
            />
            <h2 className="text-2xl font-black">¡Hasta pronto!</h2>
            <p className="mt-1.5 text-sm font-semibold text-[#2D232E]/75">
              Ya podés cerrar esta ventana. Todo tu progreso quedó guardado.
            </p>
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                sound.playPopIn();
                setHasExited(false);
              }}
              className="cartoon-btn mt-5 w-full cursor-pointer rounded-2xl bg-[#FFD60A] py-3 text-base font-black text-[#2D232E]"
            >
              Volver a jugar
            </button>
          </div>
        </div>
      )}

      {/* Panel Maestro de Configuraciones & Estadísticas en Vivo */}
      {showMasterPanel && (
        <MasterAdminPanel
          settings={appSettings}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSettingsUpdated={(next) => setAppSettings(next)}
          onPreviewIntro={() => {
            setShowMasterPanel(false);
            setShowIntro(true);
          }}
          onOpenAssetManager={() => {
            setShowMasterPanel(false);
            setShowAssetManager(true);
          }}
          onResetLocalProgress={handleResetLocalProgress}
          onClose={() => setShowMasterPanel(false)}
        />
      )}

      {/* Toca Boca–style Animated Startup Intro */}
      {showIntro && (
        <GameIntro
          gameName={appSettings.gameName}
          subtitle={appSettings.introSubtitle}
          durationSec={appSettings.introDurationSec}
          onFinish={() => setShowIntro(false)}
        />
      )}
    </main>
  );
}
