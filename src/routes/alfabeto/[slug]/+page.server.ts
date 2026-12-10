import { error } from '@sveltejs/kit';
import { letters } from '#lib/alphabet';
import { examples } from '#lib/lexicon.server';

export function entries() {
	return letters.map((l) => ({ slug: l.slug }));
}

export function load({ params }) {
	const i = letters.findIndex((l) => l.slug === params.slug);
	if (i < 0) error(404, 'Lettera non trovata');
	return { l: letters[i], prev: letters[i - 1] ?? null, next: letters[i + 1] ?? null, ex: examples(letters[i]) };
}
