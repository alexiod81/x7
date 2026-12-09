import v1 from '../../content/ru-it/volumes/v1.json';
import v2 from '../../content/ru-it/volumes/v2.json';
import v3 from '../../content/ru-it/volumes/v3.json';
import v4 from '../../content/ru-it/volumes/v4.json';
import v5 from '../../content/ru-it/volumes/v5.json';
import v6 from '../../content/ru-it/volumes/v6.json';
import v7 from '../../content/ru-it/volumes/v7.json';
import wordsJson from '../../content/ru-it/words.json';
import a1WordsJson from '../../content/ru-it/a1/words.json';
import a1UnitsJson from '../../content/ru-it/a1/units.json';

export type Line = { n: number; speaker: string; speaker_label: string; ru: string; tr: string | null; it: string };
export type Spread = {
	slug: string;
	pages: number[];
	refrain: { speaker: string; ru: string; tr: string | null; it: string | null };
	lines: Line[];
};
export type Volume = { series: string; volume: number; title_it: string | null; pair: string; spreads: Spread[] };
export type Word = { concept: string; volume: number; ru: string; tr: string | null; it: string };

export const volumes: Volume[] = [v1, v2, v3, v4, v5, v6, v7] as Volume[];
export const words: Word[] = wordsJson as Word[];

export type A1Word = {
	concept: string;
	unit: number;
	ru: string;
	tr: string;
	it: string;
	en: string | null;
	en_pron: string | null;
	kind: 'object' | 'action' | 'quality' | 'function_word' | 'phrase';
	gender: 'm' | 'f' | 'n' | 'pl' | null;
	forms: string | null;
	forms_tr: string | null;
	rel: string | null;
	presenter: string;
};
export type A1Unit = { unit: number; title_it: string; words: number };

/** Parole A1 solo sul portale: un'unità per ogni libro della collana. */
export const a1Words: A1Word[] = a1WordsJson as A1Word[];
export const a1Units: A1Unit[] = a1UnitsJson as A1Unit[];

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
