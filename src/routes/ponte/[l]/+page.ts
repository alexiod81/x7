import { error } from '@sveltejs/kit';
import type { L } from '#lib/italiano';
export const entries = () => [{ l: 'ru' }, { l: 'en' }];
export function load({ params }) {
	if (params.l !== 'ru' && params.l !== 'en') error(404, 'Not found');
	return { l: params.l as L };
}
