/** Contenuti italiano → inglese (collana Isola, A0→A1). Generati da tools/import_en.py: non modificare i json a mano. */
import v1 from '../../content/en-it/volumes/v1.json';
import v2 from '../../content/en-it/volumes/v2.json';
import v3 from '../../content/en-it/volumes/v3.json';
import v4 from '../../content/en-it/volumes/v4.json';
import v5 from '../../content/en-it/volumes/v5.json';
import v6 from '../../content/en-it/volumes/v6.json';
import v7 from '../../content/en-it/volumes/v7.json';
import lessico from '../../content/en-it/lessico.json';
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
export type WordEn = {
	concept: string; volume: number; en: string; tr: string | null; it: string;
	origin: 'book' | 'extra'; book_vol?: number; cat: string; presenter: string; img?: string; kind?: string; rel?: Rel[];
};

export const BASE = '/en';
export const volumesEn: VolumeEn[] = [v1, v2, v3, v4, v5, v6, v7] as VolumeEn[];
export const wordsEn: WordEn[] = lessico.words as WordEn[];
export const categoriesEn: Category[] = lessico.categories;
const byConcept = new Map(wordsEn.map((w) => [w.concept, w]));
const alias = lessico.alias as Record<string, string>;
export const getWordEn = (c: string) => byConcept.get(c) ?? byConcept.get(alias[c]);
export const getVolumeEn = (v: number) => volumesEn.find((x) => x.volume === v);

/** Volumi inglesi pubblicati su Amazon KDP: uscita prevista a febbraio 2027 (alessio 10/12/2026).
 *  Finché la lista è vuota le pagine dei libri (QR) si leggono comunque senza accesso,
 *  ma le carte si aprono solo con l'abbonamento. Aggiungere i numeri dei volumi quando escono. */
export const PUBLISHED_EN: number[] = [];
export const LAUNCH_EN = 'febbraio 2027';
/** Abbonamento italiano → inglese online da febbraio 2027 (alessio 10/12/2026). */
export const SUBSCRIPTION_EN = 'febbraio 2027';
export const isFreeWordEn = (w: WordEn) => w.book_vol != null && PUBLISHED_EN.includes(w.book_vol);
