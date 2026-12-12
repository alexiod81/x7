import { error } from '@sveltejs/kit';
import { words, getWord, categories, type L } from '#lib/italiano';
export const entries = () => (['ru', 'en'] as L[]).flatMap((l) => words(l).map((w) => ({ l, c: w.concept })));
export async function load({ params, parent }) {
	const { l } = await parent();
	const w = getWord(l, params.c);
	if (!w) error(404, 'Not found');
	return { c: w.concept, cat: categories(l).find((c) => c.id === w.cat)! };
}
