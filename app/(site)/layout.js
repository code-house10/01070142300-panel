import Script from 'next/script';
import { getSettings, getSection } from '@/lib/content';
import { Header, Footer, Floating, TopBanner } from '@/components/Chrome';
import SiteScripts from '@/components/SiteScripts';
import ReviewsWidget from '@/components/ReviewsWidget';

export const revalidate = 3600; // pages are also revalidated instantly on every admin save

const gtmIds = (s) => String(s.gtmIds || '').split(/[\s,]+/).filter((id) => /^GTM-[A-Z0-9]+$/.test(id));

export async function generateMetadata() {
  const s = await getSettings();
  return {
    metadataBase: new URL(s.siteUrl || 'http://localhost:3000'),
    title: { default: s.metaTitle || s.siteName, template: `%s | ${s.shortName || s.siteName}` },
    description: s.metaDescription,
    keywords: s.keywords,
    alternates: { canonical: '/' },
    icons: s.favicon ? { icon: s.favicon } : undefined,
    openGraph: {
      type: 'website',
      locale: 'ar_EG',
      siteName: s.siteName,
      title: s.metaTitle || s.siteName,
      description: s.metaDescription,
      images: s.ogImage ? [s.ogImage] : undefined,
    },
  };
}

export default async function SiteLayout({ children }) {
  const [s, header, footer, reviews] = await Promise.all([getSettings(), getSection('header'), getSection('footer'), getSection('reviews')]);
  const ids = gtmIds(s);
  const business = {
    '@context': 'https://schema.org',
    '@type': 'MovingCompany',
    name: s.siteName,
    telephone: s.phone,
    contactPoint: s.showPhone2 && s.phone2 ? [{ '@type': 'ContactPoint', telephone: s.phone2, contactType: 'customer service' }] : undefined,
    url: s.siteUrl,
    image: s.ogImage ? new URL(s.ogImage, s.siteUrl).href : undefined,
    address: footer?.data?.address ? { '@type': 'PostalAddress', streetAddress: footer.data.address, addressCountry: 'EG' } : undefined,
    sameAs: [s.facebook, s.twitter, s.instagram].filter(Boolean),
  };
  return (
    <>
      {ids.map((id) => (
        <Script
          key={id}
          id={`gtm-${id}`}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`,
          }}
        />
      ))}
      {ids.map((id) => (
        <noscript key={id}>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${id}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }}></iframe>
        </noscript>
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, '\\u003c') }} />
      <TopBanner s={s} />
      {header?.enabled !== false && <Header d={header?.data} s={s} />}
      <main>{children}</main>
      {footer?.enabled !== false && <Footer d={footer?.data} s={s} />}
      <Floating s={s} />
      {reviews?.enabled && <ReviewsWidget title={reviews.data?.title || 'تقييمات عملائنا'} items={(reviews.data?.items || []).filter((r) => r.text)} />}
      <SiteScripts />
    </>
  );
}
