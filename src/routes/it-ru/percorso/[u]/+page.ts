import { error } from '@sveltejs/kit';
import idx from '../../../../../content/ru-it/percorso_public.json';

export function entries() {
	return idx.map((u) => ({ u: String(u.unit) }));
}

export function load({ params }) {
	const u = idx.find((x) => x.unit === Number(params.u));
	if (!u) error(404, 'Unità non trovata');
	return { idx: u };
}
