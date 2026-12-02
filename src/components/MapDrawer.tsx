import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { ArrowRight, Home, X } from 'lucide-react';
import type { Cs2MapInfo, Lang, Lineup, MapId, NadeType } from '../types/cs2';
import { NADE_LABELS, UI_TEXT, t } from '../data/i18n';
import { BrandLogo, NadeIcon } from './NadeIcon';

interface MapDrawerProps {
  open: boolean;
  maps: Cs2MapInfo[];
  lineups: Lineup[];
  activeMapId: MapId;
  lang: Lang;
  onSelectMap: (mapId: MapId) => void;
  onGoHome: () => void;
  onClose: () => void;
}

const NADE_ORDER: NadeType[] = ['smoke', 'molly', 'flash', 'he'];

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export function MapDrawer({
  open,
  maps,
  lineups,
  activeMapId,
  lang,
  onSelectMap,
  onGoHome,
  onClose,
}: MapDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const closingRef = useRef(false);

  const closeAnimated = useCallback(
    async (afterClose?: () => void) => {
      const dialog = dialogRef.current;
      if (!dialog || !dialog.open) {
        onClose();
        afterClose?.();
        return;
      }
      if (closingRef.current) return;
      closingRef.current = true;

      if (!supportsTopLayerExit()) {
        dialog.setAttribute('data-closing', '');
        const animations = dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
          await Promise.race([
            Promise.allSettled(animations.map((a) => a.finished)),
            new Promise((r) => setTimeout(r, 350)),
          ]);
        }
        dialog.removeAttribute('data-closing');
      }

      if (dialog.open) {
        dialog.close();
      }
      closingRef.current = false;
      onClose();
      afterClose?.();
    },
    [onClose]
  );

  // Sync open prop with native top-layer <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute('data-closing');
      closingRef.current = false;
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open && !closingRef.current) {
      void closeAnimated();
    }
  }, [open, closeAnimated]);

  // Intercept native Escape ('cancel') so the drawer animates out smoothly instead of snapping shut
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      if (e.cancelable) {
        e.preventDefault();
        void closeAnimated();
      }
    };

    const handleNativeClose = () => {
      if (!closingRef.current) {
        onClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleNativeClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleNativeClose);
    };
  }, [closeAnimated, onClose]);

  const isPointerOutsideSheet = (clientX: number, clientY: number) => {
    const sheet = sheetRef.current;
    if (!sheet) return false;
    const rect = sheet.getBoundingClientRect();
    return (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    );
  };

  const getMapCounts = (mapId: MapId) => {
    const items = lineups.filter((l) => l.mapId === mapId);
    const byType: Record<NadeType, number> = { smoke: 0, molly: 0, flash: 0, he: 0 };
    for (const item of items) {
      byType[item.type] += 1;
    }
    return { total: items.length, byType };
  };

  return (
    <dialog
      ref={dialogRef}
      id="map-drawer"
      aria-labelledby="map-drawer-title"
      className="map-drawer"
      onPointerDown={(e) => {
        pressedOutsideRef.current = isPointerOutsideSheet(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isPointerOutsideSheet(e.clientX, e.clientY)) {
          void closeAnimated();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div
        ref={sheetRef}
        className="w-full h-full flex flex-col bg-[#141413] border-r border-[#F3F1EC]/[0.10] shadow-2xl overflow-hidden"
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-2.5">
            <BrandLogo className="w-5 h-5 mt-0.5" />
            <div>
              <h1 id="map-drawer-title" className="font-display font-semibold text-lg text-[#F3F1EC] leading-tight">
                {t(UI_TEXT.drawerTitle, lang)}
              </h1>
              <p className="text-xs text-[#827E77] mt-0.5 leading-snug">
                {t(UI_TEXT.drawerSubtitle, lang)}
              </p>
            </div>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => void closeAnimated()}
            aria-label={t(UI_TEXT.close, lang)}
            className="btn-press p-1.5 rounded-md bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Map Cards List */}
        <nav
          aria-label={t(UI_TEXT.drawerTitle, lang)}
          className="flex-1 overflow-y-auto overscroll-contain scroller p-4 space-y-3"
        >
          {maps.map((map, idx) => {
            const active = map.id === activeMapId;
            const counts = getMapCounts(map.id);
            return (
              <button
                key={map.id}
                type="button"
                onClick={() => void closeAnimated(() => onSelectMap(map.id))}
                style={{ '--stagger-idx': idx } as CSSProperties}
                className={`drawer-map-card btn-tactile group relative w-full text-left rounded-md overflow-hidden border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E8B931]/[0.08] border-[#E8B931]/75'
                    : 'bg-[#10100F] border-[#F3F1EC]/[0.08] hover:border-[#F3F1EC]/[0.22]'
                }`}
              >
                {/* Cover Artwork with soft scrim */}
                <div className="relative h-24 overflow-hidden">
                  <img
                    src={map.coverImage}
                    alt={`${map.name} CS2 Cover`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(12,12,11,0.22) 0%, rgba(12,12,11,0.65) 55%, rgba(20,20,19,0.98) 100%)',
                    }}
                  />

                  <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#0C0C0B]/85 text-[#A6A29A] border border-[#F3F1EC]/[0.10]">
                      {map.code}
                    </span>

                    {active ? (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#E8B931] text-[#0C0C0B]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0C0C0B]" />
                        <span>{t(UI_TEXT.activeMapBadge, lang)}</span>
                      </span>
                    ) : (
                      <span className="font-mono-tech text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#0C0C0B]/85 text-[#F3F1EC] border border-[#F3F1EC]/[0.10]">
                        {counts.total} lineups
                      </span>
                    )}
                  </div>
                </div>

                {/* Map Metadata & Utility Counts */}
                <div className="px-3.5 pb-3.5 pt-1 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={map.iconImage}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-8 h-8 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-display font-semibold text-base text-[#F3F1EC] group-hover:text-[#E8B931] transition-colors leading-tight">
                          {map.name}
                        </div>
                        <div className="text-xs text-[#827E77] truncate mt-0.5">
                          {t(map.tagline, lang)}
                        </div>
                      </div>
                    </div>

                    <ArrowRight
                      className="w-4 h-4 text-[#827E77] group-hover:text-[#E8B931] group-hover:translate-x-0.5 transition-[transform,color] duration-150 shrink-0"
                      strokeWidth={1.75}
                    />
                  </div>

                  <div className="pt-2 border-t border-[#F3F1EC]/[0.07] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {NADE_ORDER.map((nt) => {
                        const meta = NADE_LABELS[nt];
                        return (
                          <span
                            key={nt}
                            className="inline-flex items-center gap-1 font-mono-tech text-xs"
                            style={{ color: meta.color }}
                            title={meta[lang]}
                          >
                            <NadeIcon type={nt} className="w-3.5 h-3.5" />
                            <span>{counts.byType[nt]}</span>
                          </span>
                        );
                      })}
                    </div>

                    <span className="font-mono-tech text-[11px] text-[#827E77]">
                      {counts.total}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Drawer Footer */}
        <div className="p-4 bg-[#10100F] border-t border-[#F3F1EC]/[0.08] space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void closeAnimated(onGoHome)}
            className="btn-tactile w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] hover:border-[#F3F1EC]/[0.20] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
            <span>{t(UI_TEXT.viewAllMaps, lang)}</span>
          </button>
          <p className="text-[11px] text-[#827E77] text-center leading-snug">
            {t(UI_TEXT.upcomingMapsNote, lang)}
          </p>
        </div>
      </div>
    </dialog>
  );
}
