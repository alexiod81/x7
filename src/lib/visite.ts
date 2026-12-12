import { supabase } from '#lib/supabase';

/** Conteggio anonimo delle visite (per la pagina /numeri): nessun dato personale, solo un codice casuale del dispositivo.
 * via = 'qr' quando la prima pagina della visita è una pagina del libro aperta senza provenienza (cioè dal QR stampato). */
export async function logVisit(path: string) {
	if (!supabase || typeof window === 'undefined') return;
	if (!/paroloop\.com$|3dtandarts\.com$/.test(location.hostname)) return;
	const seen = JSON.parse(sessionStorage.getItem('x7.visti') ?? '[]') as string[];
	if (seen.includes(path)) return;
	const first = seen.length === 0;
	sessionStorage.setItem('x7.visti', JSON.stringify([...seen, path].slice(-200)));
	let visitor = localStorage.getItem('x7.vid');
	if (!visitor) {
		visitor = crypto.randomUUID();
		localStorage.setItem('x7.vid', visitor);
	}
	const book = /^\/[a-z]{2}-[a-z]{2}\/r\//.test(path);
	const via = first && book && !document.referrer ? 'qr' : 'web';
	await supabase.from('visit').insert({ path: path.slice(0, 80), via, visitor });
}
