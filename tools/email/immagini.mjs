// Genera le immagini PNG per le email di accesso (le email non leggono SVG né web font ovunque).
// Uso: node tools/email/immagini.mjs  (dalla radice del repo; serve sito/node_modules per i font)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '../..');
const out = resolve(root, 'sito/public/img/email');
mkdirSync(out, { recursive: true });
const font = (p) => 'data:font/woff2;base64,' + readFileSync(resolve(root, 'sito/node_modules/@fontsource', p)).toString('base64');
const svg = (n) => 'data:image/svg+xml;base64,' + readFileSync(resolve(root, 'sito/public/img/amici', n + '.svg')).toString('base64');
const css = `@font-face{font-family:B;font-weight:800;src:url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')})}
*{margin:0;box-sizing:border-box} body{background:transparent}`;
const shots = {
  // intestazione: Lup + marchio
  'intestazione.png': [560, 96, `<div style="display:flex;align-items:center;justify-content:center;gap:14px;height:96px;background:#FFF8EE">
     <img src="${svg('lup')}" style="height:54px"><span style="font-family:B;font-weight:800;font-size:50px;color:#2A2438;letter-spacing:-1px;line-height:1">Paroloop</span></div>`],
  // gli amici che salutano, in fondo alla scheda
  'amici.png': [600, 110, `<div style="display:flex;align-items:flex-end;justify-content:center;gap:0;height:110px;padding-bottom:4px;background:#fff">
     ${['dario_esulta','kalyna_esulta','milo_esulta','fleur_esulta','tomas_esulta','romy_esulta','esmee_esulta'].map(n=>`<img src="${svg(n)}" style="flex:none;height:${n.startsWith('tomas')?66:n.startsWith('milo')?96:82}px">`).join('')}
     <img src="${svg('lup')}" style="flex:none;height:34px;margin-left:4px"></div>`]
};
const b = await chromium.launch();
const p = await b.newPage({ deviceScaleFactor: 2 });
for (const [file, [w, h, html]] of Object.entries(shots)) {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<style>${css}</style>${html}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: resolve(out, file), clip: { x: 0, y: 0, width: w, height: h } });
}
await b.close();
console.log('ok', out);
