import { error } from '@sveltejs/kit';
import { getVolume } from '#lib/italiano';

export const entries = () => ['ru', 'en'].flatMap((l) => [1, 2, 3, 4, 5, 6, 7].map((v) => ({ l, v: String(v) })));

export async function load({ params, parent }) {
	const { l } = await parent();
	const vol = await getVolume(l, Number(params.v));
	if (!vol) error(404, 'Not found');
	return { vol };
}
