import alphabet from '../../content/ru-it/alphabet.json';

export type Letter = (typeof alphabet)[number];
export const letters: Letter[] = alphabet;
export const GROUPS: Record<string, { label: string; color: string }> = {
	same: { label: 'Uguali all’italiano', color: '#3e8e6e' },
	false_friend: { label: 'Falsi amici: sembrano lettere nostre, ma suonano diverse', color: '#e07b24' },
	new: { label: 'Lettere nuove', color: '#1F6FB2' },
	sign: { label: 'Segni senza suono', color: '#7a5c9e' }
};
export const letterAudio = (l: Letter) => `/audio/lettere/ru/${l.lower}.mp3`;
/** Divide la parola per evidenziare la lettera. */
export function mark(word: string, lower: string): [string, string, string] {
	const w = word.normalize('NFC');
	const i = w.toLowerCase().indexOf(lower);
	if (i < 0) return [w, '', ''];
	const j = w[i + 1] === '́' ? i + 2 : i + 1;
	return [w.slice(0, i), w.slice(i, j), w.slice(j)];
}
