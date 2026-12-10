import { error } from '@sveltejs/kit';
import { getVolumeEn, volumesEn } from '#lib/en';

export function entries() {
	return volumesEn.map((v) => ({ v: String(v.volume) }));
}

export function load({ params }) {
	const vol = getVolumeEn(Number(params.v));
	if (!vol) error(404, 'Volume non trovato');
	return {
		volume: vol.volume,
		title: vol.title_en,
		titleTr: vol.title_tr,
		titleIt: vol.title_it,
		spreads: vol.spreads.map((s) => ({ slug: s.slug, pages: s.pages, refrain: s.refrain.en, refrainIt: s.refrain.it }))
	};
}
