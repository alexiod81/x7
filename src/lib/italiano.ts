/** Corsi di ITALIANO per chi parla russo (/italiano/ru) o inglese (/italiano/en): la coppia inversa
 *  delle famiglie miste (alessio 12/12/2026). Stessi libri bilingui, stesse immagini e codici concetto.
 *  Dati generati da tools/italiano/build_italiano.py: non modificare i json a mano. */
import ruLex from '../../content/it-ru/lessico_public.json';
import enLex from '../../content/it-en/lessico_public.json';
import ruPub from '../../content/it-ru/published.json';
import enPub from '../../content/it-en/published.json';
import { settings } from './settings.svelte';
import type { Category, Rel } from './content';
import { itState } from './itstate.svelte';

export type L = 'ru' | 'en';
export const LS: L[] = ['ru', 'en'];
/** Carta italiana: it = parola con l'articolo, tr = pronuncia (cirillico o sillabe), nat = traduzione nella lingua di casa.
 *  g = genere (m/f), pl = plurale con l'articolo, forms = forme (aggettivi: m/f/pl; verbi: presente). */
export type WordIt = {
	concept: string; volume: number; it: string; tr: string; nat: string;
	origin: 'book' | 'extra'; book_vol?: number; cat: string; presenter: string; img?: string; kind?: string;
	g?: 'm' | 'f'; num?: 'pl'; pl?: string; pl_tr?: string; inv?: boolean; forms?: string; forms_tr?: string; rel?: Rel[];
};
export type LineIt = { n?: number; speaker: string; speaker_label: string; it: string; tr: string | null; nat: string };
export type SpreadIt = { slug: string; pages: number[]; refrain: LineIt | null; lines: LineIt[] };
export type VolumeIt = { volume: number; title_it: string | null; title_nat: string | null; spreads: SpreadIt[] };

const LEX = { ru: ruLex, en: enLex } as unknown as Record<L, { categories: Category[]; words: WordIt[] }>;
export const PUBLISHED: Record<L, number[]> = { ru: ruPub, en: enPub };
export const base = (l: L) => `/italiano/${l}`;
export const pairId = (l: L) => (l === 'ru' ? 'it-ru' : 'it-en');
export const words = (l: L) => LEX[l].words;
export const categories = (l: L) => LEX[l].categories;
const maps = { ru: new Map(LEX.ru.words.map((w) => [w.concept, w])), en: new Map(LEX.en.words.map((w) => [w.concept, w])) };
export const getWord = (l: L, c: string) => maps[l].get(c);
/** Carta gratuita (con account): parola scritta in un libro già pubblicato in quella lingua. */
export const isFree = (l: L, w: WordIt) => w.origin === 'book' && w.book_vol != null && PUBLISHED[l].includes(w.book_vol);
export const hasText = (w: WordIt) => !!w.it;
/** Volumi dei libri da mostrare: quelli pubblicati (prima dell'uscita inglese, i volumi 1–2). */
export const bookVols = (l: L) => (PUBLISHED[l].length ? PUBLISHED[l] : [1, 2]);

/** Pagine dei libri (caricate a richiesta: 7 volumi per lingua). */
const VOLS = import.meta.glob('../../content/it-*/volumes/v*.json');
export async function getVolume(l: L, v: number): Promise<VolumeIt | null> {
	const f = VOLS[`../../content/it-${l}/volumes/v${v}.json`];
	return f ? ((await f()) as { default: VolumeIt }).default : null;
}

const loading: Partial<Record<L, Promise<boolean>>> = {};
/** Completa i segnaposto con le carte riservate (solo abbonati della coppia, dal Worker). */
export function loadExtra(l: L, token: string): Promise<boolean> {
	if (itState[l]) return Promise.resolve(true);
	loading[l] ??= (async () => {
		const r = await fetch(`/api/parole-extra?pair=${pairId(l)}`, { headers: { Authorization: `Bearer ${token}` } });
		if (!r.ok) {
			delete loading[l];
			return false;
		}
		for (const x of (await r.json()) as WordIt[]) {
			const w = maps[l].get(x.concept);
			if (w) Object.assign(w, x);
		}
		itState[l]++;
		return true;
	})();
	return loading[l]!;
}

/** Legge un testo italiano con la voce italiana del dispositivo (l'audio registrato arriverà più avanti), alla velocità scelta con 🐢. */
export function speakIt(text: string): Promise<void> {
	if (typeof speechSynthesis === 'undefined') return Promise.resolve();
	speechSynthesis.cancel();
	const u = new SpeechSynthesisUtterance(text.replace(/\s*\(.*?\)\s*/g, ' ').trim());
	u.lang = 'it-IT';
	const v = speechSynthesis.getVoices().find((x) => x.lang === 'it-IT') ?? speechSynthesis.getVoices().find((x) => x.lang.startsWith('it'));
	if (v) u.voice = v;
	u.rate = 0.9 * settings.speed;
	return new Promise((res) => {
		u.onend = u.onerror = () => res();
		speechSynthesis.speak(u);
	});
}
export const playWordIt = (l: L, concept: string) => {
	const w = getWord(l, concept);
	if (w?.it) void speakIt(w.it);
};
