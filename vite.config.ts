import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Absolute URLs for link previews.
 *
 * X/Twitter, Facebook and most crawlers reject relative og:image paths, so the
 * placeholders in index.html are filled from `SITE_URL` at build time:
 *
 *   SITE_URL=https://example.com bun run build
 *
 * The value normally comes from `.env.production` (a public URL, not a secret).
 * When neither is set the build stays root-relative and drops the canonical
 * link instead of pointing it at a host we do not own.
 */
function siteUrlPlugin(origin: string) {
  return {
    name: 'llm-cosmos:site-url',
    transformIndexHtml(html: string) {
      if (!origin) {
        return html.replace(/\s*<link rel="canonical"[^>]*>/, '').replaceAll('%SITE_URL%', '');
      }
      return html.replaceAll('%SITE_URL%', origin);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const origin = (process.env.SITE_URL ?? env.SITE_URL ?? '').trim().replace(/\/+$/, '');

  return {
    plugins: [react(), siteUrlPlugin(origin)],
    build: {
      target: 'es2022',
      assetsInlineLimit: 0,
    },
  };
});
