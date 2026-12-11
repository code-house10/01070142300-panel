// Header, footer, top banner and floating call/WhatsApp buttons (markup mirrors the original index.html).
import Link from 'next/link';
import { telHref, waHref, asciiUrl } from '@/lib/content';

const list = (v) => (Array.isArray(v) ? v : []);
const phone2Of = (s) => (s.showPhone2 && String(s.phone2 || '').trim()) || '';
const whatsappOf = (s) => (s.showWhatsapp && String(s.whatsapp || '').replace(/\D/g, '')) || '';

function Logo({ s, width, className = '' }) {
  return s.logo ? (
    <img src={asciiUrl(s.logo)} alt={`شعار ${s.siteName}`} style={{ width: `${width}px`, height: 'auto' }} className={className} />
  ) : (
    <span className={`text-xl md:text-2xl font-black text-primary whitespace-nowrap ${className}`}>{s.shortName}</span>
  );
}

/** Optional banner above the header, managed from the settings page. */
export function TopBanner({ s }) {
  if (!s.showBanner || (!s.bannerImage && !s.bannerText)) return null;
  const width = Number(s.bannerWidth) > 0 ? `${Number(s.bannerWidth)}px` : '100%';
  const height = Number(s.bannerHeight) > 0 ? `${Number(s.bannerHeight)}px` : undefined;
  const href = s.bannerLink === 'call' ? telHref(s.phone) : s.bannerLink;
  const inner = s.bannerImage ? (
    <img src={asciiUrl(s.bannerImage)} alt={s.bannerAlt || s.bannerText || s.siteName} decoding="async" className="block w-full" style={{ height: height || 'auto', objectFit: 'cover' }} />
  ) : (
    <p className="px-4 py-2 text-center text-sm md:text-base font-bold leading-relaxed" style={{ color: s.bannerTextColor || '#fff', minHeight: height }}>
      {s.bannerText}
    </p>
  );
  return (
    <div className="top-banner w-full overflow-hidden" style={{ backgroundColor: s.bannerBg || undefined }}>
      <div className="mx-auto" style={{ maxWidth: width }}>
        {href ? (
          <a href={href} className="block" target={/^https?:/i.test(href) ? '_blank' : undefined} rel="noopener noreferrer">
            {inner}
          </a>
        ) : (
          inner
        )}
      </div>
    </div>
  );
}

/** Phone number shown as text with an animated ringing icon. */
function PhoneText({ phone, className = '' }) {
  return (
    <a href={telHref(phone)} className={`header-phone inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-secondary/10 px-3 py-0.5 font-extrabold text-primary ${className}`}>
      <i className="fas fa-phone-alt animate-ring text-secondary text-[0.8em]"></i>
      <span dir="ltr" className="tracking-wider">{phone}</span>
    </a>
  );
}

export function Header({ d, s }) {
  const links = list(d?.links);
  const brandMain = s.mobileBrandMain ?? s.shortName;
  const brandSub = s.mobileBrandSub ?? '';
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-soft border-b border-gray-100">
      <nav className="container mx-auto px-3 md:px-8 py-2 lg:py-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 lg:flex lg:justify-between">
          <Link href="/" className={`items-center gap-3 justify-self-start ${s.logo ? 'flex' : 'hidden lg:flex'}`}>
            <Logo s={s} width={s.logoWidth || 95} className="object-contain max-w-[56px] sm:max-w-[80px] lg:max-w-none" />
          </Link>
          {!s.logo && <span className="lg:hidden" aria-hidden="true"></span>}
          <div className="lg:hidden flex flex-col items-center text-center leading-tight">
            <Link href="/" className="whitespace-nowrap text-[15px] min-[380px]:text-[17px] sm:text-xl font-black">
              <span style={{ color: s.mobileBrandMainColor || '#1E3A8A' }}>{brandMain}</span>
              {brandSub && <span style={{ color: s.mobileBrandSubColor || '#F59E0B' }}> {brandSub}</span>}
            </Link>
            {s.showMobileHeaderPhone !== false && s.phone && <PhoneText phone={s.phone} className="mt-1 text-[13px] min-[380px]:text-sm" />}
          </div>
          <div className="hidden lg:flex items-center space-x-8 space-x-reverse font-bold text-gray-600">
            {links.map((l, i) => (
              <a key={i} href={l.href} className={i === 0 ? 'text-primary hover:text-secondary transition-colors' : 'hover:text-primary transition-colors'}>
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3 justify-self-end">
            <a href={telHref(s.phone)} className="hidden md:flex bg-secondary hover:bg-secondary-hover text-white font-bold px-6 py-2.5 rounded-full shadow-glow transition-all transform hover:scale-105">
              <i className="fas fa-phone-alt ml-2"></i> {s.headerCtaText}
            </a>
            <button id="mobile-menu-button" aria-label="القائمة" className="lg:hidden text-2xl text-primary p-2">
              <i className="fas fa-bars"></i>
            </button>
          </div>
        </div>
      </nav>
      <div id="mobile-menu" className="lg:hidden hidden bg-white border-t border-gray-100 absolute w-full shadow-lg max-h-[80vh] overflow-y-auto">
        <div className="p-4 flex flex-col items-center justify-center border-b border-gray-100">
          <Logo s={s} width={120} className="mb-2" />
          {s.logo && <span className="text-primary font-bold">{s.shortName}</span>}
        </div>
        {links.map((l, i) => (
          <a
            key={i}
            href={l.href}
            className={i === 0 ? 'block text-right py-3 px-6 text-primary font-bold bg-gray-50 border-r-4 border-primary' : 'block text-right py-3 px-6 hover:bg-gray-50 border-b border-gray-100'}
          >
            {l.label}
          </a>
        ))}
        <div className="flex flex-wrap items-center justify-center gap-2 p-4">
          {[s.phone, phone2Of(s)].filter(Boolean).map((p) => <PhoneText key={p} phone={p} className="text-base py-1.5" />)}
          {whatsappOf(s) && (
            <a href={waHref(s.whatsapp, s.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-green-500 px-4 py-1.5 font-extrabold text-white">
              <i className="fab fa-whatsapp text-lg"></i> واتساب
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer({ d, s }) {
  if (!d) return null;
  const socials = [
    ['facebook-f', s.facebook],
    ['twitter', s.twitter],
    ['instagram', s.instagram],
  ];
  const phone2 = phone2Of(s);
  return (
    <footer className="bg-neutral-900 text-gray-400 pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-12 text-right">
          <div className="md:col-span-1">
            <h4 className="text-2xl font-black text-white mb-6">{d.title}</h4>
            <p className="mb-6 leading-relaxed">{d.text}</p>
            <div className="flex items-center space-x-4 space-x-reverse">
              {socials.map(([icon, url]) => (
                <a key={icon} href={url || '#'} aria-label={icon} target={url ? '_blank' : undefined} rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-secondary hover:text-white transition-all">
                  <i className={`fab fa-${icon}`}></i>
                </a>
              ))}
            </div>
          </div>
          {[
            [d.col1Title, d.col1Links],
            [d.col2Title, d.col2Links],
          ].map(([title, links], i) => (
            <div key={i}>
              <h4 className="text-xl font-bold text-white mb-6">{title}</h4>
              <ul className="space-y-3">
                {list(links).map((l, j) => (
                  <li key={j}>
                    <a href={l.href} className="hover:text-secondary transition-colors">{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="text-xl font-bold text-white mb-6">{d.contactTitle}</h4>
            <ul className="space-y-4">
              <li className="flex items-start"><i className="fas fa-map-marker-alt mt-1 ml-3 text-secondary"></i><span>{d.address}</span></li>
              <li className="flex items-start"><i className="fas fa-phone-alt mt-1 ml-3 text-secondary"></i><span>{d.hours}</span></li>
              <li className="flex items-start"><i className="fas fa-mobile-alt mt-1 ml-3 text-secondary"></i><a href={telHref(s.phone)} dir="ltr" className="hover:text-secondary">{s.phone}</a></li>
              {phone2 && (
                <li className="flex items-start"><i className="fas fa-mobile-alt mt-1 ml-3 text-secondary"></i><a href={telHref(phone2)} dir="ltr" className="hover:text-secondary">{phone2}</a></li>
              )}
              {whatsappOf(s) && (
                <li className="flex items-start"><i className="fab fa-whatsapp mt-1 ml-3 text-green-500"></i><a href={waHref(s.whatsapp, s.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="hover:text-secondary">واتساب</a></li>
              )}
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-16 pt-8 text-center text-sm">
          <p>{String(d.copyright || '').replace('{year}', new Date().getFullYear())}</p>
        </div>
      </div>
    </footer>
  );
}

/** Floating pill: animated ringing icon + the phone number as text. Dials directly (no confirmation step). */
function CallFab({ phone, label, tone = 'secondary' }) {
  const bg = tone === 'primary' ? 'bg-primary call-fab-primary' : 'bg-secondary';
  return (
    <a href={telHref(phone)} aria-label={`اتصل ${phone}`} className={`call-fab group flex items-center gap-2 ${bg} text-white rounded-full py-1.5 pr-1.5 pl-4 md:pl-5 border-2 border-white transform hover:scale-105 transition-transform`}>
      <span className="relative flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-full bg-white">
        <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-60"></span>
        <i className={`fas fa-phone-volume relative text-base md:text-lg animate-ring ${tone === 'primary' ? 'text-primary' : 'text-secondary'}`}></i>
      </span>
      <span className="flex flex-col items-start leading-none">
        {label && <span className="text-[11px] font-bold opacity-90 mb-0.5">{label}</span>}
        <span dir="ltr" className="text-base md:text-lg font-black tracking-wider">{phone}</span>
      </span>
    </a>
  );
}

export function Floating({ s }) {
  const phone2 = phone2Of(s);
  const wa = whatsappOf(s);
  return (
    <>
      {s.facebook && (
        <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 bg-blue-600 text-white w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-2xl border-2 border-white transform hover:scale-110 transition-transform group" aria-label="Follow us on Facebook">
          <i className="fab fa-facebook-f text-2xl"></i>
        </a>
      )}
      <div className="fixed bottom-4 left-4 md:bottom-6 md:left-3 z-40 flex flex-col items-end gap-2">
        {wa && (
          <a href={waHref(wa, s.whatsappMessage)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="wa-fab relative flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-full bg-green-500 text-white border-2 border-white shadow-2xl transform hover:scale-110 transition-transform">
            <i className="fab fa-whatsapp text-2xl md:text-3xl"></i>
          </a>
        )}
        {phone2 && <CallFab phone={phone2} tone="primary" />}
        {s.phone && <CallFab phone={s.phone} label={s.callButtonText} />}
      </div>
    </>
  );
}
