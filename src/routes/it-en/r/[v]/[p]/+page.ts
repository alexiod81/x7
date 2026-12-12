import { error } from '@sveltejs/kit';
import { getVolumeEn, volumesEn } from '#lib/en';

export function entries() {
	return volumesEn.flatMap((v) => v.spreads.map((s) => ({ v: String(v.volume), p: s.slug })));
}

export function load({ params }) {
	const vol = getVolumeEn(Number(params.v));
	if (!vol) error(404, 'Volume non trovato');
	const i = vol.spreads.findIndex((s) => s.slug === params.p);
	if (i < 0) error(404, 'Pagina non trovata');
	return {
		vol: { volume: vol.volume, title: vol.title_en, titleIt: vol.title_it },
		spread: vol.spreads[i],
		prev: i > 0 ? vol.spreads[i - 1].slug : null,
		next: i < vol.spreads.length - 1 ? vol.spreads[i + 1].slug : null
	};
}
