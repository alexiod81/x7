import { error } from '@sveltejs/kit';
import { unitsIt } from '#lib/percorsoIt';
import type { L } from '#lib/italiano';

export function entries() {
	return (['ru', 'en'] as L[]).flatMap((l) => unitsIt(l).map((u) => ({ l, u: String(u.unit) })));
}

export async function load({ params, parent }) {
	const { l } = await parent();
	const u = unitsIt(l).find((x) => x.unit === Number(params.u));
	if (!u) error(404, 'Not found');
	return { idx: u };
}
