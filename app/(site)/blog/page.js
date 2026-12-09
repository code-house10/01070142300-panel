import { getPublishedPosts } from '@/lib/content';
import { PostGrid } from '@/components/Sections';

export const metadata = {
  title: 'المقالات',
  description: 'مقالات ونصائح عن نقل العفش وتغليف الأثاث وونش الرفع من شركة دريم ترانس.',
  alternates: { canonical: '/blog' },
};

export default async function BlogIndex() {
  const posts = await getPublishedPosts();
  return (
    <section className="py-20 bg-neutral-100 min-h-[60vh]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-black text-neutral-900">
            المقالات <span className="text-primary">والنصائح</span>
          </h1>
          <div className="w-20 h-1 bg-secondary mx-auto mt-6 rounded-full"></div>
        </div>
        {posts.length ? <PostGrid posts={posts} /> : <p className="text-center text-gray-500">لا توجد مقالات منشورة بعد.</p>}
      </div>
    </section>
  );
}
