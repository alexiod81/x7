// Stampa gli HTML di build.py in PDF: node sito/tools/omaggio/print.cjs (dalla radice del repo)
const { chromium } = require('playwright');
const path = require('path');
const here = __dirname;
(async () => {
const out = path.resolve(here, '../../public/omaggio');
const NAMES = { 'it-ru': 'Paroloop_24_carte_russo.pdf', 'it-en': 'Paroloop_24_carte_inglese.pdf', 'en-it': 'Paroloop_24_Italian_word_cards.pdf', 'ru-it': 'Paroloop_24_kartochki_italyanskiy.pdf' };
const b = await chromium.launch();
const p = await b.newPage();
for (const [k, name] of Object.entries(NAMES)) {
  await p.goto('file://' + path.join(here, 'out', k + '.html'));
  await p.pdf({ path: path.join(out, name), format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log(name);
}
await b.close();
})();
