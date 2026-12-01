import { CS2_MAPS } from '../src/data/maps';
import { DEFAULT_LINEUPS } from '../src/data/lineups';
import type {
  AdminUserSummary,
  AuthUser,
  Cs2MapInfo,
  Lineup,
  LineupStatus,
  LineupSubmission,
  UserRole,
} from '../src/types/cs2';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_SETUP_KEY?: string;
}

const SESSION_COOKIE_NAME = 'cs2smoke_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_PENDING_PER_USER = 15;
const PBKDF2_ITERATIONS = 100_000;
const encoder = new TextEncoder();

interface SessionUserRow {
  id: string;
  username: string;
  role: UserRole;
  expires_at: number;
}

interface LineupRow {
  id: string;
  status: LineupStatus;
  author_id: string | null;
  author_name: string | null;
  data_json: string;
  created_at: string;
  updated_at: string;
}

function jsonResponse(payload: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : '';
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
  return bytesToHex(digest);
}

async function constantTimeEqualText(a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const ba = new Uint8Array(da);
  const bb = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < ba.length; i++) {
    diff |= ba[i] ^ bb[i];
  }
  return diff === 0;
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derived = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      keyMaterial,
      256
    )
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(derived)}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number.parseInt(parts[1], 10);
  if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 200_000) return false;

  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (salt.length !== 16 || expected.length !== 32) return false;

  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derived = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, keyMaterial, 256)
  );

  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= derived[i] ^ expected[i];
  }
  return diff === 0;
}

function parseCookies(headerValue: string | null): Record<string, string> {
  if (!headerValue) return {};
  const result: Record<string, string> = {};
  for (const part of headerValue.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

function buildSessionCookie(request: Request, rawToken: string, maxAgeSeconds: number): string {
  const isHttps = new URL(request.url).protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secureFlag}`;
}

async function readJsonBody<T>(request: Request): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  const lenHeader = Number(request.headers.get('content-length') ?? 0);
  if (lenHeader > MAX_JSON_BYTES) {
    return { ok: false, response: jsonResponse({ error: 'Payload exceeds 2MB limit.' }, 413) };
  }
  const raw = await request.text();
  if (raw.length > MAX_JSON_BYTES) {
    return { ok: false, response: jsonResponse({ error: 'Payload exceeds 2MB limit.' }, 413) };
  }
  try {
    return { ok: true, data: JSON.parse(raw) as T };
  } catch {
    return { ok: false, response: jsonResponse({ error: 'Invalid JSON body.' }, 400) };
  }
}

async function ensureSeeded(db: D1Database): Promise<void> {
  const { results: cfgRows } = await db
    .prepare(`SELECT id FROM maps_config WHERE id IN ('default', 'lineups_seeded')`)
    .all<{ id: string }>();

  const hasMaps = cfgRows.some((r) => r.id === 'default');
  const hasLineupsSeeded = cfgRows.some((r) => r.id === 'lineups_seeded');
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  if (!hasMaps) {
    await db
      .prepare('INSERT OR IGNORE INTO maps_config (id, data_json, updated_at) VALUES (?, ?, ?)')
      .bind('default', JSON.stringify(CS2_MAPS), nowIso)
      .run();
  }

  if (!hasLineupsSeeded) {
    if (!hasMaps) {
      const countRow = await db.prepare('SELECT COUNT(*) AS cnt FROM lineups').first<{ cnt: number }>();
      if ((countRow?.cnt ?? 0) === 0 && DEFAULT_LINEUPS.length > 0) {
        const stmt = db.prepare(
          `INSERT OR IGNORE INTO lineups
            (id, map_id, side, type, status, author_id, author_name, data_json, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'approved', NULL, 'Official', ?, ?, ?)`
        );
        const statements: D1PreparedStatement[] = DEFAULT_LINEUPS.map((item, idx) => {
          const ts = new Date(nowMs - idx * 1000).toISOString();
          return stmt.bind(item.id, item.mapId, item.side, item.type, JSON.stringify(item), ts, ts);
        });
        for (let i = 0; i < statements.length; i += 40) {
          await db.batch(statements.slice(i, i + 40));
        }
      }
    }

    await db
      .prepare('INSERT OR IGNORE INTO maps_config (id, data_json, updated_at) VALUES (?, ?, ?)')
      .bind('lineups_seeded', 'true', nowIso)
      .run();
  }
}

async function getSessionUser(request: Request, db: D1Database): Promise<{ user: AuthUser; tokenHash: string } | null> {
  const cookies = parseCookies(request.headers.get('cookie'));
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken || rawToken.length < 16) return null;

  const tokenHash = await sha256Hex(rawToken);
  const row = await db
    .prepare(
      `SELECT u.id, u.username, u.role, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .bind(tokenHash)
    .first<SessionUserRow>();

  if (!row) return null;
  if (row.expires_at < Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
    return null;
  }

  return {
    user: { id: row.id, username: row.username, role: row.role },
    tokenHash,
  };
}

async function createSession(db: D1Database, userId: string): Promise<string> {
  const rawBytes = crypto.getRandomValues(new Uint8Array(32));
  const rawToken = bytesToHex(rawBytes);
  const tokenHash = await sha256Hex(rawToken);
  const now = Date.now();
  const expiresAt = now + SESSION_MAX_AGE_SECONDS * 1000;

  await db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now).run();
  await db
    .prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(tokenHash, userId, expiresAt, new Date(now).toISOString())
    .run();

  return rawToken;
}

function rowToSubmission(row: LineupRow): LineupSubmission | null {
  try {
    const parsed = JSON.parse(row.data_json) as Lineup;
    return {
      id: row.id,
      status: row.status,
      authorName: row.author_name ?? undefined,
      createdAt: row.created_at,
      lineup: parsed,
    };
  } catch {
    return null;
  }
}

function isValidLineupPayload(val: unknown): val is Lineup {
  if (!val || typeof val !== 'object') return false;
  const item = val as Record<string, unknown>;
  return (
    typeof item.mapId === 'string' &&
    typeof item.type === 'string' &&
    typeof item.side === 'string' &&
    Boolean(item.throwPos && typeof item.throwPos === 'object') &&
    Boolean(item.landPos && typeof item.landPos === 'object') &&
    Boolean(item.title && typeof item.title === 'object')
  );
}

function validateUsername(raw: unknown): { ok: true; username: string; lower: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') return { ok: false, error: 'Username is required.' };
  const username = raw.trim();
  if (username.length < 3 || username.length > 24) {
    return { ok: false, error: 'Tên tài khoản phải từ 3–24 ký tự.' };
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
    return { ok: false, error: 'Tên tài khoản chỉ gồm chữ, số và ký tự _ . -' };
  }
  return { ok: true, username, lower: username.toLowerCase() };
}

function validatePassword(raw: unknown): { ok: true; password: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') return { ok: false, error: 'Password is required.' };
  if (raw.length < 6 || raw.length > 128) {
    return { ok: false, error: 'Mật khẩu phải từ 6 ký tự trở lên.' };
  }
  return { ok: true, password: raw };
}

async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  await ensureSeeded(env.DB);
  const session = await getSessionUser(request, env.DB);
  const user = session?.user ?? null;

  // GET /api/bootstrap
  if (path === '/api/bootstrap' && method === 'GET') {
    const mapRow = await env.DB.prepare('SELECT data_json FROM maps_config WHERE id = ?')
      .bind('default')
      .first<{ data_json: string }>();
    let maps: Cs2MapInfo[] = mapRow ? (JSON.parse(mapRow.data_json) as Cs2MapInfo[]) : CS2_MAPS;
    if (mapRow) {
      const existingIds = new Set(maps.map((m) => m.id));
      const missingMaps = CS2_MAPS.filter((m) => !existingIds.has(m.id));
      if (missingMaps.length > 0) {
        maps = [...maps, ...missingMaps];
        await env.DB.prepare(
          `UPDATE maps_config SET data_json = ?, updated_at = ? WHERE id = 'default'`
        )
          .bind(JSON.stringify(maps), new Date().toISOString())
          .run();
      }
    }

    const approvedRows = await env.DB.prepare(
      `SELECT id, status, author_id, author_name, data_json, created_at, updated_at
       FROM lineups
       WHERE status = 'approved'
       ORDER BY updated_at DESC`
    ).all<LineupRow>();

    const lineups: Lineup[] = [];
    for (const r of approvedRows.results) {
      try {
        lineups.push(JSON.parse(r.data_json) as Lineup);
      } catch {
        // Ignore malformed row
      }
    }

    let mySubmissions: LineupSubmission[] = [];
    if (user) {
      const myRows = await env.DB.prepare(
        `SELECT id, status, author_id, author_name, data_json, created_at, updated_at
         FROM lineups
         WHERE author_id = ?
         ORDER BY updated_at DESC`
      )
        .bind(user.id)
        .all<LineupRow>();
      mySubmissions = myRows.results
        .map(rowToSubmission)
        .filter((item): item is LineupSubmission => item !== null);
    }

    let pendingSubmissions: LineupSubmission[] = [];
    let adminUsers: AdminUserSummary[] = [];
    if (user?.role === 'admin') {
      const pendingRows = await env.DB.prepare(
        `SELECT id, status, author_id, author_name, data_json, created_at, updated_at
         FROM lineups
         WHERE status = 'pending'
         ORDER BY created_at DESC`
      ).all<LineupRow>();
      pendingSubmissions = pendingRows.results
        .map(rowToSubmission)
        .filter((item): item is LineupSubmission => item !== null);

      const userRows = await env.DB.prepare(
        `SELECT id, username, role, created_at
         FROM users
         ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, created_at DESC`
      ).all<{ id: string; username: string; role: UserRole; created_at: string }>();
      adminUsers = userRows.results.map((u) => ({
        id: u.id,
        username: u.username,
        role: u.role,
        createdAt: u.created_at,
      }));
    }

    return jsonResponse({
      backendMode: 'd1',
      user,
      maps,
      lineups,
      mySubmissions,
      pendingSubmissions,
      adminUsers,
    });
  }

  // POST /api/auth/register
  if (path === '/api/auth/register' && method === 'POST') {
    const parsed = await readJsonBody<{ username?: unknown; password?: unknown }>(request);
    if (!parsed.ok) return parsed.response;

    const uCheck = validateUsername(parsed.data.username);
    if (!uCheck.ok) return jsonResponse({ error: uCheck.error }, 400);
    const pCheck = validatePassword(parsed.data.password);
    if (!pCheck.ok) return jsonResponse({ error: pCheck.error }, 400);

    const existing = await env.DB.prepare('SELECT id FROM users WHERE username_lower = ?')
      .bind(uCheck.lower)
      .first<{ id: string }>();
    if (existing) {
      return jsonResponse({ error: 'Tên tài khoản đã tồn tại.' }, 409);
    }

    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(pCheck.password);
    const createdAt = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO users (id, username, username_lower, password_hash, role, created_at)
       VALUES (?, ?, ?, ?, 'user', ?)`
    )
      .bind(id, uCheck.username, uCheck.lower, passwordHash, createdAt)
      .run();

    const rawToken = await createSession(env.DB, id);
    const createdUser: AuthUser = { id, username: uCheck.username, role: 'user' };
    return jsonResponse(
      { user: createdUser },
      201,
      { 'Set-Cookie': buildSessionCookie(request, rawToken, SESSION_MAX_AGE_SECONDS) }
    );
  }

  // POST /api/auth/login
  if (path === '/api/auth/login' && method === 'POST') {
    const parsed = await readJsonBody<{ username?: unknown; password?: unknown }>(request);
    if (!parsed.ok) return parsed.response;

    const uCheck = validateUsername(parsed.data.username);
    const pCheck = validatePassword(parsed.data.password);
    if (!uCheck.ok || !pCheck.ok) {
      return jsonResponse({ error: 'Sai tên tài khoản hoặc mật khẩu.' }, 401);
    }

    const row = await env.DB.prepare(
      'SELECT id, username, password_hash, role FROM users WHERE username_lower = ?'
    )
      .bind(uCheck.lower)
      .first<{ id: string; username: string; password_hash: string; role: UserRole }>();

    if (!row || !(await verifyPassword(pCheck.password, row.password_hash))) {
      return jsonResponse({ error: 'Sai tên tài khoản hoặc mật khẩu.' }, 401);
    }

    const rawToken = await createSession(env.DB, row.id);
    const authedUser: AuthUser = { id: row.id, username: row.username, role: row.role };
    return jsonResponse(
      { user: authedUser },
      200,
      { 'Set-Cookie': buildSessionCookie(request, rawToken, SESSION_MAX_AGE_SECONDS) }
    );
  }

  // POST /api/auth/logout
  if (path === '/api/auth/logout' && method === 'POST') {
    if (session?.tokenHash) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(session.tokenHash).run();
    }
    return jsonResponse({ ok: true }, 200, {
      'Set-Cookie': buildSessionCookie(request, '', 0),
    });
  }

  // POST /api/auth/claim-admin
  if (path === '/api/auth/claim-admin' && method === 'POST') {
    if (!user) return jsonResponse({ error: 'Vui lòng đăng nhập trước.' }, 401);
    const expectedKey = env.ADMIN_SETUP_KEY?.trim();
    if (!expectedKey) {
      return jsonResponse({ error: 'Máy chủ chưa cấu hình ADMIN_SETUP_KEY.' }, 403);
    }

    const parsed = await readJsonBody<{ setupKey?: unknown }>(request);
    if (!parsed.ok) return parsed.response;
    const provided = typeof parsed.data.setupKey === 'string' ? parsed.data.setupKey.trim() : '';
    if (!provided || !(await constantTimeEqualText(provided, expectedKey))) {
      return jsonResponse({ error: 'Mã kích hoạt Admin không chính xác.' }, 403);
    }

    await env.DB.prepare(`UPDATE users SET role = 'admin' WHERE id = ?`).bind(user.id).run();
    return jsonResponse({ user: { ...user, role: 'admin' as UserRole } });
  }

  // POST /api/lineups (admin direct approve OR user submit pending)
  if (path === '/api/lineups' && method === 'POST') {
    if (!user) return jsonResponse({ error: 'Vui lòng đăng nhập để gửi Lineup.' }, 401);

    const parsed = await readJsonBody<{ lineup?: unknown }>(request);
    if (!parsed.ok) return parsed.response;
    if (!isValidLineupPayload(parsed.data.lineup)) {
      return jsonResponse({ error: 'Dữ liệu Lineup không hợp lệ.' }, 400);
    }

    const rawLineup = parsed.data.lineup;
    const nowIso = new Date().toISOString();

    if (user.role === 'user') {
      const pendingCountRow = await env.DB.prepare(
        `SELECT COUNT(*) AS cnt FROM lineups WHERE author_id = ? AND status = 'pending'`
      )
        .bind(user.id)
        .first<{ cnt: number }>();

      if ((pendingCountRow?.cnt ?? 0) >= MAX_PENDING_PER_USER) {
        return jsonResponse(
          { error: `Bạn đang có tối đa ${MAX_PENDING_PER_USER} lineup chờ duyệt.` },
          429
        );
      }

      const submissionId = `sub-${crypto.randomUUID()}`;
      const savedLineup: Lineup = { ...rawLineup, id: submissionId };
      await env.DB.prepare(
        `INSERT INTO lineups
          (id, map_id, side, type, status, author_id, author_name, data_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)`
      )
        .bind(
          submissionId,
          savedLineup.mapId,
          savedLineup.side,
          savedLineup.type,
          user.id,
          user.username,
          JSON.stringify(savedLineup),
          nowIso,
          nowIso
        )
        .run();

      return jsonResponse({ status: 'pending', lineup: savedLineup }, 201);
    }

    // Admin direct publish
    const lineupId =
      typeof rawLineup.id === 'string' && rawLineup.id.trim().length > 0
        ? rawLineup.id.trim().slice(0, 120)
        : `custom-${rawLineup.mapId}-${crypto.randomUUID().slice(0, 8)}`;
    const savedLineup: Lineup = { ...rawLineup, id: lineupId };

    await env.DB.prepare(
      `INSERT INTO lineups
        (id, map_id, side, type, status, author_id, author_name, data_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'approved', ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         map_id = excluded.map_id,
         side = excluded.side,
         type = excluded.type,
         status = 'approved',
         data_json = excluded.data_json,
         updated_at = excluded.updated_at`
    )
      .bind(
        lineupId,
        savedLineup.mapId,
        savedLineup.side,
        savedLineup.type,
        user.id,
        user.username,
        JSON.stringify(savedLineup),
        nowIso,
        nowIso
      )
      .run();

    return jsonResponse({ status: 'approved', lineup: savedLineup });
  }

  // DELETE /api/lineups/:id
  if (path.startsWith('/api/lineups/') && method === 'DELETE') {
    if (!user) return jsonResponse({ error: 'Vui lòng đăng nhập.' }, 401);
    const id = decodeURIComponent(path.slice('/api/lineups/'.length));
    if (!id) return jsonResponse({ error: 'Missing lineup id.' }, 400);

    if (user.role === 'admin') {
      await env.DB.prepare('DELETE FROM lineups WHERE id = ?').bind(id).run();
      return jsonResponse({ ok: true });
    }

    const row = await env.DB.prepare('SELECT author_id, status FROM lineups WHERE id = ?')
      .bind(id)
      .first<{ author_id: string | null; status: LineupStatus }>();

    if (!row) return jsonResponse({ error: 'Lineup not found.' }, 404);
    if (row.author_id !== user.id || row.status === 'approved') {
      return jsonResponse({ error: 'Bạn chỉ có thể xóa lineup của mình khi chưa duyệt.' }, 403);
    }

    await env.DB.prepare('DELETE FROM lineups WHERE id = ?').bind(id).run();
    return jsonResponse({ ok: true });
  }

  // Admin: Approve submission
  if (path.startsWith('/api/admin/submissions/') && path.endsWith('/approve') && method === 'POST') {
    if (user?.role !== 'admin') return jsonResponse({ error: 'Admin access required.' }, 403);
    const id = decodeURIComponent(
      path.slice('/api/admin/submissions/'.length, path.length - '/approve'.length)
    );
    const existing = await env.DB.prepare('SELECT id, data_json FROM lineups WHERE id = ?')
      .bind(id)
      .first<{ id: string; data_json: string }>();
    if (!existing) return jsonResponse({ error: 'Submission not found.' }, 404);

    let nextLineup = JSON.parse(existing.data_json) as Lineup;
    const rawText = await request.text();
    if (rawText.trim()) {
      try {
        const body = JSON.parse(rawText) as { lineup?: unknown };
        if (body.lineup && isValidLineupPayload(body.lineup)) {
          nextLineup = { ...body.lineup, id };
        }
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400);
      }
    }

    const nowIso = new Date().toISOString();
    await env.DB.prepare(
      `UPDATE lineups
       SET status = 'approved',
           map_id = ?,
           side = ?,
           type = ?,
           data_json = ?,
           updated_at = ?
       WHERE id = ?`
    )
      .bind(nextLineup.mapId, nextLineup.side, nextLineup.type, JSON.stringify(nextLineup), nowIso, id)
      .run();

    return jsonResponse({ ok: true, lineup: nextLineup });
  }

  // Admin: Reject submission
  if (path.startsWith('/api/admin/submissions/') && path.endsWith('/reject') && method === 'POST') {
    if (user?.role !== 'admin') return jsonResponse({ error: 'Admin access required.' }, 403);
    const id = decodeURIComponent(
      path.slice('/api/admin/submissions/'.length, path.length - '/reject'.length)
    );
    const nowIso = new Date().toISOString();
    await env.DB.prepare(`UPDATE lineups SET status = 'rejected', updated_at = ? WHERE id = ?`)
      .bind(nowIso, id)
      .run();
    return jsonResponse({ ok: true });
  }

  // Admin: Save Maps / Callouts
  if (path === '/api/maps' && method === 'POST') {
    if (user?.role !== 'admin') return jsonResponse({ error: 'Admin access required.' }, 403);
    const parsed = await readJsonBody<{ maps?: unknown }>(request);
    if (!parsed.ok) return parsed.response;
    if (!Array.isArray(parsed.data.maps) || parsed.data.maps.length === 0) {
      return jsonResponse({ error: 'Invalid maps array.' }, 400);
    }

    const nowIso = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO maps_config (id, data_json, updated_at)
       VALUES ('default', ?, ?)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    )
      .bind(JSON.stringify(parsed.data.maps), nowIso)
      .run();

    return jsonResponse({ ok: true });
  }

  // Admin: Bulk import lineups (replace approved)
  if (path === '/api/admin/import-lineups' && method === 'POST') {
    if (user?.role !== 'admin') return jsonResponse({ error: 'Admin access required.' }, 403);
    const parsed = await readJsonBody<{ lineups?: unknown }>(request);
    if (!parsed.ok) return parsed.response;
    if (!Array.isArray(parsed.data.lineups) || parsed.data.lineups.length === 0) {
      return jsonResponse({ error: 'Invalid lineups array.' }, 400);
    }
    const valid = parsed.data.lineups.filter(isValidLineupPayload);
    if (valid.length === 0) {
      return jsonResponse({ error: 'Không có Lineup hợp lệ trong file JSON.' }, 400);
    }

    await env.DB.prepare(`DELETE FROM lineups WHERE status = 'approved'`).run();
    const nowMs = Date.now();
    const stmt = env.DB.prepare(
      `INSERT OR REPLACE INTO lineups
        (id, map_id, side, type, status, author_id, author_name, data_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'approved', ?, ?, ?, ?, ?)`
    );
    const statements = valid.map((item, idx) => {
      const ts = new Date(nowMs - idx * 1000).toISOString();
      const id = item.id || `imported-${idx}-${crypto.randomUUID().slice(0, 6)}`;
      return stmt.bind(id, item.mapId, item.side, item.type, user.id, user.username, JSON.stringify({ ...item, id }), ts, ts);
    });
    for (let i = 0; i < statements.length; i += 40) {
      await env.DB.batch(statements.slice(i, i + 40));
    }

    return jsonResponse({ ok: true, count: valid.length });
  }

  // Admin: Reset maps or approved lineups to code defaults
  if (path === '/api/admin/reset-defaults' && method === 'POST') {
    if (user?.role !== 'admin') return jsonResponse({ error: 'Admin access required.' }, 403);
    const parsed = await readJsonBody<{ target?: unknown }>(request);
    if (!parsed.ok) return parsed.response;

    if (parsed.data.target === 'maps') {
      const nowIso = new Date().toISOString();
      await env.DB.prepare(
        `INSERT INTO maps_config (id, data_json, updated_at)
         VALUES ('default', ?, ?)
         ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
      )
        .bind(JSON.stringify(CS2_MAPS), nowIso)
        .run();
      return jsonResponse({ ok: true, maps: CS2_MAPS });
    }

    if (parsed.data.target === 'lineups') {
      await env.DB.prepare(`DELETE FROM lineups WHERE status = 'approved'`).run();
      const nowMs = Date.now();
      const stmt = env.DB.prepare(
        `INSERT OR REPLACE INTO lineups
          (id, map_id, side, type, status, author_id, author_name, data_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'approved', NULL, 'Official', ?, ?, ?)`
      );
      const statements = DEFAULT_LINEUPS.map((item, idx) => {
        const ts = new Date(nowMs - idx * 1000).toISOString();
        return stmt.bind(item.id, item.mapId, item.side, item.type, JSON.stringify(item), ts, ts);
      });
      for (let i = 0; i < statements.length; i += 40) {
        await env.DB.batch(statements.slice(i, i + 40));
      }
      return jsonResponse({ ok: true, lineups: DEFAULT_LINEUPS });
    }

    return jsonResponse({ error: 'Unknown reset target.' }, 400);
  }

  // Admin: Clear all approved lineups permanently (without triggering re-seed)
  if (path === '/api/admin/clear-lineups' && method === 'POST') {
    if (user?.role !== 'admin') return jsonResponse({ error: 'Admin access required.' }, 403);
    const nowIso = new Date().toISOString();
    await env.DB.prepare(`DELETE FROM lineups WHERE status = 'approved'`).run();
    await env.DB.prepare(
      `INSERT OR IGNORE INTO maps_config (id, data_json, updated_at) VALUES (?, ?, ?)`
    )
      .bind('lineups_seeded', 'true', nowIso)
      .run();
    return jsonResponse({ ok: true, lineups: [] });
  }

  // Admin: Promote or demote user role
  if (path.startsWith('/api/admin/users/') && path.endsWith('/role') && method === 'POST') {
    if (user?.role !== 'admin') return jsonResponse({ error: 'Admin access required.' }, 403);
    const targetId = decodeURIComponent(
      path.slice('/api/admin/users/'.length, path.length - '/role'.length)
    );
    const parsed = await readJsonBody<{ role?: unknown }>(request);
    if (!parsed.ok) return parsed.response;
    const nextRole = parsed.data.role;
    if (nextRole !== 'user' && nextRole !== 'admin') {
      return jsonResponse({ error: 'Invalid role.' }, 400);
    }

    if (targetId === user.id && nextRole !== 'admin') {
      return jsonResponse({ error: 'Không thể tự hạ quyền Admin của chính bạn.' }, 400);
    }

    if (nextRole === 'user') {
      const adminCountRow = await env.DB.prepare(
        `SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'`
      ).first<{ cnt: number }>();
      if ((adminCountRow?.cnt ?? 0) <= 1) {
        return jsonResponse({ error: 'Hệ thống phải giữ ít nhất 1 tài khoản Admin.' }, 400);
      }
    }

    await env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(nextRole, targetId).run();
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: 'API route not found.' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env);
      } catch (err) {
        return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
      }
    }

    const assetRes = await env.ASSETS.fetch(request);
    if (
      assetRes.ok &&
      (url.pathname.startsWith('/maps/') ||
        url.pathname.startsWith('/icons/') ||
        url.pathname.startsWith('/assets/'))
    ) {
      const headers = new Headers(assetRes.headers);
      if (url.pathname.startsWith('/assets/')) {
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        headers.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
      }
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }
    return assetRes;
  },
} satisfies ExportedHandler<Env>;
