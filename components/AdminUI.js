'use client';
import { useActionState, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import {
  uploadImage, saveSection, restoreSection, saveSettings, restoreSettings,
  setSectionEnabled, reorderSections, savePost, deletePost, login, changePassword,
} from '@/app/admin/actions';
import { MediaPicker } from '@/components/MediaLibrary';
import { SECTION_HINTS } from '@/lib/admin-schema';

// ---------- small pieces ----------
function Notice({ state }) {
  if (!state) return null;
  const err = !!state.error;
  return (
    <div className={`rounded-lg px-4 py-3 text-sm font-bold ${err ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
      {state.error || state.ok}
    </div>
  );
}

export function ImageField({ value, onChange, name }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [lib, setLib] = useState(false);
  const fileRef = useRef(null);
  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr('');
    const fd = new FormData();
    fd.append('file', file);
    const res = await uploadImage(fd).catch(() => ({ error: 'فشل الرفع' }));
    setBusy(false);
    e.target.value = '';
    if (res.error) setErr(res.error);
    else onChange(res.url);
  }
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <button
        type="button"
        title="اختر من المكتبة"
        onClick={() => setLib(true)}
        className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 hover:border-primary sm:h-24 sm:w-36"
      >
        {/* loading=lazy: no preload "Link" header (non-ASCII URLs there crash the page render) */}
        {value ? <img src={value} alt="" loading="lazy" className="h-full w-full object-cover" /> : <i className="fas fa-image text-2xl text-gray-300"></i>}
      </button>
      <div className="flex-1 space-y-2">
        <input className="adm-input" dir="ltr" name={name} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="رابط الصورة أو ارفع من جهازك" />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="adm-btn-light" onClick={() => setLib(true)}>
            <i className="fas fa-images"></i> {value ? 'تغيير من المكتبة' : 'اختيار من المكتبة'}
          </button>
          <button type="button" className="adm-btn-light" disabled={busy} onClick={() => fileRef.current?.click()}>
            <i className={`fas ${busy ? 'fa-spinner fa-spin' : 'fa-upload'}`}></i> {busy ? 'جاري الرفع...' : 'رفع صورة'}
          </button>
          {value && (
            <button type="button" className="adm-btn-light text-red-600" onClick={() => onChange('')}>
              <i className="fas fa-trash"></i> إزالة
            </button>
          )}
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/x-icon" className="hidden" onChange={pick} />
      </div>
      {lib && <MediaPicker current={value} onSelect={([url]) => url && onChange(url)} onClose={() => setLib(false)} />}
    </div>
  );
}

function emptyItem(fields) {
  return Object.fromEntries(fields.filter((f) => f.name).map((f) => [f.name, f.type === 'list' ? [] : f.type === 'number' ? 0 : f.type === 'select' ? f.options[0][0] : '']));
}

function itemTitle(item, i) {
  const v = item.title || item.label || item.name || item.q || item.text || item.alt || '';
  return `${i + 1}. ${String(v).replace(/\*/g, '').slice(0, 60)}`;
}

function ListField({ field, value, onChange }) {
  const items = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState(null);
  const [lib, setLib] = useState(false);
  // First image field of the item (e.g. slide background), used for thumbnails and "add many images".
  const imgField = field.fields.find((f) => f.type === 'image')?.name;
  const set = (next) => onChange(next);
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
    setOpen(j);
  };
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="rounded-xl border border-gray-200 bg-gray-50">
          <div className="flex items-center gap-1 p-2">
            <button type="button" className="flex-1 truncate px-2 py-1 text-right text-sm font-bold text-gray-700" onClick={() => setOpen(open === i ? null : i)}>
              <i className={`fas fa-chevron-${open === i ? 'down' : 'left'} ml-2 text-xs text-gray-400`}></i>
              {imgField && (
                <span className="ml-2 inline-flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-200 align-middle">
                  {item[imgField] ? <img src={item[imgField]} alt="" loading="lazy" className="h-full w-full object-cover" /> : <i className="fas fa-image text-gray-400"></i>}
                </span>
              )}
              {itemTitle(item, i)}
            </button>
            <button type="button" title="لأعلى" className="h-9 w-9 rounded-lg text-gray-500 hover:bg-white" onClick={() => move(i, -1)}><i className="fas fa-arrow-up"></i></button>
            <button type="button" title="لأسفل" className="h-9 w-9 rounded-lg text-gray-500 hover:bg-white" onClick={() => move(i, 1)}><i className="fas fa-arrow-down"></i></button>
            <button
              type="button"
              title="حذف"
              className="h-9 w-9 rounded-lg text-red-500 hover:bg-white"
              onClick={() => confirm('حذف هذا العنصر؟') && set(items.filter((_, k) => k !== i))}
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
          {open === i && (
            <div className="space-y-4 border-t border-gray-200 bg-white p-4">
              <Fields fields={field.fields} data={item} onChange={(v) => set(items.map((x, k) => (k === i ? v : x)))} />
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        className="adm-btn-light w-full border-dashed"
        onClick={() => {
          set([...items, emptyItem(field.fields)]);
          setOpen(items.length);
        }}
      >
        <i className="fas fa-plus"></i> إضافة عنصر
      </button>
      {imgField && (
        <>
          <button type="button" className="adm-btn-light w-full border-dashed" onClick={() => setLib(true)}>
            <i className="fas fa-images"></i> إضافة عدة عناصر دفعة واحدة من مكتبة الصور
          </button>
          {lib && (
            <MediaPicker
              multiple
              onClose={() => setLib(false)}
              onSelect={(urls) => urls.length && set([...items, ...urls.map((url) => ({ ...emptyItem(field.fields), [imgField]: url }))])}
            />
          )}
        </>
      )}
    </div>
  );
}

function Fields({ fields, data, onChange }) {
  const set = (name, v) => onChange({ ...data, [name]: v });
  return fields.map((f, i) => {
    if (f.type === 'heading') return <h3 key={i} className="border-b pb-2 pt-4 text-lg font-black text-primary">{f.label}</h3>;
    const v = data?.[f.name];
    let input;
    switch (f.type) {
      case 'textarea':
        input = <textarea className="adm-input min-h-[90px]" value={v ?? ''} onChange={(e) => set(f.name, e.target.value)} />;
        break;
      case 'number':
        input = <input type="number" className="adm-input" dir="ltr" value={v ?? 0} onChange={(e) => set(f.name, e.target.value)} />;
        break;
      case 'image':
        input = <ImageField value={v} onChange={(x) => set(f.name, x)} />;
        break;
      case 'list':
        input = <ListField field={f} value={v} onChange={(x) => set(f.name, x)} />;
        break;
      case 'select':
        input = (
          <select className="adm-input" value={v ?? ''} onChange={(e) => set(f.name, e.target.value)}>
            {f.options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        );
        break;
      case 'toggle':
        return (
          <label key={f.name} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <span className="text-sm font-bold text-gray-700">{f.label}</span>
            <span className="relative inline-flex shrink-0 items-center">
              <input type="checkbox" className="peer sr-only" checked={!!v} onChange={(e) => set(f.name, e.target.checked)} />
              <span className="h-7 w-12 rounded-full bg-gray-300 transition peer-checked:bg-green-500 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40"></span>
              <span className="absolute right-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:-translate-x-5"></span>
            </span>
          </label>
        );
      case 'color':
        input = (
          <div className="flex items-center gap-2">
            <input type="color" className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-gray-300 bg-white p-1" value={/^#[0-9a-f]{6}$/i.test(v || '') ? v : '#000000'} onChange={(e) => set(f.name, e.target.value)} />
            <input className="adm-input" dir="ltr" value={v ?? ''} onChange={(e) => set(f.name, e.target.value)} placeholder="#1E3A8A" />
          </div>
        );
        break;
      case 'icon':
        input = (
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><i className={`fas ${v || 'fa-question'}`}></i></span>
            <input className="adm-input" dir="ltr" value={v ?? ''} onChange={(e) => set(f.name, e.target.value)} placeholder="fa-truck" />
          </div>
        );
        break;
      default:
        input = <input className="adm-input" dir={f.type === 'link' ? 'ltr' : undefined} value={v ?? ''} onChange={(e) => set(f.name, e.target.value)} />;
    }
    return (
      <div key={f.name}>
        <label className="adm-label">{f.label}</label>
        {input}
        {f.hint && <p className="mt-1 text-xs text-gray-500">{f.hint}</p>}
        {f.type === 'icon' && (
          <p className="mt-1 text-xs text-gray-500">
            اختر اسم أيقونة من <a className="text-primary underline" href="https://fontawesome.com/search?o=r&m=free&s=solid" target="_blank" rel="noopener">Font Awesome</a> واكتبه بالشكل fa-اسم
          </p>
        )}
      </div>
    );
  });
}

/** Generic editor for a section or the settings. */
export function SchemaForm({ fields, initial, sectionKey, previewHref }) {
  const [data, setData] = useState(initial || {});
  const [state, setState] = useState(null);
  const [pending, start] = useTransition();
  const run = (fn, okMsg) =>
    start(async () => {
      try {
        setData(await fn());
        setState({ ok: okMsg });
      } catch {
        setState({ error: 'حدث خطأ، حاول مرة أخرى' });
      }
    });
  const save = () => run(() => (sectionKey ? saveSection(sectionKey, JSON.stringify(data)) : saveSettings(JSON.stringify(data))), 'تم الحفظ ونشر التعديلات على الموقع ✓');
  const restore = () =>
    confirm('استعادة المحتوى الافتراضي لهذا القسم؟ سيتم استبدال المحتوى الحالي.') &&
    run(() => (sectionKey ? restoreSection(sectionKey) : restoreSettings()), 'تمت استعادة المحتوى الافتراضي');
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="adm-card space-y-5">
        <Fields fields={fields} data={data} onChange={setData} />
      </div>
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t bg-white/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-xl md:border">
        <button className="adm-btn" disabled={pending}>
          <i className={`fas ${pending ? 'fa-spinner fa-spin' : 'fa-save'}`}></i> حفظ ونشر
        </button>
        {previewHref && (
          <a href={previewHref} target="_blank" className="adm-btn-light"><i className="fas fa-eye"></i> معاينة</a>
        )}
        <button type="button" className="adm-btn-light" onClick={restore} disabled={pending}>
          <i className="fas fa-undo"></i> استعادة الافتراضي
        </button>
        <div className="w-full md:w-auto md:flex-1"><Notice state={state} /></div>
      </div>
    </form>
  );
}

/** Sections list: show/hide + drag & drop ordering (with arrow buttons for touch screens). */
export function SectionList({ sections, fixed }) {
  const [items, setItems] = useState(sections);
  const [drag, setDrag] = useState(null);
  const [, start] = useTransition();
  const persist = (next) => {
    setItems(next);
    start(() => reorderSections(next.map((s) => s.key)));
  };
  const move = (from, to) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    next.splice(to, 0, next.splice(from, 1)[0]);
    persist(next);
  };
  const toggle = (key) => {
    const s = items.find((x) => x.key === key);
    setItems(items.map((x) => (x.key === key ? { ...x, enabled: !x.enabled } : x)));
    start(() => setSectionEnabled(key, !s.enabled));
  };
  return (
    <ul className="space-y-2">
      {items.map((s, i) => {
        const isFixed = fixed.includes(s.key);
        return (
          <li
            key={s.key}
            draggable={!isFixed}
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => drag !== null && !isFixed && move(drag, i)}
            onDragEnd={() => setDrag(null)}
            className={`flex items-center gap-2 rounded-xl border bg-white p-3 shadow-sm ${drag === i ? 'opacity-50' : ''} ${s.enabled ? '' : 'opacity-60'}`}
          >
            <span className={`hidden w-6 text-center text-gray-400 sm:block ${isFixed ? '' : 'cursor-grab'}`}>
              <i className={`fas ${isFixed ? 'fa-thumbtack' : 'fa-grip-vertical'}`}></i>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-gray-800">{s.label}</p>
              <p className="text-xs text-gray-400">
                {isFixed ? 'موضع ثابت' : `الترتيب ${i + 1}`}
                {SECTION_HINTS[s.key] && <span className="text-gray-500"> · {SECTION_HINTS[s.key]}</span>}
              </p>
            </div>
            {!isFixed && (
              <>
                <button type="button" title="لأعلى" className="h-9 w-9 rounded-lg text-gray-500 hover:bg-gray-100" onClick={() => move(i, i - 1)}><i className="fas fa-arrow-up"></i></button>
                <button type="button" title="لأسفل" className="h-9 w-9 rounded-lg text-gray-500 hover:bg-gray-100" onClick={() => move(i, i + 1)}><i className="fas fa-arrow-down"></i></button>
              </>
            )}
            <button
              type="button"
              onClick={() => toggle(s.key)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${s.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
              title="إظهار / إخفاء"
            >
              <i className={`fas ${s.enabled ? 'fa-eye' : 'fa-eye-slash'} ml-1`}></i>
              {s.enabled ? 'ظاهر' : 'مخفي'}
            </button>
            <Link href={`/admin/sections/${s.key}`} className="adm-btn px-3"><i className="fas fa-pen"></i><span className="hidden sm:inline">تعديل</span></Link>
          </li>
        );
      })}
    </ul>
  );
}

export function PostForm({ post, saved }) {
  const [state, action, pending] = useActionState(savePost, saved ? { ok: 'تم الحفظ' } : null);
  const [cover, setCover] = useState(post?.cover || '');
  const [, start] = useTransition();
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={post?.id || ''} />
      <input type="hidden" name="cover" value={cover} />
      <div className="adm-card space-y-5">
        <div>
          <label className="adm-label">عنوان المقال</label>
          <input name="title" required className="adm-input text-lg" defaultValue={post?.title} />
        </div>
        <div>
          <label className="adm-label">الرابط (slug)</label>
          <input name="slug" className="adm-input" defaultValue={post?.slug} placeholder="يُنشأ تلقائيًا من العنوان لو تركته فارغًا" />
        </div>
        <div>
          <label className="adm-label">صورة الغلاف</label>
          <ImageField value={cover} onChange={setCover} />
        </div>
        <div>
          <label className="adm-label">ملخص قصير (يظهر في قائمة المقالات)</label>
          <textarea name="excerpt" className="adm-input min-h-[80px]" defaultValue={post?.excerpt} />
        </div>
        <div>
          <label className="adm-label">محتوى المقال</label>
          <textarea name="content" className="adm-input min-h-[420px] font-mono text-sm leading-7" defaultValue={post?.content} />
          <p className="mt-1 text-xs leading-6 text-gray-500">
            التنسيق: <code>## عنوان فرعي</code> — <code>**نص عريض**</code> — <code>- عنصر قائمة</code> — <code>[نص الرابط](https://...)</code> — <code>![وصف](رابط الصورة)</code>
          </p>
        </div>
      </div>
      <div className="adm-card space-y-5">
        <h3 className="text-lg font-black text-primary">SEO</h3>
        <div>
          <label className="adm-label">Meta Title (اختياري، الافتراضي هو العنوان)</label>
          <input name="meta_title" className="adm-input" defaultValue={post?.meta_title} />
        </div>
        <div>
          <label className="adm-label">Meta Description (اختياري، الافتراضي هو الملخص)</label>
          <textarea name="meta_description" className="adm-input" defaultValue={post?.meta_description} />
        </div>
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" name="published" defaultChecked={post ? post.published : true} className="h-5 w-5" /> منشور
        </label>
      </div>
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t bg-white/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-xl md:border">
        <button className="adm-btn" disabled={pending}><i className={`fas ${pending ? 'fa-spinner fa-spin' : 'fa-save'}`}></i> حفظ</button>
        {post?.slug && <a href={`/blog/${encodeURIComponent(post.slug)}`} target="_blank" className="adm-btn-light"><i className="fas fa-eye"></i> عرض</a>}
        {post?.id && (
          <button type="button" className="adm-btn-light text-red-600" onClick={() => confirm('حذف المقال نهائيًا؟') && start(() => deletePost(post.id))}>
            <i className="fas fa-trash"></i> حذف
          </button>
        )}
        <div className="w-full md:w-auto md:flex-1"><Notice state={state} /></div>
      </div>
    </form>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      <Notice state={state} />
      <div>
        <label className="adm-label">البريد الإلكتروني</label>
        <input name="email" type="email" required autoComplete="username" dir="ltr" className="adm-input" />
      </div>
      <div>
        <label className="adm-label">كلمة المرور</label>
        <input name="password" type="password" required autoComplete="current-password" dir="ltr" className="adm-input" />
      </div>
      <button className="adm-btn w-full py-3" disabled={pending}>{pending ? 'جاري الدخول...' : 'تسجيل الدخول'}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="adm-card max-w-lg space-y-4">
      <Notice state={state} />
      {[['current', 'كلمة المرور الحالية'], ['next', 'كلمة المرور الجديدة'], ['confirm', 'تأكيد كلمة المرور الجديدة']].map(([n, l]) => (
        <div key={n}>
          <label className="adm-label">{l}</label>
          <input name={n} type="password" required dir="ltr" className="adm-input" autoComplete={n === 'current' ? 'current-password' : 'new-password'} />
        </div>
      ))}
      <button className="adm-btn" disabled={pending}>تغيير كلمة المرور</button>
    </form>
  );
}
