// Controlli automatici sugli articoli del blog (lanciare dalla cartella sito/: node tools/controlla_articoli.mjs).
import { readdirSync, readFileSync, existsSync } from 'node:fs';
const dir = 'src/content/blog';
const pages = new Set(['/', '/libri', '/metodo', '/famiglie', '/adulti', '/scuole', '/abbonamento', '/russo', '/inglese', '/blog', '/chi-siamo', '/contatti']);
const posts = readdirSync(dir).filter((f) => f.endsWith('.md'));
const slugs = new Set(posts.map((f) => f.replace(/\.md$/, '')));
let errors = 0;
const err = (f, m) => { errors++; console.error(`✗ ${f}: ${m}`); };
for (const f of posts) {
  const txt = readFileSync(`${dir}/${f}`, 'utf8');
  const body = txt.split(/^---$/m).slice(2).join('---');
  const words = body.split(/\s+/).filter(Boolean).length;
  if (words < 450 || words > 1600) err(f, `${words} parole (450–1600)`);
  if (!/^\*\*[^*]+\*\*/m.test(body.trim())) err(f, 'il primo paragrafo deve aprire con la risposta in grassetto');
  for (const m of body.matchAll(/\]\((\/[^)#\s]*)\)/g)) {
    const p = m[1].replace(/\/$/, '') || '/';
    if (!pages.has(p) && !(p.startsWith('/blog/') && slugs.has(p.slice(6))) && !p.startsWith('/libri/')) err(f, `link interno sconosciuto ${p}`);
  }
  if (/paroloop/i.test(body) === false && !/\]\(\//.test(body) && !/app\.paroloop\.com/.test(body)) console.warn(`! ${f}: nessun link interno nel testo (il riquadro finale c'è comunque)`);
  for (const m of body.matchAll(/[А-Яа-яЁё]{4,}/g)) if (!/[́ёЁ]/.test(m[0]) && !/́/.test(body.slice(m.index, m.index + m[0].length + 1))) err(f, `parola russa senza accento: ${m[0]}`);
  if (/\d+\s?%/.test(body) && !/sources:/.test(txt)) err(f, 'percentuali senza fonti');
}
const csv = 'blog/calendario.csv';
if (existsSync(csv)) {
  const rows = readFileSync(csv, 'utf8').trim().split('\n').slice(1);
  const titles = rows.map((r) => r.split(',')[3]);
  if (new Set(titles).size !== titles.length) err(csv, 'titoli doppi nel calendario');
}
console.log(errors ? `${errors} problemi` : `OK: ${posts.length} articoli controllati`);
process.exit(errors ? 1 : 0);
