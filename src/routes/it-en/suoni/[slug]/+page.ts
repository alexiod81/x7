import { error } from '@sveltejs/kit';
import { sounds } from '#lib/suoni';

export function entries() {
	return sounds.map((s) => ({ slug: s.slug }));
}

export function load({ params }) {
	const i = sounds.findIndex((s) => s.slug === params.slug);
	if (i < 0) error(404, 'Suono non trovato');
	return { s: sounds[i], prev: sounds[i - 1] ?? null, next: sounds[i + 1] ?? null };
}
