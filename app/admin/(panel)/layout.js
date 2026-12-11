import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { logout } from '../actions';

export const metadata = { title: 'لوحة التحكم', robots: { index: false } };
export const dynamic = 'force-dynamic';

const NAV = [
  ['/admin', 'fa-layer-group', 'أقسام الموقع'],
  ['/admin/media', 'fa-images', 'مكتبة الصور'],
  ['/admin/posts', 'fa-newspaper', 'المقالات'],
  ['/admin/settings', 'fa-cog', 'الإعدادات و SEO'],
  ['/admin/account', 'fa-user-lock', 'الحساب'],
];

export default async function PanelLayout({ children }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-neutral-100 md:flex">
      <aside className="sticky top-0 z-30 bg-neutral-900 text-gray-300 md:h-screen md:w-64 md:shrink-0">
        <div className="flex items-center justify-between px-4 py-3 md:block md:py-6">
          <Link href="/admin" className="text-lg font-black text-white">
            <i className="fas fa-truck-moving ml-2 text-secondary"></i>دريم ترانس
          </Link>
          <a href="/" target="_blank" className="text-xs text-gray-400 hover:text-white md:mt-2 md:block">
            <i className="fas fa-external-link-alt ml-1"></i> عرض الموقع
          </a>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:px-3">
          {NAV.map(([href, icon, label]) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold hover:bg-white/10 hover:text-white">
              <i className={`fas ${icon} w-5 text-center text-secondary`}></i>
              {label}
            </Link>
          ))}
          <form action={logout} className="shrink-0 md:mt-4">
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-red-300 hover:bg-white/10">
              <i className="fas fa-sign-out-alt w-5 text-center"></i> خروج
            </button>
          </form>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
