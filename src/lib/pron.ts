/** Pronuncia delle parole russe dentro le spiegazioni in italiano (alessio 12/12/2026: al livello A0–A1 ogni parola
 *  in cirillico deve avere la pronuncia). Dopo ogni gruppo di parole russe aggiunge «(pronuncia)», se «Pronuncia»
 *  è acceso. Dizionario generato da tools/pron_spiegazioni.py; se la pronuncia c'è già tra parentesi non la ripete. */
import DICT from '../../content/ru-it/pron_spiegazioni.json';
import { settings } from './settings.svelte';

const D = DICT as Record<string, string>;
const W = '[А-Яа-яЁё\\u0301]+(?:-[А-Яа-яЁё\\u0301]+)?';
/** gruppo di parole russe, con l'eventuale parentesi che lo segue: «я (io)», «Где (gdie)» */
const RUN = new RegExp(`(${W}(?:[ ,]+${W})*)(\\s*\\(([^)]*)\\))?`, 'g');
const WORD = new RegExp(W, 'g');
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase();

/** Testo con la pronuncia dopo le parole russe; lang = lingua che si impara (solo 'ru'). */
export function pr(text: string | undefined | null, lang = 'ru'): string {
	if (!text) return text ?? '';
	if (lang !== 'ru' || !settings.showTr) return text;
	return text.replace(RUN, (all: string, m: string, par: string | undefined, inner: string | undefined, off: number, s: string) => {
		let ok = true;
		const t = m.replace(WORD, (w) => {
			const x = D[w];
			if (x === undefined) ok = false;
			return x ?? w;
		});
		if (!ok || !t.trim()) return all;
		const k = plain(t).replace(/[^a-z]/g, '');
		const isPron = (x: string) => plain(x).replace(/[^a-z]/g, '').startsWith(k.slice(0, 4));
		if (par && isPron(inner ?? '')) return all;
		if (par && !/[А-Яа-яЁё…]/.test(inner ?? '') && (inner ?? '').trim().split(/\s+/).length <= 2) return `${m} (${t}, ${inner})`; // «я (io)» → «я (ia, io)»
		if (par) return `${m} (${t})${par}`;
		// la pronuncia è già scritta dopo la punteggiatura, es. «Где? (gdie)»
		const after = /^[?!.…]+\s*\(([^)]*)\)/.exec(s.slice(off + all.length));
		if (after && isPron(after[1])) return all;
		return `${m} (${t})`;
	});
}
