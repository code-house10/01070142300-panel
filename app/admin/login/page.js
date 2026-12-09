import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { LoginForm } from '@/components/AdminUI';

export const metadata = { title: 'تسجيل الدخول - لوحة التحكم', robots: { index: false } };

export default async function LoginPage() {
  if (await getSession()) redirect('/admin');
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-primary p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <i className="fas fa-truck-moving text-3xl"></i>
          </div>
          <h1 className="text-2xl font-black text-neutral-900">لوحة التحكم</h1>
          <p className="text-sm text-gray-500">دريم ترانس لنقل وتغليف الاثاث</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
