import v1 from '../../content/ru-it/volumes/v1.json';
import v2 from '../../content/ru-it/volumes/v2.json';
import v3 from '../../content/ru-it/volumes/v3.json';
import v4 from '../../content/ru-it/volumes/v4.json';
import v5 from '../../content/ru-it/volumes/v5.json';
import v6 from '../../content/ru-it/volumes/v6.json';
import v7 from '../../content/ru-it/volumes/v7.json';
import lessico from '../../content/ru-it/lessico_public.json';
import published from '../../content/ru-it/published.json';
import { account } from '#lib/account.svelte';
import { applySpeed } from '#lib/settings.svelte';

export type Line = { n: number; speaker: string; speaker_label: string; ru: string; tr: string | null; it: string };
export type Spread = {
	slug: string;
	pages: number[];
	refrain: { speaker: string; ru: string; tr: string | null; it: string | null };
	lines: Line[];
};
export type Volume = { series: string; volume: number; title_it: string | null; pair: string; spreads: Spread[] };
/** origin: 'book' = parola scritta nel libro; 'extra' = parola in più del corso A0→A1 (solo abbonati).
 *  volume: per le parole extra è l'unità del corso (stesso tema del volume). book_vol: volume in cui la parola è scritta. */
export type Rel = { c: string; t: 'ant' | 'pair' | 'sim' | 'sound' };
/** Le parole bloccate arrivano senza ru/tr/it (segnaposto): il Worker dà il resto solo agli abbonati (loadExtra). */
export type Word = {
	concept: string; volume: number; ru: string; tr: string | null; it: string;
	origin: 'book' | 'extra'; book_vol?: number; cat: string; presenter: string; img?: string;
	kind?: string; gender?: string; forms?: string; forms_tr?: string; rel?: Rel[];
};
export type Category = { id: string; name: string; emoji: string };

export const volumes: Volume[] = [v1, v2, v3, v4, v5, v6, v7] as Volume[];
export const words: Word[] = lessico.words as unknown as Word[];
export const categories: Category[] = lessico.categories;
const byConcept = new Map(words.map((w) => [w.concept, w]));
export const getWord = (c: string) => byConcept.get(c);
export const REL_LABEL: Record<Rel['t'], string> = { ant: 'contrario', pair: 'coppia', sim: 'collegata', sound: 'suono simile' };

/** Volumi pubblicati su KDP (alessio 10/12: max 2 titoli a settimana). Gli altri restano raggiungibili dal QR ma non in elenco. */
export const PUBLISHED: number[] = published;
export const publishedVolumes = volumes.filter((v) => PUBLISHED.includes(v.volume));
/** Carta gratuita (con account): parola scritta in un libro già pubblicato. */
export const isFreeWord = (w: Word) => w.book_vol != null && PUBLISHED.includes(w.book_vol);
/** Parole dei libri pubblicati (giochi). */
export const publishedWords = words.filter((w) => !w.concept.startsWith('C-E') && PUBLISHED.includes(w.volume));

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
	return byConcept.get(concept)?.presenter ?? (presenters as Record<string, string>)[concept] ?? null;
}
/** Audio della parola, se registrato. */
export function wordAudioUrl(concept: string): string | null {
	return (wordAudio.ru as string[]).includes(concept) ? `/audio/parole/ru/${concept}.mp3` : null;
}
let wordPlayer: HTMLAudioElement | null = null;
/** Fa sentire la parola; la promessa finisce quando l'audio è finito (per mettere in fila «Это» + parola). */
export async function playWord(concept: string): Promise<void> {
	const url = wordAudioUrl(concept);
	if (!url) return;
	wordPlayer?.pause();
	const w = byConcept.get(concept);
	let src = url;
	if (w && !isFreeWord(w)) {
		// audio riservato: il Worker lo dà solo con la sessione di un abbonato
		const token = account.session?.access_token;
		if (!token) return;
		const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
		if (!r.ok) return;
		src = URL.createObjectURL(await r.blob());
	}
	const p = new Audio(src);
	wordPlayer = p;
	applySpeed(p);
	await new Promise<void>((res) => {
		p.onended = p.onerror = p.onpause = () => res();
		p.play().catch(() => res());
	});
}

/** Completa i segnaposto con le parole riservate (solo abbonati). Ritorna true se caricate. */
export async function loadExtra(token: string): Promise<boolean> {
	const r = await fetch('/api/parole-extra', { headers: { Authorization: `Bearer ${token}` } });
	if (!r.ok) return false;
	const list = (await r.json()) as Word[];
	for (const x of list) {
		const w = byConcept.get(x.concept);
		if (w) Object.assign(w, x);
	}
	return true;
}
/** Parola con il testo disponibile (gratuita, o riservata già caricata). */
export const hasText = (w: Word) => !!w.ru;

/** Ordine del corso per le parole nuove del ripasso: prima le parole dei libri pubblicati, poi le altre del percorso A0→A1. */
export const courseWords = () =>
	[...publishedWords, ...words.filter((w) => !publishedWords.includes(w)).sort((a, b) => a.volume - b.volume)].filter(hasText);
