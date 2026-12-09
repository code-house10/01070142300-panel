// Public-site section renderers. Markup mirrors the original index.html 1:1; only content comes from the DB.
import Link from 'next/link';
import { rich, optImg, optSrcSet } from '@/lib/content';

const H = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const list = (v) => (Array.isArray(v) ? v : []);

/** Link that opens the call-confirmation modal (handled in SiteScripts). */
export function CallLink({ phone, className, children, ...rest }) {
  return (
    <a href="#" data-phone={phone} className={className} {...rest}>
      {children}
    </a>
  );
}

function HeroButton({ label, href, primary, phone }) {
  if (!label) return null;
  const cls = primary
    ? 'bg-primary hover:bg-primary-light text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg border border-primary-light'
    : 'bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-lg font-bold backdrop-blur-sm transition-all border border-white/30';
  return href === 'call' ? <CallLink phone={phone} className={cls}>{label}</CallLink> : <a href={href || '#'} className={cls}>{label}</a>;
}

function Hero({ d, s }) {
  return (
    <section className="relative bg-neutral-900">
      <div className="swiper hero-swiper-container">
        <div className="swiper-wrapper">
          {list(d.slides).map((sl, i) => (
            <div key={i} className="swiper-slide hero-slider-slide">
              <img src={optImg(sl.image, 1920)} srcSet={optSrcSet(sl.image, [640, 1024, 1440, 1920])} sizes="100vw" alt={sl.alt || ''} decoding="async" {...(i ? { loading: 'lazy' } : { fetchPriority: 'high' })} />
              <div className="hero-overlay">
                {sl.badge && <span className="bg-secondary text-white px-4 py-1 rounded-full text-sm font-bold mb-4 w-fit animate-pulse">{sl.badge}</span>}
                {i === 0 ? (
                  <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight max-w-3xl" {...H(rich(sl.title))} />
                ) : (
                  <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight text-white" {...H(rich(sl.title))} />
                )}
                {sl.text && <p className="text-lg md:text-xl text-gray-200 max-w-2xl mb-8">{sl.text}</p>}
                {(sl.btn1Label || sl.btn2Label) && (
                  <div className="flex gap-4">
                    <HeroButton label={sl.btn1Label} href={sl.btn1Href} primary phone={s.phone} />
                    <HeroButton label={sl.btn2Label} href={sl.btn2Href} phone={s.phone} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="swiper-pagination"></div>
      </div>
    </section>
  );
}

function About({ d }) {
  return (
    <section id="about" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary font-bold tracking-wider text-sm uppercase">{d.eyebrow}</span>
          <h2 className="text-3xl md:text-5xl font-black mt-2 text-neutral-900" {...H(rich(d.title))} />
          <div className="w-20 h-1 bg-secondary mx-auto mt-6 rounded-full"></div>
          <p className="text-gray-600 max-w-2xl mx-auto mt-6 text-lg leading-relaxed">{d.text}</p>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          {list(d.cards).map((c, i) => (
            <div key={i} className="bg-neutral-50 p-10 rounded-3xl text-center service-card border border-gray-100">
              <div
                className={`w-20 h-20 ${c.color === 'secondary' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'} rounded-2xl flex items-center justify-center mx-auto mb-6`}
              >
                <i className={`fas ${c.icon} text-4xl`}></i>
              </div>
              <h3 className="text-2xl font-bold text-neutral-900 mb-3">{c.title}</h3>
              <p className="text-gray-600">{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Coverage({ d, s }) {
  return (
    <section id="coverage" className="py-20 bg-neutral-100">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-12 items-center mb-16">
          <div className="w-full md:w-1/2">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-neutral-900 leading-snug" {...H(rich(d.title, 'text-primary'))} />
            <p className="text-gray-600 text-lg mb-6 leading-relaxed">{d.text}</p>
            <div className="bg-white p-6 rounded-2xl shadow-sm border-r-4 border-secondary">
              <h3 className="text-xl font-bold mb-4 text-neutral-800">{d.featuresTitle}</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-700">
                {list(d.features).map((f, i) => (
                  <li key={i} className="flex items-center">
                    <i className="fas fa-check text-secondary ml-2"></i> {f.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="w-full md:w-1/2">
            {d.image && (
              <img src={optImg(d.image, 900)} loading="lazy" decoding="async" className="rounded-3xl shadow-2xl w-full object-cover transform rotate-2 hover:rotate-0 transition-all duration-500" alt={d.imageAlt || ''} />
            )}
          </div>
        </div>

        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-neutral-900">{d.areasTitle}</h3>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {list(d.areas).map((a, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-soft service-card group">
              <div className="relative h-56 overflow-hidden">
                <img src={optImg(a.image, 640)} alt={a.title} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                {i === 0 && <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>}
              </div>
              <div className="p-6 text-right relative">
                <div className="absolute -top-6 left-6 bg-secondary text-white w-12 h-12 flex items-center justify-center rounded-lg shadow-lg">
                  <i className={`fas ${a.icon} text-xl`}></i>
                </div>
                <h4 className="text-xl font-bold text-primary mb-3 mt-2">{a.title}</h4>
                <p className="text-gray-500 text-sm leading-relaxed">{a.text}</p>
              </div>
            </div>
          ))}
        </div>

        {d.offerTitle && (
          <div className="bg-gradient-primary text-white rounded-3xl p-10 text-center my-16 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/20 rounded-full -ml-20 -mb-20 blur-3xl"></div>
            <h3 className="text-3xl font-bold mb-4 relative z-10">{d.offerTitle}</h3>
            <p className="text-blue-100 mb-8 text-lg max-w-3xl mx-auto relative z-10">{d.offerText}</p>
            <div className="relative z-10">
              {d.offerButton && (
                <CallLink phone={s.phone} className="bg-secondary hover:bg-secondary-hover text-white font-bold px-10 py-4 rounded-xl shadow-lg transition-all transform hover:scale-105 inline-block text-lg">
                  <i className="fas fa-phone-volume ml-2"></i> {d.offerButton}
                </CallLink>
              )}
              {d.offerNote && <p className="mt-4 text-blue-200 text-sm">{d.offerNote}</p>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Services({ d }) {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-secondary font-bold tracking-wider text-sm uppercase">{d.eyebrow}</span>
          <h2 className="text-3xl md:text-4xl font-black mt-2 text-neutral-900" {...H(rich(d.title, 'text-primary'))} />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {list(d.items).map((it, i) => (
            <div key={i} className="p-6 rounded-2xl border border-gray-100 hover:border-secondary/50 hover:bg-neutral-50 transition-colors group">
              <i className={`fas ${it.icon} text-3xl text-primary mb-4 group-hover:scale-110 transition-transform block`}></i>
              <h3 className="text-xl font-bold mb-2 text-neutral-800">{it.title}</h3>
              <p className="text-gray-500 text-sm">{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Process({ d, s }) {
  return (
    <section id="process" className="py-20 bg-neutral-900 text-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="lg:w-1/3">
            <h2 className="text-3xl md:text-5xl font-black mb-6 text-white" {...H(rich(d.title))} />
            <p className="text-gray-400 text-lg mb-8">{d.text}</p>
            {d.button && (
              <CallLink phone={s.phone} className="inline-block bg-secondary text-white px-8 py-3 rounded-lg font-bold hover:bg-secondary-hover transition-colors">
                {d.button}
              </CallLink>
            )}
          </div>
          <div className="lg:w-2/3">
            <div className="timeline ml-4">
              {list(d.steps).map((st, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot">{i + 1}</div>
                  <h3 className="text-xl font-bold text-secondary mb-2">{st.title}</h3>
                  <p className="text-gray-300">{st.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fleet({ d }) {
  return (
    <section id="fleet" className="py-20 bg-neutral-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-black mb-4 text-neutral-900" {...H(rich(d.title, 'text-primary'))} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {list(d.items).map((it, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow border-b-4 border-primary">
              <div className="p-8 text-center">
                <i className={`fas ${it.icon} text-4xl text-secondary mb-4`}></i>
                <h3 className="text-xl font-bold text-neutral-900 mb-2">{it.title}</h3>
                <p className="text-gray-500 text-sm">{it.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Gallery({ d }) {
  return (
    <section id="gallery" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black mb-4 text-neutral-900" {...H(rich(d.title, 'text-primary'))} />
          {d.text && <p className="text-gray-500 max-w-2xl mx-auto">{d.text}</p>}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {list(d.images).map((g, i) => (
            <a key={i} href={g.image} target="_blank" rel="noopener" className="block rounded-2xl overflow-hidden shadow-soft group aspect-[4/3]">
              <img src={optImg(g.image, 640)} alt={g.alt || ''} title={g.alt || ''} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stats({ d }) {
  return (
    <div className="bg-primary text-white py-16">
      <div id="stats-bar" className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {list(d.items).map((it, i) => (
          <div key={i} className="flex flex-col items-center">
            <span className="counter-stat text-5xl font-black text-secondary" data-target={it.target} data-prefix={it.prefix || undefined} data-suffix={it.suffix || undefined}>
              0
            </span>
            <span className="text-blue-200 mt-2 font-medium">{it.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Testimonials({ d }) {
  return (
    <section id="testimonials" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-neutral-900" {...H(rich(d.title))} />
        <div className="relative max-w-4xl mx-auto">
          <div className="slider-container">
            <div id="slider-wrapper" className="slider-wrapper">
              {list(d.items).map((t, i) => (
                <div key={i} className="slider-slide p-4">
                  <div className="bg-neutral-50 p-10 rounded-3xl text-center shadow-lg border border-gray-100 relative">
                    <i className="fas fa-quote-right text-4xl text-primary/10 absolute top-6 right-8"></i>
                    {t.image && <img src={t.image} alt={t.name || 'Client'} loading="lazy" className="w-20 h-20 rounded-full mx-auto mb-6 border-4 border-white shadow-md" />}
                    <p className="text-gray-600 italic text-lg mb-6 leading-relaxed">{t.text}</p>
                    <p className="font-bold text-primary text-xl">{t.name}</p>
                    <p className="text-sm text-secondary font-semibold">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button id="prev-slide" aria-label="السابق" className="absolute top-1/2 -translate-y-1/2 -right-2 md:-right-4 bg-white text-primary shadow-lg rounded-full w-12 h-12 flex items-center justify-center hover:bg-primary hover:text-white transition-colors z-10">
            <i className="fas fa-chevron-right"></i>
          </button>
          <button id="next-slide" aria-label="التالي" className="absolute top-1/2 -translate-y-1/2 -left-2 md:-left-4 bg-white text-primary shadow-lg rounded-full w-12 h-12 flex items-center justify-center hover:bg-primary hover:text-white transition-colors z-10">
            <i className="fas fa-chevron-left"></i>
          </button>
        </div>
      </div>
    </section>
  );
}

function Blog({ d, posts }) {
  if (!posts?.length) return null;
  return (
    <section id="blog" className="py-20 bg-neutral-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black mb-4 text-neutral-900" {...H(rich(d.title, 'text-primary'))} />
        </div>
        <PostGrid posts={posts} />
        {d.button && (
          <div className="text-center mt-12">
            <Link href="/blog" className="inline-block bg-primary hover:bg-primary-light text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg">
              {d.button}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export function PostGrid({ posts }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {posts.map((p) => (
        <Link key={p.id} href={`/blog/${encodeURIComponent(p.slug)}`} className="bg-white rounded-2xl overflow-hidden shadow-soft service-card group block">
          <div className="relative h-56 overflow-hidden bg-neutral-200">
            {p.cover && <img src={optImg(p.cover, 640)} alt={p.title} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />}
          </div>
          <div className="p-6 text-right">
            <h3 className="text-xl font-bold text-primary mb-3">{p.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed">{p.excerpt}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function MapSection({ d }) {
  return (
    <section id="map" className="py-20 bg-neutral-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-neutral-900" {...H(rich(d.title))} />
          <p className="text-gray-500 max-w-2xl mx-auto">{d.address}</p>
        </div>
        {d.mapQuery && (
          <div className="w-full h-[450px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
            <iframe
              title={d.title || 'map'}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(d.mapQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        )}
      </div>
    </section>
  );
}

function Faq({ d }) {
  const items = list(d.items);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <section id="faq" className="py-20 bg-white">
      <script type="application/ld+json" {...H(JSON.stringify(ld).replace(/</g, '\\u003c'))} />
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-neutral-900" {...H(rich(d.title))} />
        <div className="space-y-4" id="faq-accordion">
          {items.map((f, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="accordion-button w-full flex justify-between items-center text-right text-lg font-bold p-6 focus:outline-none cursor-pointer" role="button" tabIndex={0} aria-expanded="false">
                <span className="text-neutral-800">{f.q}</span>
                <span className="text-secondary text-2xl transition-transform">
                  <i className="fas fa-plus icon-plus"></i>
                  <i className="fas fa-minus icon-minus"></i>
                </span>
              </div>
              <div className="accordion-content text-gray-600 px-6 pb-6 pr-6">
                <p>{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const RENDERERS = {
  hero: Hero, about: About, coverage: Coverage, services: Services, process: Process, fleet: Fleet,
  gallery: Gallery, stats: Stats, testimonials: Testimonials, blog: Blog, map: MapSection, faq: Faq,
};

export function Section({ section, settings, posts }) {
  const C = RENDERERS[section.key];
  return C ? <C d={section.data || {}} s={settings} posts={posts} /> : null;
}
