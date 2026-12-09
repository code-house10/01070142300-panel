/** @type {import('next').NextConfig} */
export default {
  serverExternalPackages: ['@electric-sql/pglite', 'sharp'],
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: '8mb' } },
  async headers() {
    // Bundled photos rarely change: let browsers and the CDN cache them for a week.
    return [{ source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] }];
  },
};
