import type { NadeType } from '../types/cs2';

interface NadeIconProps {
  type: NadeType;
  className?: string;
}

const ICON_MAP: Record<NadeType, string> = {
  smoke: '/icons/nade-smoke.png',
  molly: '/icons/nade-molly.png',
  flash: '/icons/nade-flash.png',
  he: '/icons/nade-he.png',
};

/**
 * Renders an ultra-simple flat minimalist PNG utility icon inside a 24x24 SVG viewBox.
 */
export function NadeSvgContent({ type }: { type: NadeType }) {
  return (
    <image
      href={ICON_MAP[type]}
      x="2"
      y="2"
      width="20"
      height="20"
      preserveAspectRatio="xMidYMid meet"
    />
  );
}

/**
 * HTML UI icon for Smoke, Molotov, Flashbang, and HE Grenade using custom minimalist PNG assets.
 */
export function NadeIcon({ type, className = 'w-5 h-5' }: NadeIconProps) {
  return (
    <img
      src={ICON_MAP[type]}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
}

/**
 * Brand logo inspired by Ijichi Nijika's head top & floating dorito hair tuft.
 */
export function BrandLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <img
      src="/icons/logo-nijika.png"
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
}
