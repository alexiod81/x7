import { error } from '@sveltejs/kit';
import { soundsIt } from '#lib/suoniIt';
import type { L } from '#lib/italiano';

export function entries() {
	return (['ru', 'en'] as L[]).flatMap((l) => soundsIt(l).map((s) => ({ l, slug: s.slug })));
}

export async function load({ params, parent }) {
	const { l } = await parent();
	const list = soundsIt(l);
	const i = list.findIndex((s) => s.slug === params.slug);
	if (i < 0) error(404, 'Not found');
	return { s: list[i], prev: list[i - 1] ?? null, next: list[i + 1] ?? null };
}
