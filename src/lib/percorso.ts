/** Percorso A1: 7 unità nel portale, una per libro. Stessa struttura per ogni lingua (campo "t" = lingua che si impara).
 *  L'indice è pubblico; le unità complete le dà il Worker agli abbonati (/api/percorso?pair=…). */
export type Ex = { t: string; tr: string; it: string };
/** cella della tabella di Lup: testo semplice, oppure parola con pronuncia e traduzione (livello A0: ogni esempio tradotto) */
export type Cell = string | { t: string; tr?: string; it?: string };
export type Exercise =
	| { type: 'choice'; q: string; options: string[]; answer: number; why?: string }
	| { type: 'order'; words: string[]; answer: string; it?: string };
export type Unit = {
	unit: number; book: number; theme: string; title: string; cando: string[];
	grammar: { title: string; intro: string; table?: { head: string[]; rows: Cell[][] }; points: { h: string; text: string; ex: Ex[] }[] };
	dialogues: { title: string; scene: string; lines: (Ex & { who: string })[] }[];
	exercises: Exercise[];
	test: Exercise[];
};
export type UnitIndex = Pick<Unit, 'unit' | 'book' | 'theme' | 'title' | 'cando'> & { grammar: string; n: { dialogues: number; exercises: number; test: number } };

const cache = new Map<string, Unit[]>();
export async function loadPercorso(pair: string, token: string): Promise<Unit[] | null> {
	if (cache.has(pair)) return cache.get(pair)!;
	const r = await fetch(`/api/percorso?pair=${pair}`, { headers: { Authorization: `Bearer ${token}` } });
	if (!r.ok) return null;
	const list = (await r.json()) as Unit[];
	cache.set(pair, list);
	return list;
}
/** «So fare»: spunte salvate sul dispositivo. */
export const candoKey = (pair: string, u: number) => `paroloop.cando.${pair}.${u}`;
