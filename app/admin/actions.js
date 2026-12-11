'use server';
// All admin mutations. Every action re-checks the session (server actions are public endpoints).
// Next.js server actions are POST-only and verify the Origin header, which covers CSRF.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { q } from '@/lib/db.mjs';
import { createSession, destroySession, requireAdmin } from '@/lib/auth';
import { SECTION_FIELDS, SETTINGS_FIELDS, cleanData } from '@/lib/admin-schema';
import { DEFAULT_SECTIONS, DEFAULT_SETTINGS } from '@/lib/seed-data.mjs';
import { collectImageUrls, fileNameOf } from '@/lib/media.mjs';

const refresh = () => revalidatePath('/', 'layout');

// ---------- auth ----------
export async function login(_prev, form) {
  const email = String(form.get('email') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');
  const [user] = await q('SELECT id, password_hash FROM users WHERE email = $1', [email]);
  // Compare against a dummy hash when the user doesn't exist so timing doesn't reveal valid emails.
  globalThis.__dummyHash ??= await bcrypt.hash('dummy-password', 12);
  const ok = await bcrypt.compare(password, user?.password_hash || globalThis.__dummyHash);
  if (!user || !ok) return { error: 'البريد أو كلمة المرور غير صحيحة' };
  await createSession(user.id);
  redirect('/admin');
}

export async function logout() {
  await destroySession();
  redirect('/admin/login');
}

export async function changePassword(_prev, form) {
  const { userId } = await requireAdmin();
  const current = String(form.get('current') || '');
  const next = String(form.get('next') || '');
  if (next.length < 8) return { error: 'كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف' };
  if (next !== form.get('confirm')) return { error: 'تأكيد كلمة المرور غير مطابق' };
  const [user] = await q('SELECT password_hash FROM users WHERE id = $1', [userId]);
  if (!user || !(await bcrypt.compare(current, user.password_hash))) return { error: 'كلمة المرور الحالية غير صحيحة' };
  await q('UPDATE users SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(next, 12), userId]);
  return { ok: 'تم تغيير كلمة المرور' };
}

// ---------- sections ----------
export async function saveSection(key, json) {
  await requireAdmin();
  const fields = SECTION_FIELDS[key];
  if (!fields) throw new Error('Unknown section');
  const data = cleanData(fields, JSON.parse(json));
  await q('UPDATE sections SET data = $1, updated_at = now() WHERE key = $2', [JSON.stringify(data), key]);
  refresh();
  return data;
}

export async function restoreSection(key) {
  await requireAdmin();
  const def = DEFAULT_SECTIONS.find((s) => s.key === key);
  if (!def) throw new Error('Unknown section');
  await q('UPDATE sections SET data = $1, updated_at = now() WHERE key = $2', [JSON.stringify(def.data), key]);
  refresh();
  return def.data;
}

export async function setSectionEnabled(key, enabled) {
  await requireAdmin();
  await q('UPDATE sections SET enabled = $1 WHERE key = $2', [!!enabled, String(key)]);
  refresh();
}

export async function reorderSections(keys) {
  await requireAdmin();
  if (!Array.isArray(keys)) return;
  for (const [i, key] of keys.entries()) await q('UPDATE sections SET sort = $1 WHERE key = $2', [i, String(key)]);
  refresh();
}

// ---------- settings ----------
export async function saveSettings(json) {
  await requireAdmin();
  const data = cleanData(SETTINGS_FIELDS, JSON.parse(json));
  await q(`INSERT INTO settings (key, value) VALUES ('site', $1) ON CONFLICT (key) DO UPDATE SET value = $1`, [JSON.stringify(data)]);
  refresh();
  return data;
}

export async function restoreSettings() {
  await requireAdmin();
  await q(`UPDATE settings SET value = $1 WHERE key = 'site'`, [JSON.stringify(DEFAULT_SETTINGS)]);
  refresh();
  return DEFAULT_SETTINGS;
}

// ---------- posts ----------
const slugify = (s) =>
  String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);

export async function savePost(_prev, form) {
  await requireAdmin();
  const id = Number(form.get('id')) || null;
  const title = String(form.get('title') || '').trim().slice(0, 300);
  if (!title) return { error: 'العنوان مطلوب' };
  const slug = slugify(form.get('slug') || title);
  if (!slug) return { error: 'الرابط (slug) غير صالح' };
  const cover = String(form.get('cover') || '').trim();
  const v = [
    slug,
    title,
    String(form.get('excerpt') || '').slice(0, 1000),
    String(form.get('content') || '').slice(0, 200000),
    /^(\/|https?:\/\/)/.test(cover) ? cover : '',
    String(form.get('meta_title') || '').slice(0, 300),
    String(form.get('meta_description') || '').slice(0, 500),
    form.get('published') === 'on',
  ];
  const [dup] = await q('SELECT id FROM posts WHERE slug = $1 AND id IS DISTINCT FROM $2', [slug, id]);
  if (dup) return { error: 'يوجد مقال آخر بنفس الرابط (slug)' };
  let newId = id;
  if (id) {
    await q(
      `UPDATE posts SET slug=$1, title=$2, excerpt=$3, content=$4, cover=$5, meta_title=$6, meta_description=$7, published=$8,
       published_at = CASE WHEN $8 AND published_at IS NULL THEN now() ELSE published_at END, updated_at = now() WHERE id = $9`,
      [...v, id],
    );
  } else {
    [{ id: newId }] = await q(
      `INSERT INTO posts (slug, title, excerpt, content, cover, meta_title, meta_description, published, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8, CASE WHEN $8 THEN now() END) RETURNING id`,
      v,
    );
  }
  refresh();
  if (!id) redirect(`/admin/posts/${newId}?saved=1`);
  return { ok: 'تم الحفظ' };
}

export async function deletePost(id) {
  await requireAdmin();
  await q('DELETE FROM posts WHERE id = $1', [Number(id)]);
  refresh();
  redirect('/admin/posts');
}

// ---------- uploads ----------
const SIGNATURES = [
  ['jpg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['png', (b) => b.subarray(0, 4).toString('hex') === '89504e47'],
  ['gif', (b) => b.subarray(0, 3).toString() === 'GIF'],
  ['webp', (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP'],
  ['ico', (b) => b.subarray(0, 4).toString('hex') === '00000100'],
];
const MAX_UPLOAD = 5 * 1024 * 1024;

/** Accepts an image file, checks its real type from the file bytes, stores it under a random name. */
export async function uploadImage(form) {
  await requireAdmin();
  const file = form.get('file');
  if (!file || typeof file === 'string') return { error: 'لم يتم اختيار ملف' };
  if (file.size > MAX_UPLOAD) return { error: 'حجم الصورة أكبر من 5 ميجا' };
  let buf = Buffer.from(await file.arrayBuffer());
  let ext = SIGNATURES.find(([, test]) => test(buf))?.[0];
  if (!ext) return { error: 'نوع الملف غير مدعوم (JPG, PNG, WEBP, GIF, ICO فقط)' };
  // Compress photos: max 1920px wide, WebP. GIF (animation) and ICO (favicon) are kept as-is.
  if (['jpg', 'png', 'webp'].includes(ext)) {
    const sharp = (await import('sharp')).default;
    buf = await sharp(buf).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    ext = 'webp';
  }
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  // Keep the original name (without path / odd characters) only as a label in the media library.
  const label = String(file.name || name).replace(/[\\/<>"'`]/g, '').trim().slice(0, 150) || name;
  let url;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob');
    const blob = await put(`uploads/${name}`, buf, { access: 'public', contentType: ext === 'webp' ? 'image/webp' : file.type || undefined });
    url = blob.url;
  } else {
    if (process.env.VERCEL) return { error: 'أضف Vercel Blob للمشروع لتفعيل رفع الصور' };
    const dir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), buf);
    url = `/uploads/${name}`;
  }
  const [row] = await q(
    `INSERT INTO media (url, name, size) VALUES ($1, $2, $3)
     ON CONFLICT (url) DO UPDATE SET name = $2 RETURNING id, url, name, size, created_at`,
    [url, label, buf.length],
  );
  return { url, item: { ...row, used: false } };
}

// ---------- media library ----------
/** All image URLs referenced by the site content (to mark images that are in use). */
async function usedImageUrls() {
  const urls = new Set();
  for (const r of await q('SELECT data FROM sections')) collectImageUrls(r.data, urls);
  for (const r of await q(`SELECT value FROM settings WHERE key = 'site'`)) collectImageUrls(r.value, urls);
  const posts = await q(`SELECT cover, content FROM posts`);
  for (const p of posts) collectImageUrls(p.cover, urls);
  const content = posts.map((p) => p.content).join('\n');
  return { urls, content };
}

export async function listMedia() {
  await requireAdmin();
  const rows = await q('SELECT id, url, name, size, created_at FROM media ORDER BY created_at DESC, id DESC');
  const { urls, content } = await usedImageUrls();
  return rows.map((r) => ({ ...r, used: urls.has(r.url) || content.includes(r.url) }));
}

/** Adds an image link (e.g. from ImageKit) to the library without uploading a file. */
export async function addMediaUrl(rawUrl) {
  await requireAdmin();
  const url = String(rawUrl || '').trim().slice(0, 2000);
  if (!/^(\/|https?:\/\/)[^\s"'<>]+$/i.test(url)) return { error: 'الرابط غير صالح' };
  const name = fileNameOf(url) || url.slice(0, 150);
  const [row] = await q(
    `INSERT INTO media (url, name) VALUES ($1, $2) ON CONFLICT (url) DO UPDATE SET url = EXCLUDED.url
     RETURNING id, url, name, size, created_at`,
    [url, name],
  );
  return { item: { ...row, used: false } };
}

const LOCAL_UPLOAD = /^\/uploads\/([\w.-]+)$/;

/** Deletes library entries. Files we stored (public/uploads or Vercel Blob) are deleted too; external links are only removed from the library. */
export async function deleteMedia(ids) {
  await requireAdmin();
  const list = (Array.isArray(ids) ? ids : [ids]).map(Number).filter(Number.isInteger).slice(0, 500);
  if (!list.length) return { deleted: [] };
  const rows = await q('SELECT id, url FROM media WHERE id = ANY($1::int[])', [list]);
  const deleted = [];
  let failed = 0;
  for (const r of rows) {
    try {
      const local = r.url.match(LOCAL_UPLOAD);
      if (local) {
        await fs.unlink(path.join(process.cwd(), 'public', 'uploads', local[1])).catch((e) => {
          if (e.code !== 'ENOENT') throw e;
        });
      } else if (process.env.BLOB_READ_WRITE_TOKEN && /^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(r.url)) {
        const { del } = await import('@vercel/blob');
        await del(r.url);
      }
      await q('DELETE FROM media WHERE id = $1', [r.id]);
      deleted.push(r.id);
    } catch {
      failed++;
    }
  }
  return failed ? { deleted, error: `تعذر حذف ${failed} صورة` } : { deleted };
}
