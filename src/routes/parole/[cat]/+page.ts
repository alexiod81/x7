import { error } from '@sveltejs/kit';
import { categories, words } from '#lib/content';

export function entries() {
	return categories.map((c) => ({ cat: c.id }));
}

export function load({ params }) {
	const cat = categories.find((c) => c.id === params.cat);
	if (!cat) error(404, 'Gruppo non trovato');
	// prima le parole dei libri, poi quelle in più, in ordine di corso
	const ws = words.filter((w) => w.cat === cat.id).sort((a, b) => (a.origin === b.origin ? 0 : a.origin === 'book' ? -1 : 1));
	return { cat, words: ws };
}
