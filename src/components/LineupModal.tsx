import { useEffect, useState } from 'react';
import { Check, Copy, Info, MapPin, Pencil, Share2, Star, Terminal, Video, X, Zap, ZoomIn } from 'lucide-react';
import type { Lang, Lineup } from '../types/cs2';
import { DIFFICULTY_LABELS, NADE_LABELS, TECHNIQUE_LABELS, UI_TEXT, t } from '../data/i18n';
import { parseVideoSource } from '../utils/media';
import { loadLocalVideoUrl } from '../utils/videoStore';
import { NadeIcon } from './NadeIcon';

interface LineupModalProps {
  lineup: Lineup;
  lang: Lang;
  initialSpawnId?: string | null;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onClose: () => void;
  onEdit?: (lineup: Lineup) => void;
}

export function LineupModal({
  lineup,
  lang,
  initialSpawnId,
  isFavorite = false,
  onToggleFavorite,
  onClose,
  onEdit,
}: LineupModalProps) {
  const instaSpawns = lineup.isInsta && lineup.instaSpawns?.length ? lineup.instaSpawns : null;
  const [selectedSpawnId, setSelectedSpawnId] = useState<string | null>(
    () => initialSpawnId ?? instaSpawns?.[0]?.id ?? null
  );
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [resolvedLocalVideoUrl, setResolvedLocalVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSpawnId(initialSpawnId ?? instaSpawns?.[0]?.id ?? null);
  }, [lineup.id, initialSpawnId]);

  const activeSpawn = instaSpawns
    ? instaSpawns.find((s) => s.id === selectedSpawnId) ?? instaSpawns[0]
    : null;

  const effectiveTechnique = activeSpawn?.technique ?? lineup.technique;
  const effectiveVideoUrl = activeSpawn ? activeSpawn.videoUrl : lineup.videoUrl;
  const effectiveAimGuide = activeSpawn ? activeSpawn.aimGuide : lineup.aimGuide;
  const effectiveSteps = activeSpawn ? activeSpawn.steps : lineup.steps;
  const effectiveStepImages = activeSpawn ? activeSpawn.stepImages : lineup.stepImages;
  const effectiveSetpos = activeSpawn ? activeSpawn.setpos : lineup.setpos;

  const nadeMeta = NADE_LABELS[lineup.type];
  const diffMeta = DIFFICULTY_LABELS[lineup.difficulty];
  const techLabel = t(TECHNIQUE_LABELS[effectiveTechnique], lang);
  const sideLogo = lineup.side === 'CT' ? '/icons/ct_logo.svg' : '/icons/t_logo.svg';
  const parsedVideo = effectiveVideoUrl ? parseVideoSource(effectiveVideoUrl) : null;
  const guideImages = lineup.guideImages ?? [];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxUrl) {
          setLightboxUrl(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxUrl, onClose]);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setResolvedLocalVideoUrl(null);

    if (parsedVideo?.kind === 'local-idb') {
      loadLocalVideoUrl(parsedVideo.src).then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setResolvedLocalVideoUrl(url);
      });
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [effectiveVideoUrl]);

  const handleCopy = async () => {
    if (!effectiveSetpos) return;
    try {
      await navigator.clipboard.writeText(effectiveSetpos);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/${lineup.mapId}?lineup=${encodeURIComponent(lineup.id)}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <>
      <div
        role="presentation"
        className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          className="modal-panel-enter relative w-full max-w-2xl max-h-[92vh] overflow-y-auto overscroll-contain scroller bg-[#141413] border border-[#F3F1EC]/[0.12] rounded-md shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sticky Header */}
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-5 py-4 bg-[#141413]/95 backdrop-blur-sm border-b border-[#F3F1EC]/[0.08]">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-xs font-medium border"
                  style={{
                    color: nadeMeta.color,
                    backgroundColor: nadeMeta.bg,
                    borderColor: nadeMeta.border,
                  }}
                >
                  <NadeIcon type={lineup.type} className="w-4 h-4" />
                  <span>{nadeMeta[lang]}</span>
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-xs font-medium border ${
                    lineup.side === 'T'
                      ? 'bg-[#E8B931]/[0.12] text-[#E8B931] border-[#E8B931]/40'
                      : 'bg-[#58A6D8]/[0.12] text-[#58A6D8] border-[#58A6D8]/40'
                  }`}
                >
                  <img src={sideLogo} alt={lineup.side} className="w-3.5 h-3.5 object-contain" />
                  <span>{lineup.side}-Side</span>
                </span>

                <span className="px-2.5 py-0.5 rounded-sm text-xs font-medium bg-[#F3F1EC]/[0.04] text-[#A6A29A] border border-[#F3F1EC]/[0.08]">
                  {techLabel}
                </span>

                <span
                  className="px-2.5 py-0.5 rounded-sm text-xs font-medium bg-[#F3F1EC]/[0.04] border border-[#F3F1EC]/[0.08]"
                  style={{ color: diffMeta.color }}
                >
                  {diffMeta[lang]}
                </span>
              </div>

              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F3F1EC] leading-snug">
                {t(lineup.title, lang)}
              </h2>

              {instaSpawns && (
                <div className="pt-1 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#E8B931] mr-1">
                    <Zap className="w-3 h-3" strokeWidth={2} />
                    <span>{t(UI_TEXT.instaChooseSpawn, lang)}:</span>
                  </span>
                  {instaSpawns.map((sp, idx) => {
                    const active = activeSpawn?.id === sp.id;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setSelectedSpawnId(sp.id)}
                        className={`btn-press px-2.5 py-1 rounded-sm text-xs font-medium border cursor-pointer ${
                          active
                            ? 'bg-[#E8B931] text-[#0C0C0B] border-[#E8B931] font-semibold'
                            : 'bg-[#10100F] text-[#A6A29A] hover:text-[#F3F1EC] border-[#F3F1EC]/[0.10]'
                        }`}
                      >
                        <span className="font-mono-tech mr-1">#{idx + 1}</span>
                        {t(sp.label, lang)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-pressed={isFavorite}
                  title={isFavorite ? t(UI_TEXT.favoriteSaved, lang) : t(UI_TEXT.favoriteAdd, lang)}
                  className={`btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                    isFavorite
                      ? 'bg-[#E8B931]/15 text-[#E8B931] border-[#E8B931]/55'
                      : 'bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border-[#F3F1EC]/[0.10]'
                  }`}
                >
                  <Star
                    className="w-3.5 h-3.5"
                    strokeWidth={1.75}
                    fill={isFavorite ? 'currentColor' : 'none'}
                  />
                  <span className="hidden sm:inline">
                    {isFavorite ? t(UI_TEXT.favoriteSaved, lang) : t(UI_TEXT.favoriteAdd, lang)}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                title={copiedLink ? t(UI_TEXT.linkCopied, lang) : t(UI_TEXT.copyLink, lang)}
                className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] text-xs font-medium cursor-pointer"
              >
                {copiedLink ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.75} />
                ) : (
                  <Share2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
                <span className="hidden sm:inline">
                  {copiedLink ? t(UI_TEXT.linkCopied, lang) : t(UI_TEXT.copyLink, lang)}
                </span>
              </button>

              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(lineup)}
                  className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] text-xs font-medium cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#A6A29A]" strokeWidth={1.75} />
                  <span>{t(UI_TEXT.editThisLineup, lang)}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label={t(UI_TEXT.close, lang)}
                className="btn-press p-1.5 rounded-md bg-[#1D1C1A] hover:bg-[#262522] text-[#A6A29A] hover:text-[#F3F1EC] border border-[#F3F1EC]/[0.10] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 space-y-5">
            {/* Throw & Land summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-3.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08]">
                <MapPin
                  className="w-4 h-4 mt-0.5 shrink-0"
                  strokeWidth={1.75}
                  style={{ color: lineup.side === 'CT' ? '#58A6D8' : '#E8B931' }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#827E77]">
                    {t(UI_TEXT.throwFrom, lang)}
                  </div>
                  <div className="text-sm font-medium text-[#F3F1EC] mt-0.5">
                    {t(lineup.throwFrom, lang)}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08]">
                <NadeIcon type={lineup.type} className="w-5 h-5 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#827E77]">
                    {t(UI_TEXT.landAt, lang)}
                  </div>
                  <div className="text-sm font-medium text-[#F3F1EC] mt-0.5">
                    {t(lineup.landAt, lang)}
                  </div>
                </div>
              </div>
            </div>

            {/* Video Demo Section */}
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[#A6A29A]">
                {t(UI_TEXT.aimPoint, lang)}
              </div>

              <div className="w-full aspect-video rounded-md overflow-hidden border border-[#F3F1EC]/[0.08] bg-[#090908]">
                {parsedVideo?.kind === 'iframe' ? (
                  <iframe
                    src={parsedVideo.src}
                    title={t(lineup.title, lang)}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : parsedVideo?.kind === 'video' ? (
                  <video
                    src={parsedVideo.src}
                    controls
                    playsInline
                    className="w-full h-full object-contain bg-black"
                  />
                ) : parsedVideo?.kind === 'local-idb' && resolvedLocalVideoUrl ? (
                  <video
                    src={resolvedLocalVideoUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 p-4 text-center">
                    <div className="w-10 h-10 rounded-full bg-[#141413] border border-[#F3F1EC]/[0.08] flex items-center justify-center text-[#A6A29A]">
                      <Video className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <p className="text-xs text-[#A6A29A]">
                      {t(UI_TEXT.emptyVideoTitle, lang)}
                    </p>
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(lineup)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#E8B931] border border-[#E8B931]/40 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{t(UI_TEXT.addVideoInEdit, lang)}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {t(effectiveAimGuide, lang).trim() && (
                <p className="text-sm text-[#A6A29A] leading-relaxed max-w-[65ch]">
                  {t(effectiveAimGuide, lang)}
                </p>
              )}
            </div>

            {/* Steps */}
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[#A6A29A]">
                {t(UI_TEXT.stepsTitle, lang)}
              </div>
              <ol className="space-y-2">
                {effectiveSteps[lang].map((step, i) => {
                  const imgs = effectiveStepImages?.[i] ?? [];
                  return (
                    <li
                      key={i}
                      className="p-3.5 rounded-md bg-[#10100F] border border-[#F3F1EC]/[0.08] space-y-2.5"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-sm bg-[#F3F1EC]/[0.06] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] font-mono-tech text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-sm text-[#F3F1EC] leading-relaxed">{step}</span>
                      </div>

                      {imgs.length > 0 && (
                        <div
                          className={`pl-9 grid gap-2.5 ${
                            imgs.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                          }`}
                        >
                          {imgs.map((img, imgIdx) => (
                            <button
                              key={imgIdx}
                              type="button"
                              onClick={() => setLightboxUrl(img.url)}
                              className="group relative text-left rounded-md overflow-hidden border border-[#F3F1EC]/[0.08] bg-[#141413] hover:border-[#E8B931]/50 transition-colors cursor-pointer"
                            >
                              <div className="relative aspect-video bg-black overflow-hidden">
                                <img
                                  src={img.url}
                                  alt={img.caption || `Step ${i + 1} - ${imgIdx + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                                />
                                <span className="absolute top-2 right-2 p-1.5 rounded-sm bg-black/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                  <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </span>
                              </div>
                              {img.caption && (
                                <div className="px-3 py-1.5 text-xs text-[#A6A29A] border-t border-[#F3F1EC]/[0.08]">
                                  {img.caption}
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Guide Screenshots below Steps */}
            {guideImages.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[#A6A29A]">
                  {t(UI_TEXT.guideImagesTitle, lang)}
                </div>
                <div
                  className={`grid gap-3 ${
                    guideImages.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {guideImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLightboxUrl(img.url)}
                      className="group relative text-left rounded-md overflow-hidden border border-[#F3F1EC]/[0.08] bg-[#10100F] hover:border-[#E8B931]/50 transition-colors cursor-pointer"
                    >
                      <div className="relative aspect-video bg-black overflow-hidden">
                        <img
                          src={img.url}
                          alt={img.caption || `Guide ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                        <span className="absolute top-2 right-2 p-1.5 rounded-sm bg-black/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </span>
                      </div>
                      {img.caption && (
                        <div className="px-3 py-2 text-xs text-[#A6A29A] border-t border-[#F3F1EC]/[0.08]">
                          {img.caption}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-tick Jumpthrow tip */}
            {(effectiveTechnique === 'jumpthrow' || effectiveTechnique === 'w_jumpthrow') && (
              <div className="flex items-start gap-2.5 p-3 rounded-md bg-[#E8B931]/[0.08] border border-[#E8B931]/30 text-xs text-[#F3E5B1]">
                <Info className="w-4 h-4 text-[#E8B931] shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{t(UI_TEXT.subtickTip, lang)}</span>
              </div>
            )}

            {/* Practice Console Command */}
            {effectiveSetpos && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A6A29A]">
                    <Terminal className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>{t(UI_TEXT.practiceCmd, lang)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#1D1C1A] hover:bg-[#262522] text-[#F3F1EC] border border-[#F3F1EC]/[0.10] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.75} />
                        <span className="text-emerald-300">{t(UI_TEXT.copied, lang)}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{t(UI_TEXT.copyCmd, lang)}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 rounded-md bg-[#090908] border border-[#F3F1EC]/[0.08] font-mono-tech text-xs text-emerald-300 overflow-x-auto">
                  {effectiveSetpos}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Lightbox */}
      {lightboxUrl && (
        <div
          role="presentation"
          className="modal-backdrop-enter fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label={t(UI_TEXT.close, lang)}
            className="btn-press absolute top-4 right-4 p-2 rounded-md bg-[#1D1C1A] text-[#F3F1EC] border border-[#F3F1EC]/[0.14] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
          <img
            src={lightboxUrl}
            alt="Zoomed guide"
            className="modal-panel-enter max-w-full max-h-[90vh] rounded-md border border-[#F3F1EC]/[0.14] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
