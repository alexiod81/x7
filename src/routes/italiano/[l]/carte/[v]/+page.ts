import { error } from '@sveltejs/kit';
export const entries = () => ['ru', 'en'].flatMap((l) => [1, 2, 3, 4, 5, 6, 7].map((v) => ({ l, v: String(v) })));
export async function load({ params }) {
	const v = Number(params.v);
	if (!(v >= 1 && v <= 7)) error(404, 'Not found');
	return { volume: v };
}
