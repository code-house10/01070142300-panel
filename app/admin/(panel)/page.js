import { getSections } from '@/lib/content';
import { FIXED_SECTIONS } from '@/lib/seed-data.mjs';
import { SectionList } from '@/components/AdminUI';

export default async function Dashboard() {
  const sections = await getSections();
  const fixed = sections.filter((s) => FIXED_SECTIONS.includes(s.key));
  const body = sections.filter((s) => !FIXED_SECTIONS.includes(s.key));
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-neutral-900">أقسام الموقع</h1>
        <p className="text-sm text-gray-500">اسحب الأقسام أو استخدم الأسهم لتغيير ترتيبها، واضغط على "ظاهر/مخفي" لإخفاء أي قسم.</p>
      </div>
      <SectionList sections={body} fixed={[]} />
      <h2 className="pt-2 text-lg font-black text-neutral-900">أجزاء ثابتة</h2>
      <SectionList sections={fixed} fixed={FIXED_SECTIONS} />
    </div>
  );
}
