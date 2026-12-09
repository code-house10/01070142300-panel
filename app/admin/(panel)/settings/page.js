import { getSettings } from '@/lib/content';
import { SETTINGS_FIELDS } from '@/lib/admin-schema';
import { SchemaForm } from '@/components/AdminUI';

export default async function SettingsPage() {
  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="text-2xl font-black text-neutral-900">الإعدادات العامة و SEO</h1>
      <SchemaForm fields={SETTINGS_FIELDS} initial={await getSettings()} previewHref="/" />
    </div>
  );
}
