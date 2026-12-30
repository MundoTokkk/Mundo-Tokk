import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  Crown,
  Laptop,
  LogOut,
  Play,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  type AppSettings,
  type PlaySessionRecord,
  deletePlaySession,
  fetchRecentPlaySessions,
  saveRemoteAppSettings,
} from '../lib/analytics';
import { sound } from '../game/sound';

interface MasterAdminPanelProps {
  settings: AppSettings;
  muted: boolean;
  onToggleMute: () => void;
  onSettingsUpdated: (next: AppSettings) => void;
  onPreviewIntro: () => void;
  onOpenAssetManager: () => void;
  onResetLocalProgress: () => void;
  onClose: () => void;
}

const SCENE_LABELS: Record<string, string> = {
  intro: 'Intro',
  map: 'Mapa Isla',
  house: 'Mansión VIP',
  supermarket: 'Supermercado',
  salon: 'Peluquería & Spa',
  foodpark: 'Parque Comidas',
  designer: 'Mi Casa',
  petshop: 'Guardería Mascotas',
};

function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${rem}s`;
  if (mins > 0) return `${mins}m ${rem}s`;
  return `${rem}s`;
}

function formatTimeAgo(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return `hace ${diffSec}s`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `hace ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `hace ${days}d`;
}

export const MasterAdminPanel: React.FC<MasterAdminPanelProps> = ({
  settings,
  muted,
  onToggleMute,
  onSettingsUpdated,
  onPreviewIntro,
  onOpenAssetManager,
  onResetLocalProgress,
  onClose,
}) => {
  const [tab, setTab] = useState<'stats' | 'intro' | 'settings'>('stats');
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const [sessions, setSessions] = useState<PlaySessionRecord[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState('');

  const [draft, setDraft] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  const loadSessions = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingStats(true);
    setStatsError('');
    try {
      const data = await fetchRecentPlaySessions(100);
      setSessions(data);
    } catch (err) {
      console.error(err);
      setStatsError('No se pudieron cargar las sesiones.');
    } finally {
      setLoadingStats(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadSessions();
    }
  }, [authReady, isAdmin, loadSessions]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      sound.unlock();
      sound.playUI();
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error(err);
      setAuthError('No se pudo iniciar sesión con Google.');
    }
  };

  const handleSignOut = async () => {
    sound.playUI();
    await signOut(auth);
    setSessions([]);
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setSaveMsg('');
    try {
      const saved = await saveRemoteAppSettings(draft);
      onSettingsUpdated(saved);
      sound.playBuySuccess();
      setSaveMsg('¡Guardado para todos los jugadores!');
      window.setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setSaveMsg('Error al guardar en la nube.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      await deletePlaySession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      sound.playDrop();
    } catch (err) {
      console.error(err);
    }
  };

  const stats = useMemo(() => {
    const now = Date.now();
    const online = sessions.filter((s) => s.active && now - s.lastSeenAtMs < 95000);
    const uniquePlayers = new Set(sessions.map((s) => s.playerId)).size;
    const totalSec = sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const avgSec = sessions.length > 0 ? totalSec / sessions.length : 0;
    return {
      onlineCount: online.length,
      totalSessions: sessions.length,
      uniquePlayers,
      totalSec,
      avgSec,
    };
  }, [sessions]);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#1E1138]/75 p-2 backdrop-blur-[3px] sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in flex h-full max-h-[680px] w-full max-w-4xl flex-col overflow-hidden rounded-[26px] border-[5px] border-[#2D232E] bg-[#FFFDF7] text-[#2D232E] shadow-[0_14px_0_rgba(18,10,32,0.5)] sm:rounded-[32px]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b-[4px] border-[#2D232E] bg-gradient-to-r from-[#8338EC] via-[#9B5DE5] to-[#FF5D8F] px-4 py-3 text-white sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-[3px] border-[#2D232E] bg-[#FFD60A] text-[#2D232E] sm:h-11 sm:w-11">
              <Crown className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.9} />
            </div>
            <div>
              <h2 className="text-base leading-tight font-black sm:text-xl">
                Panel Maestro
              </h2>
              <p className="text-[11px] font-bold text-white/90 sm:text-xs">
                {draft.gameName} · Configuraciones y Jugadores
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={handleSignOut}
                title="Cerrar sesión"
                className="flex cursor-pointer items-center gap-1 rounded-xl border-[2.5px] border-[#2D232E] bg-white/20 px-2.5 py-1.5 text-xs font-black text-white hover:bg-white/30"
              >
                <LogOut className="h-4 w-4" strokeWidth={2.8} />
                <span className="hidden sm:inline">Salir</span>
              </button>
            )}
            <button
              type="button"
              aria-label="Cerrar panel"
              onClick={onClose}
              className="cartoon-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#FF595E] text-white sm:h-10 sm:w-10"
              style={{ borderWidth: 3 }}
            >
              <X className="h-5 w-5" strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="flex flex-1 items-center justify-center p-8 text-center font-bold">
            Verificando sesión...
          </div>
        ) : !isAdmin ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-[4px] border-[#2D232E] bg-[#FFD60A]">
              <ShieldCheck className="h-9 w-9 text-[#2D232E]" strokeWidth={2.8} />
            </div>
            <h3 className="text-xl font-black">Acceso exclusivo del creador</h3>
            <p className="mt-1.5 max-w-md text-sm font-semibold text-[#2D232E]/75">
              Iniciá sesión con tu cuenta de Google administradora para ver cuántos jugadores se conectan, el tiempo de juego y editar el nombre e intro del juego.
            </p>
            {user && !isAdmin && (
              <div className="mt-3 rounded-2xl border-[3px] border-[#FF595E] bg-[#FFE5E7] px-4 py-2 text-xs font-extrabold text-[#B91C1C]">
                Conectado como {user.email}. Esta cuenta no tiene permisos de administrador.
              </div>
            )}
            {authError && (
              <div className="mt-3 rounded-2xl border-[3px] border-[#FF595E] bg-[#FFE5E7] px-4 py-2 text-xs font-extrabold text-[#B91C1C]">
                {authError}
              </div>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="cartoon-btn flex cursor-pointer items-center gap-2 rounded-2xl bg-[#00F5D4] px-6 py-3 text-sm font-black text-[#2D232E]"
              >
                <ShieldCheck className="h-5 w-5" strokeWidth={2.8} />
                <span>Entrar con Google</span>
              </button>
              <button
                type="button"
                onClick={onPreviewIntro}
                className="cartoon-btn flex cursor-pointer items-center gap-2 rounded-2xl bg-[#FFD60A] px-5 py-3 text-sm font-black text-[#2D232E]"
              >
                <Play className="h-4 w-4" strokeWidth={3} />
                <span>Ver intro</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex shrink-0 gap-2 border-b-[3px] border-[#2D232E]/15 bg-[#F4EEFF] px-4 py-2.5 sm:px-6">
              {(
                [
                  { id: 'stats', label: 'Jugadores y Tiempo', Icon: BarChart3 },
                  { id: 'intro', label: 'Nombre e Intro', Icon: Sparkles },
                  { id: 'settings', label: 'Ajustes del Juego', Icon: Settings },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    sound.playUI();
                    setTab(id);
                  }}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-2xl border-[3px] px-3 py-1.5 text-xs font-black transition-all sm:px-4 sm:py-2 sm:text-sm ${
                    tab === id
                      ? 'border-[#2D232E] bg-[#FFD60A] text-[#2D232E] shadow-[0_3px_0_#2D232E]'
                      : 'border-transparent bg-white/70 text-[#2D232E]/70 hover:bg-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={2.8} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {tab === 'stats' && (
                <div className="space-y-4">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <div className="rounded-2xl border-[3.5px] border-[#2D232E] bg-[#E0FFF9] p-3.5 shadow-[0_4px_0_#2D232E]">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#2D232E]/70">
                        <span>En línea ahora</span>
                        <Activity className="h-4 w-4 text-[#059669]" strokeWidth={2.8} />
                      </div>
                      <div className="mt-1 text-3xl font-black text-[#047857]">
                        {stats.onlineCount}
                      </div>
                    </div>

                    <div className="rounded-2xl border-[3.5px] border-[#2D232E] bg-[#FFF5D6] p-3.5 shadow-[0_4px_0_#2D232E]">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#2D232E]/70">
                        <span>Conexiones totales</span>
                        <Users className="h-4 w-4 text-[#D97706]" strokeWidth={2.8} />
                      </div>
                      <div className="mt-1 text-3xl font-black text-[#B45309]">
                        {stats.totalSessions}
                      </div>
                    </div>

                    <div className="rounded-2xl border-[3.5px] border-[#2D232E] bg-[#F1E8FF] p-3.5 shadow-[0_4px_0_#2D232E]">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#2D232E]/70">
                        <span>Jugadores únicos</span>
                        <Crown className="h-4 w-4 text-[#7C3AED]" strokeWidth={2.8} />
                      </div>
                      <div className="mt-1 text-3xl font-black text-[#6D28D9]">
                        {stats.uniquePlayers}
                      </div>
                    </div>

                    <div className="rounded-2xl border-[3.5px] border-[#2D232E] bg-[#FFE8F1] p-3.5 shadow-[0_4px_0_#2D232E]">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#2D232E]/70">
                        <span>Tiempo promedio</span>
                        <Clock className="h-4 w-4 text-[#E11D48]" strokeWidth={2.8} />
                      </div>
                      <div className="mt-1 text-2xl font-black text-[#BE123C] sm:text-3xl">
                        {formatDuration(stats.avgSec)}
                      </div>
                    </div>
                  </div>

                  {/* Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-black text-[#2D232E]">
                      Últimas sesiones · Tiempo acumulado:{' '}
                      <span className="text-[#8338EC]">{formatDuration(stats.totalSec)}</span>
                    </div>
                    <button
                      type="button"
                      disabled={loadingStats}
                      onClick={loadSessions}
                      className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4CC9F0] px-3.5 py-1.5 text-xs font-black text-[#2D232E]"
                      style={{ borderWidth: 3 }}
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${loadingStats ? 'animate-spin' : ''}`}
                        strokeWidth={2.8}
                      />
                      <span>Actualizar</span>
                    </button>
                  </div>

                  {statsError && (
                    <div className="rounded-2xl border-[3px] border-[#FF595E] bg-[#FFE5E7] p-3 text-xs font-bold text-[#B91C1C]">
                      {statsError}
                    </div>
                  )}

                  {/* Sessions Table */}
                  <div className="overflow-x-auto rounded-2xl border-[3.5px] border-[#2D232E] bg-white">
                    {sessions.length === 0 ? (
                      <div className="p-8 text-center text-sm font-bold text-[#2D232E]/60">
                        {loadingStats
                          ? 'Cargando sesiones...'
                          : 'Todavía no hay sesiones registradas. ¡Al jugar se registran automáticamente!'}
                      </div>
                    ) : (
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="border-b-[3px] border-[#2D232E] bg-[#F8F5FF] font-black text-[#2D232E]">
                          <tr>
                            <th className="px-3 py-2.5">Jugador</th>
                            <th className="px-3 py-2.5">Estado</th>
                            <th className="px-3 py-2.5">Dispositivo</th>
                            <th className="px-3 py-2.5">Escenario</th>
                            <th className="px-3 py-2.5">Tiempo jugado</th>
                            <th className="px-3 py-2.5">Última vez</th>
                            <th className="px-3 py-2.5 text-right">Borrar</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2D232E]/10 font-bold">
                          {sessions.map((s) => {
                            const isOnline =
                              s.active && Date.now() - s.lastSeenAtMs < 95000;
                            return (
                              <tr key={s.id} className="hover:bg-[#FFF9EC]">
                                <td className="px-3 py-2 font-mono text-xs">
                                  #{s.playerId.replace(/^pl_/, '').slice(0, 6)}
                                </td>
                                <td className="px-3 py-2">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border-2 border-[#2D232E] px-2 py-0.5 text-[10px] font-black ${
                                      isOnline
                                        ? 'bg-[#4ADE80] text-[#2D232E]'
                                        : 'bg-[#E2E8F0] text-[#475569]'
                                    }`}
                                  >
                                    <span
                                      className={`h-2 w-2 rounded-full ${
                                        isOnline ? 'bg-[#047857]' : 'bg-[#64748B]'
                                      }`}
                                    />
                                    {isOnline ? 'En línea' : 'Salió'}
                                  </span>
                                </td>
                                <td className="px-3 py-2">
                                  <span className="inline-flex items-center gap-1">
                                    {s.deviceType === 'mobile' ? (
                                      <Smartphone className="h-4 w-4 text-[#FF5D8F]" />
                                    ) : s.deviceType === 'tablet' ? (
                                      <Tablet className="h-4 w-4 text-[#9B5DE5]" />
                                    ) : (
                                      <Laptop className="h-4 w-4 text-[#00BBF9]" />
                                    )}
                                    <span className="capitalize">
                                      {s.deviceType === 'mobile'
                                        ? 'Celular'
                                        : s.deviceType === 'tablet'
                                        ? 'Tablet'
                                        : 'PC'}
                                    </span>
                                  </span>
                                </td>
                                <td className="px-3 py-2">
                                  {SCENE_LABELS[s.lastScene] || s.lastScene}
                                </td>
                                <td className="px-3 py-2 font-black text-[#8338EC]">
                                  {formatDuration(s.durationSeconds)}
                                </td>
                                <td className="px-3 py-2 text-[#2D232E]/65">
                                  {formatTimeAgo(s.lastSeenAtMs)}
                                </td>
                                <td className="px-3 py-2 text-right">
                                  <button
                                    type="button"
                                    aria-label="Eliminar registro"
                                    onClick={() => handleDeleteSession(s.id)}
                                    className="cursor-pointer rounded-lg p-1 text-[#FF595E] hover:bg-[#FFE5E7]"
                                  >
                                    <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {tab === 'intro' && (
                <div className="mx-auto max-w-xl space-y-4">
                  <div className="rounded-2xl border-[3.5px] border-[#2D232E] bg-white p-4 shadow-[0_4px_0_#2D232E]">
                    <label className="block text-xs font-black tracking-wide text-[#2D232E]/70 uppercase">
                      Nombre del juego
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={draft.gameName}
                      onChange={(e) => setDraft((d) => ({ ...d, gameName: e.target.value }))}
                      placeholder="Ej: Mundo Mágico"
                      className="mt-1.5 w-full rounded-xl border-[3px] border-[#2D232E] bg-[#FFFDF7] px-3.5 py-2.5 text-base font-black outline-none focus:border-[#8338EC]"
                    />

                    <label className="mt-4 block text-xs font-black tracking-wide text-[#2D232E]/70 uppercase">
                      Subtítulo de la intro
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={draft.introSubtitle}
                      onChange={(e) => setDraft((d) => ({ ...d, introSubtitle: e.target.value }))}
                      placeholder="Ej: ¡Creá, jugá y decorá tu mundo!"
                      className="mt-1.5 w-full rounded-xl border-[3px] border-[#2D232E] bg-[#FFFDF7] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#8338EC]"
                    />

                    <div className="mt-4 flex items-center justify-between">
                      <label className="text-xs font-black tracking-wide text-[#2D232E]/70 uppercase">
                        Duración de la intro
                      </label>
                      <span className="rounded-full border-2 border-[#2D232E] bg-[#FFD60A] px-2.5 py-0.5 text-xs font-black">
                        {draft.introDurationSec} segundos
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={15}
                      value={draft.introDurationSec}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, introDurationSec: Number(e.target.value) }))
                      }
                      className="mt-2 w-full accent-[#8338EC]"
                    />

                    <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border-[3px] border-[#2D232E] bg-[#F8F5FF] px-3.5 py-2.5">
                      <span className="text-sm font-black">Mostrar intro al abrir el juego</span>
                      <input
                        type="checkbox"
                        checked={draft.introEnabled}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, introEnabled: e.target.checked }))
                        }
                        className="h-5 w-5 accent-[#8338EC]"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveSettings}
                      className="cartoon-btn flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#00F5D4] px-5 py-3 text-sm font-black text-[#2D232E]"
                    >
                      <Save className="h-5 w-5" strokeWidth={2.8} />
                      <span>{saving ? 'Guardando...' : 'Guardar para todos'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSettingsUpdated(draft);
                        onPreviewIntro();
                      }}
                      className="cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#FFD60A] px-5 py-3 text-sm font-black text-[#2D232E]"
                    >
                      <Play className="h-5 w-5" strokeWidth={2.8} />
                      <span>Probar intro</span>
                    </button>
                  </div>

                  {saveMsg && (
                    <div className="text-center text-sm font-black text-[#047857]">{saveMsg}</div>
                  )}
                </div>
              )}

              {tab === 'settings' && (
                <div className="mx-auto max-w-xl space-y-4">
                  <div className="rounded-2xl border-[3.5px] border-[#2D232E] bg-white p-4 shadow-[0_4px_0_#2D232E]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black tracking-wide text-[#2D232E]/70 uppercase">
                        Ciclo Día → Tarde → Noche → Lluvia
                      </label>
                      <span className="rounded-full border-2 border-[#2D232E] bg-[#4CC9F0] px-2.5 py-0.5 text-xs font-black">
                        {draft.weatherCycleSec}s por fase
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={60}
                      value={draft.weatherCycleSec}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, weatherCycleSec: Number(e.target.value) }))
                      }
                      className="mt-2 w-full accent-[#00BBF9]"
                    />

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-black tracking-wide text-[#2D232E]/70 uppercase">
                          Monedas iniciales
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          step={500}
                          value={draft.defaultCoins}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              defaultCoins: Math.max(0, Math.min(100000, Number(e.target.value) || 0)),
                            }))
                          }
                          className="mt-1 w-full rounded-xl border-[3px] border-[#2D232E] bg-[#FFFDF7] px-3 py-2 text-sm font-black"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-black tracking-wide text-[#2D232E]/70 uppercase">
                          Premio Cajero VIP
                        </label>
                        <input
                          type="number"
                          min={100}
                          max={50000}
                          step={100}
                          value={draft.vipCashAmount}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              vipCashAmount: Math.max(
                                100,
                                Math.min(50000, Number(e.target.value) || 100)
                              ),
                            }))
                          }
                          className="mt-1 w-full rounded-xl border-[3px] border-[#2D232E] bg-[#FFFDF7] px-3 py-2 text-sm font-black"
                        />
                      </div>
                    </div>

                    <label className="mt-4 block text-xs font-black tracking-wide text-[#2D232E]/70 uppercase">
                      Aviso en pantalla (opcional)
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={draft.maintenanceMessage}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, maintenanceMessage: e.target.value }))
                      }
                      placeholder="Dejar vacío para no mostrar aviso"
                      className="mt-1 w-full rounded-xl border-[3px] border-[#2D232E] bg-[#FFFDF7] px-3 py-2 text-sm font-bold"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveSettings}
                    className="cartoon-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#00F5D4] py-3 text-sm font-black text-[#2D232E]"
                  >
                    <Save className="h-5 w-5" strokeWidth={2.8} />
                    <span>{saving ? 'Guardando...' : 'Guardar ajustes'}</span>
                  </button>

                  {saveMsg && (
                    <div className="text-center text-sm font-black text-[#047857]">{saveMsg}</div>
                  )}

                  {/* Quick Local Controls */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={onToggleMute}
                      className="cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white py-2.5 text-sm font-black text-[#2D232E]"
                    >
                      {muted ? (
                        <VolumeX className="h-5 w-5 text-[#FF595E]" strokeWidth={2.8} />
                      ) : (
                        <Volume2 className="h-5 w-5 text-[#2EC4B6]" strokeWidth={2.8} />
                      )}
                      <span>{muted ? 'Sonido silenciado' : 'Sonido activado'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAssetManager();
                      }}
                      className="cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#C5A3FF] py-2.5 text-sm font-black text-[#2D232E]"
                    >
                      <Settings className="h-5 w-5" strokeWidth={2.8} />
                      <span>Organizar objetos y fondos</span>
                    </button>
                  </div>

                  <div className="rounded-2xl border-[3px] border-[#FF595E] bg-[#FFF5F5] p-3.5">
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 text-xs font-black text-[#B91C1C]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2.8} />
                        <span>Reiniciar datos locales de este dispositivo</span>
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-[#B91C1C]">
                          ¿Seguro? Borra casas y personajes locales.
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="cursor-pointer rounded-xl border-2 border-[#2D232E] bg-white px-3 py-1 text-xs font-black"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmReset(false);
                              onResetLocalProgress();
                            }}
                            className="cursor-pointer rounded-xl border-2 border-[#2D232E] bg-[#FF595E] px-3 py-1 text-xs font-black text-white"
                          >
                            Sí, reiniciar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
