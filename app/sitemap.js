import { getSettings, getPublishedPosts } from '@/lib/content';

export const revalidate = 3600;

export default async function sitemap() {
  const [s, posts] = await Promise.all([getSettings(), getPublishedPosts(5000)]);
  const base = (s.siteUrl || '').replace(/\/$/, '');
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/blog`, changeFrequency: 'weekly', priority: 0.8 },
    ...posts.map((p) => ({ url: `${base}/blog/${encodeURIComponent(p.slug)}`, lastModified: p.updated_at, priority: 0.7 })),
  ];
}
