import { error } from '@sveltejs/kit';
import { categoriesEn, wordsEn } from '#lib/en';

export function entries() {
	return categoriesEn.filter((c) => wordsEn.some((w) => w.cat === c.id)).map((c) => ({ cat: c.id }));
}

export function load({ params }) {
	const cat = categoriesEn.find((c) => c.id === params.cat);
	if (!cat) error(404, 'Gruppo non trovato');
	const ws = wordsEn.filter((w) => w.cat === cat.id).sort((a, b) => (a.origin === b.origin ? a.volume - b.volume : a.origin === 'book' ? -1 : 1));
	return { cat, words: ws };
}
