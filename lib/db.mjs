// Database access: Neon Postgres when DATABASE_URL is set (Vercel), embedded PGlite otherwise (local dev).
// All queries go through q(text, params) with $1..$n placeholders (parameterized, no string building).
import bcrypt from 'bcryptjs';
import { DEFAULT_SECTIONS, DEFAULT_SETTINGS, SAMPLE_POSTS } from './seed-data.mjs';
import { importExistingMedia } from './media.mjs';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sections (
    key TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT true,
    sort INT NOT NULL DEFAULT 0,
    data JSONB NOT NULL DEFAULT '{}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    cover TEXT NOT NULL DEFAULT '',
    meta_title TEXT NOT NULL DEFAULT '',
    meta_description TEXT NOT NULL DEFAULT '',
    published BOOLEAN NOT NULL DEFAULT false,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS posts_published_idx ON posts (published, published_at DESC)`,
  `CREATE TABLE IF NOT EXISTS media (
    id SERIAL PRIMARY KEY,
    url TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    size INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
];

async function connect() {
  // Neon on Vercel sets DATABASE_URL (older Vercel Postgres stores set POSTGRES_URL).
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(url);
    return (text, params = []) => sql.query(text, params);
  }
  if (process.env.VERCEL) throw new Error('DATABASE_URL is not set: connect a Neon database to this Vercel project (Storage tab), then redeploy.');
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite(process.env.PGLITE_DIR || './.pglite');
  return async (text, params = []) => (await db.query(text, params)).rows;
}

/**
 * Writes default content. reset=false only fills what is missing; reset=true overwrites
 * sections/settings/sample posts with the defaults (admin users are never touched).
 */
export async function seedContent(run, { reset = false } = {}) {
  for (const [i, s] of DEFAULT_SECTIONS.entries()) {
    await run(
      `INSERT INTO sections (key, label, enabled, sort, data) VALUES ($1, $2, true, $3, $4)
       ON CONFLICT (key) DO ${reset ? 'UPDATE SET label = $2, enabled = true, sort = $3, data = $4, updated_at = now()' : 'NOTHING'}`,
      [s.key, s.label, i, JSON.stringify(s.data)],
    );
  }
  await run(
    `INSERT INTO settings (key, value) VALUES ('site', $1)
     ON CONFLICT (key) DO ${reset ? 'UPDATE SET value = $1' : 'NOTHING'}`,
    [JSON.stringify(DEFAULT_SETTINGS)],
  );
  for (const p of SAMPLE_POSTS) {
    await run(
      `INSERT INTO posts (slug, title, excerpt, content, cover, meta_description, published, published_at) VALUES ($1, $2, $3, $4, $5, $6, true, now())
       ON CONFLICT (slug) DO ${reset ? 'UPDATE SET title = $2, excerpt = $3, content = $4, cover = $5, meta_description = $6, published = true' : 'NOTHING'}`,
      [p.slug, p.title, p.excerpt, p.content, p.cover, p.meta_description || ''],
    );
  }
}

export async function ensureAdmin(run) {
  const [{ n }] = await run('SELECT count(*)::int AS n FROM users');
  if (n > 0) return;
  let { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) {
    if (process.env.NODE_ENV === 'production') return; // never create a known default login in production
    email = 'admin@dreamtrans.com';
    password = 'ChangeMe123!';
  }
  await run('INSERT INTO users (email, password_hash) VALUES ($1, $2)', [email.toLowerCase(), await bcrypt.hash(password, 12)]);
}

export async function init(run) {
  for (const stmt of SCHEMA) await run(stmt);
  const [{ n }] = await run('SELECT count(*)::int AS n FROM sections');
  if (n === 0) await seedContent(run);
  await ensureAdmin(run);
  await importExistingMedia(run);
}

export function getRunner() {
  globalThis.__dreamDb ??= connect().then(async (run) => {
    await init(run);
    return run;
  });
  globalThis.__dreamDb.catch(() => (globalThis.__dreamDb = undefined)); // retry on next call after a failure
  return globalThis.__dreamDb;
}

export async function q(text, params) {
  const run = await getRunner();
  return run(text, params);
}
