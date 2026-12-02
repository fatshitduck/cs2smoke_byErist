import { ArrowRight, Globe, LogIn, Moon, Pencil, Send, Shield, Sun, User as UserIcon } from 'lucide-react';
import type { AuthUser, Cs2MapInfo, Lang, Lineup, MapId, NadeType } from '../types/cs2';
import { NADE_LABELS, UI_TEXT, t } from '../data/i18n';
import { BrandLogo, NadeIcon } from './NadeIcon';

interface MapSelectorProps {
  maps: Cs2MapInfo[];
  lineups: Lineup[];
  lang: Lang;
  colorScheme?: 'light' | 'dark';
  user?: AuthUser | null;
  backendMode?: 'd1' | 'local';
  pendingCount?: number;
  onToggleLang: () => void;
  onToggleTheme?: () => void;
  onSelectMap: (mapId: MapId) => void;
  onOpenEdit: () => void;
  onOpenAuth?: () => void;
}

const NADE_ORDER: NadeType[] = ['smoke', 'molly', 'flash', 'he'];

export function MapSelector({
  maps,
  lineups,
  lang,
  colorScheme = 'dark',
  user = null,
  backendMode = 'local',
  pendingCount = 0,
  onToggleLang,
  onToggleTheme,
  onSelectMap,
  onOpenEdit,
  onOpenAuth,
}: MapSelectorProps) {
  const getMapCounts = (mapId: MapId) => {
    const mapItems = lineups.filter((l) => l.mapId === mapId);
    const byType: Record<NadeType, number> = {
      smoke: 0,
      molly: 0,
      flash: 0,
      he: 0,
    };
    for (const item of mapItems) {
      byType[item.type] += 1;
    }
    return { total: mapItems.length, byType };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0B] text-[#F3F1EC]">
      {/* Minimal Header */}
      <header className="border-b border-[#F3F1EC]/[0.08] bg-[#10100F]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="w-6 h-6" />
            <span className="font-display font-semibold text-base tracking-[-0.015em] text-[#F3F1EC]">
              cs2smoke<span className="text-[#827E77] font-normal">.ggff.net</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {backendMode === 'd1' && onOpenAuth && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#141413] hover:bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
              >
                {user ? (
                  <>
                    {user.role === 'admin' ? (
                      <Shield className="w-3.5 h-3.5 text-[#E5A93C]" strokeWidth={1.75} />
                    ) : (
                      <UserIcon className="w-3.5 h-3.5 text-[#5BB8F0]" strokeWidth={1.75} />
                    )}
                    <span className="max-w-[110px] truncate">{user.username}</span>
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
              onClick={onOpenEdit}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#141413] hover:bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
            >
              {backendMode === 'd1' && user?.role === 'admin' ? (
                <>
                  <Pencil className="w-3.5 h-3.5 text-[#E5A93C]" strokeWidth={1.75} />
                  <span>{t(UI_TEXT.adminTab, lang)}</span>
                  {pendingCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono-tech font-bold bg-[#E5A93C] text-[#0C0C0B] leading-none">
                      {pendingCount}
                    </span>
                  )}
                </>
              ) : backendMode === 'd1' ? (
                <>
                  <Send className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
                  <span>{t(UI_TEXT.submitTab, lang)}</span>
                </>
              ) : (
                <>
                  <Pencil className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
                  <span>{t(UI_TEXT.editTab, lang)}</span>
                </>
              )}
            </button>

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="btn-press inline-flex items-center justify-center p-1.5 rounded-md bg-[#141413] hover:bg-[#1D1C1A] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
                title={t(UI_TEXT.themeToggle, lang)}
                aria-label={t(UI_TEXT.themeToggle, lang)}
              >
                {colorScheme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
                ) : (
                  <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono-tech font-medium bg-[#141413] hover:bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
              aria-label="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
              <span>{lang.toUpperCase()}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Map Selection Stage */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-12 flex flex-col justify-center">
        <div className="max-w-[60ch] mb-8">
          <h1 className="font-display font-semibold text-3xl sm:text-4xl tracking-[-0.025em] text-[#F3F1EC] leading-[1.18]">
            {t(UI_TEXT.selectMapHeading, lang)}
          </h1>
          <p className="text-[15px] text-[#A6A29A] mt-3 leading-relaxed">
            {t(UI_TEXT.selectMapSub, lang)}
          </p>
        </div>

        {/* 8 Visual Map Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(4,minmax(0,1fr))] gap-5">
          {maps.map((map, idx) => {
            const counts = getMapCounts(map.id);
            return (
              <a
                key={map.id}
                href={`/${map.id}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  onSelectMap(map.id);
                }}
                style={{ animationDelay: `${idx * 35}ms` }}
                className="panel-enter map-card group relative text-left rounded-md overflow-hidden bg-[#141413] border border-[#F3F1EC]/[0.08] hover:border-[#E8B931]/55 cursor-pointer flex flex-col h-[300px] sm:h-[320px]"
              >
                {/* Cover Photography */}
                <div className="absolute inset-0 overflow-hidden">
                  <img
                    src={map.coverImage}
                    alt={`${map.name} CS2 Cover`}
                    fetchPriority={idx < 2 ? 'high' : undefined}
                    loading={idx < 4 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="map-card-img w-full h-full object-cover object-center"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(12,12,11,0.18) 0%, rgba(12,12,11,0.48) 48%, rgba(12,12,11,0.96) 100%)',
                    }}
                  />
                  <div className="map-card-scrim absolute inset-0" />
                </div>

                {/* Centered Hover / Focus Showcase */}
                <div className="map-card-center absolute inset-0 z-10 flex flex-col items-center justify-center gap-3.5 pb-12 px-5 pointer-events-none">
                  <img
                    src={map.iconImage}
                    alt=""
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.72)]"
                  />
                  <span className="font-display font-bold text-3xl sm:text-[34px] tracking-[-0.025em] text-[#F3F1EC] drop-shadow-[0_4px_16px_rgba(0,0,0,0.75)]">
                    {map.name}
                  </span>
                </div>

                {/* Bottom Content */}
                <div className="relative z-10 mt-auto p-5 space-y-4">
                  <div className="map-card-rest-identity flex items-center gap-3.5">
                    <img
                      src={map.iconImage}
                      alt={`${map.name} Emblem`}
                      className="w-10 h-10 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display font-semibold text-2xl tracking-[-0.02em] text-[#F3F1EC] leading-tight">
                        {map.name}
                      </h2>
                      <p className="text-[13px] text-[#A6A29A] mt-1 line-clamp-2 leading-snug">
                        {t(map.tagline, lang)}
                      </p>
                    </div>
                  </div>

                  {/* Utility counts + Action */}
                  <div className="pt-3.5 border-t border-[#F3F1EC]/[0.10] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {NADE_ORDER.map((nt) => {
                        const meta = NADE_LABELS[nt];
                        return (
                          <span
                            key={nt}
                            className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-medium"
                            style={{ color: meta.color }}
                            title={meta[lang]}
                          >
                            <NadeIcon type={nt} className="w-4 h-4" />
                            <span>{counts.byType[nt]}</span>
                          </span>
                        );
                      })}
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F3F1EC] group-hover:text-[#E8B931] transition-colors">
                      <span>{t(UI_TEXT.openRadar, lang)}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        strokeWidth={1.75}
                      />
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Minimal Footer */}
        <footer className="mt-10 flex items-center justify-between flex-wrap gap-3 text-xs text-[#827E77] border-t border-[#F3F1EC]/[0.08] pt-5">
          <span>{t(UI_TEXT.upcomingMapsNote, lang)}</span>
          <span className="font-mono-tech">cs2smoke.ggff.net</span>
        </footer>
      </main>
    </div>
  );
}
