'use client';
// Side reviews tab (left edge, vertically centered). Collapsed it is a slim tab, so it never covers content.
import { useEffect, useState } from 'react';

const Stars = ({ n }) => (
  <span className="text-secondary" aria-label={`${n} من 5`}>
    {Array.from({ length: 5 }, (_, i) => <i key={i} className={`fa${i < n ? 's' : 'r'} fa-star text-xs`}></i>)}
  </span>
);

export default function ReviewsWidget({ title, items }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const total = items.length;
  useEffect(() => {
    if (!open || total < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % total), 6000);
    return () => clearInterval(t);
  }, [open, total]);
  if (!total) return null;
  const avg = (items.reduce((s, r) => s + (Number(r.rating) || 5), 0) / total).toFixed(1);
  const r = items[i % total];
  return (
    <div className="fixed left-0 top-1/2 z-40 flex -translate-y-1/2 items-center">
      <div
        className={`overflow-hidden transition-all duration-500 ${open ? 'w-[280px] opacity-100' : 'w-0 opacity-0'}`}
        aria-hidden={!open}
      >
        <div className="w-[280px] rounded-l-none rounded-r-2xl border-y-4 border-r-4 border-secondary bg-white p-5 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-black text-primary">{title}</p>
            <button onClick={() => setOpen(false)} aria-label="إغلاق" className="text-gray-300 hover:text-gray-500"><i className="fas fa-times"></i></button>
          </div>
          <div key={i} className="min-h-[150px] animate-[fadeIn_.5s_ease]">
            <i className="fas fa-quote-right mb-2 text-2xl text-primary/10"></i>
            <p className="mb-3 text-sm leading-relaxed text-gray-600">{r.text}</p>
            <div className="flex items-center gap-3 border-t pt-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-white">{String(r.name || '؟').trim()[0]}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-neutral-900">{r.name}</p>
                <p className="text-xs text-gray-500"><Stars n={Number(r.rating) || 5} /> {r.area && <span className="mr-1">· {r.area}</span>}</p>
              </div>
            </div>
          </div>
          {total > 1 && (
            <div className="mt-3 flex items-center justify-between">
              <button onClick={() => setI((i + 1) % total)} aria-label="التالي" className="h-8 w-8 rounded-full bg-neutral-100 text-primary hover:bg-primary hover:text-white"><i className="fas fa-chevron-right text-xs"></i></button>
              <span className="text-xs text-gray-400">{(i % total) + 1} / {total}</span>
              <button onClick={() => setI((i - 1 + total) % total)} aria-label="السابق" className="h-8 w-8 rounded-full bg-neutral-100 text-primary hover:bg-primary hover:text-white"><i className="fas fa-chevron-left text-xs"></i></button>
            </div>
          )}
        </div>
      </div>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex flex-col items-center gap-2 rounded-r-xl bg-secondary px-2 py-4 text-white shadow-glow transition hover:bg-secondary-hover"
      >
        <i className="fas fa-star animate-pulse"></i>
        <span className="text-sm font-black" style={{ writingMode: 'vertical-rl' }}>{title}</span>
        <span className="rounded-full bg-white/25 px-1.5 text-xs font-bold">{avg}</span>
      </button>
    </div>
  );
}
