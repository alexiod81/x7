import { SEO_PATHS } from './seo/pagine';
/** Indirizzo pubblico del sito (canonical, sitemap). Da cambiare quando il dominio definitivo è collegato. */
export const SITE = 'https://app.paroloop.com';
/** Pagine pubbliche indicizzabili dai motori di ricerca; tutto il resto è noindex. */
export const isPublicPath = (p: string) =>
	SEO_PATHS.has(p) || p === '/' || p === '/it-ru' || p === '/it-ru/alfabeto' || p.startsWith('/it-ru/alfabeto/') || p === '/it-en' || p === '/it-en/percorso' || p === '/it-en/suoni' || p.startsWith('/it-en/suoni/') ||
	p === '/ru-it' || p === '/en-it' || /^\/(ru|en)-it\/suoni(\/|$)/.test(p);
