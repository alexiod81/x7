/** Corsi a COPPIE di lingue (alessio 12/12/2026): «parlo → imparo», tutte uguali, l'italiano non è dato per scontato.
 *  Una nuova coppia = una riga qui + i suoi contenuti (e la lingua in src/params/lang.ts se è una lingua di casa nuova).
 *  Indirizzi: /<da>-<a>/… (es. /ru-it/carte/1). L'abbonamento Famiglia è per la coppia senza verso: it-ru e ru-it insieme. */
export type Lang = 'it' | 'ru' | 'en';
export type PairId = 'it-ru' | 'ru-it' | 'it-en' | 'en-it';
/** chiave dell'abbonamento (colonna subscription.course): una per coppia senza verso */
export type SubKey = 'ru' | 'en';
export type Pair = { id: PairId; from: Lang; to: Lang; sub: SubKey; home: string };
const P = (from: Lang, to: Lang, sub: SubKey): Pair => ({ id: `${from}-${to}` as PairId, from, to, sub, home: `/${from}-${to}` });
export const PAIRS: Pair[] = [P('it', 'ru', 'ru'), P('ru', 'it', 'ru'), P('it', 'en', 'en'), P('en', 'it', 'en')];
export const LANGS: { id: Lang; flag: string; name: Record<Lang, string> }[] = [
	{ id: 'it', flag: '🇮🇹', name: { it: 'italiano', ru: 'итальянский', en: 'Italian' } },
	{ id: 'ru', flag: '🇷🇺', name: { it: 'russo', ru: 'русский', en: 'Russian' } },
	{ id: 'en', flag: '🇬🇧', name: { it: 'inglese', ru: 'английский', en: 'English' } }
];
export const flagOf = (l: Lang) => LANGS.find((x) => x.id === l)!.flag;
export const getPair = (id: string) => PAIRS.find((p) => p.id === id);
export const pairFor = (from: Lang, to: Lang) => getPair(`${from}-${to}`);
/** lingue che si possono imparare partendo da questa */
export const targetsOf = (from: Lang) => PAIRS.filter((p) => p.from === from).map((p) => p.to);
/** la coppia di una pagina dal primo pezzo dell'indirizzo (/ru-it/…); null = pagina comune */
export function pairOfPath(path: string): Pair | null {
	return getPair(path.split('/')[1] ?? '') ?? null;
}
