import { notFound } from 'next/navigation';
import Link from 'next/link';
import { marked } from 'marked';
import { getPostBySlug, getSettings, optImg } from '@/lib/content';
import { CallLink } from '@/components/Sections';

export const revalidate = 3600;

const load = async (params) => getPostBySlug(decodeURIComponent((await params).slug));

export async function generateMetadata({ params }) {
  const p = await load(params);
  if (!p) return {};
  const url = `/blog/${encodeURIComponent(p.slug)}`;
  return {
    title: p.meta_title || p.title,
    description: p.meta_description || p.excerpt,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: p.meta_title || p.title, description: p.meta_description || p.excerpt, url, images: p.cover ? [p.cover] : undefined, publishedTime: p.published_at },
  };
}

export default async function PostPage({ params }) {
  const [p, s] = await Promise.all([load(params), getSettings()]);
  if (!p) notFound();
  // Content is written by the authenticated admin only (trusted Markdown/HTML).
  const html = await marked.parse(p.content || '');
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.meta_description || p.excerpt,
    image: p.cover ? new URL(p.cover, s.siteUrl).href : undefined,
    datePublished: p.published_at,
    dateModified: p.updated_at,
    publisher: { '@type': 'Organization', name: s.siteName },
  };
  return (
    <article className="py-12 md:py-20 bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="container mx-auto px-4 max-w-3xl">
        <nav className="text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-primary">الرئيسية</Link> / <Link href="/blog" className="hover:text-primary">المقالات</Link>
        </nav>
        <h1 className="text-3xl md:text-5xl font-black text-neutral-900 leading-tight mb-4">{p.title}</h1>
        {p.published_at && (
          <time className="block text-sm text-secondary font-bold mb-8" dateTime={new Date(p.published_at).toISOString()}>
            {new Date(p.published_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
          </time>
        )}
        {p.cover && <img src={optImg(p.cover, 1200)} fetchPriority="high" alt={p.title} className="w-full rounded-3xl shadow-2xl mb-10 max-h-[480px] object-cover" />}
        <div className="prose-ar text-lg text-gray-700" dangerouslySetInnerHTML={{ __html: html }} />
        <div className="bg-gradient-primary text-white rounded-3xl p-8 text-center mt-12 shadow-2xl">
          <h2 className="text-2xl font-bold mb-4">محتاج تنقل عفشك؟</h2>
          <CallLink phone={s.phone} className="bg-secondary hover:bg-secondary-hover text-white font-bold px-10 py-4 rounded-xl shadow-lg transition-all transform hover:scale-105 inline-block text-lg">
            <i className="fas fa-phone-volume ml-2"></i> اتصل الآن {s.phone}
          </CallLink>
        </div>
      </div>
    </article>
  );
}
