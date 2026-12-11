import { error } from '@sveltejs/kit';
import idx from '../../../../../content/en-it/basi_public.json';

export function entries() {
	return idx.filter((b) => 'ready' in b && b.ready).map((b) => ({ slug: b.slug }));
}

export function load({ params }) {
	const b = idx.find((x) => x.slug === params.slug && 'ready' in x && x.ready);
	if (!b) error(404, 'Scheda non trovata');
	return { idx: b };
}
