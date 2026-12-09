import { getSettings } from '@/lib/content';

export default async function robots() {
  const s = await getSettings();
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
    sitemap: `${(s.siteUrl || '').replace(/\/$/, '')}/sitemap.xml`,
  };
}
