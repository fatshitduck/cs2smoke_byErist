import type { Difficulty, Lang, NadeType, ThrowTechnique } from '../types/cs2';

export const UI_TEXT = {
  brandSub: {
    vi: 'CS2 Utility Radar',
    en: 'CS2 Utility Radar',
  },
  selectMapHeading: {
    vi: 'Chọn Bản Đồ Chiến Thuật',
    en: 'Select Tactical Map',
  },
  selectMapSub: {
    vi: 'Nhấn vào bản đồ để mở Radar chính thức CS2 kèm Callout và các góc ném Smoke, Molly, Flash, HE.',
    en: 'Select a map to open the official CS2 radar with callouts and Smoke, Molly, Flash & HE lineups.',
  },
  openRadar: {
    vi: 'Mở Radar',
    en: 'Open Radar',
  },
  upcomingMapsNote: {
    vi: 'Đầy đủ 8 bản đồ CS2 gồm cả Radar 2 tầng (Nuke, Vertigo, Train)',
    en: 'All 8 CS2 tactical maps including 2-level radars (Nuke, Vertigo, Train)',
  },
  favoritesFilter: {
    vi: 'Yêu thích',
    en: 'Favorites',
  },
  favoriteAdd: {
    vi: 'Lưu yêu thích',
    en: 'Favorite',
  },
  favoriteSaved: {
    vi: 'Đã yêu thích',
    en: 'Favorited',
  },
  copyLink: {
    vi: 'Chép link',
    en: 'Copy Link',
  },
  linkCopied: {
    vi: 'Đã chép link!',
    en: 'Link copied!',
  },
  themeToggle: {
    vi: 'Đổi giao diện Sáng / Tối',
    en: 'Toggle Light / Dark theme',
  },
  backToMaps: {
    vi: 'Chọn Map',
    en: 'All Maps',
  },
  switchMap: {
    vi: 'Đổi Map',
    en: 'Maps',
  },
  drawerTitle: {
    vi: 'Chọn bản đồ',
    en: 'Select Map',
  },
  drawerSubtitle: {
    vi: 'Chuyển nhanh sang Radar hoặc Edit của bản đồ khác',
    en: 'Switch directly to another CS2 map workspace',
  },
  activeMapBadge: {
    vi: 'Đang xem',
    en: 'Active',
  },
  viewAllMaps: {
    vi: 'Màn hình chọn Map chính',
    en: 'Full Map Selector',
  },
  searchPlaceholder: {
    vi: 'Tìm callout (VD: Window, CT, Coffins...)',
    en: 'Search callout (e.g. Window, CT, Coffins...)',
  },
  sideLabel: {
    vi: 'Phe (Side)',
    en: 'Side',
  },
  allSides: {
    vi: 'Tất cả',
    en: 'All',
  },
  utilityLabel: {
    vi: 'Tùy chọn Utility',
    en: 'Utility Filter',
  },
  allTypes: {
    vi: 'Tất cả',
    en: 'All',
  },
  techniqueLabel: {
    vi: 'Kiểu ném',
    en: 'Throw Type',
  },
  allTechniques: {
    vi: 'Mọi kiểu ném',
    en: 'All Throws',
  },
  radarLayersLabel: {
    vi: 'Lớp hiển thị Radar',
    en: 'Radar Layers',
  },
  toggleCallouts: {
    vi: 'Hiển thị Callout',
    en: 'Show Callouts',
  },
  toggleThrowOrigins: {
    vi: 'Hiện điểm đứng ném',
    en: 'Show Throw Spots',
  },
  floorLabel: {
    vi: 'Tầng bản đồ',
    en: 'Map Floor',
  },
  singleFloorHint: {
    vi: 'Map 1 tầng (các map 2 tầng sẽ mở nút chuyển Tầng 1 / Tầng 2 tại đây)',
    en: 'Single-floor map (multi-floor maps unlock Tầng 1 / Tầng 2 switching here)',
  },
  resetSpot: {
    vi: 'Bỏ chọn điểm',
    en: 'Clear Spot',
  },
  lineupsCount: {
    vi: 'lineups phù hợp',
    en: 'matching lineups',
  },
  emptyTitle: {
    vi: 'Không tìm thấy lineup nào',
    en: 'No lineups found',
  },
  emptyDesc: {
    vi: 'Thử bỏ bớt bộ lọc hoặc chọn điểm rơi khác trên bản đồ Radar.',
    en: 'Try clearing filters or selecting another landing spot on the radar.',
  },
  clearFilters: {
    vi: 'Đặt lại bộ lọc',
    en: 'Reset Filters',
  },
  throwFrom: {
    vi: 'Vị trí đứng',
    en: 'Throw From',
  },
  landAt: {
    vi: 'Điểm rơi',
    en: 'Lands At',
  },
  aimPoint: {
    vi: 'Video mẫu',
    en: 'Demo Video',
  },
  emptyVideoTitle: {
    vi: 'Chưa có video mẫu cho góc ném này',
    en: 'No demo video added yet',
  },
  addVideoInEdit: {
    vi: 'Thêm video trong tab Edit',
    en: 'Add video in Edit tab',
  },
  stepsTitle: {
    vi: 'Hướng dẫn từng bước',
    en: 'Step-by-step Execution',
  },
  guideImagesTitle: {
    vi: 'Hình ảnh hướng dẫn',
    en: 'Guide Screenshots',
  },
  editTab: {
    vi: 'Edit',
    en: 'Edit',
  },
  radarTab: {
    vi: 'Radar',
    en: 'Radar',
  },
  editThisLineup: {
    vi: 'Sửa',
    en: 'Edit',
  },
  practiceCmd: {
    vi: 'Lệnh luyện tập (CS2 Console)',
    en: 'Practice Command (CS2 Console)',
  },
  copyCmd: {
    vi: 'Sao chép lệnh',
    en: 'Copy Command',
  },
  copied: {
    vi: 'Đã chép!',
    en: 'Copied!',
  },
  subtickTip: {
    vi: 'Mẹo CS2 Sub-tick: Jumpthrow chuẩn khi nghe tiếng nhân vật nhảy (hoặc dùng bind jumpthrow).',
    en: 'CS2 Sub-tick tip: Release throw right at the jump audio cue for 100% consistency.',
  },
  radarHint: {
    vi: 'Click icon bom để xem các chỗ đứng ném • Click lại icon để thu gọn • Click chỗ đứng để xem hướng dẫn',
    en: 'Click nade icon to show throw spots • Click icon again to collapse • Click throw spot for guide',
  },
  close: {
    vi: 'Đóng',
    en: 'Close',
  },
  instaBadge: {
    vi: 'Insta / Nhiều vị trí Spawn',
    en: 'Insta / Multi-Spawn',
  },
  instaChooseSpawn: {
    vi: 'Chọn vị trí Spawn',
    en: 'Select Spawn Position',
  },
  signIn: {
    vi: 'Đăng nhập',
    en: 'Sign in',
  },
  signUp: {
    vi: 'Tạo tài khoản',
    en: 'Create account',
  },
  signOut: {
    vi: 'Đăng xuất',
    en: 'Sign out',
  },
  submitTab: {
    vi: 'Đóng góp',
    en: 'Submit',
  },
  adminTab: {
    vi: 'Admin',
    en: 'Admin',
  },
  pendingTab: {
    vi: 'Chờ duyệt',
    en: 'Pending',
  },
  usersTab: {
    vi: 'Tài khoản',
    en: 'Accounts',
  },
  mySubmissionsTitle: {
    vi: 'Lineup bạn đã gửi',
    en: 'Your Submitted Lineups',
  },
  submitForReview: {
    vi: 'Gửi duyệt Lineup',
    en: 'Submit Lineup',
  },
  statusPending: {
    vi: 'Chờ duyệt',
    en: 'Pending',
  },
  statusApproved: {
    vi: 'Đã duyệt',
    en: 'Approved',
  },
  statusRejected: {
    vi: 'Từ chối',
    en: 'Rejected',
  },
};

export const NADE_LABELS: Record<
  NadeType,
  { vi: string; en: string; color: string; bg: string; border: string }
> = {
  smoke: {
    vi: 'Smoke',
    en: 'Smoke',
    color: 'light-dark(#334155, #E4E4E0)',
    bg: 'light-dark(rgba(51, 65, 85, 0.08), rgba(228, 228, 224, 0.10))',
    border: 'light-dark(rgba(51, 65, 85, 0.24), rgba(228, 228, 224, 0.26))',
  },
  molly: {
    vi: 'Molly',
    en: 'Molly',
    color: 'light-dark(#B91C1C, #E84A4A)',
    bg: 'rgba(232, 74, 74, 0.12)',
    border: 'rgba(232, 74, 74, 0.34)',
  },
  flash: {
    vi: 'Flash',
    en: 'Flash',
    color: 'light-dark(#A16207, #F4D462)',
    bg: 'rgba(244, 212, 98, 0.14)',
    border: 'rgba(244, 212, 98, 0.38)',
  },
  he: {
    vi: 'HE',
    en: 'HE',
    color: 'light-dark(#C2410C, #ED8C38)',
    bg: 'rgba(237, 140, 56, 0.12)',
    border: 'rgba(237, 140, 56, 0.34)',
  },
};

export const TECHNIQUE_LABELS: Record<ThrowTechnique, { vi: string; en: string }> = {
  standing: { vi: 'Đứng ném (Chuột trái)', en: 'Standing (Left Click)' },
  jumpthrow: { vi: 'Jumpthrow', en: 'Jumpthrow' },
  w_jumpthrow: { vi: 'W + Jumpthrow', en: 'W + Jumpthrow' },
  run_throw: { vi: 'Chạy + Ném', en: 'Run + Throw' },
  crouch_throw: { vi: 'Ngồi + Ném', en: 'Crouch + Throw' },
  right_click: { vi: 'Chuột phải / Nhẹ', en: 'Right Click' },
};

export const DIFFICULTY_LABELS: Record<Difficulty, { vi: string; en: string; color: string }> = {
  easy: { vi: 'Dễ', en: 'Easy', color: 'light-dark(#15803D, #58D68D)' },
  medium: { vi: 'Trung bình', en: 'Medium', color: 'light-dark(#A16207, #E8B931)' },
  pro: { vi: 'Khó / Pro', en: 'Pro', color: 'light-dark(#B91C1C, #E84A4A)' },
};

export function t(obj: { vi: string; en: string }, lang: Lang): string {
  return obj[lang];
}
