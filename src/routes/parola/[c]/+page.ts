import { error } from '@sveltejs/kit';
import { words, getWord, categories } from '#lib/content';

export function entries() {
	return words.map((w) => ({ c: w.concept }));
}

export function load({ params }) {
	const w = getWord(params.c);
	if (!w) error(404, 'Parola non trovata');
	return { w, cat: categories.find((c) => c.id === w.cat)! };
}
