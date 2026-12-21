// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: import.meta.env.SITE_URL,
  base: import.meta.env.BASE_PATH || '/',
  output: 'static',
});