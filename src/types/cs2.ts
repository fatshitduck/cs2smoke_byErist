export type MapId =
  | 'dust2'
  | 'mirage'
  | 'inferno'
  | 'ancient'
  | 'anubis'
  | 'nuke'
  | 'vertigo'
  | 'train';

export type FloorId = 'upper' | 'lower';

export type NadeType = 'smoke' | 'molly' | 'flash' | 'he';

export type Side = 'T' | 'CT';

export type SideFilter = Side | 'ALL';

export type ThrowTechnique =
  | 'standing'
  | 'jumpthrow'
  | 'w_jumpthrow'
  | 'run_throw'
  | 'crouch_throw'
  | 'right_click';

export type Difficulty = 'easy' | 'medium' | 'pro';

export type Lang = 'vi' | 'en';

export interface BilingualText {
  vi: string;
  en: string;
}

export interface Point2D {
  /** Pixel coordinate 0..1024 on the official CS2 radar image */
  x: number;
  /** Pixel coordinate 0..1024 on the official CS2 radar image */
  y: number;
}

export interface CrosshairPreviewConfig {
  skyTop: string;
  skyBottom: string;
  wallColor: string;
  accentColor: string;
  shape: 'antenna' | 'corner' | 'window' | 'roof' | 'lamp' | 'arch' | 'beam';
  aimX: number;
  aimY: number;
  landmarkLabel: BilingualText;
}

export interface GuideImage {
  url: string;
  caption?: string;
}

export interface InstaSpawnVariant {
  id: string;
  label: BilingualText;
  pos: Point2D;
  technique: ThrowTechnique;
  aimGuide: BilingualText;
  steps: {
    vi: string[];
    en: string[];
  };
  setpos?: string;
  videoUrl?: string;
  stepImages?: GuideImage[][];
}

export interface Lineup {
  id: string;
  mapId: MapId;
  floorId: FloorId;
  type: NadeType;
  side: Side;
  technique: ThrowTechnique;
  difficulty: Difficulty;
  title: BilingualText;
  throwFrom: BilingualText;
  landAt: BilingualText;
  aimGuide: BilingualText;
  steps: {
    vi: string[];
    en: string[];
  };
  throwPos: Point2D;
  landPos: Point2D;
  setpos?: string;
  tags: string[];
  videoUrl?: string;
  stepImages?: GuideImage[][];
  guideImages?: GuideImage[];
  crosshairPreview?: CrosshairPreviewConfig;
  isInsta?: boolean;
  instaSpawns?: InstaSpawnVariant[];
}

export interface RadarCallout {
  label: string;
  x: number;
  y: number;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'site' | 't' | 'ct';
  rotate?: number;
  fontSize?: number;
  letterSpacing?: number;
}

export interface MapFloor {
  id: FloorId;
  label: BilingualText;
  shortLabel: string;
  radarImage: string;
  callouts: RadarCallout[];
}

export interface Cs2MapInfo {
  id: MapId;
  code: string;
  name: string;
  tagline: BilingualText;
  accent: string;
  coverImage: string;
  iconImage: string;
  floors: MapFloor[];
}

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
}

export interface AdminUserSummary extends AuthUser {
  createdAt: string;
}

export type LineupStatus = 'approved' | 'pending' | 'rejected';

export interface LineupSubmission {
  id: string;
  status: LineupStatus;
  authorName?: string;
  createdAt: string;
  lineup: Lineup;
}
