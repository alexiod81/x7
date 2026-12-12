// Elenco delle pagine SEO gratuite (alessio 12/12/2026): usato per sitemap, indicizzazione e link tra le pagine.
export type SeoPage = { path: string; label: string; emoji: string; lang: 'en' | 'ru' };
export const SEO_PAGES: SeoPage[] = [
	{ path: '/it-en/giorni-della-settimana', label: 'Giorni della settimana in inglese', emoji: '📅', lang: 'en' },
	{ path: '/it-en/alfabeto', label: 'Alfabeto inglese e pronuncia delle lettere', emoji: '🔤', lang: 'en' },
	{ path: '/it-en/mesi', label: 'Mesi dell’anno in inglese', emoji: '🗓️', lang: 'en' },
	{ path: '/it-en/numeri', label: 'Numeri in inglese', emoji: '🔢', lang: 'en' },
	{ path: '/it-en/colori', label: 'Colori in inglese', emoji: '🎨', lang: 'en' },
	{ path: '/it-ru/saluti', label: 'Saluti in russo: ciao, grazie, buongiorno', emoji: '👋', lang: 'ru' },
	{ path: '/it-ru/frasi', label: 'Frasi in russo per tutti i giorni', emoji: '💬', lang: 'ru' },
	{ path: '/it-ru/corsivo', label: 'Corsivo russo', emoji: '✍️', lang: 'ru' },
	{ path: '/it-ru/numeri', label: 'Numeri in russo', emoji: '🔢', lang: 'ru' },
	{ path: '/it-ru/tastiera', label: 'Tastiera russa online', emoji: '⌨️', lang: 'ru' }
];
export const SEO_PATHS = new Set(SEO_PAGES.map((p) => p.path));
