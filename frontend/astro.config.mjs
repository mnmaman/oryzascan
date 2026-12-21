// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: import.meta.env.SITE_URL,
  base: import.meta.env.BASE_PATH || '/',
  output: 'static',
  adapter: cloudflare(),
});