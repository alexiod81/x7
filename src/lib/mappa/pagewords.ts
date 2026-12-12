/** Le parole di una doppia pagina, per la striscia «Su questa pagina» (QR → pagina → passo dopo).
 *  Russo: l'esempio della carta (esempi.json) più le parole del libro trovate nel testo (stessa radice).
 *  Inglese e italiano: parole del libro trovate nel testo. Solo parole con il testo disponibile. */
import { words, hasText } from '#lib/content';
import esempi from '../../../content/ru-it/esempi.json';
import { wordsEn, hasTextEn } from '#lib/en';
import { words as wordsIt, hasText as hasTextIt, type L } from '#lib/italiano';

export type PW = { c: string; label: string };
const plain = (s: string) => s.normalize('NFD').replace(/́/g, '').normalize('NFC').toLowerCase().replace(/ё/g, 'е');
const tokens = (s: string) => plain(s).split(/[^\p{L}'’-]+/u).filter(Boolean);

/** radice: la parola senza l'ultima lettera (russo e italiano cambiano la fine), minimo 3 lettere */
function stemIn(word: string, toks: string[], cut: boolean): boolean {
	const parts = tokens(word).filter((p) => p.length > 2 && !ART.has(p));
	if (!parts.length) return false;
	return parts.every((p) => {
		const st = cut && p.length > 4 ? p.slice(0, -1) : p;
		return toks.some((t) => (cut ? t.startsWith(st) : t === p || t === p + 's' || t === p + 'es'));
	});
}
const ART = new Set(['the', 'a', 'an', 'to', 'il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', "l'", 'l’']);
const MAX = 10;

export function pageWordsRu(v: number, slug: string, text: string): PW[] {
	const toks = tokens(text);
	const ex = Object.entries(esempi as Record<string, { v: number; slug: string }>).filter(([, e]) => e.v === v && e.slug === slug).map(([c]) => c);
	const found = words.filter((w) => hasText(w) && w.origin === 'book' && w.book_vol === v && (ex.includes(w.concept) || stemIn(w.ru, toks, true)));
	return found.slice(0, MAX).map((w) => ({ c: w.concept, label: w.ru }));
}
export function pageWordsEn(v: number, text: string): PW[] {
	const toks = tokens(text);
	return wordsEn.filter((w) => hasTextEn(w) && w.origin === 'book' && w.book_vol === v && stemIn(w.en, toks, false)).slice(0, MAX).map((w) => ({ c: w.concept, label: w.en }));
}
export function pageWordsIt(l: L, v: number, text: string): PW[] {
	const toks = tokens(text);
	return wordsIt(l).filter((w) => hasTextIt(w) && w.origin === 'book' && w.book_vol === v && stemIn(w.it, toks, true)).slice(0, MAX).map((w) => ({ c: w.concept, label: w.it }));
}

/** Codici delle parole di un volume in un corso (carte del libro), per segnarle come «incontrate». */
const ruWords = words;
export function volConcepts(t: string, v: number): string[] {
	if (t === 'it-ru') return ruWords.filter((w) => w.volume === v && w.origin === 'book').map((w) => w.concept);
	if (t === 'it-en') return wordsEn.filter((w) => w.volume === v && w.origin === 'book').map((w) => w.concept);
	const l = (t === 'ru-it' ? 'ru' : 'en') as L;
	return wordsIt(l).filter((w) => w.volume === v && w.origin === 'book').map((w) => w.concept);
}
/** Quante carte ha il corso (traguardo A1). */
export function courseSize(t: string): number {
	if (t === 'it-ru') return ruWords.length;
	if (t === 'it-en') return wordsEn.length;
	return wordsIt((t === 'ru-it' ? 'ru' : 'en') as L).length;
}
/** Chiave del ripasso di una carta nel corso (russo senza prefisso, inglese en:, italiano itru:/iten:). */
export const reviewKey = (t: string, c: string) => (t === 'it-ru' ? c : t === 'it-en' ? `en:${c}` : `${t === 'ru-it' ? 'itru' : 'iten'}:${c}`);
