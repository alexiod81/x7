import { error } from '@sveltejs/kit';
import { categories, type L } from '#lib/italiano';
export const entries = () => (['ru', 'en'] as L[]).flatMap((l) => categories(l).map((c) => ({ l, cat: c.id })));
export async function load({ params, parent }) {
	const { l } = await parent();
	const cat = categories(l).find((c) => c.id === params.cat);
	if (!cat) error(404, 'Not found');
	return { cat };
}
