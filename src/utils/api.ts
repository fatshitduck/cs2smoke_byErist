import type {
  AdminUserSummary,
  AuthUser,
  Cs2MapInfo,
  Lineup,
  LineupStatus,
  LineupSubmission,
  UserRole,
} from '../types/cs2';

export interface BootstrapPayload {
  backendMode: 'd1';
  user: AuthUser | null;
  maps: Cs2MapInfo[];
  lineups: Lineup[];
  mySubmissions: LineupSubmission[];
  pendingSubmissions: LineupSubmission[];
  adminUsers: AdminUserSummary[];
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchBootstrap(): Promise<BootstrapPayload | null> {
  try {
    const res = await fetch('/api/bootstrap', { credentials: 'same-origin' });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) {
      return null;
    }
    const payload = (await res.json()) as Partial<BootstrapPayload>;
    if (payload.backendMode !== 'd1') return null;
    return payload as BootstrapPayload;
  } catch {
    return null;
  }
}

export async function apiLogin(username: string, password: string): Promise<AuthUser> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await parseJsonOrThrow<{ user: AuthUser }>(res);
  return data.user;
}

export async function apiRegister(username: string, password: string): Promise<AuthUser> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await parseJsonOrThrow<{ user: AuthUser }>(res);
  return data.user;
}

export async function apiLogout(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
  });
}

export async function apiClaimAdmin(setupKey: string): Promise<AuthUser> {
  const res = await fetch('/api/auth/claim-admin', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ setupKey }),
  });
  const data = await parseJsonOrThrow<{ user: AuthUser }>(res);
  return data.user;
}

export async function apiSaveLineup(
  lineup: Lineup
): Promise<{ status: LineupStatus; lineup: Lineup }> {
  const res = await fetch('/api/lineups', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lineup }),
  });
  return parseJsonOrThrow<{ status: LineupStatus; lineup: Lineup }>(res);
}

export async function apiDeleteLineup(id: string): Promise<void> {
  const res = await fetch(`/api/lineups/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function apiApproveSubmission(id: string, lineup?: Lineup): Promise<Lineup> {
  const res = await fetch(`/api/admin/submissions/${encodeURIComponent(id)}/approve`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lineup ? { lineup } : {}),
  });
  const data = await parseJsonOrThrow<{ ok: boolean; lineup: Lineup }>(res);
  return data.lineup;
}

export async function apiRejectSubmission(id: string): Promise<void> {
  const res = await fetch(`/api/admin/submissions/${encodeURIComponent(id)}/reject`, {
    method: 'POST',
    credentials: 'same-origin',
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function apiSaveMaps(maps: Cs2MapInfo[]): Promise<void> {
  const res = await fetch('/api/maps', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ maps }),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function apiImportLineups(lineups: Lineup[]): Promise<void> {
  const res = await fetch('/api/admin/import-lineups', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lineups }),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function apiResetDefaults(target: 'maps' | 'lineups'): Promise<void> {
  const res = await fetch('/api/admin/reset-defaults', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ target }),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function apiClearAllLineups(): Promise<void> {
  const res = await fetch('/api/admin/clear-lineups', {
    method: 'POST',
    credentials: 'same-origin',
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function apiSetUserRole(userId: string, role: UserRole): Promise<void> {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}
