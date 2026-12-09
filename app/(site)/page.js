import { getSections, getSettings, getPublishedPosts } from '@/lib/content';
import { FIXED_SECTIONS } from '@/lib/seed-data.mjs';
import { Section } from '@/components/Sections';

export default async function Home() {
  const [sections, settings] = await Promise.all([getSections(), getSettings()]);
  const body = sections.filter((s) => s.enabled && !FIXED_SECTIONS.includes(s.key));
  const blog = body.find((s) => s.key === 'blog');
  const posts = blog ? await getPublishedPosts(Math.max(1, Number(blog.data?.count) || 3)) : [];
  return body.map((s) => <Section key={s.key} section={s} settings={settings} posts={posts} />);
}
