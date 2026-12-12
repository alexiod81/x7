import { error } from '@sveltejs/kit';

export function entries() {
	return ['ru', 'en'].flatMap((l) => [0, 1, 2, 3, 4, 5, 6, 7].map((u) => ({ l, u: String(u) })));
}

export async function load({ params, parent }) {
	const { l } = await parent();
	const u = Number(params.u);
	if (!(u >= 0 && u <= 7)) error(404, 'Not found');
	return { l, u };
}
