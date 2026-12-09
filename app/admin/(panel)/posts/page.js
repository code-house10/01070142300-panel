import Link from 'next/link';
import { q } from '@/lib/db.mjs';

export default async function PostsPage() {
  const posts = await q('SELECT id, title, slug, published, updated_at FROM posts ORDER BY created_at DESC');
  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-black text-neutral-900">المقالات</h1>
        <Link href="/admin/posts/new" className="adm-btn"><i className="fas fa-plus"></i> مقال جديد</Link>
      </div>
      {posts.length === 0 && <p className="adm-card text-center text-gray-500">لا توجد مقالات بعد.</p>}
      <ul className="space-y-2">
        {posts.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl border bg-white p-3 shadow-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-gray-800">{p.title}</p>
              <p className="text-xs text-gray-400">آخر تعديل {new Date(p.updated_at).toLocaleDateString('ar-EG')}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.published ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
              {p.published ? 'منشور' : 'مسودة'}
            </span>
            <Link href={`/admin/posts/${p.id}`} className="adm-btn px-3"><i className="fas fa-pen"></i><span className="hidden sm:inline">تعديل</span></Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
