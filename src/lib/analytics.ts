import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type AnalyticsScene =
  | 'intro'
  | 'map'
  | 'house'
  | 'supermarket'
  | 'salon'
  | 'foodpark'
  | 'designer'
  | 'petshop';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface AppSettings {
  gameName: string;
  introSubtitle: string;
  introDurationSec: number;
  introEnabled: boolean;
  weatherCycleSec: number;
  defaultCoins: number;
  vipCashAmount: number;
  maintenanceMessage: string;
}

export interface PlaySessionRecord {
  id: string;
  sessionId: string;
  playerId: string;
  deviceType: DeviceType;
  startedAtMs: number;
  lastSeenAtMs: number;
  durationSeconds: number;
  active: boolean;
  lastScene: AnalyticsScene;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  gameName: 'Mundo Tok',
  introSubtitle: '¡Creá, jugá y divertite en familia!',
  introDurationSec: 10,
  introEnabled: true,
  weatherCycleSec: 12,
  defaultCoins: 5000,
  vipCashAmount: 1000,
  maintenanceMessage: '',
};

const SETTINGS_CACHE_KEY = 'mundo_toca_2d_app_settings_v2';
const PLAYER_ID_KEY = 'mundo_toca_2d_player_id_v1';

function randomToken(len = 12): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const buf = new Uint8Array(len);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < len; i++) buf[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(buf, (b) => chars[b % chars.length]).join('');
}

export function getOrCreatePlayerId(): string {
  try {
    const existing = localStorage.getItem(PLAYER_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,80}$/.test(existing)) return existing;
    const next = `pl_${randomToken(14)}`;
    localStorage.setItem(PLAYER_ID_KEY, next);
    return next;
  } catch {
    return `pl_${randomToken(14)}`;
  }
}

export function createSessionId(): string {
  return `ses_${Date.now().toString(36)}_${randomToken(8)}`;
}

export function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 700) return 'mobile';
  if (w < 1050) return 'tablet';
  return 'desktop';
}

export function loadCachedAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return sanitizeAppSettings({ ...DEFAULT_APP_SETTINGS, ...parsed });
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function cacheAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function sanitizeAppSettings(raw: Partial<AppSettings>): AppSettings {
  const clampNum = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v)
      ? Math.max(min, Math.min(max, Math.round(v)))
      : fallback;
  const gameName =
    typeof raw.gameName === 'string' && raw.gameName.trim().length > 0
      ? raw.gameName.trim().slice(0, 40)
      : DEFAULT_APP_SETTINGS.gameName;
  const introSubtitle =
    typeof raw.introSubtitle === 'string'
      ? raw.introSubtitle.trim().slice(0, 80)
      : DEFAULT_APP_SETTINGS.introSubtitle;
  const maintenanceMessage =
    typeof raw.maintenanceMessage === 'string'
      ? raw.maintenanceMessage.trim().slice(0, 160)
      : '';
  return {
    gameName,
    introSubtitle,
    introDurationSec: clampNum(raw.introDurationSec, 3, 15, DEFAULT_APP_SETTINGS.introDurationSec),
    introEnabled: typeof raw.introEnabled === 'boolean' ? raw.introEnabled : true,
    weatherCycleSec: clampNum(raw.weatherCycleSec, 5, 60, DEFAULT_APP_SETTINGS.weatherCycleSec),
    defaultCoins: clampNum(raw.defaultCoins, 0, 100000, DEFAULT_APP_SETTINGS.defaultCoins),
    vipCashAmount: clampNum(raw.vipCashAmount, 100, 50000, DEFAULT_APP_SETTINGS.vipCashAmount),
    maintenanceMessage,
  };
}

export async function fetchRemoteAppSettings(): Promise<AppSettings | null> {
  const path = 'appSettings/main';
  try {
    const snap = await getDoc(doc(db, 'appSettings', 'main'));
    if (!snap.exists()) return null;
    const data = sanitizeAppSettings(snap.data() as Partial<AppSettings>);
    cacheAppSettings(data);
    return data;
  } catch (error) {
    console.warn('Could not load remote appSettings:', error);
    return null;
  }
}

export async function saveRemoteAppSettings(settings: AppSettings): Promise<AppSettings> {
  const clean = sanitizeAppSettings(settings);
  const path = 'appSettings/main';
  try {
    await setDoc(doc(db, 'appSettings', 'main'), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    cacheAppSettings(clean);
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function startPlaySession(
  sessionId: string,
  playerId: string,
  deviceType: DeviceType,
  initialScene: AnalyticsScene
): Promise<boolean> {
  const path = `playSessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'playSessions', sessionId), {
      sessionId,
      playerId,
      deviceType,
      startedAt: serverTimestamp(),
      lastSeenAt: serverTimestamp(),
      durationSeconds: 0,
      active: true,
      lastScene: initialScene,
    });
    return true;
  } catch (error) {
    console.warn('Play session start skipped:', error, path);
    return false;
  }
}

export async function updatePlaySession(
  sessionId: string,
  durationSeconds: number,
  active: boolean,
  lastScene: AnalyticsScene
): Promise<void> {
  const path = `playSessions/${sessionId}`;
  const safeDuration = Math.max(0, Math.min(86400, Math.round(durationSeconds)));
  try {
    await updateDoc(doc(db, 'playSessions', sessionId), {
      durationSeconds: safeDuration,
      lastSeenAt: serverTimestamp(),
      active,
      lastScene,
    });
  } catch (error) {
    console.warn('Play session heartbeat skipped:', error, path);
  }
}

function toMillis(ts: unknown): number {
  if (ts && typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

export async function fetchRecentPlaySessions(maxItems = 100): Promise<PlaySessionRecord[]> {
  const path = 'playSessions';
  try {
    const q = query(
      collection(db, path),
      orderBy('lastSeenAt', 'desc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sessionId: typeof data.sessionId === 'string' ? data.sessionId : d.id,
        playerId: typeof data.playerId === 'string' ? data.playerId : 'desconocido',
        deviceType:
          data.deviceType === 'mobile' || data.deviceType === 'tablet'
            ? data.deviceType
            : 'desktop',
        startedAtMs: toMillis(data.startedAt),
        lastSeenAtMs: toMillis(data.lastSeenAt),
        durationSeconds: typeof data.durationSeconds === 'number' ? data.durationSeconds : 0,
        active: Boolean(data.active),
        lastScene:
          typeof data.lastScene === 'string'
            ? (data.lastScene as AnalyticsScene)
            : 'map',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deletePlaySession(sessionId: string): Promise<void> {
  const path = `playSessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'playSessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
