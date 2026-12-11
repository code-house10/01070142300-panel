import { cache } from 'react';
import { q } from './db.mjs';
import { DEFAULT_SETTINGS } from './seed-data.mjs';

export const getSettings = cache(async () => {
  const rows = await q("SELECT value FROM settings WHERE key = 'site'");
  return { ...DEFAULT_SETTINGS, ...(rows[0]?.value || {}) };
});

export const getSections = cache(() => q('SELECT key, label, enabled, sort, data FROM sections ORDER BY sort, key'));

export const getSection = cache(async (key) => (await getSections()).find((s) => s.key === key));

export const getPublishedPosts = cache((limit = 100) =>
  q(
    `SELECT id, slug, title, excerpt, cover, published_at, updated_at FROM posts
     WHERE published ORDER BY published_at DESC NULLS LAST LIMIT $1`,
    [limit],
  ),
);

export const getPostBySlug = cache(async (slug) =>
  (await q('SELECT * FROM posts WHERE slug = $1 AND published', [slug]))[0],
);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/** Escaped text where *word* becomes a highlighted span and new lines become <br>. Safe for dangerouslySetInnerHTML. */
export const rich = (s, cls = 'text-secondary') =>
  esc(s).replace(/\*([^*]+)\*/g, `<span class="${cls}">$1</span>`).replace(/\r?\n/g, '<br>');

export const telHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;

/** wa.me link; a local Egyptian number (01...) is converted to the international form (201...). */
export const waHref = (num, msg) => {
  let n = String(num || '').replace(/\D/g, '');
  if (/^01\d{9}$/.test(n)) n = `2${n}`;
  return `https://wa.me/${n}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
};

/** Resized/compressed URL for ImageKit images (auto WebP/AVIF). Other URLs are returned unchanged. */
// Arabic file names are percent-encoded so the URL is also valid inside HTTP headers (React adds a preload Link header for the first hero image).
export const asciiUrl = (url) => (/[^\x00-\x7f]/.test(url || '') && !String(url).includes('%') ? encodeURI(url) : url);

export const optImg = (url, w) => {
  url = asciiUrl(url);
  return /^https:\/\/ik\.imagekit\.io\//.test(url || '') ? `${url}${url.includes('?') ? '&' : '?'}tr=w-${w},q-75,f-auto` : url;
};

/** srcSet for responsive ImageKit images; undefined for other hosts. */
export const optSrcSet = (url, widths) =>
  /^https:\/\/ik\.imagekit\.io\//.test(url || '') ? widths.map((w) => `${optImg(url, w)} ${w}w`).join(', ') : undefined;
