import { error } from '@sveltejs/kit';
import { wordsEn, getWordEn, categoriesEn } from '#lib/en';

export function entries() {
	return wordsEn.map((w) => ({ c: w.concept }));
}

export function load({ params }) {
	const w = getWordEn(params.c);
	if (!w) error(404, 'Parola non trovata');
	return { w, cat: categoriesEn.find((c) => c.id === w.cat)! };
}
