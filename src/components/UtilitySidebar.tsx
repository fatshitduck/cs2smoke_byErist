import { Star } from 'lucide-react';
import type { Cs2MapInfo, Lang, NadeType, Side, SideFilter } from '../types/cs2';
import { NADE_LABELS, UI_TEXT, t } from '../data/i18n';
import { NadeIcon } from './NadeIcon';

interface UtilitySidebarProps {
  map: Cs2MapInfo;
  lang: Lang;
  sideFilter: SideFilter;
  typeFilter: NadeType;
  utilityCounts: Record<NadeType, number>;
  sideCounts?: Record<Side, number>;
  favoritesCount?: number;
  favoritesOnly?: boolean;
  totalMatchingCount: number;
  onChangeSide: (side: SideFilter) => void;
  onChangeType: (type: NadeType) => void;
  onToggleFavoritesOnly?: () => void;
}

const NADE_TYPES: NadeType[] = ['smoke', 'molly', 'flash', 'he'];

export function UtilitySidebar({
  map,
  lang,
  sideFilter,
  typeFilter,
  utilityCounts,
  sideCounts,
  favoritesCount = 0,
  favoritesOnly = false,
  totalMatchingCount,
  onChangeSide,
  onChangeType,
  onToggleFavoritesOnly,
}: UtilitySidebarProps) {
  const sideAccent =
    sideFilter === 'CT' ? 'var(--ct-text)' : sideFilter === 'T' ? 'var(--accent-text)' : 'var(--text-primary)';
  const sideBorder =
    sideFilter === 'CT'
      ? 'rgba(88, 166, 216, 0.45)'
      : sideFilter === 'T'
      ? 'rgba(232, 185, 49, 0.45)'
      : 'var(--border-strong)';

  return (
    <aside className="panel-enter w-full md:w-[256px] lg:w-[276px] shrink-0 md:sticky md:top-[72px] self-start flex flex-col bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
      {/* Map Identity Header */}
      <div className="px-4 py-3.5 border-b border-[#F3F1EC]/[0.08] bg-[#10100F] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={map.iconImage}
            alt={map.name}
            className="w-8 h-8 object-contain shrink-0"
          />
          <div className="min-w-0">
            <h1 className="font-display font-semibold text-lg text-[#F3F1EC] leading-tight truncate">
              {map.name}
            </h1>
            <span className="font-mono-tech text-xs text-[#827E77]">
              {map.code}
            </span>
          </div>
        </div>

        <span
          className="font-mono-tech text-xs font-medium px-2 py-0.5 rounded-sm bg-[#F3F1EC]/[0.04] border shrink-0 transition-colors duration-200"
          style={{
            color: sideAccent,
            borderColor: sideBorder,
          }}
        >
          {totalMatchingCount} {lang === 'vi' ? 'góc' : 'nades'}
        </span>
      </div>

      {/* Controls Section */}
      <div className="p-4 space-y-5">
        {/* CS2 T / CT Filter (All Sides by default) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#A6A29A]">
              {t(UI_TEXT.sideLabel, lang)}
            </span>
            <button
              type="button"
              onClick={() => onChangeSide('ALL')}
              aria-pressed={sideFilter === 'ALL'}
              className={`btn-press inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[11px] font-medium border cursor-pointer ${
                sideFilter === 'ALL'
                  ? 'bg-[#1D1C1A] text-[#F3F1EC] border-[#F3F1EC]/25'
                  : 'bg-transparent text-[#827E77] border-transparent hover:text-[#F3F1EC] hover:bg-[#10100F]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  background: 'linear-gradient(90deg, #E8B931 50%, #58A6D8 50%)',
                }}
                aria-hidden="true"
              />
              <span>{lang === 'vi' ? 'Tất cả' : 'All'}</span>
            </button>
          </div>
          <div className="relative grid grid-cols-2 p-0.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08]">
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-sm border transition-[transform,opacity,background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                sideFilter === 'ALL'
                  ? 'opacity-0 scale-95 border-transparent'
                  : sideFilter === 'CT'
                  ? 'opacity-100 translate-x-full bg-[#58A6D8]/[0.12] border-[#58A6D8]/55'
                  : 'opacity-100 translate-x-0 bg-[#E8B931]/[0.12] border-[#E8B931]/55'
              }`}
            />

            <button
              type="button"
              onClick={() => onChangeSide(sideFilter === 'T' ? 'ALL' : 'T')}
              aria-pressed={sideFilter === 'T'}
              className={`relative z-10 btn-press flex items-center justify-center gap-1.5 py-2 px-2 rounded-sm text-xs font-semibold cursor-pointer ${
                sideFilter === 'T'
                  ? 'text-[#E8B931]'
                  : sideFilter === 'ALL'
                  ? 'text-[#D8D4CC] hover:text-[#E8B931]'
                  : 'text-[#827E77] hover:text-[#F3F1EC]'
              }`}
            >
              <img
                src="/icons/t_logo.svg"
                alt="Terrorist"
                className="w-4 h-4 object-contain shrink-0"
              />
              <span className="tracking-wide whitespace-nowrap">T-Side</span>
              {sideCounts && (
                <span className="font-mono-tech text-[10px] px-1.5 py-0.2 rounded bg-[#F3F1EC]/[0.06] text-[#A6A29A]">
                  {sideCounts.T}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeSide(sideFilter === 'CT' ? 'ALL' : 'CT')}
              aria-pressed={sideFilter === 'CT'}
              className={`relative z-10 btn-press flex items-center justify-center gap-1.5 py-2 px-2 rounded-sm text-xs font-semibold cursor-pointer ${
                sideFilter === 'CT'
                  ? 'text-[#58A6D8]'
                  : sideFilter === 'ALL'
                  ? 'text-[#D8D4CC] hover:text-[#58A6D8]'
                  : 'text-[#827E77] hover:text-[#F3F1EC]'
              }`}
            >
              <img
                src="/icons/ct_logo.svg"
                alt="Counter-Terrorist"
                className="w-4 h-4 object-contain shrink-0"
              />
              <span className="tracking-wide whitespace-nowrap">CT-Side</span>
              {sideCounts && (
                <span className="font-mono-tech text-[10px] px-1.5 py-0.2 rounded bg-[#F3F1EC]/[0.06] text-[#A6A29A]">
                  {sideCounts.CT}
                </span>
              )}
            </button>
          </div>

          {onToggleFavoritesOnly && (
            <button
              type="button"
              onClick={onToggleFavoritesOnly}
              aria-pressed={favoritesOnly}
              className={`btn-press w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs font-medium cursor-pointer ${
                favoritesOnly
                  ? 'bg-[#E8B931]/[0.12] border-[#E8B931]/55 text-[#E8B931]'
                  : 'bg-[#10100F] border-[#F3F1EC]/[0.08] text-[#A6A29A] hover:text-[#F3F1EC] hover:border-[#F3F1EC]/[0.18]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Star
                  className="w-3.5 h-3.5"
                  strokeWidth={1.75}
                  fill={favoritesOnly ? 'currentColor' : 'none'}
                />
                <span>{t(UI_TEXT.favoritesFilter, lang)}</span>
              </span>
              <span className="font-mono-tech text-[11px] px-1.5 py-0.2 rounded bg-[#F3F1EC]/[0.06] text-[#A6A29A]">
                {favoritesCount}
              </span>
            </button>
          )}
        </div>

        {/* Vertical Utility Selector */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#A6A29A]">
            {t(UI_TEXT.utilityLabel, lang)}
          </div>

          <div className="flex flex-col gap-1.5">
            {NADE_TYPES.map((nt) => {
              const meta = NADE_LABELS[nt];
              const active = typeFilter === nt;
              return (
                <button
                  key={nt}
                  type="button"
                  onClick={() => onChangeType(nt)}
                  aria-pressed={active}
                  className={`group relative btn-tactile flex items-center justify-between px-3 py-2.5 rounded-md border text-sm font-medium cursor-pointer overflow-hidden ${
                    active
                      ? 'bg-[#1D1C1A] border-[#F3F1EC]/[0.18] text-[#F3F1EC]'
                      : 'bg-[#10100F] border-[#F3F1EC]/[0.08] text-[#A6A29A] hover:text-[#F3F1EC] hover:border-[#F3F1EC]/[0.18]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                  )}
                  <span className="flex items-center gap-2.5 pl-1">
                    <NadeIcon
                      type={nt}
                      className="w-5 h-5 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-110"
                    />
                    <span style={active ? { color: meta.color } : undefined}>
                      {meta[lang]}
                    </span>
                  </span>
                  <span
                    className="font-mono-tech text-xs px-2 py-0.5 rounded-sm bg-[#F3F1EC]/[0.05] text-[#A6A29A] transition-colors duration-150"
                    style={active ? { color: sideAccent } : undefined}
                  >
                    {utilityCounts[nt]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
