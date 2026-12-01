import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Layers, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import type { Cs2MapInfo, FloorId, Lang, Lineup, NadeType, Point2D, SideFilter } from '../types/cs2';
import { UI_TEXT, t } from '../data/i18n';
import { NadeSvgContent } from './NadeIcon';

interface LandingCluster {
  key: string;
  x: number;
  y: number;
  primaryType: NadeType;
  hasT: boolean;
  hasCT: boolean;
  lineups: Lineup[];
}

interface TacticalRadarProps {
  map: Cs2MapInfo;
  activeFloorId: FloorId;
  activeSide: SideFilter;
  lineups: Lineup[];
  lang: Lang;
  hoveredLineupId: string | null;
  selectedClusterKey: string | null;
  onChangeFloor: (floorId: FloorId) => void;
  onSelectCluster: (clusterKey: string | null) => void;
  onSelectLineup: (lineup: Lineup, spawnId?: string) => void;
  onHoverLineup: (id: string | null) => void;
}

function buildTrimmedSegment(
  from: Point2D,
  to: Point2D,
  startOffset = 16,
  endOffset = 26
): { x1: number; y1: number; x2: number; y2: number } | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= startOffset + endOffset + 4) return null;
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    x1: from.x + ux * startOffset,
    y1: from.y + uy * startOffset,
    x2: to.x - ux * endOffset,
    y2: to.y - uy * endOffset,
  };
}

export function TacticalRadar({
  map,
  activeFloorId,
  activeSide,
  lineups,
  lang,
  hoveredLineupId,
  selectedClusterKey,
  onChangeFloor,
  onSelectCluster,
  onSelectLineup,
  onHoverLineup,
}: TacticalRadarProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredClusterKey, setHoveredClusterKey] = useState<string | null>(null);
  const [expandedInstaId, setExpandedInstaId] = useState<string | null>(null);
  const [hoveredSpawnId, setHoveredSpawnId] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setExpandedInstaId(null);
    setHoveredSpawnId(null);
  }, [map.id, activeFloorId, activeSide, selectedClusterKey]);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef(false);

  const hudColor =
    activeSide === 'CT'
      ? 'var(--ct-text)'
      : activeSide === 'T'
      ? 'var(--accent-text)'
      : 'var(--text-primary)';
  const hudBorder =
    activeSide === 'CT'
      ? 'rgba(88, 166, 216, 0.38)'
      : activeSide === 'T'
      ? 'rgba(232, 185, 49, 0.38)'
      : 'var(--border-strong)';
  const hudTint =
    activeSide === 'CT'
      ? 'rgba(88, 166, 216, 0.10)'
      : activeSide === 'T'
      ? 'rgba(232, 185, 49, 0.10)'
      : 'var(--bg-surface)';

  // Non-passive native wheel listener so scrolling over the radar zooms ONLY the radar, never the page
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onNativeWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setZoom((prev) => {
        const clamped = Math.max(1, Math.min(3, Number((prev + delta).toFixed(2))));
        if (clamped === 1) {
          setPan({ x: 0, y: 0 });
        }
        return clamped;
      });
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, []);

  const activeFloor = useMemo(
    () => map.floors.find((f) => f.id === activeFloorId) ?? map.floors[0],
    [map.floors, activeFloorId]
  );

  const clusters = useMemo<LandingCluster[]>(() => {
    const groups: LandingCluster[] = [];
    const THRESHOLD = 36;

    for (const item of lineups) {
      const existing = groups.find(
        (g) => Math.hypot(g.x - item.landPos.x, g.y - item.landPos.y) < THRESHOLD
      );
      if (existing) {
        existing.lineups.push(item);
        if (item.side === 'T') existing.hasT = true;
        if (item.side === 'CT') existing.hasCT = true;
      } else {
        groups.push({
          key: `${Math.round(item.landPos.x)}-${Math.round(item.landPos.y)}`,
          x: item.landPos.x,
          y: item.landPos.y,
          primaryType: item.type,
          hasT: item.side === 'T',
          hasCT: item.side === 'CT',
          lineups: [item],
        });
      }
    }
    return groups;
  }, [lineups]);

  const selectedCluster = useMemo(
    () => clusters.find((c) => c.key === selectedClusterKey) ?? null,
    [clusters, selectedClusterKey]
  );

  const visibleClusters = useMemo(
    () => (selectedCluster ? [selectedCluster] : clusters),
    [selectedCluster, clusters]
  );

  const handleZoomChange = (nextZoom: number) => {
    const clamped = Math.max(1, Math.min(3, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    if (clamped === 1) {
      setPan({ x: 0, y: 0 });
    }
  };

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    didDragRef.current = false;
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragRef.current = true;
    }
    const maxOffset = (zoom - 1) * 320;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragStartRef.current.panX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragStartRef.current.panY + dy)),
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleCanvasClick = () => {
    if (didDragRef.current) return;
    if (expandedInstaId) {
      setExpandedInstaId(null);
      return;
    }
    if (selectedClusterKey) {
      onSelectCluster(null);
      onHoverLineup(null);
    }
  };

  return (
    <div className="panel-enter flex-1 min-w-0 w-full flex flex-col bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
      {/* Top Radar HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#F3F1EC]/[0.08] bg-[#10100F]">
        <div className="flex items-center gap-3 flex-wrap">
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-xs font-semibold"
            style={{
              color: hudColor,
              borderColor: hudBorder,
              backgroundColor: hudTint,
            }}
          >
            {activeSide === 'ALL' ? (
              <>
                <img src="/icons/t_logo.svg" alt="T" className="w-3.5 h-3.5 object-contain" />
                <img src="/icons/ct_logo.svg" alt="CT" className="w-3.5 h-3.5 object-contain" />
                <span>T &amp; CT</span>
              </>
            ) : (
              <>
                <img
                  src={activeSide === 'CT' ? '/icons/ct_logo.svg' : '/icons/t_logo.svg'}
                  alt={activeSide}
                  className="w-4 h-4 object-contain"
                />
                <span>{activeSide}-Side</span>
              </>
            )}
          </div>

          {map.floors.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#A6A29A]">
                <Layers className="w-3.5 h-3.5" style={{ color: hudColor }} strokeWidth={1.75} />
                {t(UI_TEXT.floorLabel, lang)}:
              </span>
              <div className="inline-flex rounded-sm bg-[#0C0C0B] border border-[#F3F1EC]/[0.08] p-0.5">
                {map.floors.map((floor) => {
                  const active = floor.id === activeFloor.id;
                  return (
                    <button
                      key={floor.id}
                      type="button"
                      onClick={() => onChangeFloor(floor.id)}
                      className={`btn-press px-2.5 py-1 rounded-sm text-xs font-medium cursor-pointer ${
                        active ? 'text-[#0C0C0B] font-semibold' : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                      }`}
                      style={active ? { backgroundColor: hudColor } : undefined}
                    >
                      {t(floor.label, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Zoom & Reset Controls */}
        <div className="flex items-center gap-1.5">
          {selectedClusterKey && (
            <button
              type="button"
              onClick={() => {
                onSelectCluster(null);
                onHoverLineup(null);
              }}
              className="btn-press text-xs font-medium px-2.5 py-1 rounded-sm border cursor-pointer"
              style={{
                color: hudColor,
                borderColor: hudBorder,
                backgroundColor: hudTint,
              }}
            >
              {t(UI_TEXT.resetSpot, lang)}
            </button>
          )}
          <span className="font-mono-tech text-xs text-[#A6A29A] px-1.5">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleZoomChange(zoom - 0.25)}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="btn-press p-1.5 rounded-sm bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => handleZoomChange(zoom + 0.25)}
            title="Zoom In"
            aria-label="Zoom In"
            className="btn-press p-1.5 rounded-sm bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => handleZoomChange(1)}
              title="Reset Zoom"
              aria-label="Reset Zoom"
              className="btn-press p-1.5 rounded-sm bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      {/* Official Radar Canvas Viewport */}
      <div
        ref={viewportRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleCanvasClick}
        className={`relative w-full aspect-square max-h-[680px] radar-viewport-bg overscroll-contain overflow-hidden flex items-center justify-center p-2 sm:p-3 ${
          zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        <svg
          key={`${map.id}-${activeFloor.id}`}
          viewBox="0 0 1024 1024"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
          className={`radar-fade-enter w-full h-full max-w-[660px] max-h-[660px] select-none ${
            isDragging ? '' : 'transition-transform duration-150 ease-out'
          }`}
        >
          <defs>
            <marker
              id="arrowhead-t"
              markerWidth="7"
              markerHeight="7"
              refX="5.5"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#E8B931" />
            </marker>
            <marker
              id="arrowhead-ct"
              markerWidth="7"
              markerHeight="7"
              refX="5.5"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#58A6D8" />
            </marker>
          </defs>

          <image
            href={activeFloor.radarImage}
            x="0"
            y="0"
            width="1024"
            height="1024"
            preserveAspectRatio="xMidYMid meet"
          />

          {/* Spawn Emblems & Tactical Callouts */}
          {activeFloor.callouts.map((c, idx) => {
            if (c.tone === 't' || c.tone === 'ct') {
              const isT = c.tone === 't';
              const emblemHref = isT ? '/icons/t_logo.svg' : '/icons/ct_logo.svg';
              const ringColor = isT ? '#E8B931' : '#58A6D8';
              return (
                <g
                  key={`spawn-${idx}`}
                  opacity={selectedCluster ? 0.55 : 0.94}
                  className="pointer-events-none"
                >
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={24}
                    fill="#090908"
                    fillOpacity={0.85}
                    stroke={ringColor}
                    strokeWidth={1.75}
                  />
                  <image
                    href={emblemHref}
                    x={c.x - 18}
                    y={c.y - 18}
                    width={36}
                    height={36}
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              );
            }

            const fill = c.tone === 'site' ? '#E8B931' : '#F3F1EC';
            const fontSize = c.fontSize ?? (c.size === 'lg' ? 20 : c.size === 'md' ? 15 : 12.5);
            const letterSpacing = `${c.letterSpacing ?? 0.03}em`;
            return (
              <text
                key={idx}
                x={c.x}
                y={c.y}
                transform={c.rotate ? `rotate(${c.rotate} ${c.x} ${c.y})` : undefined}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={fill}
                stroke="#090908"
                strokeWidth={4.5}
                strokeLinejoin="round"
                style={{ paintOrder: 'stroke' }}
                fontSize={fontSize}
                fontWeight={600}
                fontFamily="Space Grotesk, sans-serif"
                letterSpacing={letterSpacing}
                opacity={selectedCluster ? 0.6 : 0.92}
                className="pointer-events-none"
              >
                {c.label}
              </text>
            );
          })}

          {/* Expanded State: Straight Dashed Lines & All Throw Origin Pins */}
          {selectedCluster &&
            selectedCluster.lineups.map((l, idx) => {
              const isHovered = hoveredLineupId === l.id;
              const isInsta = Boolean(l.isInsta && l.instaSpawns && l.instaSpawns.length > 0);
              const isInstaExpanded = isInsta && expandedInstaId === l.id;
              const seg = buildTrimmedSegment(l.throwPos, {
                x: selectedCluster.x,
                y: selectedCluster.y,
              });
              const throwLabel = t(l.throwFrom, lang);
              const labelY = l.throwPos.y < 140 ? l.throwPos.y + 28 : l.throwPos.y - 26;

              const itemColor = l.side === 'CT' ? '#58A6D8' : '#E8B931';
              const itemMarker = l.side === 'CT' ? 'arrowhead-ct' : 'arrowhead-t';

              return (
                <g key={`origin-${l.id}`}>
                  {seg && (
                    <line
                      x1={seg.x1}
                      y1={seg.y1}
                      x2={seg.x2}
                      y2={seg.y2}
                      stroke={itemColor}
                      strokeWidth={isHovered || isInstaExpanded ? 3.25 : 2.25}
                      strokeOpacity={isHovered || isInstaExpanded ? 1 : 0.85}
                      strokeDasharray="10 7"
                      strokeLinecap="round"
                      markerEnd={`url(#${itemMarker})`}
                      className="pointer-events-none radar-line-enter"
                    />
                  )}

                  <g
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isInsta) {
                        setExpandedInstaId(isInstaExpanded ? null : l.id);
                      } else {
                        onSelectLineup(l);
                      }
                    }}
                    onMouseEnter={() => onHoverLineup(l.id)}
                    onMouseLeave={() => onHoverLineup(null)}
                    style={{ animationDelay: `${Math.min(idx * 28, 140)}ms` }}
                    className="radar-origin-enter cursor-pointer"
                  >
                    <circle cx={l.throwPos.x} cy={l.throwPos.y} r={24} fill="transparent" />

                    {(isHovered || isInstaExpanded) && (
                      <circle
                        cx={l.throwPos.x}
                        cy={l.throwPos.y}
                        r={isInsta ? 22 : 19}
                        fill="none"
                        stroke={isInsta ? '#E8B931' : itemColor}
                        strokeWidth={1.5}
                        strokeOpacity={0.65}
                      />
                    )}

                    {isInsta ? (
                      <>
                        {/* Special Insta Multi-Spawn Pin */}
                        <circle
                          cx={l.throwPos.x}
                          cy={l.throwPos.y}
                          r={isHovered || isInstaExpanded ? 17 : 15}
                          fill="#0C0C0B"
                          stroke="#E8B931"
                          strokeWidth={isHovered || isInstaExpanded ? 2.75 : 2.25}
                        />
                        {/* 4-point Insta Sparkle Icon */}
                        <path
                          d={`M ${l.throwPos.x} ${l.throwPos.y - 8} L ${l.throwPos.x + 2.4} ${l.throwPos.y - 2.4} L ${l.throwPos.x + 8} ${l.throwPos.y} L ${l.throwPos.x + 2.4} ${l.throwPos.y + 2.4} L ${l.throwPos.x} ${l.throwPos.y + 8} L ${l.throwPos.x - 2.4} ${l.throwPos.y + 2.4} L ${l.throwPos.x - 8} ${l.throwPos.y} L ${l.throwPos.x - 2.4} ${l.throwPos.y - 2.4} Z`}
                          fill="#E8B931"
                        />
                        {/* Sub-spawn count badge */}
                        <circle
                          cx={l.throwPos.x + 12}
                          cy={l.throwPos.y - 12}
                          r={8.5}
                          fill="#E8B931"
                          stroke="#0C0C0B"
                          strokeWidth={1.75}
                        />
                        <text
                          x={l.throwPos.x + 12}
                          y={l.throwPos.y - 11.5}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="#0C0C0B"
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {l.instaSpawns!.length}
                        </text>
                      </>
                    ) : (
                      <>
                        <circle
                          cx={l.throwPos.x}
                          cy={l.throwPos.y}
                          r={isHovered ? 14.5 : 12.5}
                          fill="#0C0C0B"
                          stroke={itemColor}
                          strokeWidth={isHovered ? 2.75 : 2}
                        />
                        <circle cx={l.throwPos.x} cy={l.throwPos.y} r={4.25} fill={itemColor} />
                      </>
                    )}

                    {(isHovered || isInstaExpanded) && !isInstaExpanded && (
                      <g className="pointer-events-none">
                        <text
                          x={l.throwPos.x}
                          y={labelY}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={isInsta ? '#E8B931' : '#F3F1EC'}
                          stroke="#090908"
                          strokeWidth={5}
                          strokeLinejoin="round"
                          style={{ paintOrder: 'stroke' }}
                          fontSize="13.5"
                          fontWeight="600"
                          fontFamily="Space Grotesk, sans-serif"
                        >
                          {isInsta ? `⚡ ${throwLabel}` : throwLabel}
                        </text>
                      </g>
                    )}
                  </g>

                  {/* Expanded Insta Sub-Spawns around the Spawn Area */}
                  {isInstaExpanded &&
                    l.instaSpawns!.map((spawn, sIdx) => {
                      const isSpawnHovered = hoveredSpawnId === spawn.id;
                      const sLabelY = spawn.pos.y < 140 ? spawn.pos.y + 24 : spawn.pos.y - 22;
                      return (
                        <g key={spawn.id}>
                          <line
                            x1={l.throwPos.x}
                            y1={l.throwPos.y}
                            x2={spawn.pos.x}
                            y2={spawn.pos.y}
                            stroke="#E8B931"
                            strokeWidth={1.75}
                            strokeOpacity={0.7}
                            strokeDasharray="4 4"
                            className="pointer-events-none radar-line-enter"
                          />
                          <g
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectLineup(l, spawn.id);
                            }}
                            onMouseEnter={() => setHoveredSpawnId(spawn.id)}
                            onMouseLeave={() => setHoveredSpawnId(null)}
                            style={{ animationDelay: `${sIdx * 35}ms` }}
                            className="radar-origin-enter cursor-pointer"
                          >
                            <circle cx={spawn.pos.x} cy={spawn.pos.y} r={19} fill="transparent" />
                            <circle
                              cx={spawn.pos.x}
                              cy={spawn.pos.y}
                              r={isSpawnHovered ? 13.5 : 11.5}
                              fill={isSpawnHovered ? '#E8B931' : '#141413'}
                              stroke="#E8B931"
                              strokeWidth={2}
                            />
                            <text
                              x={spawn.pos.x}
                              y={spawn.pos.y + 0.5}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill={isSpawnHovered ? '#0C0C0B' : '#E8B931'}
                              fontSize="10.5"
                              fontWeight="700"
                              fontFamily="IBM Plex Mono, monospace"
                              className="pointer-events-none"
                            >
                              {sIdx + 1}
                            </text>
                            <text
                              x={spawn.pos.x}
                              y={sLabelY}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill="#F3F1EC"
                              stroke="#090908"
                              strokeWidth={4.5}
                              strokeLinejoin="round"
                              style={{ paintOrder: 'stroke' }}
                              fontSize="11.5"
                              fontWeight="600"
                              fontFamily="Space Grotesk, sans-serif"
                              opacity={isSpawnHovered ? 1 : 0.88}
                              className="pointer-events-none"
                            >
                              {t(spawn.label, lang)}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                </g>
              );
            })}

          {/* Landing Spot Pins */}
          {visibleClusters.map((cluster) => {
            const isSelected = selectedClusterKey === cluster.key;
            const isHovered = hoveredClusterKey === cluster.key;
            const isMixed = cluster.hasT && cluster.hasCT;
            const pinColor = cluster.hasCT && !cluster.hasT ? '#58A6D8' : '#E8B931';
            const r = isSelected || isHovered ? 24 : 21.5;
            const pr = 29;
            const cx = cluster.x;
            const cy = cluster.y;
            const bx = cx + 17.5;
            const by = cy - 17.5;
            const br = isMixed ? 10.5 : 10;

            return (
              <g
                key={cluster.key}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isSelected) {
                    onSelectCluster(null);
                    onHoverLineup(null);
                  } else {
                    onSelectCluster(cluster.key);
                    onHoverLineup(null);
                  }
                }}
                onMouseEnter={() => setHoveredClusterKey(cluster.key)}
                onMouseLeave={() => setHoveredClusterKey(null)}
                className="cursor-pointer"
              >
                {isSelected &&
                  (isMixed ? (
                    <g className="animate-ping-ring">
                      <path
                        d={`M ${cx} ${cy - pr} A ${pr} ${pr} 0 0 0 ${cx} ${cy + pr}`}
                        fill="none"
                        stroke="#E8B931"
                        strokeWidth={2}
                      />
                      <path
                        d={`M ${cx} ${cy - pr} A ${pr} ${pr} 0 0 1 ${cx} ${cy + pr}`}
                        fill="none"
                        stroke="#58A6D8"
                        strokeWidth={2}
                      />
                    </g>
                  ) : (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={pr}
                      fill="none"
                      stroke={pinColor}
                      strokeWidth={2}
                      className="animate-ping-ring"
                    />
                  ))}
                <g className="radar-pin-interactive">
                  {isMixed ? (
                    <>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="#0C0C0B"
                        fillOpacity={0.95}
                      />
                      <path
                        d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} Z`}
                        fill="#E8B931"
                        fillOpacity={0.28}
                      />
                      <path
                        d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} Z`}
                        fill="#58A6D8"
                        fillOpacity={0.28}
                      />
                      <line
                        x1={cx}
                        y1={cy - r}
                        x2={cx}
                        y2={cy + r}
                        stroke="#0C0C0B"
                        strokeWidth={1.25}
                        strokeOpacity={0.7}
                      />
                      <path
                        d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r}`}
                        fill="none"
                        stroke="#E8B931"
                        strokeWidth={isSelected || isHovered ? 3 : 2.5}
                        strokeLinecap="butt"
                      />
                      <path
                        d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r}`}
                        fill="none"
                        stroke="#58A6D8"
                        strokeWidth={isSelected || isHovered ? 3 : 2.5}
                        strokeLinecap="butt"
                      />
                    </>
                  ) : (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="#0C0C0B"
                      fillOpacity={0.94}
                      stroke={pinColor}
                      strokeWidth={isSelected || isHovered ? 2.5 : 1.85}
                    />
                  )}

                  <svg
                    x={cx - 13}
                    y={cy - 13}
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    className="pointer-events-none"
                  >
                    <NadeSvgContent type={cluster.primaryType} />
                  </svg>
                </g>

                {cluster.lineups.length > 1 && (
                  <g>
                    {isMixed ? (
                      <>
                        <path
                          d={`M ${bx} ${by - br} A ${br} ${br} 0 0 0 ${bx} ${by + br} Z`}
                          fill="#E8B931"
                        />
                        <path
                          d={`M ${bx} ${by - br} A ${br} ${br} 0 0 1 ${bx} ${by + br} Z`}
                          fill="#58A6D8"
                        />
                        <circle
                          cx={bx}
                          cy={by}
                          r={br}
                          fill="none"
                          stroke="#0C0C0B"
                          strokeWidth={2}
                        />
                      </>
                    ) : (
                      <circle
                        cx={bx}
                        cy={by}
                        r={br}
                        fill={pinColor}
                        stroke="#0C0C0B"
                        strokeWidth={2}
                      />
                    )}
                    <text
                      x={bx}
                      y={by + 1}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#0C0C0B"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {cluster.lineups.length}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
