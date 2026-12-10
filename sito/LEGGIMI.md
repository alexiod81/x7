# paroloop.com, il sito promozionale

Sito statico (Astro) separato dal portale: il portale è il Worker `x7` su app.paroloop.com, questo è il Worker `paroloop-sito` su paroloop.com.

- `npm install` e `npm run build` dalla cartella `sito/` → `dist/`.
- Dati: `src/data/site.ts` (personaggi, volumi, link, prezzi). Quando un volume esce su Amazon: `published: true` e `amazon: '<link>'`. Quando i prezzi Lemon Squeezy sono pronti: `PRICES`.
- Testi dei libri e parole: letti in build da `../content/ru-it/` (gli stessi del portale).
- Blog: `src/content/blog/*.md`, calendario e regole in `blog/LEGGIMI.md`, controlli con `node tools/controlla_articoli.mjs`.
- Il sito ha il suo `tsconfig.json` e `astro.config.mjs` punta Vite su quello: il tsconfig del portale nella cartella sopra non va letto.

## Pubblicazione su Cloudflare (una volta)
Workers & Pages → Create → Import a repository → `alexiod81/x7`:
- Project name `paroloop-sito`, Root directory `sito`
- Build command `npm run build`, Deploy command `npx wrangler deploy`
- Variabile `NODE_VERSION` = `22`
Poi Settings → Domains & Routes → Custom domain `paroloop.com` (e `www.paroloop.com` con redirect a paroloop.com).
