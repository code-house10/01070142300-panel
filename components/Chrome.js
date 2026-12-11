// Header, footer, floating buttons and the call modal (markup mirrors the original index.html).
import Link from 'next/link';
import { CallLink } from './Sections';
import { telHref, asciiUrl } from '@/lib/content';

const list = (v) => (Array.isArray(v) ? v : []);

function Logo({ s, width, className = '' }) {
  return s.logo ? (
    <img src={asciiUrl(s.logo)} alt={`شعار ${s.siteName}`} style={{ width: `${width}px`, height: 'auto' }} className={className} />
  ) : (
    <span className={`text-xl md:text-2xl font-black text-primary whitespace-nowrap ${className}`}>{s.shortName}</span>
  );
}

export function Header({ d, s }) {
  const links = list(d?.links);
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-soft border-b border-gray-100">
      <nav className="container mx-auto px-4 md:px-8 py-3">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <Logo s={s} width={s.logoWidth || 95} className="object-contain" />
            {s.logo && <span className="lg:hidden text-sm font-extrabold text-primary leading-tight">{s.shortName}</span>}
          </Link>
          <div className="hidden lg:flex items-center space-x-8 space-x-reverse font-bold text-gray-600">
            {links.map((l, i) => (
              <a key={i} href={l.href} className={i === 0 ? 'text-primary hover:text-secondary transition-colors' : 'hover:text-primary transition-colors'}>
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <a href={telHref(s.phone)} className="hidden md:flex bg-secondary hover:bg-secondary-hover text-white font-bold px-6 py-2.5 rounded-full shadow-glow transition-all transform hover:scale-105">
              <i className="fas fa-phone-alt ml-2"></i> {s.headerCtaText}
            </a>
            <button id="mobile-menu-button" aria-label="القائمة" className="lg:hidden text-2xl text-primary p-2">
              <i className="fas fa-bars"></i>
            </button>
          </div>
        </div>
      </nav>
      <div id="mobile-menu" className="lg:hidden hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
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

export function Floating({ s }) {
  return (
    <>
      {s.facebook && (
        <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 bg-blue-600 text-white w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-2xl border-2 border-white transform hover:scale-110 transition-transform group" aria-label="Follow us on Facebook">
          <i className="fab fa-facebook-f text-2xl"></i>
        </a>
      )}
      <div className="fixed bottom-4 left-4 md:bottom-6 md:left-3 z-40 flex flex-col space-y-2">
        <CallLink phone={s.phone} className="flex items-center justify-center bg-secondary text-white font-bold px-6 py-2 rounded-full shadow-glow transform hover:scale-105 transition-transform group border-2 border-white" aria-label="Call Now">
          <i className="fas fa-phone text-xl group-hover:animate-ring -scale-x-100"></i>
          <span className="text-lg tracking-wider mr-2">{s.callButtonText}</span>
        </CallLink>
      </div>
      <div id="call-modal" className="fixed inset-0 z-[100] hidden bg-neutral-900/90 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100 p-6 text-center relative border-t-8 border-green-500">
          <button id="close-modal-x" aria-label="إغلاق" className="absolute top-3 right-4 text-gray-300 hover:text-gray-500 transition-colors">
            <i className="fas fa-times text-xl"></i>
          </button>
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 relative">
            <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-20"></div>
            <i className="fas fa-phone-volume text-4xl text-green-600 animate-pulse"></i>
          </div>
          <h3 className="text-2xl font-black text-gray-800 mb-6">{s.modalTitle}</h3>
          <a id="confirm-call" href={telHref(s.phone)} className="flex flex-col items-center justify-center w-full py-4 rounded-xl bg-gradient-to-r from-green-600 to-green-500 text-white shadow-xl shadow-green-500/40 hover:shadow-green-500/60 hover:-translate-y-1 transition-all duration-300 group border-b-4 border-green-700 active:border-b-0 active:translate-y-1 ring-2 ring-offset-2 ring-green-500">
            <div className="flex items-center gap-3">
              <i className="fas fa-phone -scale-x-100 text-3xl group-hover:animate-bounce"></i>
              <span className="text-3xl font-black">اتصل الآن</span>
            </div>
            <span className="text-sm font-medium mt-1 opacity-90 bg-white/20 px-4 py-0.5 rounded-full shadow-inner font-mono tracking-widest" dir="ltr">{s.phone}</span>
          </a>
          <button id="close-modal" className="mt-6 text-gray-400 text-sm font-medium hover:text-gray-600 transition-colors underline">إلغاء</button>
        </div>
      </div>
    </>
  );
}
