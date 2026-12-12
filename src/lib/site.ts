/** Indirizzo pubblico del sito (canonical, sitemap). Da cambiare quando il dominio definitivo è collegato. */
export const SITE = 'https://app.paroloop.com';
/** Pagine pubbliche indicizzabili dai motori di ricerca; tutto il resto è noindex. */
export const isPublicPath = (p: string) =>
	p === '/' || p === '/russo' || p === '/alfabeto' || p.startsWith('/alfabeto/') || p === '/en' || p === '/en/percorso' || p === '/en/suoni' || p.startsWith('/en/suoni/') ||
	p === '/italiano/ru' || p === '/italiano/en' || /^\/italiano\/(ru|en)\/suoni(\/|$)/.test(p);
