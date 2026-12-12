import { error } from '@sveltejs/kit';
import { getVolume, type L } from '#lib/italiano';

export async function entries() {
	const out: { l: string; v: string; p: string }[] = [];
	for (const l of ['ru', 'en'] as L[])
		for (let v = 1; v <= 7; v++) {
			const vol = await getVolume(l, v);
			for (const s of vol?.spreads ?? []) out.push({ l, v: String(v), p: s.slug });
		}
	return out;
}

export async function load({ params, parent }) {
	const { l } = await parent();
	const vol = await getVolume(l, Number(params.v));
	if (!vol) error(404, 'Not found');
	const i = vol.spreads.findIndex((s) => s.slug === params.p);
	if (i < 0) error(404, 'Not found');
	return {
		vol: { volume: vol.volume, title: vol.title_it, nat: vol.title_nat },
		spread: vol.spreads[i],
		prev: i > 0 ? vol.spreads[i - 1].slug : null,
		next: i < vol.spreads.length - 1 ? vol.spreads[i + 1].slug : null
	};
}
