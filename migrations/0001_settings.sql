CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO settings (key, value) VALUES ('app', '{"maxUploadMb":50,"defaultDpi":150,"cleanupSeconds":60,"refreshSeconds":30,"announcement":""}');
