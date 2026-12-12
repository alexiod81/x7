import { error } from '@sveltejs/kit';
import { getVolumeEn, volumesEn, wordsEn } from '#lib/en';

export function entries() {
	return volumesEn.map((v) => ({ v: String(v.volume) }));
}

export function load({ params }) {
	const v = Number(params.v);
	const vol = getVolumeEn(v);
	if (!vol) error(404, 'Volume non trovato');
	// prima le parole scritte in questo libro (dizionario illustrato), poi quelle del tema dell'unità
	const book = wordsEn.filter((w) => w.book_vol === v);
	const more = wordsEn.filter((w) => w.volume === v && w.book_vol !== v && w.kind !== 'construction');
	const cons = wordsEn.filter((w) => w.volume === v && w.kind === 'construction');
	return { volume: v, title: vol.title_en, book, more, cons };
}
