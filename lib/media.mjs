// Media library helpers (server only). The `media` table lists every image the admin can pick from.
import fs from 'node:fs/promises';
import path from 'node:path';

const IMAGE_URL = /^(\/(images|uploads)\/|https?:\/\/)[^\s"'<>]+\.(webp|jpe?g|png|gif|ico|avif|svg)(\?[^\s"'<>]*)?$/i;

/** Collects every image URL found anywhere inside a JSON value (sections data, settings, post covers). */
export function collectImageUrls(value, out = new Set()) {
  if (typeof value === 'string') {
    if (IMAGE_URL.test(value.trim())) out.add(value.trim());
  } else if (Array.isArray(value)) value.forEach((v) => collectImageUrls(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectImageUrls(v, out));
  return out;
}

export const fileNameOf = (url) => {
  try {
    return decodeURIComponent(String(url).split('?')[0].split('/').pop() || '').slice(0, 200);
  } catch {
    return String(url).split('/').pop().slice(0, 200);
  }
};

/**
 * One-time import (per database): adds the images the site already uses, plus any file already in
 * public/uploads, so the library is not empty after the upgrade. Guarded by a flag in `settings`.
 */
export async function importExistingMedia(run) {
  const [done] = await run(`SELECT 1 FROM settings WHERE key = 'media_imported'`);
  if (done) return;
  const urls = new Set();
  for (const r of await run('SELECT data FROM sections')) collectImageUrls(r.data, urls);
  for (const r of await run(`SELECT value FROM settings WHERE key = 'site'`)) collectImageUrls(r.value, urls);
  for (const r of await run(`SELECT cover FROM posts WHERE cover <> ''`)) collectImageUrls(r.cover, urls);
  if (!process.env.VERCEL) {
    const dir = path.join(process.cwd(), 'public', 'uploads');
    const files = await fs.readdir(dir).catch(() => []);
    for (const f of files) if (IMAGE_URL.test(`/uploads/${f}`)) urls.add(`/uploads/${f}`);
  }
  for (const url of urls) {
    await run('INSERT INTO media (url, name) VALUES ($1, $2) ON CONFLICT (url) DO NOTHING', [url, fileNameOf(url)]);
  }
  await run(`INSERT INTO settings (key, value) VALUES ('media_imported', 'true') ON CONFLICT (key) DO NOTHING`);
}
