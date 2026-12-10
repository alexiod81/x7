import { error } from '@sveltejs/kit';
import { getVolume, volumes } from '#lib/content';

export function entries() {
	return volumes.map((v) => ({ v: String(v.volume) }));
}

export function load({ params }) {
	const vol = getVolume(Number(params.v));
	if (!vol) error(404, 'Volume non trovato');
	return {
		volume: vol.volume,
		title: vol.title_it,
		spreads: vol.spreads.map((s) => ({ slug: s.slug, pages: s.pages, refrain: s.refrain.ru, refrainIt: s.refrain.it }))
	};
}
