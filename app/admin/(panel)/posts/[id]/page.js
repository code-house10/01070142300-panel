import Link from 'next/link';
import { notFound } from 'next/navigation';
import { q } from '@/lib/db.mjs';
import { PostForm } from '@/components/AdminUI';

export default async function EditPost({ params, searchParams }) {
  const { id } = await params;
  const { saved } = await searchParams;
  let post = null;
  if (id !== 'new') {
    if (!/^\d+$/.test(id)) notFound();
    [post] = await q('SELECT * FROM posts WHERE id = $1', [Number(id)]);
    if (!post) notFound();
  }
  return (
    <div className="max-w-4xl space-y-4">
      <Link href="/admin/posts" className="text-sm text-gray-500 hover:text-primary"><i className="fas fa-arrow-right ml-1"></i> كل المقالات</Link>
      <h1 className="text-2xl font-black text-neutral-900">{post ? 'تعديل مقال' : 'مقال جديد'}</h1>
      <PostForm key={post?.updated_at ? String(post.updated_at) : 'new'} post={post} saved={!!saved} />
    </div>
  );
}
