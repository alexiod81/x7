/** «Le basi di Lup»: schede brevi sulle basi della lingua (genere, pronomi, numeri…), stesse per ogni corso.
 *  L'indice è pubblico (content/<coppia>/basi_public.json); le schede complete le dà il Worker agli abbonati (/api/basi?pair=…).
 *  Sorgenti e costruzione: tools/build_basi.py. */
import type { Exercise } from './percorso';
import ru from '../../content/ru-it/basi_public.json';
import en from '../../content/en-it/basi_public.json';
import itru from '../../content/it-ru/basi_public.json';
import iten from '../../content/it-en/basi_public.json';

/** parola o frase con pronuncia e traduzione; g = genere (m/f/n) per i colori; c = codice della carta parola (audio) */
export type BEx = { t: string; tr: string; it: string; g?: 'm' | 'f' | 'n'; c?: string };
export type BCell = string | BEx;
export type BasiIndex = { n: number; slug: string; icon: string; title: string; units: number[]; href?: string; ready?: boolean; idea?: string };
export type Scheda = BasiIndex & {
	idea: string;
	pages: { h: string; text: string; table?: { head: string[]; rows: BCell[][] }; ex: BEx[] }[];
	trick: string;
	exercises: Exercise[];
};

export const BASI: Record<string, BasiIndex[]> = {
	'ru-it': ru as BasiIndex[], 'en-it': en as BasiIndex[], 'it-ru': itru as BasiIndex[], 'it-en': iten as BasiIndex[]
};
/** Radice delle pagine di ogni corso: ru-it = italiano→russo (/), en-it = italiano→inglese (/it-en), it-ru e it-en = italiano per russi e inglesi. */
/** Le cartelle dei contenuti si chiamano «lingua studiata-lingua di base» (ru-it = russo per italiani);
 * gli indirizzi invece «parlo-imparo» (/it-ru = parlo italiano, imparo russo): qui si passa dall'uno all'altro. */
const URL_OF: Record<string, string> = { 'ru-it': '/it-ru', 'en-it': '/it-en', 'it-ru': '/ru-it', 'it-en': '/en-it' };
export const courseBase = (pair: string) => URL_OF[pair] ?? '/it-ru';
export const basiBase = (pair: string) => `${courseBase(pair)}/basi`;
export const percorsoBase = (pair: string) => `${courseBase(pair)}/percorso`;
/** Vecchi indirizzi scritti nelle schede (prima delle URL per coppia, PR 19) → indirizzi di oggi. */
const OLD: Record<string, string> = { '/alfabeto': '/it-ru/alfabeto', '/en/suoni': '/it-en/suoni', '/italiano/ru/suoni': '/ru-it/suoni', '/italiano/en/suoni': '/en-it/suoni' };
export const basiHref = (pair: string, b: BasiIndex) => (b.href ? (OLD[b.href] ?? b.href) : `${basiBase(pair)}/${b.slug}`);
/** Le basi che servono per un'unità del percorso (solo quelle già pronte o con una pagina). */
export const basiForUnit = (pair: string, unit: number) => BASI[pair].filter((b) => (b.ready || b.href) && b.units.includes(unit));
export const doneKey = (pair: string, slug: string) => `paroloop.basi.${pair}.${slug}`;

const cache = new Map<string, Scheda[]>();
export async function loadBasi(pair: string, token: string): Promise<Scheda[] | null> {
	if (cache.has(pair)) return cache.get(pair)!;
	const r = await fetch(`/api/basi?pair=${pair}`, { headers: { Authorization: `Bearer ${token}` } });
	if (!r.ok) return null;
	const list = (await r.json()) as Scheda[];
	cache.set(pair, list);
	return list;
}
