/** Indirizzo pubblico del sito (canonical, sitemap). Da cambiare quando il dominio definitivo è collegato. */
export const SITE = 'https://x7.3dtandarts.com';
/** Pagine pubbliche indicizzabili dai motori di ricerca; tutto il resto è noindex. */
export const isPublicPath = (p: string) => p === '/' || p === '/alfabeto' || p.startsWith('/alfabeto/');
