import { PasswordForm } from '@/components/AdminUI';

export default function AccountPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-neutral-900">الحساب</h1>
      <PasswordForm />
    </div>
  );
}
