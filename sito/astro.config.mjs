import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://paroloop.com', trailingSlash: 'never', build: { format: 'directory' },
  integrations: [sitemap({ filter: (p) => !/\/(privacy|termini|404)\/?$/.test(p) })],
  // il tsconfig del portale (cartella sopra) non va letto: il sito ha il suo
  vite: { tsconfig: './tsconfig.json' }
});
