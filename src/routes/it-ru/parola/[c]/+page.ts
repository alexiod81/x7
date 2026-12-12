import { error } from '@sveltejs/kit';
import { words, getWord, categories } from '#lib/content';
import esempi from '../../../../../content/ru-it/esempi.json';

export type Esempio = { v: number; slug: string; n: number; k: number[]; who: string; ru: string; tr: string; it: string; audio?: string };

export function entries() {
	return words.map((w) => ({ c: w.concept }));
}

export function load({ params }) {
	const w = getWord(params.c);
	if (!w) error(404, 'Parola non trovata');
	const ex = (esempi as Record<string, Esempio>)[w.concept] ?? null;
	return { w, cat: categories.find((c) => c.id === w.cat)!, ex };
}
