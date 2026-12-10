import v1 from '../../content/ru-it/volumes/v1.json';
import v2 from '../../content/ru-it/volumes/v2.json';
import v3 from '../../content/ru-it/volumes/v3.json';
import v4 from '../../content/ru-it/volumes/v4.json';
import v5 from '../../content/ru-it/volumes/v5.json';
import v6 from '../../content/ru-it/volumes/v6.json';
import v7 from '../../content/ru-it/volumes/v7.json';
import wordsJson from '../../content/ru-it/words.json';

export type Line = { n: number; speaker: string; speaker_label: string; ru: string; tr: string | null; it: string };
export type Spread = {
	slug: string;
	pages: number[];
	refrain: { speaker: string; ru: string; tr: string | null; it: string | null };
	lines: Line[];
};
export type Volume = { series: string; volume: number; title_it: string | null; pair: string; spreads: Spread[] };
/** origin: 'book' = parola scritta nel libro (carta gratuita); 'extra' = parola in più del corso (solo abbonati). */
export type Word = { concept: string; volume: number; ru: string; tr: string | null; it: string; origin?: 'book' | 'extra' };
export const isFreeWord = (w: Word) => (w.origin ?? 'book') === 'book';

export const volumes: Volume[] = [v1, v2, v3, v4, v5, v6, v7] as Volume[];
export const words: Word[] = wordsJson as Word[];

/** Volumi pubblicati su KDP (alessio 10/12: max 2 titoli a settimana). Gli altri restano raggiungibili dal QR ma non in elenco. */
export const PUBLISHED = [1, 2];
export const publishedVolumes = volumes.filter((v) => PUBLISHED.includes(v.volume));
export const publishedWords = words.filter((w) => PUBLISHED.includes(w.volume));

export function getVolume(v: number): Volume | undefined {
	return volumes.find((x) => x.volume === v);
}

/** Personaggi: colore e nome. Le voci arriveranno con l'audio. */
export const characters: Record<string, { name: string; color: string }> = {
	narratore: { name: 'Narratore', color: '#6b7280' },
	tutti: { name: 'Tutti', color: '#d4a017' },
	amici: { name: 'Gli amici', color: '#d4a017' },
	dario: { name: 'Dario', color: '#1f8fbf' },
	kalyna: { name: 'Kalyna', color: '#8a6d3b' },
	milo: { name: 'Milo', color: '#7a5c9e' },
	fleur: { name: 'Fleur', color: '#e0699a' },
	tomas: { name: 'Tomás', color: '#e07b24' },
	romy: { name: 'Romy', color: '#3e8e6e' },
	esmee: { name: 'Esmee', color: '#b04fc9' },
	lup: { name: 'Lup', color: '#4c9a2a' }
};

export function character(id: string) {
	return characters[id] ?? { name: id, color: '#6b7280' };
}

import wordAudio from '../../content/ru-it/word_audio.json';
import presenters from '../../content/ru-it/presenters.json';
/** Personaggio che presenta la parola (la sua voce la legge). */
export function presenter(concept: string): string | null {
	return (presenters as Record<string, string>)[concept] ?? null;
}
/** Audio della parola, se registrato. */
export function wordAudioUrl(concept: string): string | null {
	return (wordAudio.ru as string[]).includes(concept) ? `/audio/parole/ru/${concept}.mp3` : null;
}
let wordPlayer: HTMLAudioElement | null = null;
export function playWord(concept: string) {
	const url = wordAudioUrl(concept);
	if (!url) return;
	wordPlayer?.pause();
	wordPlayer = new Audio(url);
	void wordPlayer.play();
}
