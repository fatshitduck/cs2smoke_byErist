import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Map as MapIcon, Pencil, Search } from 'lucide-react';
import { CS2_MAPS } from './data/maps';
import { DEFAULT_LINEUPS } from './data/lineups';
import { UI_TEXT, t } from './data/i18n';
import type { Cs2MapInfo, FloorId, Lang, Lineup, MapId, NadeType, Side } from './types/cs2';
import { BrandLogo } from './components/NadeIcon';
import { MapSelector } from './components/MapSelector';
import { MapDrawer } from './components/MapDrawer';
import { UtilitySidebar } from './components/UtilitySidebar';
import { TacticalRadar } from './components/TacticalRadar';
import { LineupModal } from './components/LineupModal';
import { LineupEditor } from './components/LineupEditor';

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
        if (Array.isArray(parsed) && parsed.length > 0) {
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

  useEffect(() => {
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
  }, [lineups]);

  useEffect(() => {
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
  }, [maps]);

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
    if (targetLineup) {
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

  const handleSaveLineup = (saved: Lineup) => {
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

  const handleDeleteLineup = (id: string) => {
    setLineups((prev) => prev.filter((item) => item.id !== id));
    if (activeModalLineup?.id === id) setActiveModalLineup(null);
  };

  if (!currentMap && mode === 'radar') {
    return (
      <MapSelector
        maps={maps}
        lineups={lineups}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
        onSelectMap={(id) => {
          handleOpenMap(id);
          setMode('radar');
        }}
        onOpenEdit={() => handleOpenEditTab()}
      />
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
                onClick={() => setMode('edit')}
                aria-pressed={mode === 'edit'}
                className={`relative z-10 btn-press inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'edit' ? 'text-[#E8B931]' : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{t(UI_TEXT.editTab, lang)}</span>
              </button>
            </div>
          </div>

          {/* Right: Search (in Radar mode) + Language Toggle */}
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
              onSaveLineup={handleSaveLineup}
              onDeleteLineup={handleDeleteLineup}
              onImportLineups={(imported) => setLineups(imported)}
              onResetDefaults={() => setLineups(DEFAULT_LINEUPS)}
              onUpdateMaps={setMaps}
              onResetDefaultMaps={() => setMaps(CS2_MAPS)}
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
          onEdit={mode === 'radar' ? (l) => handleOpenEditTab(l) : undefined}
        />
      )}
    </div>
  );
}

export default App;
