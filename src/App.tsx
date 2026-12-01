import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe, LogIn, Map as MapIcon, Pencil, Search, Send, Shield, User as UserIcon } from 'lucide-react';
import { CS2_MAPS } from './data/maps';
import { DEFAULT_LINEUPS } from './data/lineups';
import { UI_TEXT, t } from './data/i18n';
import type {
  AdminUserSummary,
  AuthUser,
  Cs2MapInfo,
  FloorId,
  Lang,
  Lineup,
  LineupSubmission,
  MapId,
  NadeType,
  Side,
  UserRole,
} from './types/cs2';
import {
  apiApproveSubmission,
  apiClearAllLineups,
  apiDeleteLineup,
  apiImportLineups,
  apiRejectSubmission,
  apiResetDefaults,
  apiSaveLineup,
  apiSaveMaps,
  apiSetUserRole,
  fetchBootstrap,
  type BootstrapPayload,
} from './utils/api';
import { BrandLogo } from './components/NadeIcon';
import { MapSelector } from './components/MapSelector';
import { MapDrawer } from './components/MapDrawer';
import { UtilitySidebar } from './components/UtilitySidebar';
import { TacticalRadar } from './components/TacticalRadar';
import { LineupModal } from './components/LineupModal';
import { LineupEditor } from './components/LineupEditor';
import { AuthModal } from './components/AuthModal';

const STORAGE_KEY = 'cs2smoke_lineups_v2';
const MAPS_STORAGE_KEY = 'cs2smoke_maps_v1';

export function App() {
  const [lang, setLang] = useState<Lang>('vi');
  const [maps, setMaps] = useState<Cs2MapInfo[]>(() => {
    try {
      const raw = localStorage.getItem(MAPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as Cs2MapInfo[];
        }
      }
    } catch {
      // Fallback to default maps
    }
    return CS2_MAPS;
  });

  const [lineups, setLineups] = useState<Lineup[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed as Lineup[];
        }
      }
    } catch {
      // Fallback to default dataset
    }
    return DEFAULT_LINEUPS;
  });

  const [sourceSyncStatus, setSourceSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const didMountLineupsRef = useRef(false);
  const didMountMapsRef = useRef(false);
  const dirtyMapsForD1Ref = useRef(false);

  const [backendMode, setBackendMode] = useState<'local' | 'd1'>('local');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mySubmissions, setMySubmissions] = useState<LineupSubmission[]>([]);
  const [pendingSubmissions, setPendingSubmissions] = useState<LineupSubmission[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserSummary[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authHint, setAuthHint] = useState<string | null>(null);
  const openEditAfterAuthRef = useRef(false);

  const [selectedMapId, setSelectedMapId] = useState<MapId | null>(null);
  const [mapDrawerOpen, setMapDrawerOpen] = useState(false);
  const [mode, setMode] = useState<'radar' | 'edit'>('radar');
  const [editingLineup, setEditingLineup] = useState<Lineup | null>(null);
  const [activeFloorId, setActiveFloorId] = useState<FloorId>('upper');

  const [sideFilter, setSideFilter] = useState<Side>('T');
  const [typeFilter, setTypeFilter] = useState<NadeType>('smoke');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedClusterKey, setSelectedClusterKey] = useState<string | null>(null);
  const [hoveredLineupId, setHoveredLineupId] = useState<string | null>(null);
  const [activeModalLineup, setActiveModalLineup] = useState<Lineup | null>(null);
  const [activeSpawnId, setActiveSpawnId] = useState<string | null>(null);

  const applyBootstrap = useCallback((data: BootstrapPayload) => {
    setBackendMode('d1');
    setUser(data.user);
    setMaps(data.maps);
    setLineups(data.lineups);
    setMySubmissions(data.mySubmissions);
    setPendingSubmissions(data.pendingSubmissions);
    setAdminUsers(data.adminUsers);
  }, []);

  const refreshFromServer = useCallback(async () => {
    const data = await fetchBootstrap();
    if (!data) return null;
    applyBootstrap(data);
    return data;
  }, [applyBootstrap]);

  useEffect(() => {
    let cancelled = false;
    fetchBootstrap().then((data) => {
      if (cancelled || !data) return;
      applyBootstrap(data);
    });
    return () => {
      cancelled = true;
    };
  }, [applyBootstrap]);

  useEffect(() => {
    if (backendMode === 'd1') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lineups));
    } catch {
      // Ignore storage quota errors
    }

    if (!didMountLineupsRef.current) {
      didMountLineupsRef.current = true;
      return;
    }
    if (!import.meta.env.DEV) return;

    setSourceSyncStatus('saving');
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/__api/save-lineups', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lineups }),
        });
        setSourceSyncStatus(res.ok ? 'saved' : 'error');
      } catch {
        setSourceSyncStatus('error');
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [lineups, backendMode]);

  useEffect(() => {
    if (backendMode === 'd1') {
      if (!dirtyMapsForD1Ref.current) return;
      setSourceSyncStatus('saving');
      const timer = window.setTimeout(async () => {
        try {
          await apiSaveMaps(maps);
          dirtyMapsForD1Ref.current = false;
          setSourceSyncStatus('saved');
        } catch {
          setSourceSyncStatus('error');
        }
      }, 450);
      return () => window.clearTimeout(timer);
    }

    try {
      localStorage.setItem(MAPS_STORAGE_KEY, JSON.stringify(maps));
    } catch {
      // Ignore storage quota errors
    }

    if (!didMountMapsRef.current) {
      didMountMapsRef.current = true;
      return;
    }
    if (!import.meta.env.DEV) return;

    setSourceSyncStatus('saving');
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/__api/save-maps', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ maps }),
        });
        setSourceSyncStatus(res.ok ? 'saved' : 'error');
      } catch {
        setSourceSyncStatus('error');
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [maps, backendMode]);

  const currentMap = useMemo(
    () => maps.find((m) => m.id === selectedMapId) ?? null,
    [maps, selectedMapId]
  );

  const baseFloorLineups = useMemo(() => {
    if (!selectedMapId) return [];
    const q = searchQuery.trim().toLowerCase();
    return lineups.filter((l) => {
      if (l.mapId !== selectedMapId) return false;
      if (l.floorId !== activeFloorId) return false;
      if (l.side !== sideFilter) return false;
      if (q) {
        const hay = [
          l.title.vi,
          l.title.en,
          l.throwFrom.vi,
          l.throwFrom.en,
          l.landAt.vi,
          l.landAt.en,
          ...l.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [lineups, selectedMapId, activeFloorId, sideFilter, searchQuery]);

  const utilityCounts = useMemo<Record<NadeType, number>>(() => {
    const counts: Record<NadeType, number> = {
      smoke: 0,
      molly: 0,
      flash: 0,
      he: 0,
    };
    for (const l of baseFloorLineups) {
      counts[l.type] += 1;
    }
    return counts;
  }, [baseFloorLineups]);

  const sideCounts = useMemo<Record<Side, number>>(() => {
    const counts: Record<Side, number> = { T: 0, CT: 0 };
    if (!selectedMapId) return counts;
    for (const l of lineups) {
      if (l.mapId === selectedMapId && l.floorId === activeFloorId) {
        counts[l.side] += 1;
      }
    }
    return counts;
  }, [lineups, selectedMapId, activeFloorId]);

  const filteredLineups = useMemo(
    () => baseFloorLineups.filter((l) => l.type === typeFilter),
    [baseFloorLineups, typeFilter]
  );

  const handleOpenMap = (id: MapId) => {
    const mapObj = maps.find((m) => m.id === id);
    setSelectedMapId(id);
    setActiveFloorId(mapObj?.floors[0]?.id ?? 'upper');
    setSelectedClusterKey(null);
    setHoveredLineupId(null);
  };

  const handleOpenEditTab = (targetLineup?: Lineup) => {
    if (backendMode === 'd1' && !user) {
      openEditAfterAuthRef.current = true;
      setAuthHint(
        lang === 'vi'
          ? 'Đăng nhập để đóng góp Lineup hoặc sử dụng quyền Admin.'
          : 'Sign in to submit lineups or access Admin tools.'
      );
      setAuthModalOpen(true);
      return;
    }

    if (targetLineup && (backendMode === 'local' || user?.role === 'admin')) {
      setSelectedMapId(targetLineup.mapId);
      setSideFilter(targetLineup.side);
      setTypeFilter(targetLineup.type);
      setEditingLineup(targetLineup);
    } else if (!selectedMapId) {
      setSelectedMapId('mirage');
      setEditingLineup(null);
    }
    setActiveModalLineup(null);
    setMode('edit');
  };

  const handleSaveLineup = async (saved: Lineup) => {
    if (backendMode === 'd1') {
      const result = await apiSaveLineup(saved);
      await refreshFromServer();
      if (result.status === 'approved') {
        setSelectedMapId(result.lineup.mapId);
        setSideFilter(result.lineup.side);
        setTypeFilter(result.lineup.type);
      }
      return;
    }

    setLineups((prev) => {
      const idx = prev.findIndex((item) => item.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
    setSelectedMapId(saved.mapId);
    setSideFilter(saved.side);
    setTypeFilter(saved.type);
  };

  const handleDeleteLineup = async (id: string) => {
    if (backendMode === 'd1') {
      await apiDeleteLineup(id);
      await refreshFromServer();
      if (activeModalLineup?.id === id) setActiveModalLineup(null);
      return;
    }
    setLineups((prev) => prev.filter((item) => item.id !== id));
    if (activeModalLineup?.id === id) setActiveModalLineup(null);
  };

  const handleImportLineups = async (imported: Lineup[]) => {
    if (backendMode === 'd1') {
      await apiImportLineups(imported);
      await refreshFromServer();
      return;
    }
    setLineups(imported);
  };

  const handleResetDefaults = async () => {
    if (backendMode === 'd1') {
      await apiResetDefaults('lineups');
      await refreshFromServer();
      return;
    }
    setLineups(DEFAULT_LINEUPS);
  };

  const handleClearAllLineups = async () => {
    if (backendMode === 'd1') {
      await apiClearAllLineups();
      await refreshFromServer();
      if (activeModalLineup) setActiveModalLineup(null);
      return;
    }
    setLineups([]);
    if (activeModalLineup) setActiveModalLineup(null);
  };

  const handleUpdateMaps = (updater: (prev: Cs2MapInfo[]) => Cs2MapInfo[]) => {
    if (backendMode === 'd1') {
      dirtyMapsForD1Ref.current = true;
    }
    setMaps(updater);
  };

  const handleResetDefaultMaps = async () => {
    if (backendMode === 'd1') {
      dirtyMapsForD1Ref.current = false;
      await apiResetDefaults('maps');
      await refreshFromServer();
      return;
    }
    setMaps(CS2_MAPS);
  };

  const handleApproveSubmission = async (id: string, edited?: Lineup) => {
    await apiApproveSubmission(id, edited);
    await refreshFromServer();
  };

  const handleRejectSubmission = async (id: string) => {
    await apiRejectSubmission(id);
    await refreshFromServer();
  };

  const handleChangeUserRole = async (userId: string, role: UserRole) => {
    await apiSetUserRole(userId, role);
    await refreshFromServer();
  };

  const handleAuthChanged = async (nextUser: AuthUser | null) => {
    const shouldOpenEdit = openEditAfterAuthRef.current && Boolean(nextUser);
    openEditAfterAuthRef.current = false;
    setAuthHint(null);
    await refreshFromServer();
    if (!nextUser && mode === 'edit') {
      setMode('radar');
      setEditingLineup(null);
      return;
    }
    if (shouldOpenEdit && nextUser) {
      if (!selectedMapId) setSelectedMapId('mirage');
      setEditingLineup(null);
      setMode('edit');
    }
  };

  const editorRole: 'local' | 'user' | 'admin' =
    backendMode === 'local' ? 'local' : user?.role === 'admin' ? 'admin' : 'user';

  if (!currentMap && mode === 'radar') {
    return (
      <>
        <MapSelector
          maps={maps}
          lineups={lineups}
          lang={lang}
          user={user}
          backendMode={backendMode}
          pendingCount={pendingSubmissions.length}
          onToggleLang={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
          onSelectMap={(id) => {
            handleOpenMap(id);
            setMode('radar');
          }}
          onOpenEdit={() => handleOpenEditTab()}
          onOpenAuth={() => {
            openEditAfterAuthRef.current = false;
            setAuthHint(null);
            setAuthModalOpen(true);
          }}
        />
        {authModalOpen && backendMode === 'd1' && (
          <AuthModal
            lang={lang}
            user={user}
            hintMessage={authHint}
            onClose={() => {
              openEditAfterAuthRef.current = false;
              setAuthHint(null);
              setAuthModalOpen(false);
            }}
            onAuthChanged={handleAuthChanged}
          />
        )}
      </>
    );
  }

  const activeMap = currentMap ?? maps[1] ?? CS2_MAPS[1];

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0B] text-[#F3F1EC]">
      {/* Minimal Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#F3F1EC]/[0.08] bg-[#10100F]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left: 3-bar Animated Map Drawer Trigger + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              id="map-drawer-trigger"
              type="button"
              onClick={() => setMapDrawerOpen(true)}
              aria-expanded={mapDrawerOpen}
              aria-controls="map-drawer"
              className="btn-press inline-flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#141413] hover:bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
            >
              <span
                className="w-4 h-3 relative flex flex-col justify-between shrink-0"
                aria-hidden="true"
              >
                <span
                  className={`block h-[1.75px] w-full rounded-full bg-[#F3F1EC] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                    mapDrawerOpen ? 'translate-y-[5px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`block h-[1.75px] w-full rounded-full bg-[#A6A29A] transition-opacity duration-150 ${
                    mapDrawerOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`block h-[1.75px] w-full rounded-full bg-[#F3F1EC] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                    mapDrawerOpen ? '-translate-y-[5px] -rotate-45' : ''
                  }`}
                />
              </span>
              <span>{t(UI_TEXT.switchMap, lang)}</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#F3F1EC]/[0.08]">
              <BrandLogo className="w-5 h-5" />
              <span className="font-display font-semibold text-sm tracking-[-0.015em] text-[#F3F1EC]">
                cs2smoke<span className="text-[#827E77] font-normal">.ggff.net</span>
              </span>
            </div>
          </div>

          {/* Center: Quick Map Switcher (lg+) + Sliding Segmented Mode Tabs */}
          <div className="flex items-center gap-2.5 overflow-x-auto py-1">
            {mode === 'radar' && (
              <nav className="hidden lg:flex items-center gap-1" aria-label="Maps">
                {maps.map((m) => {
                  const active = m.id === activeMap.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleOpenMap(m.id)}
                      className={`btn-press flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap border cursor-pointer ${
                        active
                          ? 'bg-[#1D1C1A] text-[#F3F1EC] border-[#E8B931]/55'
                          : 'bg-transparent text-[#A6A29A] border-transparent hover:bg-[#141413] hover:text-[#F3F1EC]'
                      }`}
                    >
                      <img src={m.iconImage} alt="" className="w-4 h-4 object-contain" />
                      <span>{m.name}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Sliding Segmented Radar | Edit Tab Switcher */}
            <div className="relative inline-grid grid-cols-2 rounded-md bg-[#141413] border border-[#F3F1EC]/[0.08] p-0.5 shrink-0">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-sm bg-[#262522] border border-[#F3F1EC]/[0.14] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mode === 'edit' ? 'translate-x-full' : 'translate-x-0'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setMode('radar');
                  setEditingLineup(null);
                }}
                aria-pressed={mode === 'radar'}
                className={`relative z-10 btn-press inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'radar' ? 'text-[#F3F1EC]' : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{t(UI_TEXT.radarTab, lang)}</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenEditTab()}
                aria-pressed={mode === 'edit'}
                className={`relative z-10 btn-press inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'edit' ? 'text-[#E8B931]' : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                }`}
              >
                {backendMode === 'd1' && user?.role !== 'admin' ? (
                  <>
                    <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>{t(UI_TEXT.submitTab, lang)}</span>
                  </>
                ) : (
                  <>
                    <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>
                      {backendMode === 'd1' ? t(UI_TEXT.adminTab, lang) : t(UI_TEXT.editTab, lang)}
                    </span>
                    {backendMode === 'd1' && pendingSubmissions.length > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono-tech font-bold bg-[#E8B931] text-[#0C0C0B] leading-tight">
                        {pendingSubmissions.length}
                      </span>
                    )}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Search (in Radar mode) + Auth + Language Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            {mode === 'radar' && (
              <div className="relative hidden sm:block w-48 lg:w-60">
                <Search
                  className="w-3.5 h-3.5 text-[#827E77] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(UI_TEXT.searchPlaceholder, lang)}
                  className="w-full bg-[#141413] border border-[#F3F1EC]/[0.08] focus:border-[#E8B931]/60 rounded-md pl-8 pr-2.5 py-1.5 text-base sm:text-xs text-[#F3F1EC] placeholder:text-[#827E77] transition-colors"
                />
              </div>
            )}

            {backendMode === 'd1' && (
              <button
                type="button"
                onClick={() => {
                  openEditAfterAuthRef.current = false;
                  setAuthHint(null);
                  setAuthModalOpen(true);
                }}
                className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#141413] hover:bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
              >
                {user ? (
                  <>
                    {user.role === 'admin' ? (
                      <Shield className="w-3.5 h-3.5 text-[#E5A93C]" strokeWidth={1.75} />
                    ) : (
                      <UserIcon className="w-3.5 h-3.5 text-[#5BB8F0]" strokeWidth={1.75} />
                    )}
                    <span className="max-w-[96px] truncate hidden sm:inline">{user.username}</span>
                    <span
                      className={`text-[9px] font-mono-tech uppercase px-1.5 py-0.5 rounded ${
                        user.role === 'admin'
                          ? 'bg-[#E5A93C]/15 text-[#E5A93C]'
                          : 'bg-[#5BB8F0]/15 text-[#5BB8F0]'
                      }`}
                    >
                      {user.role === 'admin' ? 'ADMIN' : 'USER'}
                    </span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
                    <span>{t(UI_TEXT.signIn, lang)}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
              className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono-tech font-medium bg-[#141413] hover:bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
              title="Switch Language (VI / EN)"
              aria-label="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
              <span>{lang.toUpperCase()}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row gap-5 items-start">
        {mode === 'edit' ? (
          <div key="mode-edit" className="w-full panel-enter">
            <LineupEditor
              lang={lang}
              maps={maps}
              lineups={lineups}
              initialMapId={activeMap.id}
              initialSide={sideFilter}
              initialType={typeFilter}
              editingLineup={editingLineup}
              sourceSyncStatus={sourceSyncStatus}
              editorRole={editorRole}
              currentUserId={user?.id}
              mySubmissions={mySubmissions}
              pendingSubmissions={pendingSubmissions}
              adminUsers={adminUsers}
              onSaveLineup={handleSaveLineup}
              onDeleteLineup={handleDeleteLineup}
              onImportLineups={handleImportLineups}
              onResetDefaults={handleResetDefaults}
              onClearAllLineups={handleClearAllLineups}
              onUpdateMaps={handleUpdateMaps}
              onResetDefaultMaps={handleResetDefaultMaps}
              onApproveSubmission={handleApproveSubmission}
              onRejectSubmission={handleRejectSubmission}
              onChangeUserRole={handleChangeUserRole}
              onPreviewLineup={(draft) => setActiveModalLineup(draft)}
              onClearEditing={() => setEditingLineup(null)}
            />
          </div>
        ) : (
          <>
            <UtilitySidebar
              map={activeMap}
              lang={lang}
              sideFilter={sideFilter}
              typeFilter={typeFilter}
              utilityCounts={utilityCounts}
              sideCounts={sideCounts}
              totalMatchingCount={filteredLineups.length}
              onChangeSide={(s) => {
                setSideFilter(s);
                setSelectedClusterKey(null);
                setHoveredLineupId(null);
              }}
              onChangeType={(nt) => {
                setTypeFilter(nt);
                setSelectedClusterKey(null);
                setHoveredLineupId(null);
              }}
            />

            <TacticalRadar
              map={activeMap}
              activeFloorId={activeFloorId}
              activeSide={sideFilter}
              lineups={filteredLineups}
              lang={lang}
              hoveredLineupId={hoveredLineupId}
              selectedClusterKey={selectedClusterKey}
              onChangeFloor={(fid) => {
                setActiveFloorId(fid);
                setSelectedClusterKey(null);
                setHoveredLineupId(null);
              }}
              onSelectCluster={(key) => setSelectedClusterKey(key)}
              onSelectLineup={(l, spawnId) => {
                setActiveSpawnId(spawnId ?? null);
                setActiveModalLineup(l);
              }}
              onHoverLineup={setHoveredLineupId}
            />
          </>
        )}
      </main>

      <MapDrawer
        open={mapDrawerOpen}
        maps={maps}
        lineups={lineups}
        activeMapId={activeMap.id}
        lang={lang}
        onSelectMap={(id) => {
          handleOpenMap(id);
        }}
        onGoHome={() => {
          setMode('radar');
          setSelectedMapId(null);
          setEditingLineup(null);
        }}
        onClose={() => setMapDrawerOpen(false)}
      />

      {activeModalLineup && (
        <LineupModal
          lineup={activeModalLineup}
          lang={lang}
          initialSpawnId={activeSpawnId}
          onClose={() => {
            setActiveModalLineup(null);
            setActiveSpawnId(null);
          }}
          onEdit={
            mode === 'radar' && (backendMode === 'local' || user?.role === 'admin')
              ? (l) => handleOpenEditTab(l)
              : undefined
          }
        />
      )}

      {authModalOpen && backendMode === 'd1' && (
        <AuthModal
          lang={lang}
          user={user}
          hintMessage={authHint}
          onClose={() => {
            openEditAfterAuthRef.current = false;
            setAuthHint(null);
            setAuthModalOpen(false);
          }}
          onAuthChanged={handleAuthChanged}
        />
      )}
    </div>
  );
}

export default App;
