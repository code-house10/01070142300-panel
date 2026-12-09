import Link from 'next/link';
import { notFound } from 'next/navigation';
import { q } from '@/lib/db.mjs';
import { SECTION_FIELDS } from '@/lib/admin-schema';
import { SchemaForm } from '@/components/AdminUI';

const ANCHORS = { about: 'about', coverage: 'coverage', services: 'services', process: 'process', fleet: 'fleet', gallery: 'gallery', testimonials: 'testimonials', blog: 'blog', map: 'map', faq: 'faq' };

export default async function EditSection({ params }) {
  const { key } = await params;
  const [section] = await q('SELECT key, label, data FROM sections WHERE key = $1', [key]);
  if (!section || !SECTION_FIELDS[key]) notFound();
  return (
    <div className="max-w-4xl space-y-4">
      <Link href="/admin" className="text-sm text-gray-500 hover:text-primary"><i className="fas fa-arrow-right ml-1"></i> كل الأقسام</Link>
      <h1 className="text-2xl font-black text-neutral-900">تعديل: {section.label}</h1>
      <SchemaForm key={key} fields={SECTION_FIELDS[key]} initial={section.data} sectionKey={key} previewHref={`/${ANCHORS[key] ? '#' + ANCHORS[key] : ''}`} />
    </div>
  );
}
