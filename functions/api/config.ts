interface Env { DB: D1Database; }
const DEFAULTS = { maxUploadMb: 50, defaultDpi: 150, cleanupSeconds: 60, refreshSeconds: 30, announcement: '' };
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind('app').first<{value:string}>();
    const config = row ? JSON.parse(row.value) : DEFAULTS;
    return Response.json({ maxUploadMb: Math.min(50, Number(config.maxUploadMb) || 50), defaultDpi: [72,150,200,300].includes(Number(config.defaultDpi)) ? Number(config.defaultDpi) : 150, refreshSeconds: Math.min(600, Math.max(10, Number(config.refreshSeconds) || 30)), announcement: String(config.announcement || '').slice(0,500) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return Response.json(DEFAULTS, { headers: { 'Cache-Control': 'no-store' } }); }
};
