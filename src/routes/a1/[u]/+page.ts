import { error } from '@sveltejs/kit';
import { a1Units, a1Words } from '#lib/content';

export function entries() {
	return a1Units.map((u) => ({ u: String(u.unit) }));
}

export function load({ params }) {
	const u = Number(params.u);
	const unit = a1Units.find((x) => x.unit === u);
	if (!unit) error(404, 'Unità non trovata');
	return { unit: u, title: unit.title_it, words: a1Words.filter((w) => w.unit === u) };
}
