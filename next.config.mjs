/** @type {import('next').NextConfig} */
export default {
  serverExternalPackages: ['@electric-sql/pglite'],
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: '8mb' } },
};
