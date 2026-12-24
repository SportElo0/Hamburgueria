import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Lives inside a bigger repository: keep this folder as the project root.
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  // The posts (JPEGs + agenda.json) are copied into conteudo/ by scripts/conteudo.mjs before the build.
  outputFileTracingIncludes: {
    '/agenda': ['./conteudo/agenda.json'],
    '/api/publico/**': ['./conteudo/**/*'],
    '/api/arquivo/**': ['./conteudo/**/*'],
    '/api/instagram/**': ['./conteudo/agenda.json'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ];
  },
};

export default nextConfig;
