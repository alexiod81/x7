import { error } from '@sveltejs/kit';

export function entries() {
	return [0, 1, 2, 3, 4, 5, 6, 7].map((u) => ({ u: String(u) }));
}

export function load({ params }) {
	const u = Number(params.u);
	if (!(u >= 0 && u <= 7)) error(404, 'Tappa non trovata');
	return { u };
}
