/** Contenuti italiano → inglese (collana Isola, A0→A1). Generati da tools/import_en.py: non modificare i json a mano. */
import v1 from '../../content/en-it/volumes/v1.json';
import v2 from '../../content/en-it/volumes/v2.json';
import v3 from '../../content/en-it/volumes/v3.json';
import v4 from '../../content/en-it/volumes/v4.json';
import v5 from '../../content/en-it/volumes/v5.json';
import v6 from '../../content/en-it/volumes/v6.json';
import v7 from '../../content/en-it/volumes/v7.json';
import lessico from '../../content/en-it/lessico_public.json';
import published from '../../content/en-it/published.json';
import { enState } from './enstate.svelte';
import { settings } from './settings.svelte';
import type { Category, Rel } from './content';

export type LineEn = { n: number; speaker: string; speaker_label: string; en: string; tr: string | null; it: string };
export type SpreadEn = {
	slug: string;
	pages: number[];
	refrain: { speaker: string; en: string; tr: string | null; it: string | null };
	lines: LineEn[];
};
export type VolumeEn = { series: string; volume: number; title_en: string; title_tr: string | null; title_it: string; pair: string; spreads: SpreadEn[] };
/** Carta inglese: stesso codice concetto del russo (immagine, categoria, contrari/coppie in comune).
 *  kind 'construction' = costrutto della lingua (to be, there is, -ing…). */
/** Le carte riservate arrivano senza en/tr/it (segnaposto): il Worker dà il resto agli abbonati (loadExtraEn). */
export type WordEn = {
	concept: string; volume: number; en: string; tr: string | null; it: string; forms?: string; forms_tr?: string;
	origin: 'book' | 'extra'; book_vol?: number; cat: string; presenter: string; img?: string; kind?: string; rel?: Rel[];
};

export const BASE = '/it-en';
export const volumesEn: VolumeEn[] = [v1, v2, v3, v4, v5, v6, v7] as VolumeEn[];
export const wordsEn: WordEn[] = lessico.words as unknown as WordEn[];
export const categoriesEn: Category[] = lessico.categories;
const byConcept = new Map(wordsEn.map((w) => [w.concept, w]));
const alias = lessico.alias as Record<string, string>;
export const getWordEn = (c: string) => byConcept.get(c) ?? byConcept.get(alias[c]);
export const getVolumeEn = (v: number) => volumesEn.find((x) => x.volume === v);

/** Volumi inglesi pubblicati su Amazon KDP: uscita prevista a febbraio 2027 (alessio 10/12/2026).
 *  Finché la lista è vuota le pagine dei libri (QR) si leggono comunque senza accesso,
 *  ma le carte si aprono solo con l'abbonamento. Aggiungere i numeri dei volumi in content/en-it/published.json
 *  e rilanciare tools/import_en.py quando escono. */
export const PUBLISHED_EN: number[] = published;
export const LAUNCH_EN = 'febbraio 2027';
/** Abbonamento italiano → inglese online da febbraio 2027 (alessio 10/12/2026). */
export const SUBSCRIPTION_EN = 'febbraio 2027';
export const isFreeWordEn = (w: WordEn) => w.book_vol != null && PUBLISHED_EN.includes(w.book_vol);

/** Carta con il testo disponibile (gratuita, o riservata già caricata). */
export const hasTextEn = (w: WordEn) => !!w.en;
let loading: Promise<boolean> | null = null;
/** Completa i segnaposto con le carte riservate (solo abbonati, dal Worker). */
export function loadExtraEn(token: string): Promise<boolean> {
	if (enState.ready) return Promise.resolve(true);
	loading ??= (async () => {
		const r = await fetch('/api/parole-extra?pair=en-it', { headers: { Authorization: `Bearer ${token}` } });
		if (!r.ok) { loading = null; return false; }
		for (const x of (await r.json()) as WordEn[]) {
			const w = byConcept.get(x.concept);
			if (w) Object.assign(w, x);
		}
		enState.ready++;
		return true;
	})();
	return loading;
}

/** Ascolto di una parola inglese. Le registrazioni delle carte arrivano a gennaio 2027:
 *  fino ad allora legge la voce britannica del dispositivo (sintesi del browser), alla velocità scelta con 🐢. */
export function playWordEn(concept: string) {
	const w = getWordEn(concept);
	if (w?.en) speakEn(w.en.replace(/\s*\(.*?\)\s*/g, ' ').trim());
}
/** Legge un testo inglese con la voce britannica del dispositivo, alla velocità scelta con 🐢. */
export function speakEn(text: string) {
	if (typeof speechSynthesis === 'undefined') return;
	speechSynthesis.cancel();
	const u = new SpeechSynthesisUtterance(text);
	u.lang = 'en-GB';
	const v = speechSynthesis.getVoices().find((x) => x.lang === 'en-GB') ?? speechSynthesis.getVoices().find((x) => x.lang.startsWith('en'));
	if (v) u.voice = v;
	u.rate = 0.9 * settings.speed;
	speechSynthesis.speak(u);
}
