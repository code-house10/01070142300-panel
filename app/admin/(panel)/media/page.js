import { MediaManager } from '@/components/MediaLibrary';

export const metadata = { title: 'مكتبة الصور' };

export default function MediaPage() {
  return (
    <div className="max-w-6xl space-y-4">
      <div>
        <h1 className="text-2xl font-black text-neutral-900">مكتبة الصور</h1>
        <p className="text-sm text-gray-500">
          ارفع صورًا كثيرة مرة واحدة، ثم اخترها من أي قسم بزر "اختيار من المكتبة". حدد عدة صور لحذفها معًا، والصور المعلّمة بـ "مستخدمة" ظاهرة حاليًا في الموقع.
        </p>
      </div>
      <MediaManager />
    </div>
  );
}
