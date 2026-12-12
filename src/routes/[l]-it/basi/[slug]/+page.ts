import { error } from '@sveltejs/kit';
import { basiIt } from '#lib/percorsoIt';
import type { L } from '#lib/italiano';

export function entries() {
	return (['ru', 'en'] as L[]).flatMap((l) => basiIt(l).filter((b) => b.ready).map((b) => ({ l, slug: b.slug })));
}

export async function load({ params, parent }) {
	const { l } = await parent();
	const b = basiIt(l).find((x) => x.slug === params.slug && x.ready);
	if (!b) error(404, 'Not found');
	return { idx: b };
}
