# Messa online su Cloudflare Pages

Il sito è statico: Cloudflare Pages lo ricostruisce da solo a ogni modifica su `main`.

1. Cloudflare → **Workers & Pages** → **Create** → scheda **Pages** → **Connect to Git**.
2. Scegli il repository **x7** (autorizza l'app Cloudflare su GitHub se lo chiede).
3. Impostazioni di build:
   - Framework preset: **None**
   - Build command: `npm run build`
   - Build output directory: `build`
   - Variabile d'ambiente: `NODE_VERSION` = `22`
4. **Save and Deploy**. Dopo un paio di minuti il sito è su `x7-xxx.pages.dev`.
5. Nel progetto Pages → **Custom domains** → **Set up a custom domain** → `x7.3dtandarts.com`.
   Poiché i DNS di 3dtandarts.com sono già su Cloudflare, il record viene creato in automatico.

Il sito ha `noindex` e `robots.txt` che blocca i motori di ricerca: non compare nelle ricerche.
