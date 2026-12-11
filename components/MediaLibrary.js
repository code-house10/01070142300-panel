'use client';
// Media library: full admin page (MediaManager) + a picker modal used by every image field (MediaPicker).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { uploadImage, listMedia, deleteMedia, addMediaUrl } from '@/app/admin/actions';

const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/x-icon';

/** Smaller preview for ImageKit images; other URLs unchanged. */
const thumb = (url) => (/^https:\/\/ik\.imagekit\.io\//.test(url || '') ? `${url}${url.includes('?') ? '&' : '?'}tr=w-320,q-70,f-auto` : url);
const kb = (n) => (n ? (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`) : '');

function useMedia() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    try {
      setItems(await listMedia());
      setError('');
    } catch {
      setError('تعذر تحميل المكتبة');
      setItems((x) => x || []);
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  return { items, setItems, error, setError, reload };
}

/** Uploads files one by one (each request stays under the size limit) and reports progress. */
function useUploader(onUploaded) {
  const [progress, setProgress] = useState(null); // { done, total }
  const [errors, setErrors] = useState([]);
  const upload = async (fileList) => {
    const files = [...(fileList || [])];
    if (!files.length) return [];
    const errs = [];
    const added = [];
    setErrors([]);
    setProgress({ done: 0, total: files.length });
    for (const [i, file] of files.entries()) {
      if (file.size > MAX_SIZE) errs.push(`${file.name}: حجم الصورة أكبر من 5 ميجا`);
      else {
        const fd = new FormData();
        fd.append('file', file);
        const res = await uploadImage(fd).catch(() => ({ error: 'فشل الرفع' }));
        if (res.error) errs.push(`${file.name}: ${res.error}`);
        else {
          added.push(res.item);
          onUploaded(res.item);
        }
      }
      setProgress({ done: i + 1, total: files.length });
    }
    setErrors(errs);
    setProgress(null);
    return added;
  };
  return { upload, progress, errors };
}

function DropZone({ onFiles, progress, compact }) {
  const ref = useRef(null);
  const [over, setOver] = useState(false);
  const busy = !!progress;
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!busy) onFiles(e.dataTransfer.files);
      }}
      className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-center transition ${compact ? 'p-4' : 'p-8'} ${over ? 'border-primary bg-primary/5' : 'border-gray-300 bg-gray-50'}`}
    >
      {busy ? (
        <>
          <i className="fas fa-spinner fa-spin text-2xl text-primary"></i>
          <p className="font-bold text-gray-700">جاري رفع {progress.done} من {progress.total}...</p>
          <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-gray-200">
            <div className="h-full bg-primary transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }}></div>
          </div>
        </>
      ) : (
        <>
          <i className="fas fa-cloud-upload-alt text-3xl text-gray-400"></i>
          <p className="text-sm text-gray-600">اسحب الصور وأفلتها هنا، أو</p>
          <button type="button" className="adm-btn" onClick={() => ref.current?.click()}>
            <i className="fas fa-upload"></i> اختر صورًا من جهازك (يمكن اختيار أكثر من صورة)
          </button>
          <p className="text-xs text-gray-400">JPG, PNG, WEBP, GIF, ICO — حتى 5 ميجا للصورة، وتُضغط تلقائيًا إلى WebP</p>
        </>
      )}
      <input
        ref={ref}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}

function Errors({ list }) {
  if (!list?.length) return null;
  return (
    <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      {list.map((e, i) => <p key={i}>{e}</p>)}
    </div>
  );
}

function Toolbar({ filter, setFilter, search, setSearch, children }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input className="adm-input sm:max-w-xs" placeholder="بحث باسم الصورة..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <select className="adm-input sm:w-44" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">كل الصور</option>
        <option value="used">المستخدمة في الموقع</option>
        <option value="unused">غير المستخدمة</option>
      </select>
      <div className="flex flex-wrap gap-2 sm:mr-auto">{children}</div>
    </div>
  );
}

function useFiltered(items) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const shown = useMemo(() => {
    const s = search.trim().toLowerCase();
    return (items || []).filter(
      (m) => (filter === 'all' || (filter === 'used') === m.used) && (!s || `${m.name} ${m.url}`.toLowerCase().includes(s)),
    );
  }, [items, filter, search]);
  return { shown, filter, setFilter, search, setSearch };
}

function Tile({ m, selected, onToggle, onOpen, actions }) {
  return (
    <div className={`group relative overflow-hidden rounded-xl border-2 bg-white transition ${selected ? 'border-primary ring-2 ring-primary/30' : 'border-gray-200'}`}>
      <button type="button" className="block aspect-square w-full bg-gray-100" onClick={onOpen} title={m.name}>
        <img src={thumb(m.url)} alt={m.name} loading="lazy" className="h-full w-full object-cover" />
      </button>
      <label className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-white/90 shadow">
        <input type="checkbox" className="h-4 w-4" checked={selected} onChange={onToggle} />
      </label>
      {m.used && <span className="absolute left-2 top-2 rounded-full bg-green-600 px-2 py-0.5 text-[10px] font-bold text-white">مستخدمة</span>}
      <div className="flex items-center gap-1 p-1.5">
        <p className="min-w-0 flex-1 truncate text-xs text-gray-600" dir="ltr" title={m.name}>{m.name}</p>
        {actions}
      </div>
    </div>
  );
}

async function confirmAndDelete(items, ids) {
  const chosen = items.filter((m) => ids.includes(m.id));
  const used = chosen.filter((m) => m.used).length;
  const msg =
    `حذف ${chosen.length} صورة نهائيًا؟` +
    (used ? `\n\nتنبيه: ${used} منها مستخدمة حاليًا في الموقع وستختفي من مكانها حتى تختار صورة بديلة.` : '');
  if (!confirm(msg)) return null;
  return deleteMedia(ids).catch(() => ({ deleted: [], error: 'حدث خطأ أثناء الحذف' }));
}

function AddUrl({ onAdded }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [err, setErr] = useState('');
  if (!open)
    return (
      <button type="button" className="adm-btn-light" onClick={() => setOpen(true)}>
        <i className="fas fa-link"></i> إضافة رابط صورة
      </button>
    );
  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      <input className="adm-input flex-1" dir="ltr" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
      <button
        type="button"
        className="adm-btn"
        onClick={async () => {
          const res = await addMediaUrl(url).catch(() => ({ error: 'حدث خطأ' }));
          if (res.error) return setErr(res.error);
          onAdded(res.item);
          setUrl('');
          setErr('');
          setOpen(false);
        }}
      >
        إضافة
      </button>
      <button type="button" className="adm-btn-light" onClick={() => setOpen(false)}>إلغاء</button>
      {err && <p className="w-full text-sm text-red-600">{err}</p>}
    </div>
  );
}

/** Full media library page: bulk upload, bulk / single delete, copy link. */
export function MediaManager() {
  const { items, setItems, error, setError } = useMedia();
  const { shown, ...flt } = useFiltered(items);
  const [selected, setSelected] = useState([]);
  const [preview, setPreview] = useState(null);
  const [copied, setCopied] = useState(null);
  const addItem = (item) => setItems((xs) => [item, ...(xs || []).filter((x) => x.id !== item.id)]);
  const { upload, progress, errors } = useUploader(addItem);
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allShown = shown.length > 0 && shown.every((m) => selected.includes(m.id));
  const remove = async (ids) => {
    const res = await confirmAndDelete(items, ids);
    if (!res) return;
    setItems((xs) => xs.filter((x) => !res.deleted.includes(x.id)));
    setSelected((s) => s.filter((x) => !res.deleted.includes(x)));
    setPreview(null);
    setError(res.error || '');
  };
  const copy = async (m) => {
    const full = m.url.startsWith('/') ? location.origin + m.url : m.url;
    await navigator.clipboard?.writeText(full).catch(() => {});
    setCopied(m.id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="adm-card space-y-3">
        <DropZone onFiles={upload} progress={progress} />
        <Errors list={errors} />
        <AddUrl onAdded={addItem} />
      </div>
      <div className="adm-card space-y-4">
        <Toolbar {...flt}>
          <button type="button" className="adm-btn-light" onClick={() => setSelected(allShown ? [] : shown.map((m) => m.id))} disabled={!shown.length}>
            <i className={`far ${allShown ? 'fa-square' : 'fa-check-square'}`}></i> {allShown ? 'إلغاء التحديد' : 'تحديد الكل'}
          </button>
          <button type="button" className="adm-btn-light text-red-600" disabled={!selected.length} onClick={() => remove(selected)}>
            <i className="fas fa-trash"></i> حذف المحدد ({selected.length})
          </button>
        </Toolbar>
        {error && <Errors list={[error]} />}
        {items === null ? (
          <p className="py-10 text-center text-gray-400"><i className="fas fa-spinner fa-spin"></i> جاري التحميل...</p>
        ) : !shown.length ? (
          <p className="py-10 text-center text-gray-400">لا توجد صور</p>
        ) : (
          <>
            <p className="text-xs text-gray-500">{shown.length} صورة</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {shown.map((m) => (
                <Tile
                  key={m.id}
                  m={m}
                  selected={selected.includes(m.id)}
                  onToggle={() => toggle(m.id)}
                  onOpen={() => setPreview(m)}
                  actions={
                    <>
                      <button type="button" title="نسخ الرابط" className="h-8 w-8 shrink-0 rounded-lg text-gray-500 hover:bg-gray-100" onClick={() => copy(m)}>
                        <i className={`fas ${copied === m.id ? 'fa-check text-green-600' : 'fa-copy'}`}></i>
                      </button>
                      <button type="button" title="حذف" className="h-8 w-8 shrink-0 rounded-lg text-red-500 hover:bg-red-50" onClick={() => remove([m.id])}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </>
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
      {preview && (
        <Modal onClose={() => setPreview(null)} title={preview.name}>
          <div className="space-y-3 p-4">
            <img src={preview.url} alt={preview.name} className="mx-auto max-h-[60vh] rounded-lg object-contain" />
            <input readOnly dir="ltr" className="adm-input text-xs" value={preview.url} onFocus={(e) => e.target.select()} />
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
              {preview.used ? <span className="font-bold text-green-700">مستخدمة في الموقع</span> : <span>غير مستخدمة</span>}
              {preview.size ? <span>· {kb(preview.size)}</span> : null}
              <button type="button" className="adm-btn-light mr-auto" onClick={() => copy(preview)}><i className="fas fa-copy"></i> نسخ الرابط</button>
              <button type="button" className="adm-btn-light text-red-600" onClick={() => remove([preview.id])}><i className="fas fa-trash"></i> حذف</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children, footer }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" onClick={onClose} dir="rtl">
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <h3 className="min-w-0 flex-1 truncate text-lg font-black text-neutral-900">{title}</h3>
          <button type="button" className="h-10 w-10 rounded-lg text-gray-500 hover:bg-gray-100" onClick={onClose} title="إغلاق"><i className="fas fa-times"></i></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t bg-gray-50 px-4 py-3">{footer}</div>}
      </div>
    </div>
  );
}

/**
 * Picker modal. multiple=false: clicking an image selects it immediately.
 * multiple=true: tick several images then press "إضافة". onSelect receives an array of URLs.
 */
export function MediaPicker({ multiple = false, onSelect, onClose, current }) {
  const { items, setItems, error } = useMedia();
  const { shown, ...flt } = useFiltered(items);
  const [selected, setSelected] = useState([]);
  const addItem = (item) => setItems((xs) => [item, ...(xs || []).filter((x) => x.id !== item.id)]);
  const { upload, progress, errors } = useUploader(addItem);
  const pick = (m) => {
    if (!multiple) {
      onSelect([m.url]);
      onClose();
    } else setSelected((s) => (s.includes(m.url) ? s.filter((x) => x !== m.url) : [...s, m.url]));
  };
  const uploadAndMaybePick = async (files) => {
    const added = await upload(files);
    if (multiple) setSelected((s) => [...s, ...added.map((a) => a.url).filter((u) => !s.includes(u))]);
    else if (added.length === 1) {
      onSelect([added[0].url]);
      onClose();
    }
  };
  return (
    <Modal
      title={multiple ? 'اختر صورًا من المكتبة' : 'اختر صورة من المكتبة'}
      onClose={onClose}
      footer={
        multiple && (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="adm-btn" disabled={!selected.length} onClick={() => { onSelect(selected); onClose(); }}>
              <i className="fas fa-check"></i> إضافة {selected.length ? `(${selected.length})` : ''}
            </button>
            <button type="button" className="adm-btn-light" onClick={onClose}>إلغاء</button>
            <span className="text-xs text-gray-500">تُضاف الصور بنفس ترتيب اختيارها</span>
          </div>
        )
      }
    >
      <div className="space-y-4 p-4">
        <DropZone onFiles={uploadAndMaybePick} progress={progress} compact />
        <Errors list={errors} />
        <Toolbar {...flt} />
        {error && <Errors list={[error]} />}
        {items === null ? (
          <p className="py-10 text-center text-gray-400"><i className="fas fa-spinner fa-spin"></i> جاري التحميل...</p>
        ) : !shown.length ? (
          <p className="py-10 text-center text-gray-400">لا توجد صور — ارفع صورًا من الأعلى</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {shown.map((m) => {
              const order = selected.indexOf(m.url);
              const isCurrent = !multiple && m.url === current;
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => pick(m)}
                  title={m.name}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-gray-100 transition hover:border-primary ${order >= 0 || isCurrent ? 'border-primary ring-2 ring-primary/30' : 'border-transparent'}`}
                >
                  <img src={thumb(m.url)} alt={m.name} loading="lazy" className="h-full w-full object-cover" />
                  {order >= 0 && <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">{order + 1}</span>}
                  {isCurrent && <span className="absolute right-1 top-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">الحالية</span>}
                  {m.used && <span className="absolute bottom-1 left-1 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white" title="مستخدمة في الموقع"></span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
