import { createRemoteJWKSet, jwtVerify } from 'jose';

interface D1Result<T = unknown> { results?: T[]; success?: boolean; }
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = unknown>(): Promise<T | null>;
  run<T = unknown>(): Promise<D1Result<T>>;
}
interface D1Database { prepare(query: string): D1Statement; }
interface Env {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
}
interface Settings {
  maxUploadMb: number;
  defaultDpi: number;
  cleanupSeconds: number;
  refreshSeconds: number;
  announcement: string;
}
const DEFAULTS: Settings = {
  maxUploadMb: 50,
  defaultDpi: 150,
  cleanupSeconds: 60,
  refreshSeconds: 30,
  announcement: '',
};
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

async function authorized(request: Request, env: Env): Promise<boolean> {
  const assertion = request.headers.get('cf-access-jwt-assertion');
  if (!assertion || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return false;
  try {
    const team = env.ACCESS_TEAM_DOMAIN.replace(/\/$/, '');
    const jwks = createRemoteJWKSet(new URL(`${team}/cdn-cgi/access/certs`));
    await jwtVerify(assertion, jwks, { audience: env.ACCESS_AUD, issuer: team });
    return true;
  } catch {
    return false;
  }
}

function normalize(input: Partial<Settings>): Settings {
  const dpi = Number(input.defaultDpi);
  return {
    maxUploadMb: Math.min(50, Math.max(1, Number(input.maxUploadMb) || 50)),
    defaultDpi: [72, 150, 200, 300].includes(dpi) ? dpi : 150,
    cleanupSeconds: Math.min(300, Math.max(10, Number(input.cleanupSeconds) || 60)),
    refreshSeconds: Math.min(600, Math.max(10, Number(input.refreshSeconds) || 30)),
    announcement: String(input.announcement || '').slice(0, 500),
  };
}

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  if (!(await authorized(request, env))) return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
  const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind('app').first<{ value: string }>();
  const settings = row?.value ? normalize(JSON.parse(row.value)) : DEFAULTS;
  return Response.json(settings, { headers });
};

export const onRequestPut = async ({ request, env }: { request: Request; env: Env }) => {
  if (!(await authorized(request, env))) return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
  let body: Partial<Settings>;
  try { body = await request.json() as Partial<Settings>; }
  catch { return Response.json({ error: 'Invalid JSON' }, { status: 400, headers }); }
  const settings = normalize(body);
  await env.DB.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP')
    .bind('app', JSON.stringify(settings)).run();
  return Response.json({ ok: true, settings }, { headers });
};
