import { useEffect, useMemo, useRef, useState, type ChangeEvent, type MouseEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crosshair,
  Download,
  Eye,
  ImagePlus,
  Link as LinkIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Move,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Send,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { DIFFICULTY_LABELS, NADE_LABELS, TECHNIQUE_LABELS, UI_TEXT, t } from '../data/i18n';
import type {
  AdminUserSummary,
  Cs2MapInfo,
  Difficulty,
  GuideImage,
  InstaSpawnVariant,
  Lang,
  Lineup,
  LineupSubmission,
  MapId,
  NadeType,
  Point2D,
  RadarCallout,
  Side,
  ThrowTechnique,
  UserRole,
} from '../types/cs2';
import { compressImageFile, parseVideoSource } from '../utils/media';
import { saveLocalVideo } from '../utils/videoStore';
import { NadeIcon, NadeSvgContent } from './NadeIcon';

interface LineupEditorProps {
  lang: Lang;
  maps: Cs2MapInfo[];
  lineups: Lineup[];
  initialMapId: MapId;
  initialSide: Side;
  initialType: NadeType;
  editingLineup: Lineup | null;
  sourceSyncStatus?: 'idle' | 'saving' | 'saved' | 'error';
  editorRole?: 'local' | 'user' | 'admin';
  currentUserId?: string;
  mySubmissions?: LineupSubmission[];
  pendingSubmissions?: LineupSubmission[];
  adminUsers?: AdminUserSummary[];
  onSaveLineup: (lineup: Lineup) => Promise<void> | void;
  onDeleteLineup: (id: string) => Promise<void> | void;
  onImportLineups: (imported: Lineup[]) => Promise<void> | void;
  onResetDefaults: () => Promise<void> | void;
  onClearAllLineups?: () => Promise<void> | void;
  onUpdateMaps: (updater: (prev: Cs2MapInfo[]) => Cs2MapInfo[]) => void;
  onResetDefaultMaps: () => Promise<void> | void;
  onApproveSubmission?: (id: string, edited?: Lineup) => Promise<void>;
  onRejectSubmission?: (id: string) => Promise<void>;
  onChangeUserRole?: (userId: string, role: UserRole) => Promise<void>;
  onPreviewLineup: (draft: Lineup) => void;
  onClearEditing: () => void;
}

type WizardStep =
  | 'idle'
  | 'pick-utility'
  | 'pick-land'
  | 'pick-throw'
  | 'pick-insta-spawn'
  | 'details';

const NADE_TYPES: NadeType[] = ['smoke', 'molly', 'flash', 'he'];
const TECHNIQUES = Object.keys(TECHNIQUE_LABELS) as ThrowTechnique[];
const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'pro'];

interface DraftStep {
  text: string;
  images: GuideImage[];
  urlInput: string;
  showUrlInput: boolean;
}

interface DraftInstaSpawn {
  id: string;
  label: string;
  pos: Point2D;
  technique: ThrowTechnique;
  aimGuide: string;
  stepsText: string;
  setpos: string;
  videoUrl: string;
}

interface DraftState {
  id: string | null;
  mapId: MapId;
  type: NadeType;
  side: Side;
  technique: ThrowTechnique;
  difficulty: Difficulty;
  title: string;
  throwFrom: string;
  landAt: string;
  aimGuide: string;
  steps: DraftStep[];
  throwPos: Point2D;
  landPos: Point2D;
  videoUrl: string;
  setpos: string;
  isInsta: boolean;
  instaSpawns: DraftInstaSpawn[];
}

function createEmptyInstaSpawn(idx: number, basePos: Point2D): DraftInstaSpawn {
  const offsets = [
    { dx: -28, dy: 16 },
    { dx: 0, dy: 28 },
    { dx: 28, dy: 16 },
    { dx: -24, dy: -20 },
    { dx: 24, dy: -20 },
  ];
  const off = offsets[idx % offsets.length];
  return {
    id: `spawn-${Date.now()}-${idx}`,
    label: `Spawn ${idx + 1}`,
    pos: {
      x: Math.max(30, Math.min(990, Math.round(basePos.x + off.dx))),
      y: Math.max(30, Math.min(990, Math.round(basePos.y + off.dy))),
    },
    technique: 'w_jumpthrow',
    aimGuide: '',
    stepsText: '',
    setpos: '',
    videoUrl: '',
  };
}

function createEmptyStep(text = '', images: GuideImage[] = []): DraftStep {
  return {
    text,
    images: images.map((img) => ({ ...img })),
    urlInput: '',
    showUrlInput: false,
  };
}

function createEmptyDraft(mapId: MapId, side: Side, type: NadeType): DraftState {
  return {
    id: null,
    mapId,
    type,
    side,
    technique: 'jumpthrow',
    difficulty: 'easy',
    title: '',
    throwFrom: '',
    landAt: '',
    aimGuide: '',
    steps: [createEmptyStep()],
    throwPos: { x: 640, y: 620 },
    landPos: { x: 460, y: 360 },
    videoUrl: '',
    setpos: '',
    isInsta: false,
    instaSpawns: [],
  };
}

function lineupToDraft(l: Lineup, lang: Lang): DraftState {
  const rawSteps = l.steps[lang].length > 0 ? l.steps[lang] : [''];
  const mappedSteps: DraftStep[] = rawSteps.map((text, idx) =>
    createEmptyStep(text, l.stepImages?.[idx] ?? [])
  );
  if (!l.stepImages?.length && l.guideImages?.length) {
    const lastIdx = mappedSteps.length - 1;
    mappedSteps[lastIdx].images = l.guideImages.map((g) => ({ ...g }));
  }

  return {
    id: l.id,
    mapId: l.mapId,
    type: l.type,
    side: l.side,
    technique: l.technique,
    difficulty: l.difficulty,
    title: t(l.title, lang),
    throwFrom: t(l.throwFrom, lang),
    landAt: t(l.landAt, lang),
    aimGuide: t(l.aimGuide, lang),
    steps: mappedSteps,
    throwPos: { ...l.throwPos },
    landPos: { ...l.landPos },
    videoUrl: l.videoUrl ?? '',
    setpos: l.setpos ?? '',
    isInsta: Boolean(l.isInsta),
    instaSpawns: (l.instaSpawns ?? []).map((sp) => ({
      id: sp.id,
      label: t(sp.label, lang),
      pos: { ...sp.pos },
      technique: sp.technique,
      aimGuide: t(sp.aimGuide, lang),
      stepsText: sp.steps[lang].join('\n'),
      setpos: sp.setpos ?? '',
      videoUrl: sp.videoUrl ?? '',
    })),
  };
}

function buildTrimmedSegment(from: Point2D, to: Point2D, startOffset = 15, endOffset = 25) {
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

function clientToSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Point2D {
  const ctm = svg.getScreenCTM();
  if (ctm) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const mapped = pt.matrixTransform(ctm.inverse());
    return {
      x: Math.max(25, Math.min(999, Math.round(mapped.x))),
      y: Math.max(25, Math.min(999, Math.round(mapped.y))),
    };
  }
  const rect = svg.getBoundingClientRect();
  return {
    x: Math.max(25, Math.min(999, Math.round(((clientX - rect.left) / rect.width) * 1024))),
    y: Math.max(25, Math.min(999, Math.round(((clientY - rect.top) / rect.height) * 1024))),
  };
}

export function LineupEditor({
  lang,
  maps,
  lineups,
  initialMapId,
  initialSide,
  initialType,
  editingLineup,
  sourceSyncStatus = 'idle',
  editorRole = 'local',
  currentUserId,
  mySubmissions = [],
  pendingSubmissions = [],
  adminUsers = [],
  onSaveLineup,
  onDeleteLineup,
  onImportLineups,
  onResetDefaults,
  onClearAllLineups,
  onUpdateMaps,
  onResetDefaultMaps,
  onApproveSubmission,
  onRejectSubmission,
  onChangeUserRole,
  onPreviewLineup,
  onClearEditing,
}: LineupEditorProps) {
  const [editorTab, setEditorTab] = useState<'lineups' | 'callouts' | 'pending' | 'users'>('lineups');
  const [selectedCalloutIdx, setSelectedCalloutIdx] = useState<number | null>(null);
  const [addingCalloutMode, setAddingCalloutMode] = useState(false);
  const [draggingCalloutIdx, setDraggingCalloutIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState<DraftState>(() =>
    editingLineup
      ? lineupToDraft(editingLineup, lang)
      : createEmptyDraft(initialMapId, initialSide, initialType)
  );
  const [wizardStep, setWizardStep] = useState<WizardStep>(() =>
    editingLineup ? 'details' : 'idle'
  );
  const [pickingInstaIdx, setPickingInstaIdx] = useState<number | null>(null);
  const [viewType, setViewType] = useState<NadeType>(
    editingLineup ? editingLineup.type : initialType
  );

  // Zoom & Pan state for the Edit Radar
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [cursorPos, setCursorPos] = useState<Point2D | null>(null);
  const [activePinId, setActivePinId] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef(false);

  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [approvingSubmissionId, setApprovingSubmissionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editorRole === 'user' && editorTab !== 'lineups') {
      setEditorTab('lineups');
      setAddingCalloutMode(false);
    }
  }, [editorRole, editorTab]);

  // Escape closes topmost wizard dialog without dismissing an underlying preview modal's own handler
  useEffect(() => {
    if (wizardStep === 'idle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (document.querySelectorAll('[role="dialog"]').length > 1) return;
      onClearEditing();
      setApprovingSubmissionId(null);
      setWizardStep('idle');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wizardStep, onClearEditing]);

  // Non-passive native wheel listener so scrolling over the Edit Radar NEVER scrolls the page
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

  useEffect(() => {
    if (editingLineup) {
      setDraft(lineupToDraft(editingLineup, lang));
      setViewType(editingLineup.type);
      setWizardStep('details');
    }
  }, [editingLineup, lang]);

  // Sync external map switches (e.g., from Left MapDrawer while Edit tab is open)
  useEffect(() => {
    setDraft((prev) => {
      if (prev.mapId === initialMapId) return prev;
      return { ...prev, id: null, mapId: initialMapId };
    });
    setActivePinId(null);
    setWizardStep((prev) => (prev === 'pick-land' || prev === 'pick-throw' ? 'idle' : prev));
  }, [initialMapId]);

  const currentMap = useMemo(
    () => maps.find((m) => m.id === draft.mapId) ?? maps[0],
    [maps, draft.mapId]
  );

  const activeFloor = currentMap.floors[0];
  const selectedCallout =
    selectedCalloutIdx !== null ? activeFloor.callouts[selectedCalloutIdx] ?? null : null;

  const updateMapCallouts = (updater: (callouts: RadarCallout[]) => RadarCallout[]) => {
    onUpdateMaps((prev) =>
      prev.map((m) => {
        if (m.id !== draft.mapId) return m;
        return {
          ...m,
          floors: m.floors.map((f, fIdx) =>
            fIdx === 0 ? { ...f, callouts: updater(f.callouts) } : f
          ),
        };
      })
    );
  };
  const sideColor = draft.side === 'CT' ? '#58A6D8' : '#E8B931';
  const sideTint =
    draft.side === 'CT' ? 'rgba(88, 166, 216, 0.10)' : 'rgba(232, 185, 49, 0.10)';
  const sideBorder =
    draft.side === 'CT' ? 'rgba(88, 166, 216, 0.42)' : 'rgba(232, 185, 49, 0.42)';
  const sideLogo = draft.side === 'CT' ? '/icons/ct_logo.svg' : '/icons/t_logo.svg';

  const mapCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of lineups) {
      counts[l.mapId] = (counts[l.mapId] ?? 0) + 1;
    }
    return counts;
  }, [lineups]);

  const sideCounts = useMemo(() => {
    const counts: Record<Side, number> = { T: 0, CT: 0 };
    for (const l of lineups) {
      if (l.mapId === draft.mapId) {
        counts[l.side] += 1;
      }
    }
    return counts;
  }, [lineups, draft.mapId]);

  const utilityCounts = useMemo(() => {
    const counts: Record<NadeType, number> = { smoke: 0, molly: 0, flash: 0, he: 0 };
    for (const l of lineups) {
      if (l.mapId === draft.mapId && l.side === draft.side) {
        counts[l.type]++;
      }
    }
    return counts;
  }, [lineups, draft.mapId, draft.side]);

  const mapSideLineups = useMemo(
    () =>
      lineups.filter(
        (l) => l.mapId === draft.mapId && l.side === draft.side && l.type === viewType
      ),
    [lineups, draft.mapId, draft.side, viewType]
  );

  const clusters = useMemo(() => {
    const groups: { key: string; x: number; y: number; type: NadeType; items: Lineup[] }[] = [];
    for (const l of mapSideLineups) {
      const existing = groups.find(
        (g) => g.type === l.type && Math.hypot(g.x - l.landPos.x, g.y - l.landPos.y) < 36
      );
      if (existing) {
        existing.items.push(l);
      } else {
        groups.push({
          key: `${l.type}-${Math.round(l.landPos.x)}-${Math.round(l.landPos.y)}`,
          x: l.landPos.x,
          y: l.landPos.y,
          type: l.type,
          items: [l],
        });
      }
    }
    return groups;
  }, [mapSideLineups]);

  const parsedVideo = useMemo(
    () => (draft.videoUrl.trim() ? parseVideoSource(draft.videoUrl) : null),
    [draft.videoUrl]
  );

  const buildFinalLineup = (): Lineup => {
    const existing = draft.id ? lineups.find((l) => l.id === draft.id) : null;
    const validSteps = draft.steps.filter((s) => s.text.trim() !== '' || s.images.length > 0);
    const titleStr =
      draft.title.trim() || `${NADE_LABELS[draft.type][lang]} ${draft.landAt.trim() || 'Lineup'}`;
    const throwStr = draft.throwFrom.trim() || (lang === 'vi' ? 'Vị trí đứng' : 'Throw Spot');
    const landStr = draft.landAt.trim() || (lang === 'vi' ? 'Điểm rơi' : 'Landing Spot');
    const guideStr = draft.aimGuide.trim();
    const fallbackSteps =
      validSteps.length > 0 ? validSteps.map((s) => s.text.trim() || ' ') : [throwStr];
    const stepImages = validSteps.map((s) => s.images);
    const hasAnyStepImage = stepImages.some((imgs) => imgs.length > 0);

    const builtSpawns: InstaSpawnVariant[] | undefined =
      draft.isInsta && draft.instaSpawns.length > 0
        ? draft.instaSpawns.map((sp) => {
            const existingSpawn = existing?.instaSpawns?.find((e) => e.id === sp.id);
            const spSteps = sp.stepsText
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean);
            const fallbackSpSteps = spSteps.length > 0 ? spSteps : [sp.aimGuide.trim() || sp.label];
            const spLabel = sp.label.trim() || 'Spawn';
            const spAim = sp.aimGuide.trim();
            return {
              id: sp.id,
              label: existingSpawn
                ? { ...existingSpawn.label, [lang]: spLabel }
                : { vi: spLabel, en: spLabel },
              pos: { ...sp.pos },
              technique: sp.technique,
              aimGuide: existingSpawn
                ? { ...existingSpawn.aimGuide, [lang]: spAim }
                : { vi: spAim, en: spAim },
              steps: existingSpawn
                ? { ...existingSpawn.steps, [lang]: fallbackSpSteps }
                : { vi: fallbackSpSteps, en: fallbackSpSteps },
              setpos: sp.setpos.trim() || undefined,
              videoUrl: sp.videoUrl.trim() || undefined,
              stepImages: existingSpawn?.stepImages,
            };
          })
        : undefined;

    return {
      id: draft.id ?? `custom-${draft.mapId}-${Date.now()}`,
      mapId: draft.mapId,
      floorId: 'upper',
      type: draft.type,
      side: draft.side,
      technique: draft.technique,
      difficulty: draft.difficulty,
      title: existing
        ? { ...existing.title, [lang]: titleStr }
        : { vi: titleStr, en: titleStr },
      throwFrom: existing
        ? { ...existing.throwFrom, [lang]: throwStr }
        : { vi: throwStr, en: throwStr },
      landAt: existing
        ? { ...existing.landAt, [lang]: landStr }
        : { vi: landStr, en: landStr },
      aimGuide: existing
        ? { ...existing.aimGuide, [lang]: guideStr }
        : { vi: guideStr, en: guideStr },
      steps: existing
        ? { ...existing.steps, [lang]: fallbackSteps }
        : { vi: fallbackSteps, en: fallbackSteps },
      throwPos: { ...draft.throwPos },
      landPos: { ...draft.landPos },
      setpos: draft.setpos.trim() || undefined,
      tags: existing?.tags ?? [draft.type, draft.side.toLowerCase()],
      videoUrl: draft.videoUrl.trim() || undefined,
      stepImages: hasAnyStepImage ? stepImages : undefined,
      guideImages: undefined,
      isInsta: Boolean(builtSpawns),
      instaSpawns: builtSpawns,
    };
  };

  const handleZoomChange = (nextZoom: number) => {
    const clamped = Math.max(1, Math.min(3, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    if (clamped === 1) {
      setPan({ x: 0, y: 0 });
    }
  };

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    didDragRef.current = false;
    if (draggingCalloutIdx !== null) return;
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
    if (editorTab === 'callouts' && draggingCalloutIdx !== null && svgRef.current) {
      didDragRef.current = true;
      const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
      updateMapCallouts((list) =>
        list.map((c, idx) => (idx === draggingCalloutIdx ? { ...c, x: pt.x, y: pt.y } : c))
      );
      return;
    }
    if (wizardStep === 'pick-throw' && svgRef.current) {
      setCursorPos(clientToSvgPoint(svgRef.current, e.clientX, e.clientY));
    }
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
    setDraggingCalloutIdx(null);
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleRadarClick = (e: MouseEvent<SVGSVGElement>) => {
    if (didDragRef.current) return;

    if (editorTab === 'callouts') {
      if (addingCalloutMode) {
        const pt = clientToSvgPoint(e.currentTarget, e.clientX, e.clientY);
        const nextIdx = activeFloor.callouts.length;
        updateMapCallouts((list) => [
          ...list,
          { label: 'CALLOUT', x: pt.x, y: pt.y, size: 'sm' },
        ]);
        setSelectedCalloutIdx(nextIdx);
        setAddingCalloutMode(false);
      } else {
        setSelectedCalloutIdx(null);
      }
      return;
    }

    if (
      wizardStep !== 'pick-land' &&
      wizardStep !== 'pick-throw' &&
      wizardStep !== 'pick-insta-spawn'
    ) {
      setActivePinId(null);
      return;
    }

    const pt = clientToSvgPoint(e.currentTarget, e.clientX, e.clientY);
    if (wizardStep === 'pick-land') {
      setDraft((prev) => ({ ...prev, landPos: pt }));
      setCursorPos(pt);
      setWizardStep('pick-throw');
    } else if (wizardStep === 'pick-throw') {
      setDraft((prev) => ({ ...prev, throwPos: pt }));
      setCursorPos(null);
      setWizardStep('details');
    } else if (wizardStep === 'pick-insta-spawn' && pickingInstaIdx !== null) {
      const targetIdx = pickingInstaIdx;
      setDraft((prev) => ({
        ...prev,
        instaSpawns: prev.instaSpawns.map((sp, i) => (i === targetIdx ? { ...sp, pos: pt } : sp)),
      }));
      setPickingInstaIdx(null);
      setWizardStep('details');
    }
  };

  const handleStartWizard = () => {
    onClearEditing();
    setApprovingSubmissionId(null);
    setDraft(createEmptyDraft(draft.mapId, draft.side, viewType));
    setStatusError(null);
    setWizardStep('pick-utility');
  };

  const handleUploadVideoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusError(null);
    try {
      const refUrl = await saveLocalVideo(file);
      setDraft((prev) => ({ ...prev, videoUrl: refUrl }));
    } catch {
      setStatusError(lang === 'vi' ? 'Không thể đọc file video đã chọn.' : 'Could not read video file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleUploadStepImages = async (stepIdx: number, e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setStatusError(null);
    try {
      const compressed: GuideImage[] = [];
      for (const file of Array.from(files)) {
        const dataUrl = await compressImageFile(file);
        compressed.push({ url: dataUrl, caption: '' });
      }
      setDraft((prev) => ({
        ...prev,
        steps: prev.steps.map((s, i) =>
          i === stepIdx ? { ...s, images: [...s.images, ...compressed] } : s
        ),
      }));
    } catch {
      setStatusError(lang === 'vi' ? 'Không thể đọc file ảnh đã chọn.' : 'Could not read image file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddStepImageUrl = (stepIdx: number) => {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.map((s, i) => {
        if (i !== stepIdx) return s;
        const url = s.urlInput.trim();
        if (!url) return s;
        return {
          ...s,
          images: [...s.images, { url, caption: '' }],
          urlInput: '',
          showUrlInput: false,
        };
      }),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setStatusError(null);
    setSubmitting(true);
    try {
      const built = buildFinalLineup();
      if (approvingSubmissionId && onApproveSubmission) {
        await onApproveSubmission(approvingSubmissionId, built);
        setApprovingSubmissionId(null);
      } else {
        await onSaveLineup(built);
      }
      setViewType(built.type);
      onClearEditing();
      setWizardStep('idle');
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2400);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : lang === 'vi'
          ? 'Không thể lưu Lineup.'
          : 'Could not save lineup.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const runAsyncAction = async (actionId: string, fn: () => Promise<void> | void) => {
    if (busyActionId) return;
    setStatusError(null);
    setBusyActionId(actionId);
    try {
      await fn();
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : lang === 'vi'
          ? 'Thao tác thất bại.'
          : 'Action failed.'
      );
    } finally {
      setBusyActionId(null);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(lineups, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Ignore clipboard permissions
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(lineups, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cs2smoke-lineups.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('Invalid format');
      await onImportLineups(parsed as Lineup[]);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : lang === 'vi'
          ? 'File JSON không đúng định dạng mảng Lineup.'
          : 'Invalid Lineup JSON.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const isPickingOnRadar =
    wizardStep === 'pick-land' ||
    wizardStep === 'pick-throw' ||
    wizardStep === 'pick-insta-spawn';
  const livePreviewSeg =
    wizardStep === 'pick-throw' && cursorPos
      ? buildTrimmedSegment(cursorPos, draft.landPos)
      : null;

  return (
    <div className="w-full">
      <div className="w-full flex flex-col md:flex-row gap-5 items-start">
        {/* LEFT STICKY VERTICAL CONTROLS SIDEBAR */}
        <aside className="w-full md:w-[256px] lg:w-[276px] shrink-0 md:sticky md:top-[72px] self-start bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
          {/* Edit Mode Switch: Lineups / Callouts / Pending / Users */}
          <div className="p-3.5 border-b border-[#F3F1EC]/[0.08] bg-[#10100F] space-y-2.5">
            {editorRole === 'user' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleStartWizard}
                  className="btn-tactile w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B] cursor-pointer"
                >
                  <Send className="w-4 h-4" strokeWidth={2.1} />
                  <span>{lang === 'vi' ? 'Gửi mới Lineup' : 'Submit New Lineup'}</span>
                </button>
                <p className="text-[11px] text-[#A6A29A] leading-relaxed">
                  {lang === 'vi'
                    ? 'Lineup bạn gửi sẽ chờ Admin duyệt trước khi hiển thị công khai.'
                    : 'Submitted lineups wait for admin approval before going live.'}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-0.5 p-0.5 rounded-md bg-[#0C0C0B] border border-[#F3F1EC]/[0.08]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditorTab('lineups');
                      setAddingCalloutMode(false);
                    }}
                    aria-pressed={editorTab === 'lineups'}
                    className={`btn-press inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-sm text-xs font-medium cursor-pointer ${
                      editorTab === 'lineups'
                        ? 'bg-[#262522] text-[#F3F1EC]'
                        : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Lineups</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditorTab('callouts');
                      setWizardStep('idle');
                      setActivePinId(null);
                    }}
                    aria-pressed={editorTab === 'callouts'}
                    className={`btn-press inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-sm text-xs font-medium cursor-pointer ${
                      editorTab === 'callouts'
                        ? 'bg-[#262522] text-[#E8B931]'
                        : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Callouts</span>
                  </button>

                  {editorRole === 'admin' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditorTab('pending');
                          setAddingCalloutMode(false);
                          setWizardStep('idle');
                          setActivePinId(null);
                        }}
                        aria-pressed={editorTab === 'pending'}
                        className={`btn-press inline-flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-sm text-[11px] font-medium cursor-pointer ${
                          editorTab === 'pending'
                            ? 'bg-[#262522] text-[#E8B931]'
                            : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                        }`}
                      >
                        <Clock className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                        <span className="whitespace-nowrap">{t(UI_TEXT.pendingTab, lang)}</span>
                        {pendingSubmissions.length > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono-tech font-bold bg-[#E8B931] text-[#0C0C0B] leading-tight">
                            {pendingSubmissions.length}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditorTab('users');
                          setAddingCalloutMode(false);
                          setWizardStep('idle');
                          setActivePinId(null);
                        }}
                        aria-pressed={editorTab === 'users'}
                        className={`btn-press inline-flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-sm text-[11px] font-medium cursor-pointer ${
                          editorTab === 'users'
                            ? 'bg-[#262522] text-[#5BB8F0]'
                            : 'text-[#A6A29A] hover:text-[#F3F1EC]'
                        }`}
                      >
                        <Users className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                        <span className="whitespace-nowrap">{t(UI_TEXT.usersTab, lang)}</span>
                      </button>
                    </>
                  )}
                </div>

                {editorTab === 'callouts' ? (
                  <button
                    type="button"
                    onClick={() => setAddingCalloutMode((v) => !v)}
                    className={`btn-tactile w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold cursor-pointer ${
                      addingCalloutMode
                        ? 'bg-[#262522] text-[#E8B931] border border-[#E8B931]'
                        : 'bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B]'
                    }`}
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.25} />
                    <span>
                      {addingCalloutMode
                        ? lang === 'vi'
                          ? 'Click lên Radar để đặt...'
                          : 'Click Radar to place...'
                        : lang === 'vi'
                        ? 'Thêm Callout / T-CT'
                        : 'Add Callout / T-CT'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartWizard}
                    className="btn-tactile w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.25} />
                    <span>{lang === 'vi' ? 'Tạo mới Lineup' : 'Create New Lineup'}</span>
                  </button>
                )}
              </>
            )}

            {savedNotice && (
              <div className="panel-enter flex items-center justify-center gap-1 text-xs font-medium text-emerald-400">
                <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>
                  {editorRole === 'user'
                    ? lang === 'vi'
                      ? 'Đã gửi duyệt!'
                      : 'Submitted!'
                    : lang === 'vi'
                    ? 'Đã lưu!'
                    : 'Saved!'}
                </span>
              </div>
            )}

            {(import.meta.env.DEV || editorRole === 'admin') && sourceSyncStatus !== 'idle' && (
              <div
                className={`flex items-center justify-center gap-1.5 text-[11px] font-mono-tech ${
                  sourceSyncStatus === 'saved'
                    ? 'text-emerald-400'
                    : sourceSyncStatus === 'saving'
                    ? 'text-[#E8B931]'
                    : 'text-red-400'
                }`}
              >
                <span>
                  {sourceSyncStatus === 'saved'
                    ? editorRole === 'local'
                      ? lang === 'vi'
                        ? '✓ Đã tự ghi vào mã nguồn'
                        : '✓ Synced to source files'
                      : lang === 'vi'
                      ? '✓ Đã lưu lên Cloudflare D1'
                      : '✓ Saved to Cloudflare D1'
                    : sourceSyncStatus === 'saving'
                    ? editorRole === 'local'
                      ? lang === 'vi'
                        ? 'Đang ghi vào mã nguồn...'
                        : 'Syncing to source...'
                      : lang === 'vi'
                      ? 'Đang lưu lên D1...'
                      : 'Saving to D1...'
                    : lang === 'vi'
                    ? 'Lỗi đồng bộ dữ liệu'
                    : 'Sync error'}
                </span>
              </div>
            )}
          </div>

          <div className="p-4 space-y-5">
            {/* Vertical Map Selector */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#A6A29A]">
                {lang === 'vi' ? 'Bản đồ' : 'Map'}
              </div>
              <div className="flex flex-col gap-1.5">
                {maps.map((m) => {
                  const active = draft.mapId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onClearEditing();
                        setWizardStep('idle');
                        setActivePinId(null);
                        setSelectedCalloutIdx(null);
                        setAddingCalloutMode(false);
                        setDraft((prev) => ({ ...prev, id: null, mapId: m.id }));
                      }}
                      className={`btn-tactile w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium border cursor-pointer ${
                        active
                          ? 'bg-[#1D1C1A] text-[#F3F1EC] border-[#E8B931]/65'
                          : 'bg-[#10100F] text-[#A6A29A] border-[#F3F1EC]/[0.08] hover:text-[#F3F1EC] hover:border-[#F3F1EC]/[0.18]'
                      }`}
                    >
                      <img src={m.iconImage} alt="" className="w-4 h-4 object-contain shrink-0" />
                      <span className="flex-1 text-left truncate">{m.name}</span>
                      <span className="font-mono-tech text-xs px-1.5 py-0.5 rounded-sm bg-[#F3F1EC]/[0.05] text-[#A6A29A]">
                        {mapCounts[m.id] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {editorTab === 'lineups' ? (
              <>
                {/* Sliding T / CT Faction Toggle */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#A6A29A]">
                    {lang === 'vi' ? 'Phe thi đấu' : 'Side'}
                  </div>
                  <div className="relative grid grid-cols-2 p-0.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08]">
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-sm border transition-[transform,background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        draft.side === 'CT'
                          ? 'translate-x-full bg-[#58A6D8]/[0.12] border-[#58A6D8]/55'
                          : 'translate-x-0 bg-[#E8B931]/[0.12] border-[#E8B931]/55'
                      }`}
                    />
                    {(['T', 'CT'] as Side[]).map((s) => {
                      const active = draft.side === s;
                      const sColor = s === 'CT' ? '#58A6D8' : '#E8B931';
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setActivePinId(null);
                            setDraft((prev) => ({ ...prev, side: s }));
                          }}
                          className="relative z-10 btn-press inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                          style={{ color: active ? sColor : '#A6A29A' }}
                        >
                          <img
                            src={s === 'CT' ? '/icons/ct_logo.svg' : '/icons/t_logo.svg'}
                            alt={s}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                          <span className="whitespace-nowrap">{s}-Side</span>
                          <span className="font-mono-tech text-[10px] px-1.5 py-0.2 rounded bg-[#F3F1EC]/[0.06] text-[#A6A29A]">
                            {sideCounts[s]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Vertical Utility Filter */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#A6A29A]">
                    {lang === 'vi' ? 'Tùy chọn Utility' : 'Utility Filter'}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {NADE_TYPES.map((nt) => {
                      const meta = NADE_LABELS[nt];
                      const active = viewType === nt;
                      return (
                        <button
                          key={nt}
                          type="button"
                          onClick={() => {
                            setActivePinId(null);
                            setViewType(nt);
                          }}
                          aria-pressed={active}
                          className={`group relative btn-tactile w-full flex items-center justify-between px-3 py-2.5 rounded-md border text-sm font-medium cursor-pointer overflow-hidden ${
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
                            className="font-mono-tech text-xs px-2 py-0.5 rounded-sm bg-[#F3F1EC]/[0.05] text-[#A6A29A]"
                            style={active ? { color: sideColor } : undefined}
                          >
                            {utilityCounts[nt]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : editorTab === 'callouts' ? (
              <div className="p-3 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08] space-y-2 text-xs text-[#A6A29A] leading-relaxed">
                <div className="flex items-center gap-1.5 font-medium text-[#F3F1EC]">
                  <Move className="w-3.5 h-3.5 text-[#E8B931]" strokeWidth={1.75} />
                  <span>{lang === 'vi' ? 'Kéo thả trên Radar' : 'Drag & Drop on Radar'}</span>
                </div>
                <p>
                  {editorRole === 'local'
                    ? lang === 'vi'
                      ? 'Kéo trực tiếp chữ Callout hoặc icon T/CT trên Radar để sửa vị trí bị lệch. Mọi thay đổi tự động lưu vào mã nguồn.'
                      : 'Drag any callout label or T/CT spawn icon directly on the Radar to fix its position. Changes auto-sync to source files.'
                    : lang === 'vi'
                    ? 'Kéo trực tiếp chữ Callout hoặc icon T/CT trên Radar để sửa vị trí bị lệch. Mọi thay đổi tự động lưu lên Cloudflare D1.'
                    : 'Drag any callout label or T/CT spawn icon directly on the Radar to fix its position. Changes auto-save to Cloudflare D1.'}
                </p>
              </div>
            ) : editorTab === 'pending' ? (
              <div className="p-3 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08] space-y-1.5 text-xs text-[#A6A29A] leading-relaxed">
                <div className="flex items-center gap-1.5 font-medium text-[#F3F1EC]">
                  <Clock className="w-3.5 h-3.5 text-[#E8B931]" strokeWidth={1.75} />
                  <span>{lang === 'vi' ? 'Duyệt bài đóng góp' : 'Submission Review'}</span>
                </div>
                <p>
                  {lang === 'vi'
                    ? 'Xem trước, chỉnh sửa hoặc duyệt các Lineup do thành viên gửi để đưa lên Radar công khai.'
                    : 'Preview, edit, or approve community lineups before publishing them live.'}
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08] space-y-1.5 text-xs text-[#A6A29A] leading-relaxed">
                <div className="flex items-center gap-1.5 font-medium text-[#F3F1EC]">
                  <Users className="w-3.5 h-3.5 text-[#5BB8F0]" strokeWidth={1.75} />
                  <span>{lang === 'vi' ? 'Phân quyền nhanh' : 'Role Management'}</span>
                </div>
                <p>
                  {lang === 'vi'
                    ? 'Cấp quyền Admin để bạn bè có thể thêm/sửa Lineup trực tiếp, chỉnh Callout và duyệt bài.'
                    : 'Grant Admin to teammates so they can publish lineups directly, edit callouts, and moderate submissions.'}
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT MAIN WORKSPACE: Official Radar + Saved Lineups */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          {/* Official Zoomable & Pannable Radar */}
          <div className="bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
            {/* Radar Top HUD Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#F3F1EC]/[0.08] bg-[#10100F]">
              <div className="flex items-center gap-2.5">
                <div
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-xs font-semibold"
                  style={{
                    color: sideColor,
                    borderColor: sideBorder,
                    backgroundColor: sideTint,
                  }}
                >
                  <img src={sideLogo} alt={draft.side} className="w-4 h-4 object-contain" />
                  <span>
                    {currentMap.name} • {draft.side}-Side
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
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

            {/* Radar Viewport */}
            <div
              ref={viewportRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => {
                handleMouseUp();
                setCursorPos(null);
              }}
              className={`relative w-full aspect-square max-h-[680px] radar-viewport-bg overscroll-contain overflow-hidden flex items-center justify-center p-2 sm:p-3 ${
                isPickingOnRadar || (editorTab === 'callouts' && addingCalloutMode)
                  ? 'cursor-crosshair'
                  : draggingCalloutIdx !== null
                  ? 'cursor-grabbing'
                  : zoom > 1
                  ? isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : ''
              }`}
            >
              {/* Callouts Mode Floating HUD Banner */}
              {editorTab === 'callouts' && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#141413]/95 border border-[#E8B931]/55 shadow-xl pointer-events-none">
                  <Move className="w-3.5 h-3.5 text-[#E8B931]" strokeWidth={1.75} />
                  <span className="text-xs font-medium text-[#F3F1EC] whitespace-nowrap">
                    {addingCalloutMode
                      ? lang === 'vi'
                        ? 'Click lên Radar để đặt Callout mới'
                        : 'Click Radar to place new Callout'
                      : lang === 'vi'
                      ? 'Kéo chữ Callout hoặc icon T/CT để chỉnh vị trí'
                      : 'Drag Callouts or T/CT icons to adjust position'}
                  </span>
                </div>
              )}

              {/* Guided Step 2 / Step 3 Floating HUD Banner */}
              {isPickingOnRadar && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-md bg-[#141413]/95 border border-[#E8B931]/70 shadow-xl">
                  <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#F3F1EC]">
                    <Crosshair className="w-4 h-4 text-[#E8B931]" strokeWidth={1.75} />
                    <span>
                      {wizardStep === 'pick-land'
                        ? lang === 'vi'
                          ? 'Bước 2/4: Click lên Radar để chọn điểm rơi'
                          : 'Step 2/4: Click Radar to pick landing spot'
                        : wizardStep === 'pick-insta-spawn'
                        ? lang === 'vi'
                          ? `Click lên Radar để chấm vị trí Spawn #${(pickingInstaIdx ?? 0) + 1}`
                          : `Click Radar to place Spawn #${(pickingInstaIdx ?? 0) + 1}`
                        : lang === 'vi'
                        ? 'Bước 3/4: Click lên Radar để chọn vị trí đứng ném'
                        : 'Step 3/4: Click Radar to pick throw spot'}
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (wizardStep === 'pick-insta-spawn') {
                          setPickingInstaIdx(null);
                          setWizardStep('details');
                        } else {
                          setWizardStep(wizardStep === 'pick-throw' ? 'pick-land' : 'pick-utility');
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" strokeWidth={1.75} />
                      <span>{lang === 'vi' ? 'Quay lại' : 'Back'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWizardStep('idle')}
                      className="px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-red-500/20 text-[#A6A29A] hover:text-red-300 border border-[#F3F1EC]/[0.10] cursor-pointer"
                    >
                      {lang === 'vi' ? 'Hủy' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}

              <svg
                key={draft.mapId}
                ref={svgRef}
                viewBox="0 0 1024 1024"
                onClick={handleRadarClick}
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
                    id="editor-wizard-arrow"
                    markerWidth="7"
                    markerHeight="7"
                    refX="5.5"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 7 3.5, 0 7" fill={sideColor} />
                  </marker>
                </defs>

                <image href={activeFloor.radarImage} x="0" y="0" width="1024" height="1024" />

                {/* Spawn Emblems & Callouts */}
                {activeFloor.callouts.map((c, idx) => {
                  const isCalloutEdit = editorTab === 'callouts';
                  const isSelectedCallout = isCalloutEdit && selectedCalloutIdx === idx;

                  if (c.tone === 't' || c.tone === 'ct') {
                    const isT = c.tone === 't';
                    return (
                      <g
                        key={`spawn-${idx}`}
                        opacity={isCalloutEdit ? 1 : 0.92}
                        onMouseDown={
                          isCalloutEdit
                            ? (e) => {
                                e.stopPropagation();
                                setSelectedCalloutIdx(idx);
                                setDraggingCalloutIdx(idx);
                              }
                            : undefined
                        }
                        onClick={
                          isCalloutEdit
                            ? (e) => {
                                e.stopPropagation();
                                setSelectedCalloutIdx(idx);
                              }
                            : undefined
                        }
                        className={isCalloutEdit ? 'cursor-move' : 'pointer-events-none'}
                      >
                        {isSelectedCallout && (
                          <circle
                            cx={c.x}
                            cy={c.y}
                            r={30}
                            fill="none"
                            stroke="#E8B931"
                            strokeWidth={2}
                            strokeDasharray="4 3"
                          />
                        )}
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={24}
                          fill="#090908"
                          fillOpacity={0.85}
                          stroke={isT ? '#E8B931' : '#58A6D8'}
                          strokeWidth={isSelectedCallout ? 2.5 : 1.75}
                        />
                        <image
                          href={isT ? '/icons/t_logo.svg' : '/icons/ct_logo.svg'}
                          x={c.x - 18}
                          y={c.y - 18}
                          width={36}
                          height={36}
                          className="pointer-events-none"
                        />
                      </g>
                    );
                  }

                  const fill = isSelectedCallout
                    ? '#E8B931'
                    : c.tone === 'site'
                    ? '#E8B931'
                    : '#F3F1EC';
                  const fontSize =
                    c.fontSize ?? (c.size === 'lg' ? 20 : c.size === 'md' ? 15 : 12.5);
                  const letterSpacing = `${c.letterSpacing ?? 0.03}em`;
                  return (
                    <g
                      key={`callout-${idx}`}
                      onMouseDown={
                        isCalloutEdit
                          ? (e) => {
                              e.stopPropagation();
                              setSelectedCalloutIdx(idx);
                              setDraggingCalloutIdx(idx);
                            }
                          : undefined
                      }
                      onClick={
                        isCalloutEdit
                          ? (e) => {
                              e.stopPropagation();
                              setSelectedCalloutIdx(idx);
                            }
                          : undefined
                      }
                      className={isCalloutEdit ? 'cursor-move' : 'pointer-events-none'}
                    >
                      {isCalloutEdit && (
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={isSelectedCallout ? 22 : 16}
                          fill="rgba(232, 185, 49, 0.08)"
                          stroke={isSelectedCallout ? '#E8B931' : 'rgba(243, 241, 236, 0.22)'}
                          strokeWidth={isSelectedCallout ? 1.75 : 1}
                          strokeDasharray="3 3"
                        />
                      )}
                      <text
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
                        opacity={isPickingOnRadar ? 0.65 : 0.95}
                        className="pointer-events-none"
                      >
                        {c.label}
                      </text>
                    </g>
                  );
                })}

                {/* Existing saved clusters on Radar (Lineups mode only) */}
                {editorTab === 'lineups' &&
                  clusters.map((cluster) => {
                  const isSelected = activePinId === cluster.key;
                  const dimmed = isPickingOnRadar && wizardStep === 'pick-throw';
                  return (
                    <g
                      key={cluster.key}
                      opacity={dimmed ? 0.25 : 0.95}
                      onClick={(e) => {
                        if (wizardStep === 'pick-land') {
                          e.stopPropagation();
                          setDraft((p) => ({
                            ...p,
                            landPos: { x: cluster.x, y: cluster.y },
                            landAt: t(cluster.items[0].landAt, lang),
                          }));
                          setWizardStep('pick-throw');
                        } else if (wizardStep === 'idle') {
                          e.stopPropagation();
                          setActivePinId(isSelected ? null : cluster.key);
                        }
                      }}
                      className={
                        wizardStep === 'pick-land' || wizardStep === 'idle'
                          ? 'cursor-pointer'
                          : 'pointer-events-none'
                      }
                    >
                      <g className="radar-pin-interactive">
                        <circle
                          cx={cluster.x}
                          cy={cluster.y}
                          r={isSelected ? 24 : 21.5}
                          fill="#0C0C0B"
                          fillOpacity={0.94}
                          stroke={sideColor}
                          strokeWidth={isSelected ? 2.5 : 1.85}
                        />
                        <svg
                          x={cluster.x - 13}
                          y={cluster.y - 13}
                          width="26"
                          height="26"
                          viewBox="0 0 24 24"
                          className="pointer-events-none"
                        >
                          <NadeSvgContent type={cluster.type} />
                        </svg>
                      </g>
                      {cluster.items.length > 1 && (
                        <g>
                          <circle
                            cx={cluster.x + 17.5}
                            cy={cluster.y - 17.5}
                            r={10}
                            fill={sideColor}
                            stroke="#0C0C0B"
                            strokeWidth={2}
                          />
                          <text
                            x={cluster.x + 17.5}
                            y={cluster.y - 16.5}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="#0C0C0B"
                            fontSize="10.5"
                            fontWeight="700"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {cluster.items.length}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Expanded lines when clicking an existing pin in idle mode */}
                {wizardStep === 'idle' &&
                  activePinId &&
                  clusters
                    .find((c) => c.key === activePinId)
                    ?.items.map((l, idx) => {
                      const seg = buildTrimmedSegment(l.throwPos, l.landPos);
                      return (
                        <g key={`edit-origin-${l.id}`}>
                          {seg && (
                            <line
                              x1={seg.x1}
                              y1={seg.y1}
                              x2={seg.x2}
                              y2={seg.y2}
                              stroke={sideColor}
                              strokeWidth={2.25}
                              strokeDasharray="10 7"
                              strokeLinecap="round"
                              markerEnd="url(#editor-wizard-arrow)"
                              className="pointer-events-none radar-line-enter"
                            />
                          )}
                          <g
                            onClick={(e) => {
                              e.stopPropagation();
                              if (editorRole === 'user') {
                                onPreviewLineup(l);
                                return;
                              }
                              setApprovingSubmissionId(null);
                              setDraft(lineupToDraft(l, lang));
                              setWizardStep('details');
                            }}
                            style={{ animationDelay: `${Math.min(idx * 28, 140)}ms` }}
                            className="radar-origin-enter cursor-pointer"
                          >
                            <circle
                              cx={l.throwPos.x}
                              cy={l.throwPos.y}
                              r={13.5}
                              fill="#0C0C0B"
                              stroke={sideColor}
                              strokeWidth={2.25}
                            />
                            <circle cx={l.throwPos.x} cy={l.throwPos.y} r={4.25} fill={sideColor} />
                          </g>
                        </g>
                      );
                    })}

                {/* Step 3 Wizard Draft Pin + Live Cursor Dashed Trajectory */}
                {wizardStep === 'pick-throw' && (
                  <g className="pointer-events-none">
                    {livePreviewSeg && (
                      <line
                        x1={livePreviewSeg.x1}
                        y1={livePreviewSeg.y1}
                        x2={livePreviewSeg.x2}
                        y2={livePreviewSeg.y2}
                        stroke={sideColor}
                        strokeWidth={2.75}
                        strokeDasharray="10 7"
                        strokeLinecap="round"
                        markerEnd="url(#editor-wizard-arrow)"
                      />
                    )}
                    <circle
                      cx={draft.landPos.x}
                      cy={draft.landPos.y}
                      r={28}
                      fill="none"
                      stroke="#E8B931"
                      strokeWidth={2}
                      className="animate-ping-ring"
                    />
                    <circle
                      cx={draft.landPos.x}
                      cy={draft.landPos.y}
                      r={23}
                      fill="#0C0C0B"
                      stroke="#E8B931"
                      strokeWidth={2.5}
                    />
                    <svg
                      x={draft.landPos.x - 13}
                      y={draft.landPos.y - 13}
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                    >
                      <NadeSvgContent type={draft.type} />
                    </svg>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {statusError && wizardStep !== 'details' && (
            <div className="p-3 rounded-md bg-red-500/12 border border-red-500/35 text-xs text-red-200">
              {statusError}
            </div>
          )}

          {/* Bottom Manager: Submissions / Pending / Users / Callouts / Lineups */}
          {editorRole === 'user' ? (
            <div className="bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
              <div className="px-4 py-3 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F3F1EC]">
                  {t(UI_TEXT.mySubmissionsTitle, lang)}{' '}
                  <span className="font-mono-tech text-[#A6A29A]">({mySubmissions.length})</span>
                </span>
              </div>
              <div className="max-h-[480px] overflow-y-auto overscroll-contain scroller divide-y divide-[#F3F1EC]/[0.07]">
                {mySubmissions.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-xs text-[#A6A29A]">
                      {lang === 'vi'
                        ? 'Bạn chưa gửi Lineup nào. Nhấn "Gửi mới Lineup" ở cột bên trái để đóng góp.'
                        : 'You have not submitted any lineups yet. Click "Submit New Lineup" on the left to contribute.'}
                    </p>
                  </div>
                ) : (
                  mySubmissions.map((sub) => {
                    const statusBadge =
                      sub.status === 'approved'
                        ? {
                            label: t(UI_TEXT.statusApproved, lang),
                            cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                          }
                        : sub.status === 'rejected'
                        ? {
                            label: t(UI_TEXT.statusRejected, lang),
                            cls: 'bg-red-500/15 text-red-300 border-red-500/30',
                          }
                        : {
                            label: t(UI_TEXT.statusPending, lang),
                            cls: 'bg-[#E8B931]/15 text-[#E8B931] border-[#E8B931]/30',
                          };
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F3F1EC]/[0.03] transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <NadeIcon type={sub.lineup.type} className="w-5 h-5 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium text-[#F3F1EC] truncate">
                                {t(sub.lineup.title, lang)}
                              </span>
                              <span
                                className={`text-[10px] font-mono-tech px-2 py-0.5 rounded border ${statusBadge.cls}`}
                              >
                                {statusBadge.label}
                              </span>
                            </div>
                            <div className="text-xs text-[#827E77] truncate mt-0.5">
                              {sub.lineup.mapId.toUpperCase()} • {sub.lineup.side}-Side •{' '}
                              {t(sub.lineup.throwFrom, lang)} → {t(sub.lineup.landAt, lang)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onPreviewLineup(sub.lineup)}
                            title={lang === 'vi' ? 'Xem trước' : 'Preview'}
                            aria-label={lang === 'vi' ? 'Xem trước' : 'Preview'}
                            className="btn-press p-1.5 rounded-sm text-[#A6A29A] hover:text-[#F3F1EC] hover:bg-[#F3F1EC]/[0.06] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          {sub.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={busyActionId === `del-${sub.id}`}
                              onClick={() =>
                                runAsyncAction(`del-${sub.id}`, () => onDeleteLineup(sub.id))
                              }
                              title={lang === 'vi' ? 'Xóa' : 'Delete'}
                              aria-label={lang === 'vi' ? 'Xóa' : 'Delete'}
                              className="btn-press p-1.5 rounded-sm text-[#A6A29A] hover:text-red-400 hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : editorRole === 'admin' && editorTab === 'pending' ? (
            <div className="bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
              <div className="px-4 py-3 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F3F1EC]">
                  {lang === 'vi' ? 'Lineup chờ Admin duyệt' : 'Pending Submissions'}{' '}
                  <span className="font-mono-tech text-[#E8B931]">
                    ({pendingSubmissions.length})
                  </span>
                </span>
              </div>
              <div className="max-h-[540px] overflow-y-auto overscroll-contain scroller divide-y divide-[#F3F1EC]/[0.07]">
                {pendingSubmissions.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-xs text-[#A6A29A]">
                      {lang === 'vi'
                        ? 'Không có Lineup nào đang chờ duyệt.'
                        : 'No lineups waiting for review.'}
                    </p>
                  </div>
                ) : (
                  pendingSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3 hover:bg-[#F3F1EC]/[0.03] transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <NadeIcon type={sub.lineup.type} className="w-5 h-5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-[#F3F1EC] truncate">
                              {t(sub.lineup.title, lang)}
                            </span>
                            <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-[#5BB8F0]/15 text-[#5BB8F0]">
                              @{sub.authorName || 'user'}
                            </span>
                          </div>
                          <div className="text-xs text-[#827E77] truncate mt-0.5">
                            {sub.lineup.mapId.toUpperCase()} • {sub.lineup.side}-Side •{' '}
                            {t(sub.lineup.throwFrom, lang)} → {t(sub.lineup.landAt, lang)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onPreviewLineup(sub.lineup)}
                          title={lang === 'vi' ? 'Xem trước' : 'Preview'}
                          className="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>{lang === 'vi' ? 'Xem' : 'View'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setApprovingSubmissionId(sub.id);
                            setDraft(lineupToDraft(sub.lineup, lang));
                            setWizardStep('details');
                          }}
                          title={lang === 'vi' ? 'Chỉnh trước khi duyệt' : 'Edit & Approve'}
                          className="btn-press p-1.5 rounded-sm text-[#A6A29A] hover:text-[#F3F1EC] hover:bg-[#F3F1EC]/[0.06] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                        {onApproveSubmission && (
                          <button
                            type="button"
                            disabled={busyActionId === `approve-${sub.id}`}
                            onClick={() =>
                              runAsyncAction(`approve-${sub.id}`, () => onApproveSubmission(sub.id))
                            }
                            className="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>{lang === 'vi' ? 'Duyệt' : 'Approve'}</span>
                          </button>
                        )}
                        {onRejectSubmission && (
                          <button
                            type="button"
                            disabled={busyActionId === `reject-${sub.id}`}
                            onClick={() =>
                              runAsyncAction(`reject-${sub.id}`, () => onRejectSubmission(sub.id))
                            }
                            className="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-xs font-semibold bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/35 disabled:opacity-50 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>{lang === 'vi' ? 'Từ chối' : 'Reject'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : editorRole === 'admin' && editorTab === 'users' ? (
            <div className="bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
              <div className="px-4 py-3 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F3F1EC]">
                  {lang === 'vi' ? 'Quản lý tài khoản' : 'Account Management'}{' '}
                  <span className="font-mono-tech text-[#5BB8F0]">({adminUsers.length})</span>
                </span>
              </div>
              <div className="max-h-[540px] overflow-y-auto overscroll-contain scroller divide-y divide-[#F3F1EC]/[0.07]">
                {adminUsers.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-xs text-[#A6A29A]">
                      {lang === 'vi' ? 'Chưa có tài khoản nào.' : 'No accounts found.'}
                    </p>
                  </div>
                ) : (
                  adminUsers.map((acc) => {
                    const isSelf = acc.id === currentUserId;
                    const nextRole: UserRole = acc.role === 'admin' ? 'user' : 'admin';
                    return (
                      <div
                        key={acc.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F3F1EC]/[0.03] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Shield
                            className={`w-4 h-4 shrink-0 ${
                              acc.role === 'admin' ? 'text-[#E5A93C]' : 'text-[#827E77]'
                            }`}
                            strokeWidth={1.75}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium text-[#F3F1EC] truncate">
                                {acc.username}
                              </span>
                              {isSelf && (
                                <span className="text-[10px] font-mono-tech text-[#A6A29A]">
                                  ({lang === 'vi' ? 'bạn' : 'you'})
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-mono-tech uppercase px-1.5 py-0.5 rounded ${
                                  acc.role === 'admin'
                                    ? 'bg-[#E5A93C]/15 text-[#E5A93C]'
                                    : 'bg-[#5BB8F0]/15 text-[#5BB8F0]'
                                }`}
                              >
                                {acc.role === 'admin' ? 'ADMIN' : 'USER'}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono-tech text-[#827E77] mt-0.5">
                              {acc.createdAt.slice(0, 10)}
                            </div>
                          </div>
                        </div>

                        {onChangeUserRole && (
                          <button
                            type="button"
                            disabled={isSelf || busyActionId === `role-${acc.id}`}
                            onClick={() =>
                              runAsyncAction(`role-${acc.id}`, () =>
                                onChangeUserRole(acc.id, nextRole)
                              )
                            }
                            className={`btn-press px-2.5 py-1.5 rounded-sm text-xs font-medium border cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              acc.role === 'admin'
                                ? 'bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border-[#F3F1EC]/[0.12]'
                                : 'bg-[#E8B931]/15 hover:bg-[#E8B931]/25 text-[#E8B931] border-[#E8B931]/35'
                            }`}
                          >
                            {acc.role === 'admin'
                              ? lang === 'vi'
                                ? 'Thu hồi Admin'
                                : 'Demote to User'
                              : lang === 'vi'
                              ? 'Cấp Admin'
                              : 'Promote to Admin'}
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : editorTab === 'callouts' ? (
            <div className="bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
              <div className="px-4 py-3 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F3F1EC]">
                  {lang === 'vi' ? 'Danh sách Callout & Icon T/CT' : 'Callouts & T/CT Spawn Icons'}{' '}
                  <span className="font-mono-tech text-[#A6A29A]">
                    ({activeFloor.callouts.length})
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = activeFloor.callouts.length;
                      updateMapCallouts((list) => [
                        ...list,
                        { label: 'NEW CALLOUT', x: 512, y: 512, size: 'sm' },
                      ]);
                      setSelectedCalloutIdx(nextIdx);
                    }}
                    className="btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-semibold bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>{lang === 'vi' ? 'Thêm Callout' : 'Add Callout'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetDefaultMaps();
                      setSelectedCalloutIdx(null);
                    }}
                    className="btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>{lang === 'vi' ? 'Mặc định Map' : 'Reset Maps'}</span>
                  </button>
                </div>
              </div>

              {selectedCallout && selectedCalloutIdx !== null && (
                <div className="p-4 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-xs font-medium text-[#E8B931]">
                      {lang === 'vi'
                        ? `Đang chỉnh #${selectedCalloutIdx + 1}: ${selectedCallout.label}`
                        : `Editing #${selectedCalloutIdx + 1}: ${selectedCallout.label}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const removeIdx = selectedCalloutIdx;
                        updateMapCallouts((list) => list.filter((_, i) => i !== removeIdx));
                        setSelectedCalloutIdx(null);
                      }}
                      className="btn-press inline-flex items-center gap-1 px-2 py-1 rounded-sm text-xs font-medium text-red-400 hover:bg-red-500/15 border border-red-500/30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{lang === 'vi' ? 'Xóa' : 'Delete'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] text-[#A6A29A] mb-1">
                        {lang === 'vi' ? 'Tên Callout' : 'Label'}
                      </label>
                      <input
                        type="text"
                        value={selectedCallout.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateMapCallouts((list) =>
                            list.map((item, i) =>
                              i === selectedCalloutIdx ? { ...item, label: val } : item
                            )
                          );
                        }}
                        className="w-full bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 text-xs text-[#F3F1EC]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#A6A29A] mb-1">X (0..1024)</label>
                      <input
                        type="number"
                        min={0}
                        max={1024}
                        value={Math.round(selectedCallout.x)}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(1024, Number(e.target.value) || 0));
                          updateMapCallouts((list) =>
                            list.map((item, i) =>
                              i === selectedCalloutIdx ? { ...item, x: val } : item
                            )
                          );
                        }}
                        className="w-full bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 font-mono-tech text-xs text-[#F3F1EC]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#A6A29A] mb-1">Y (0..1024)</label>
                      <input
                        type="number"
                        min={0}
                        max={1024}
                        value={Math.round(selectedCallout.y)}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(1024, Number(e.target.value) || 0));
                          updateMapCallouts((list) =>
                            list.map((item, i) =>
                              i === selectedCalloutIdx ? { ...item, y: val } : item
                            )
                          );
                        }}
                        className="w-full bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 font-mono-tech text-xs text-[#F3F1EC]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#A6A29A] mb-1">
                        {lang === 'vi' ? 'Cỡ chữ' : 'Size'}
                      </label>
                      <select
                        value={selectedCallout.size ?? 'sm'}
                        onChange={(e) => {
                          const val = e.target.value as 'sm' | 'md' | 'lg';
                          updateMapCallouts((list) =>
                            list.map((item, i) =>
                              i === selectedCalloutIdx ? { ...item, size: val } : item
                            )
                          );
                        }}
                        className="w-full bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2 py-1.5 text-xs text-[#F3F1EC]"
                      >
                        <option value="sm">Nhỏ (sm)</option>
                        <option value="md">Vừa (md)</option>
                        <option value="lg">Lớn (lg)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#A6A29A] mb-1">
                        {lang === 'vi' ? 'Loại' : 'Type'}
                      </label>
                      <select
                        value={selectedCallout.tone ?? 'default'}
                        onChange={(e) => {
                          const val = e.target.value as 'default' | 'site' | 't' | 'ct';
                          updateMapCallouts((list) =>
                            list.map((item, i) =>
                              i === selectedCalloutIdx
                                ? { ...item, tone: val === 'default' ? undefined : val }
                                : item
                            )
                          );
                        }}
                        className="w-full bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2 py-1.5 text-xs text-[#F3F1EC]"
                      >
                        <option value="default">Chữ thường</option>
                        <option value="site">Site (Vàng)</option>
                        <option value="t">Icon T-Spawn</option>
                        <option value="ct">Icon CT-Spawn</option>
                      </select>
                    </div>
                  </div>

                  {selectedCallout.tone !== 't' && selectedCallout.tone !== 'ct' && (
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#A6A29A]">
                            <span>{lang === 'vi' ? 'Kéo to chữ' : 'Font Size'}</span>
                            <span className="font-mono-tech text-[#F3F1EC]">
                              {selectedCallout.fontSize ??
                                (selectedCallout.size === 'lg'
                                  ? 20
                                  : selectedCallout.size === 'md'
                                  ? 15
                                  : 12.5)}
                              px
                            </span>
                          </div>
                          <input
                            type="range"
                            min={8}
                            max={44}
                            step={0.5}
                            value={
                              selectedCallout.fontSize ??
                              (selectedCallout.size === 'lg'
                                ? 20
                                : selectedCallout.size === 'md'
                                ? 15
                                : 12.5)
                            }
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              updateMapCallouts((list) =>
                                list.map((item, i) =>
                                  i === selectedCalloutIdx ? { ...item, fontSize: val } : item
                                )
                              );
                            }}
                            className="w-full accent-[#E8B931] cursor-pointer"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#A6A29A]">
                            <span>{lang === 'vi' ? 'Kéo dài chữ (Giãn)' : 'Letter Spacing'}</span>
                            <span className="font-mono-tech text-[#F3F1EC]">
                              {(selectedCallout.letterSpacing ?? 0.03).toFixed(2)}em
                            </span>
                          </div>
                          <input
                            type="range"
                            min={-0.04}
                            max={0.6}
                            step={0.02}
                            value={selectedCallout.letterSpacing ?? 0.03}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              updateMapCallouts((list) =>
                                list.map((item, i) =>
                                  i === selectedCalloutIdx ? { ...item, letterSpacing: val } : item
                                )
                              );
                            }}
                            className="w-full accent-[#E8B931] cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#A6A29A]">
                          {lang === 'vi' ? 'Xoay chữ (Độ):' : 'Text Rotation:'}
                        </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[
                          { label: lang === 'vi' ? 'Ngang 0°' : '0°', deg: 0 },
                          { label: lang === 'vi' ? 'Dọc 90°' : '90°', deg: 90 },
                          { label: lang === 'vi' ? 'Dọc -90°' : '-90°', deg: -90 },
                          { label: '45°', deg: 45 },
                          { label: '-45°', deg: -45 },
                        ].map((preset) => {
                          const activeRot = (selectedCallout.rotate ?? 0) === preset.deg;
                          return (
                            <button
                              key={preset.deg}
                              type="button"
                              onClick={() => {
                                updateMapCallouts((list) =>
                                  list.map((item, i) =>
                                    i === selectedCalloutIdx
                                      ? {
                                          ...item,
                                          rotate: preset.deg === 0 ? undefined : preset.deg,
                                        }
                                      : item
                                  )
                                );
                              }}
                              className={`btn-press px-2 py-1 rounded-sm text-[11px] font-mono-tech border cursor-pointer ${
                                activeRot
                                  ? 'bg-[#E8B931] text-[#0C0C0B] border-[#E8B931] font-semibold'
                                  : 'bg-[#141413] text-[#A6A29A] hover:text-[#F3F1EC] border-[#F3F1EC]/[0.10]'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}

                        <input
                          type="number"
                          min={-180}
                          max={180}
                          value={selectedCallout.rotate ?? 0}
                          onChange={(e) => {
                            const val = Math.max(-180, Math.min(180, Number(e.target.value) || 0));
                            updateMapCallouts((list) =>
                              list.map((item, i) =>
                                i === selectedCalloutIdx
                                  ? { ...item, rotate: val === 0 ? undefined : val }
                                  : item
                              )
                            );
                          }}
                          className="w-16 bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2 py-1 font-mono-tech text-[11px] text-[#F3F1EC]"
                        />
                      </div>
                    </div>
                    </div>
                  )}
                </div>
              )}

              <div className="max-h-[420px] overflow-y-auto overscroll-contain scroller divide-y divide-[#F3F1EC]/[0.07]">
                {activeFloor.callouts.map((c, idx) => {
                  const active = selectedCalloutIdx === idx;
                  const isSpawn = c.tone === 't' || c.tone === 'ct';
                  return (
                    <button
                      key={`list-callout-${idx}`}
                      type="button"
                      onClick={() => setSelectedCalloutIdx(idx)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                        active ? 'bg-[#E8B931]/[0.10]' : 'hover:bg-[#F3F1EC]/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isSpawn ? (
                          <img
                            src={c.tone === 'ct' ? '/icons/ct_logo.svg' : '/icons/t_logo.svg'}
                            alt=""
                            className="w-4 h-4 object-contain shrink-0"
                          />
                        ) : (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: c.tone === 'site' ? '#E8B931' : '#F3F1EC',
                            }}
                          />
                        )}
                        <span
                          className={`text-xs font-medium truncate ${
                            active ? 'text-[#E8B931]' : 'text-[#F3F1EC]'
                          }`}
                        >
                          {c.label}
                        </span>
                      </div>

                      <span className="font-mono-tech text-[11px] text-[#A6A29A] shrink-0">
                        {Math.round(c.x)}, {Math.round(c.y)}
                        {c.rotate ? ` · ${c.rotate}°` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-[#141413] border border-[#F3F1EC]/[0.08] rounded-md overflow-hidden">
            <div className="px-4 py-3 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F3F1EC]">
                {lang === 'vi' ? 'Vết ném đã lưu' : 'Saved Lineups'}{' '}
                <span className="font-mono-tech text-[#A6A29A]">({mapSideLineups.length})</span>
              </span>
              <span className="text-xs font-medium" style={{ color: sideColor }}>
                {currentMap.name} • {draft.side}-Side • {NADE_LABELS[viewType][lang]}
              </span>
            </div>

            <div className="max-h-[540px] overflow-y-auto overscroll-contain scroller divide-y divide-[#F3F1EC]/[0.07]">
              {mapSideLineups.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-xs text-[#A6A29A]">
                    {lang === 'vi'
                      ? 'Chưa có vết ném nào. Nhấn "Tạo mới Lineup" ở cột bên trái để bắt đầu.'
                      : 'No lineups yet. Click "Create New Lineup" in the left panel to begin.'}
                  </p>
                </div>
              ) : (
                mapSideLineups.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F3F1EC]/[0.03] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setApprovingSubmissionId(null);
                        setDraft(lineupToDraft(item, lang));
                        setWizardStep('details');
                      }}
                      className="flex items-center gap-3 flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <NadeIcon type={item.type} className="w-5 h-5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#F3F1EC] truncate">
                          {t(item.title, lang)}
                        </div>
                        <div className="text-xs text-[#827E77] truncate mt-0.5">
                          {t(item.throwFrom, lang)} → {t(item.landAt, lang)}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setApprovingSubmissionId(null);
                          setDraft(lineupToDraft(item, lang));
                          setWizardStep('details');
                        }}
                        title={lang === 'vi' ? 'Sửa' : 'Edit'}
                        aria-label={lang === 'vi' ? 'Sửa' : 'Edit'}
                        className="btn-press p-1.5 rounded-sm text-[#A6A29A] hover:text-[#F3F1EC] hover:bg-[#F3F1EC]/[0.06] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        disabled={busyActionId === `del-${item.id}`}
                        onClick={() =>
                          runAsyncAction(`del-${item.id}`, () => onDeleteLineup(item.id))
                        }
                        title={lang === 'vi' ? 'Xóa' : 'Delete'}
                        aria-label={lang === 'vi' ? 'Xóa' : 'Delete'}
                        className="btn-press p-1.5 rounded-sm text-[#A6A29A] hover:text-red-400 hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* JSON Export / Import Footer */}
            <div className="px-4 py-2.5 bg-[#10100F] border-t border-[#F3F1EC]/[0.08] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
              >
                {copiedJson ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.75} />
                ) : (
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
                <span>{copiedJson ? (lang === 'vi' ? 'Đã chép' : 'Copied') : 'Copy JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{lang === 'vi' ? 'Tải JSON' : 'Export'}</span>
              </button>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{lang === 'vi' ? 'Nhập JSON' : 'Import'}</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />

              <div className="ml-auto flex items-center gap-2 flex-wrap">
                {onClearAllLineups &&
                  lineups.length > 0 &&
                  (confirmClearAll ? (
                    <>
                      <button
                        type="button"
                        disabled={busyActionId === 'clear-all'}
                        onClick={() => {
                          runAsyncAction('clear-all', async () => {
                            await onClearAllLineups();
                            setConfirmClearAll(false);
                            onClearEditing();
                            setApprovingSubmissionId(null);
                            setWizardStep('idle');
                            setActivePinId(null);
                          });
                        }}
                        className="btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-semibold bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>
                          {busyActionId === 'clear-all'
                            ? lang === 'vi'
                              ? 'Đang xóa...'
                              : 'Clearing...'
                            : lang === 'vi'
                            ? 'Xác nhận xóa hết?'
                            : 'Confirm clear all?'}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={busyActionId === 'clear-all'}
                        onClick={() => setConfirmClearAll(false)}
                        className="btn-press px-2 py-1 rounded-sm text-xs text-[#A6A29A] hover:text-[#F3F1EC] cursor-pointer"
                      >
                        {lang === 'vi' ? 'Hủy' : 'Cancel'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium text-red-300/90 hover:text-red-200 hover:bg-red-500/10 cursor-pointer"
                      title={lang === 'vi' ? 'Xóa toàn bộ lineup công khai' : 'Clear all approved lineups'}
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{lang === 'vi' ? 'Xóa hết' : 'Clear All'}</span>
                    </button>
                  ))}

                <button
                  type="button"
                  disabled={busyActionId === 'reset-lineups'}
                  onClick={() => {
                    runAsyncAction('reset-lineups', async () => {
                      await onResetDefaults();
                      setConfirmClearAll(false);
                      onClearEditing();
                      setApprovingSubmissionId(null);
                      setWizardStep('idle');
                      setActivePinId(null);
                    });
                  }}
                  className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium text-[#A6A29A] hover:text-[#F3F1EC] disabled:opacity-50 cursor-pointer"
                  title={lang === 'vi' ? 'Khôi phục mặc định' : 'Reset defaults'}
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{lang === 'vi' ? 'Mặc định' : 'Reset'}</span>
                </button>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* WIZARD STEP 1 POPUP */}
      {wizardStep === 'pick-utility' && (
        <div
          className="modal-backdrop-enter fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onClick={() => setWizardStep('idle')}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-panel-enter w-full max-w-md bg-[#141413] border border-[#F3F1EC]/[0.12] rounded-md overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 bg-[#10100F] border-b border-[#F3F1EC]/[0.08] flex items-center justify-between">
              <div>
                <div className="font-mono-tech text-xs text-[#E8B931]">
                  {lang === 'vi' ? 'Bước 1 / 4' : 'Step 1 / 4'}
                </div>
                <h3 className="font-display font-semibold text-lg text-[#F3F1EC] mt-0.5">
                  {lang === 'vi' ? 'Chọn phe và loại Utility' : 'Select Side & Utility'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWizardStep('idle')}
                aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
                className="btn-press p-1.5 rounded-md bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <div className="relative grid grid-cols-2 p-0.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08]">
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-sm border transition-[transform,background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    draft.side === 'CT'
                      ? 'translate-x-full bg-[#58A6D8]/[0.12] border-[#58A6D8]/55'
                      : 'translate-x-0 bg-[#E8B931]/[0.12] border-[#E8B931]/55'
                  }`}
                />
                {(['T', 'CT'] as Side[]).map((s) => {
                  const active = draft.side === s;
                  const sColor = s === 'CT' ? '#58A6D8' : '#E8B931';
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, side: s }))}
                      className="relative z-10 btn-press flex items-center justify-center gap-2 py-2.5 rounded-sm text-sm font-semibold cursor-pointer"
                      style={{ color: active ? sColor : '#A6A29A' }}
                    >
                      <img
                        src={s === 'CT' ? '/icons/ct_logo.svg' : '/icons/t_logo.svg'}
                        alt={s}
                        className="w-5 h-5 object-contain"
                      />
                      <span>{s}-Side</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {NADE_TYPES.map((nt) => (
                  <button
                    key={nt}
                    type="button"
                    onClick={() => {
                      setDraft((p) => ({ ...p, type: nt }));
                      setWizardStep('pick-land');
                    }}
                    className="btn-tactile group flex flex-col items-center justify-center gap-2.5 p-4 rounded-md bg-[#10100F] hover:bg-[#1D1C1A] border border-[#F3F1EC]/[0.08] hover:border-[#E8B931]/65 cursor-pointer"
                  >
                    <NadeIcon
                      type={nt}
                      className="w-8 h-8 group-hover:scale-110 transition-transform duration-150"
                    />
                    <span className="font-display font-medium text-sm text-[#F3F1EC]">
                      {NADE_LABELS[nt][lang]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WIZARD STEP 4 POPUP */}
      {wizardStep === 'details' && (
        <div
          className="modal-backdrop-enter fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs"
          onClick={() => {
            onClearEditing();
            setWizardStep('idle');
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="modal-panel-enter w-full max-w-2xl max-h-[92vh] overflow-y-auto overscroll-contain scroller bg-[#141413] border border-[#F3F1EC]/[0.12] rounded-md shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 px-5 py-4 bg-[#141413]/95 backdrop-blur-sm border-b border-[#F3F1EC]/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <NadeIcon type={draft.type} className="w-6 h-6 shrink-0" />
                <div>
                  <div className="font-mono-tech text-xs text-[#E8B931]">
                    {draft.id
                      ? lang === 'vi'
                        ? 'Chỉnh sửa vết ném'
                        : 'Edit Lineup'
                      : lang === 'vi'
                      ? 'Bước 4 / 4 • Hướng dẫn chi tiết'
                      : 'Step 4 / 4 • Guide Details'}
                  </div>
                  <h3 className="font-display font-semibold text-base sm:text-lg text-[#F3F1EC]">
                    {currentMap.name} • {draft.side}-Side • {NADE_LABELS[draft.type][lang]}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClearEditing();
                  setWizardStep('idle');
                }}
                aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
                className="p-1.5 rounded-md bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Re-pick strip */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setWizardStep('pick-land')}
                  className="flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-[#10100F] hover:bg-[#1D1C1A] border border-[#F3F1EC]/[0.08] text-xs font-medium text-[#A6A29A] hover:text-[#F3F1EC] cursor-pointer transition-colors"
                >
                  <Crosshair className="w-3.5 h-3.5 text-[#E8B931]" strokeWidth={1.75} />
                  <span>{lang === 'vi' ? 'Đổi điểm rơi' : 'Re-pick Land'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWizardStep('pick-throw')}
                  className="flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-[#10100F] hover:bg-[#1D1C1A] border border-[#F3F1EC]/[0.08] text-xs font-medium text-[#A6A29A] hover:text-[#F3F1EC] cursor-pointer transition-colors"
                >
                  <Crosshair
                    className="w-3.5 h-3.5"
                    strokeWidth={1.75}
                    style={{ color: sideColor }}
                  />
                  <span>{lang === 'vi' ? 'Đổi chỗ đứng' : 'Re-pick Throw'}</span>
                </button>
              </div>

              {statusError && (
                <div className="p-3 rounded-md bg-red-500/12 border border-red-500/35 text-xs text-red-200">
                  {statusError}
                </div>
              )}

              {/* Title & Callout Names */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#A6A29A] mb-1.5">
                    {lang === 'vi' ? 'Tên vết ném (Tiêu đề)' : 'Lineup Title'}
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                    placeholder={
                      lang === 'vi'
                        ? 'VD: Smoke Window từ Thùng Rác T Spawn'
                        : 'e.g. Window Smoke from T Spawn'
                    }
                    className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#A6A29A] mb-1.5">
                      {lang === 'vi' ? 'Chỗ đứng ném' : 'Throw From'}
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.throwFrom}
                      onChange={(e) => setDraft((p) => ({ ...p, throwFrom: e.target.value }))}
                      placeholder={
                        lang === 'vi' ? 'VD: Thùng rác T Spawn' : 'e.g. T Spawn Trash Can'
                      }
                      className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#A6A29A] mb-1.5">
                      {lang === 'vi' ? 'Điểm rơi' : 'Lands At'}
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.landAt}
                      onChange={(e) => setDraft((p) => ({ ...p, landAt: e.target.value }))}
                      placeholder={lang === 'vi' ? 'VD: Window (Snipers Nest)' : 'e.g. Mid Window'}
                      className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                    />
                  </div>
                </div>
              </div>

              {/* Selectable Technique & Difficulty */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#A6A29A]">
                    {lang === 'vi' ? 'Cách ném' : 'Throw Technique'}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TECHNIQUES.map((tech) => {
                      const active = draft.technique === tech;
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, technique: tech }))}
                          aria-pressed={active}
                          className={`px-2.5 py-2 rounded-md border text-xs font-medium text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E8B931]/[0.12] border-[#E8B931]/70 text-[#F3F1EC]'
                              : 'bg-[#10100F] border-[#F3F1EC]/[0.08] text-[#A6A29A] hover:border-[#F3F1EC]/[0.20]'
                          }`}
                        >
                          {t(TECHNIQUE_LABELS[tech], lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#A6A29A]">
                    {lang === 'vi' ? 'Độ khó' : 'Difficulty'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DIFFICULTIES.map((diff) => {
                      const active = draft.difficulty === diff;
                      const diffMeta = DIFFICULTY_LABELS[diff];
                      return (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, difficulty: diff }))}
                          aria-pressed={active}
                          className={`px-2.5 py-2 rounded-md border text-xs font-medium text-center transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F3F1EC]/[0.05]'
                              : 'bg-[#10100F] border-[#F3F1EC]/[0.08] text-[#A6A29A] hover:text-[#F3F1EC]'
                          }`}
                          style={
                            active
                              ? { color: diffMeta.color, borderColor: diffMeta.color }
                              : undefined
                          }
                        >
                          {diffMeta[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Demo Video */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A6A29A]">
                    <Video className="w-3.5 h-3.5 text-[#E8B931]" strokeWidth={1.75} />
                    <span>
                      {lang === 'vi'
                        ? 'Video mẫu (Chọn từ máy hoặc Link)'
                        : 'Demo Video (Local File or URL)'}
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    {parsedVideo && (
                      <span
                        className={`text-xs font-mono-tech px-2 py-0.5 rounded-sm ${
                          parsedVideo.kind === 'unsupported'
                            ? 'bg-red-500/15 text-red-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {parsedVideo.kind === 'unsupported'
                          ? lang === 'vi'
                            ? 'Link chưa hỗ trợ'
                            : 'Unsupported URL'
                          : `${parsedVideo.provider} OK`}
                      </span>
                    )}

                    <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#E8B931]" strokeWidth={1.75} />
                      <span>{lang === 'vi' ? 'Tải video từ máy' : 'Upload Video'}</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleUploadVideoFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {draft.videoUrl.startsWith('idb://') ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-md bg-[#10100F] border border-emerald-500/35 text-xs text-emerald-300">
                    <span className="flex items-center gap-2">
                      <Video className="w-4 h-4" strokeWidth={1.75} />
                      <span>
                        {lang === 'vi'
                          ? 'Đã đính kèm video từ máy (bấm Xem trước để phát)'
                          : 'Local video attached (click Preview to play)'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, videoUrl: '' }))}
                      className="p-1 rounded-sm text-[#A6A29A] hover:text-red-400 cursor-pointer"
                      title={lang === 'vi' ? 'Xóa video' : 'Remove video'}
                    >
                      <X className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                ) : (
                  <input
                    type="url"
                    value={draft.videoUrl}
                    onChange={(e) => setDraft((p) => ({ ...p, videoUrl: e.target.value }))}
                    placeholder="https://www.youtube.com/watch?v=... hoặc https://.../demo.mp4"
                    className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 font-mono-tech text-base sm:text-xs text-[#F3F1EC] placeholder:text-[#827E77]"
                  />
                )}
              </div>

              {/* Aim summary + Steps */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#A6A29A] mb-1.5">
                    {lang === 'vi' ? 'Tóm tắt cách ngắm' : 'Quick Aim Summary'}
                  </label>
                  <input
                    type="text"
                    value={draft.aimGuide}
                    onChange={(e) => setDraft((p) => ({ ...p, aimGuide: e.target.value }))}
                    placeholder={
                      lang === 'vi'
                        ? 'VD: Ngắm mép dưới khung cửa sổ rồi W + Jumpthrow'
                        : 'e.g. Aim bottom-right window frame'
                    }
                    className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#A6A29A]">
                      {lang === 'vi'
                        ? 'Hướng dẫn từng bước (kèm ảnh cho từng bước)'
                        : 'Step-by-step Instructions (with per-step screenshots)'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, steps: [...p.steps, createEmptyStep()] }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#E8B931] border border-[#F3F1EC]/[0.10] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{lang === 'vi' ? 'Thêm bước' : 'Add Step'}</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {draft.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08] space-y-2.5"
                      >
                        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                          <span className="w-6 h-6 rounded-sm bg-[#F3F1EC]/[0.06] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] font-mono-tech text-xs font-semibold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>

                          <input
                            type="text"
                            value={step.text}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraft((p) => ({
                                ...p,
                                steps: p.steps.map((s, i) => (i === idx ? { ...s, text: val } : s)),
                              }));
                            }}
                            placeholder={lang === 'vi' ? `Bước ${idx + 1}...` : `Step ${idx + 1}...`}
                            className="flex-1 min-w-[160px] bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-1.5 text-base sm:text-sm text-[#F3F1EC] placeholder:text-[#827E77]"
                          />

                          <div className="flex items-center gap-1.5 shrink-0">
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer">
                              <ImagePlus className="w-3.5 h-3.5 text-[#E8B931]" strokeWidth={1.75} />
                              <span>{lang === 'vi' ? '+ Ảnh' : '+ Image'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => handleUploadStepImages(idx, e)}
                                className="hidden"
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  steps: p.steps.map((s, i) =>
                                    i === idx ? { ...s, showUrlInput: !s.showUrlInput } : s
                                  ),
                                }))
                              }
                              title={lang === 'vi' ? 'Dán link ảnh cho bước này' : 'Paste image URL'}
                              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium border cursor-pointer ${
                                step.showUrlInput
                                  ? 'bg-[#E8B931]/[0.12] text-[#E8B931] border-[#E8B931]/50'
                                  : 'bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border-[#F3F1EC]/[0.10]'
                              }`}
                            >
                              <LinkIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>Link</span>
                            </button>

                            {draft.steps.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    steps: p.steps.filter((_, i) => i !== idx),
                                  }))
                                }
                                title={lang === 'vi' ? 'Xóa bước' : 'Remove step'}
                                aria-label={lang === 'vi' ? 'Xóa bước' : 'Remove step'}
                                className="p-1.5 rounded-sm text-[#A6A29A] hover:text-red-400 cursor-pointer"
                              >
                                <X className="w-4 h-4" strokeWidth={1.75} />
                              </button>
                            )}
                          </div>
                        </div>

                        {step.showUrlInput && (
                          <div className="pl-8 flex gap-2">
                            <input
                              type="url"
                              value={step.urlInput}
                              onChange={(e) => {
                                const val = e.target.value;
                                setDraft((p) => ({
                                  ...p,
                                  steps: p.steps.map((s, i) =>
                                    i === idx ? { ...s, urlInput: val } : s
                                  ),
                                }));
                              }}
                              placeholder={
                                lang === 'vi'
                                  ? `Dán link ảnh cho Bước ${idx + 1} (https://...)`
                                  : `Paste image URL for Step ${idx + 1}...`
                              }
                              className="flex-1 bg-[#141413] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-1.5 text-base sm:text-xs text-[#F3F1EC] placeholder:text-[#827E77]"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddStepImageUrl(idx)}
                              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#E8B931] hover:bg-[#F2C84B] text-[#0C0C0B] cursor-pointer"
                            >
                              {lang === 'vi' ? 'Thêm' : 'Add'}
                            </button>
                          </div>
                        )}

                        {step.images.length > 0 && (
                          <div className="pl-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {step.images.map((img, imgIdx) => (
                              <div
                                key={imgIdx}
                                className="rounded-md overflow-hidden border border-[#F3F1EC]/[0.10] bg-[#141413]"
                              >
                                <div className="relative aspect-video bg-black">
                                  <img
                                    src={img.url}
                                    alt={img.caption || `Step ${idx + 1} - ${imgIdx + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDraft((p) => ({
                                        ...p,
                                        steps: p.steps.map((s, i) =>
                                          i === idx
                                            ? {
                                                ...s,
                                                images: s.images.filter((_, k) => k !== imgIdx),
                                              }
                                            : s
                                        ),
                                      }))
                                    }
                                    className="absolute top-1.5 right-1.5 p-1 rounded-sm bg-black/75 text-white hover:text-red-400 cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={img.caption ?? ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setDraft((p) => ({
                                      ...p,
                                      steps: p.steps.map((s, i) =>
                                        i === idx
                                          ? {
                                              ...s,
                                              images: s.images.map((item, k) =>
                                                k === imgIdx ? { ...item, caption: val } : item
                                              ),
                                            }
                                          : s
                                      ),
                                    }));
                                  }}
                                  placeholder={
                                    lang === 'vi'
                                      ? 'Chú thích ảnh (tùy chọn)...'
                                      : 'Image caption (optional)...'
                                  }
                                  className="w-full bg-[#141413] border-t border-[#F3F1EC]/[0.08] px-2.5 py-1.5 text-base sm:text-xs text-[#F3F1EC] placeholder:text-[#827E77]"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Special Multi-Spawn / Insta Section */}
              <div className="p-3.5 rounded-md bg-[#10100F] border border-[#E8B931]/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#E8B931]" strokeWidth={1.75} />
                    <div>
                      <div className="text-xs font-semibold text-[#F3F1EC]">
                        {lang === 'vi'
                          ? 'Vị trí ném đặc biệt (Insta / Nhiều vị trí Spawn)'
                          : 'Special Insta Throw (Multi-Spawn Positions)'}
                      </div>
                      <div className="text-[11px] text-[#827E77]">
                        {lang === 'vi'
                          ? 'Ấn vào pin trên Radar sẽ mở ra các vị trí Spawn khác nhau trong vùng đó'
                          : 'Clicking the pin on Radar expands multiple sub-spawn positions'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        isInsta: !p.isInsta,
                        instaSpawns:
                          !p.isInsta && p.instaSpawns.length === 0
                            ? [
                                createEmptyInstaSpawn(0, p.throwPos),
                                createEmptyInstaSpawn(1, p.throwPos),
                              ]
                            : p.instaSpawns,
                      }))
                    }
                    className={`btn-press px-3 py-1.5 rounded-sm text-xs font-semibold border cursor-pointer ${
                      draft.isInsta
                        ? 'bg-[#E8B931] text-[#0C0C0B] border-[#E8B931]'
                        : 'bg-[#1D1C1A] text-[#A6A29A] hover:text-[#F3F1EC] border-[#F3F1EC]/[0.10]'
                    }`}
                  >
                    {draft.isInsta
                      ? lang === 'vi'
                        ? 'Đang bật Insta'
                        : 'Insta Enabled'
                      : lang === 'vi'
                      ? 'Bật Insta'
                      : 'Enable Insta'}
                  </button>
                </div>

                {draft.isInsta && (
                  <div className="space-y-3 pt-2 border-t border-[#F3F1EC]/[0.08]">
                    {draft.instaSpawns.map((sp, sIdx) => (
                      <div
                        key={sp.id}
                        className="p-3 rounded-md bg-[#141413] border border-[#F3F1EC]/[0.08] space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-tech text-xs font-semibold text-[#E8B931]">
                            #{sIdx + 1} · {Math.round(sp.pos.x)}, {Math.round(sp.pos.y)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setPickingInstaIdx(sIdx);
                                setWizardStep('pick-insta-spawn');
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-sm text-[11px] font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#E8B931] border border-[#E8B931]/40 cursor-pointer"
                            >
                              <Crosshair className="w-3 h-3" strokeWidth={1.75} />
                              <span>
                                {lang === 'vi' ? 'Chấm trên Radar' : 'Pick on Radar'}
                              </span>
                            </button>
                            {draft.instaSpawns.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    instaSpawns: p.instaSpawns.filter((_, i) => i !== sIdx),
                                  }))
                                }
                                className="p-1 rounded-sm text-[#A6A29A] hover:text-red-400 cursor-pointer"
                                title={lang === 'vi' ? 'Xóa Spawn' : 'Remove Spawn'}
                              >
                                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={sp.label}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraft((p) => ({
                                ...p,
                                instaSpawns: p.instaSpawns.map((item, i) =>
                                  i === sIdx ? { ...item, label: val } : item
                                ),
                              }));
                            }}
                            placeholder={
                              lang === 'vi' ? 'Tên vị trí (VD: Spawn 1 - Trái)' : 'Spawn label...'
                            }
                            className="bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 text-xs text-[#F3F1EC]"
                          />
                          <select
                            value={sp.technique}
                            onChange={(e) => {
                              const val = e.target.value as ThrowTechnique;
                              setDraft((p) => ({
                                ...p,
                                instaSpawns: p.instaSpawns.map((item, i) =>
                                  i === sIdx ? { ...item, technique: val } : item
                                ),
                              }));
                            }}
                            className="bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 text-xs text-[#F3F1EC]"
                          >
                            {TECHNIQUES.map((tech) => (
                              <option key={tech} value={tech}>
                                {t(TECHNIQUE_LABELS[tech], lang)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <input
                          type="text"
                          value={sp.aimGuide}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((p) => ({
                              ...p,
                              instaSpawns: p.instaSpawns.map((item, i) =>
                                i === sIdx ? { ...item, aimGuide: val } : item
                              ),
                            }));
                          }}
                          placeholder={
                            lang === 'vi' ? 'Cách ngắm riêng cho Spawn này...' : 'Aim guide...'
                          }
                          className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 text-xs text-[#F3F1EC]"
                        />

                        <textarea
                          rows={2}
                          value={sp.stepsText}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((p) => ({
                              ...p,
                              instaSpawns: p.instaSpawns.map((item, i) =>
                                i === sIdx ? { ...item, stepsText: val } : item
                              ),
                            }));
                          }}
                          placeholder={
                            lang === 'vi'
                              ? 'Các bước (mỗi dòng 1 bước)...'
                              : 'Steps (one per line)...'
                          }
                          className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 text-xs text-[#F3F1EC]"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="url"
                            value={sp.videoUrl}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraft((p) => ({
                                ...p,
                                instaSpawns: p.instaSpawns.map((item, i) =>
                                  i === sIdx ? { ...item, videoUrl: val } : item
                                ),
                              }));
                            }}
                            placeholder={
                              lang === 'vi' ? 'Link video riêng (tùy chọn)' : 'Video URL (optional)'
                            }
                            className="bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 font-mono-tech text-xs text-[#F3F1EC]"
                          />
                          <input
                            type="text"
                            value={sp.setpos}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraft((p) => ({
                                ...p,
                                instaSpawns: p.instaSpawns.map((item, i) =>
                                  i === sIdx ? { ...item, setpos: val } : item
                                ),
                              }));
                            }}
                            placeholder="setpos ..."
                            className="bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-sm px-2.5 py-1.5 font-mono-tech text-xs text-emerald-300"
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          instaSpawns: [
                            ...p.instaSpawns,
                            createEmptyInstaSpawn(p.instaSpawns.length, p.throwPos),
                          ],
                        }))
                      }
                      className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#E8B931] border border-[#E8B931]/40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>
                        {lang === 'vi' ? 'Thêm vị trí Spawn' : 'Add Spawn Position'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Console Setpos */}
              <div>
                <label className="block text-xs font-medium text-[#A6A29A] mb-1.5">
                  {lang === 'vi'
                    ? 'Lệnh Console luyện tập (tùy chọn)'
                    : 'Practice setpos Command (optional)'}
                </label>
                <input
                  type="text"
                  value={draft.setpos}
                  onChange={(e) => setDraft((p) => ({ ...p, setpos: e.target.value }))}
                  placeholder="setpos 1420.0 -1450.0 -168.0; setang -26.5 -172.0 0.0"
                  className="w-full bg-[#10100F] border border-[#F3F1EC]/[0.10] focus:border-[#E8B931] rounded-md px-3 py-2 font-mono-tech text-base sm:text-xs text-emerald-300 placeholder:text-[#827E77]"
                />
              </div>

              {/* Bottom Modal Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F3F1EC]/[0.08]">
                <button
                  type="button"
                  onClick={() => onPreviewLineup(buildFinalLineup())}
                  className="btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-[#A6A29A]" strokeWidth={1.75} />
                  <span>{lang === 'vi' ? 'Xem trước' : 'Preview'}</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-tactile inline-flex items-center gap-1.5 px-5 py-2 rounded-md text-xs font-semibold bg-[#E8B931] hover:bg-[#F2C84B] disabled:opacity-60 text-[#0C0C0B] cursor-pointer"
                >
                  {editorRole === 'user' ? (
                    <Send className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Save className="w-4 h-4" strokeWidth={1.75} />
                  )}
                  <span>
                    {submitting
                      ? lang === 'vi'
                        ? 'Đang gửi...'
                        : 'Saving...'
                      : approvingSubmissionId
                      ? lang === 'vi'
                        ? 'Duyệt & Lưu lên Web'
                        : 'Approve & Publish'
                      : editorRole === 'user'
                      ? t(UI_TEXT.submitForReview, lang)
                      : draft.id
                      ? lang === 'vi'
                        ? 'Cập nhật Lineup'
                        : 'Update Lineup'
                      : lang === 'vi'
                      ? 'Lưu Lineup'
                      : 'Save Lineup'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
