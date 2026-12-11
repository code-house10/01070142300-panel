// Field definitions for the admin editors. The same definitions drive the form UI and server-side cleaning.
const t = (name, label, extra) => ({ name, label, type: 'text', ...extra });
const ta = (name, label, extra) => ({ name, label, type: 'textarea', ...extra });
const link = (name, label, extra) => ({ name, label, type: 'link', ...extra });
const img = (name, label = 'الصورة', extra) => ({ name, label, type: 'image', ...extra });
const num = (name, label, extra) => ({ name, label, type: 'number', ...extra });
const icon = (name = 'icon', label = 'الأيقونة') => ({ name, label, type: 'icon' });
const list = (name, label, fields, extra) => ({ name, label, type: 'list', fields, ...extra });
const heading = (label) => ({ type: 'heading', label });

const TITLE_HINT = 'للون المميز ضع الكلمة بين نجمتين *هكذا*، وكل سطر جديد يظهر كسطر جديد في العنوان.';
const CALL_HINT = 'اكتب call لفتح نافذة الاتصال، أو رابط مثل #services أو /blog';
const linkFields = [t('label', 'النص'), link('href', 'الرابط')];
const cardFields = [icon(), t('title', 'العنوان'), ta('text', 'الوصف')];

export const SECTION_FIELDS = {
  header: [list('links', 'روابط القائمة', linkFields)],
  hero: [
    list('slides', 'الشرائح (اضغط على الشريحة لتغيير صورتها ونصوصها)', [
      img('image', 'صورة خلفية الشريحة', { hint: 'يفضل صورة عرضية بمقاس 1920×1080 تقريبًا' }),
      t('alt', 'وصف الصورة (Alt) لمحركات البحث'),
      t('badge', 'شارة صغيرة فوق العنوان (اختياري)'),
      ta('title', 'العنوان', { hint: TITLE_HINT }),
      ta('text', 'الوصف'),
      t('btn1Label', 'الزر الأول - النص'),
      link('btn1Href', 'الزر الأول - الرابط', { hint: CALL_HINT }),
      t('btn2Label', 'الزر الثاني - النص'),
      link('btn2Href', 'الزر الثاني - الرابط', { hint: CALL_HINT }),
    ]),
  ],
  about: [
    t('eyebrow', 'عنوان صغير'),
    ta('title', 'العنوان', { hint: TITLE_HINT }),
    ta('text', 'الوصف'),
    list('cards', 'البطاقات', [...cardFields, { name: 'color', label: 'لون الأيقونة', type: 'select', options: [['primary', 'أزرق'], ['secondary', 'ذهبي']] }]),
  ],
  coverage: [
    ta('title', 'العنوان', { hint: TITLE_HINT }),
    ta('text', 'الوصف'),
    t('featuresTitle', 'عنوان المميزات'),
    list('features', 'المميزات', [t('text', 'الميزة')]),
    img('image', 'صورة قسم «نقل عفش في القاهرة» (الصورة الجانبية)'),
    t('imageAlt', 'وصف الصورة (Alt)'),
    t('areasTitle', 'عنوان المناطق'),
    list('areas', 'بطاقات المناطق «🌇 خدماتنا تغطي كل المناطق» (اضغط على البطاقة لتغيير صورتها)', [img('image', 'صورة البطاقة'), icon(), t('title', 'اسم المنطقة'), ta('text', 'الوصف')]),
    heading('صندوق العروض'),
    t('offerTitle', 'عنوان العرض (اتركه فارغًا لإخفاء الصندوق)'),
    ta('offerText', 'نص العرض'),
    t('offerButton', 'نص زر الاتصال'),
    t('offerNote', 'ملاحظة أسفل الزر'),
  ],
  services: [t('eyebrow', 'عنوان صغير'), ta('title', 'العنوان', { hint: TITLE_HINT }), list('items', 'الخدمات', cardFields)],
  process: [ta('title', 'العنوان'), ta('text', 'الوصف'), t('button', 'نص الزر (يفتح نافذة الاتصال)'), list('steps', 'الخطوات', [t('title', 'العنوان'), ta('text', 'الوصف')])],
  fleet: [ta('title', 'العنوان', { hint: TITLE_HINT }), list('items', 'الأسباب', cardFields)],
  gallery: [ta('title', 'العنوان', { hint: TITLE_HINT }), ta('text', 'الوصف'), list('images', 'الصور', [img('image'), t('alt', 'وصف الصورة (Alt)')])],
  stats: [list('items', 'الأرقام', [num('target', 'الرقم'), t('prefix', 'قبل الرقم (مثل +)'), t('suffix', 'بعد الرقم (مثل %)'), t('label', 'الوصف')])],
  testimonials: [ta('title', 'العنوان'), list('items', 'الآراء', [img('image', 'صورة العميل'), ta('text', 'الرأي'), t('name', 'الاسم'), t('role', 'الوصف (مثل: عميل من القاهرة)')])],
  blog: [ta('title', 'العنوان', { hint: TITLE_HINT }), num('count', 'عدد المقالات المعروضة'), t('button', 'نص زر كل المقالات')],
  map: [ta('title', 'العنوان'), t('address', 'العنوان المكتوب'), t('mapQuery', 'البحث في خرائط جوجل (العنوان أو اسم المكان)')],
  faq: [ta('title', 'العنوان'), list('items', 'الأسئلة', [t('q', 'السؤال'), ta('a', 'الإجابة')])],
  reviews: [
    t('title', 'عنوان الصندوق'),
    list('items', 'التقييمات (أضف تقييمات عملاء حقيقية فقط)', [
      t('name', 'اسم العميل'),
      t('area', 'المنطقة'),
      { name: 'rating', label: 'التقييم', type: 'select', options: [['5', '★★★★★'], ['4', '★★★★'], ['3', '★★★']] },
      ta('text', 'نص التقييم'),
    ]),
  ],
  footer: [
    t('title', 'اسم الشركة'),
    ta('text', 'نبذة'),
    t('col1Title', 'عنوان العمود الأول'),
    list('col1Links', 'روابط العمود الأول', linkFields),
    t('col2Title', 'عنوان العمود الثاني'),
    list('col2Links', 'روابط العمود الثاني', linkFields),
    t('contactTitle', 'عنوان عمود التواصل'),
    t('address', 'العنوان'),
    t('hours', 'مواعيد العمل'),
    t('copyright', 'حقوق النشر', { hint: '{year} = السنة الحالية تلقائيًا' }),
  ],
};

/** Short description under each section name on the dashboard, so the right section is easy to find. */
export const SECTION_HINTS = {
  hero: 'صور ونصوص شرائح السلايدر أعلى الصفحة',
  coverage: 'قسم «نقل عفش في القاهرة» وصورته + بطاقات «🌇 خدماتنا تغطي كل المناطق» وصورها + صندوق العروض',
  gallery: 'صور معرض الأعمال',
  testimonials: 'آراء العملاء وصورهم',
};

export const SETTINGS_FIELDS = [
  heading('بيانات الموقع'),
  t('siteName', 'اسم الشركة الكامل'),
  t('shortName', 'الاسم المختصر (يظهر مكان الشعار لو مفيش شعار)'),
  link('siteUrl', 'رابط الموقع الأساسي (للـ SEO و Sitemap)', { hint: 'مثال: https://dreamtrans.com' }),
  img('logo', 'الشعار'),
  num('logoWidth', 'عرض الشعار بالبكسل'),
  img('favicon', 'أيقونة المتصفح Favicon'),
  heading('التواصل'),
  t('phone', 'رقم الهاتف'),
  t('whatsapp', 'رقم واتساب (بالصيغة الدولية مثل 2010...)'),
  link('facebook', 'رابط فيسبوك (يظهر الزر العائم لو موجود)'),
  link('twitter', 'رابط تويتر / X'),
  link('instagram', 'رابط إنستجرام'),
  t('headerCtaText', 'نص زر الهيدر'),
  t('callButtonText', 'نص زر الاتصال العائم'),
  t('modalTitle', 'عنوان نافذة تأكيد الاتصال'),
  heading('Google Tag Manager'),
  t('gtmIds', 'معرّف GTM', { hint: 'مثال: GTM-ABC1234 — ويمكن كتابة أكثر من معرّف بينهم فاصلة' }),
  heading('SEO العام'),
  t('metaTitle', 'عنوان الصفحة الرئيسية (Meta Title)'),
  ta('metaDescription', 'الوصف (Meta Description)'),
  ta('keywords', 'الكلمات المفتاحية (مفصولة بفاصلة)'),
  img('ogImage', 'صورة المشاركة (Open Graph)'),
];

const SAFE_URL = /^(\/|#|https?:\/\/|tel:|mailto:|call$)/i;

/** Keep only known fields, coerce types, block unsafe URLs. */
export function cleanData(fields, input) {
  const out = {};
  const src = input && typeof input === 'object' ? input : {};
  for (const f of fields) {
    if (!f.name) continue;
    const v = src[f.name];
    switch (f.type) {
      case 'number':
        out[f.name] = Number.isFinite(Number(v)) ? Number(v) : 0;
        break;
      case 'list':
        out[f.name] = (Array.isArray(v) ? v : []).slice(0, 200).map((item) => cleanData(f.fields, item));
        break;
      case 'link':
      case 'image': {
        const s = String(v ?? '').trim().slice(0, 2000);
        out[f.name] = !s || SAFE_URL.test(s) ? s : '';
        break;
      }
      case 'icon':
        out[f.name] = String(v ?? '').replace(/[^a-z0-9- ]/gi, '').slice(0, 60);
        break;
      case 'select':
        out[f.name] = f.options.some(([k]) => k === v) ? v : f.options[0][0];
        break;
      default:
        out[f.name] = String(v ?? '').slice(0, 10000);
    }
  }
  return out;
}
