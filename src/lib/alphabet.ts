import alphabet from '../../content/ru-it/alphabet.json';
import { words, isFreeWord, type Word } from '#lib/content';

export type Letter = (typeof alphabet)[number];
export const letters: Letter[] = alphabet;
export const GROUPS: Record<string, { label: string; color: string }> = {
	same: { label: 'Uguali all’italiano', color: '#3e8e6e' },
	false_friend: { label: 'Falsi amici: sembrano lettere nostre, ma suonano diverse', color: '#e07b24' },
	new: { label: 'Lettere nuove', color: '#1F6FB2' },
	sign: { label: 'Segni senza suono', color: '#7a5c9e' }
};
export const letterAudio = (l: Letter) => `/audio/lettere/ru/${l.lower}.mp3`;
const plain = (s: string) => s.normalize('NFC').replace(/́/g, '').toLowerCase();

/** Parole d'esempio dalle carte: prima quelle dei libri con immagine, la lettera all'inizio se possibile. */
export function examples(l: Letter, n = 6): Word[] {
	const has = words.filter((w) => plain(w.ru).includes(l.lower) && !w.ru.includes(' ') && (l.lower !== 'е' || !plain(w.ru).includes('ё')));
	const score = (w: Word) => (isFreeWord(w) ? 0 : w.origin === 'book' ? 2 : 4) + (w.img ? 0 : 3) + (plain(w.ru).startsWith(l.lower) ? 0 : 1);
	return [...has].sort((a, b) => score(a) - score(b) || a.ru.length - b.ru.length).slice(0, n);
}
/** Divide la parola per evidenziare la lettera. */
export function mark(word: string, lower: string): [string, string, string] {
	const w = word.normalize('NFC');
	const i = w.toLowerCase().indexOf(lower);
	if (i < 0) return [w, '', ''];
	const j = w[i + 1] === '́' ? i + 2 : i + 1;
	return [w.slice(0, i), w.slice(i, j), w.slice(j)];
}
