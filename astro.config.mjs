import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

const resolvedSite =
  process.env.CF_PAGES_URL || process.env.SITE_URL || process.env.APP_URL || undefined;

export default defineConfig({
  output: 'static',
  ...(resolvedSite && /^https?:\/\//i.test(resolvedSite) ? { site: resolvedSite } : {}),
  integrations: [svelte()],
  image: {
    // Astro optimizes local assets to WebP/AVIF at build time via Sharp
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  vite: {
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  },
});
