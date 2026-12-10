import { error } from '@sveltejs/kit';
import { getVolume, volumes, words } from '#lib/content';

export function entries() {
	return volumes.map((v) => ({ v: String(v.volume) }));
}

export function load({ params }) {
	const v = Number(params.v);
	const vol = getVolume(v);
	if (!vol) error(404, 'Volume non trovato');
	return { volume: v, title: vol.title_it, words: words.filter((w) => w.volume === v).sort((a, b) => (a.origin === b.origin ? 0 : a.origin === 'book' ? -1 : 1)) };
}
