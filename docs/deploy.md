# Messa online su Cloudflare

GitHub custodisce il codice. Cloudflare, a ogni modifica su `main`, scarica il codice,
costruisce il sito (`npm run build` → cartella `build/`) e lo pubblica.

Il progetto è un **Worker con file statici** chiamato `x7` (configurazione in `wrangler.jsonc`):

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`

Dominio: nel Worker `x7` → **Settings → Domains & Routes → Add → Custom domain** → `x7.3dtandarts.com`.
Poiché i DNS di 3dtandarts.com sono già su Cloudflare, il record viene creato in automatico.

Il sito ha `noindex` e `robots.txt` che blocca i motori di ricerca.
