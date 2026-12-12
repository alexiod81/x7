/** Percorso A1: 7 unità nel portale, una per libro. Stessa struttura per ogni lingua (campo "t" = lingua che si impara).
 *  L'indice è pubblico; le unità complete le dà il Worker agli abbonati (/api/percorso?pair=…). */
export type Ex = { t: string; tr: string; it: string };
/** cella della tabella di Lup: testo semplice, oppure parola con pronuncia e traduzione (livello A0: ogni esempio tradotto) */
export type Cell = string | { t: string; tr?: string; it?: string };
export type Exercise =
	| { type: 'choice'; q: string; options: string[]; answer: number; why?: string }
	| { type: 'order'; words: string[]; answer: string; it?: string }
	/** ascolta una frase (voce del dispositivo) e scegli il significato; generato dai dialoghi */
	| { type: 'listen'; say: string; options: string[]; answer: number }
	/** scrivi la parola che manca; generato dai dialoghi. tiles = lettere da toccare (cirillico senza tastiera russa) */
	| { type: 'write'; before: string; after: string; answer: string; it: string; tiles?: string[] };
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

// ---------- pratica in più generata dai dialoghi (fase 3, 12/12/2026) ----------
/** Toglie accenti grafici e maiuscole, ё→е: per confrontare quello che scrive l'utente. */
export const norm = (x: string) =>
	x
		.normalize('NFD')
		.replace(/[\u0300\u0301]/g, '')
		.replace(/([a-zA-Z])[\u0302-\u036f]+/g, '$1')
		.normalize('NFC')
		.toLowerCase()
		.replace(/ё/g, 'е')
		.replace(/[^\p{L}'’-]/gu, '')
		.trim();
function rnd(seed: number) {
	let a = seed + 0x6d2b79f5;
	return () => {
		a = Math.imul(a ^ (a >>> 15), a | 1);
		a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
		return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
	};
}
function shuffle<T>(xs: T[], r: () => number): T[] {
	const a = [...xs];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
const CYR = 'абвгдежзийклмнопрстуфхцчшщыьэюя';
/** Esercizi di ascolto e scrittura costruiti dalle frasi dei dialoghi dell'unità (testi già approvati): stessi ogni volta. */
export function extraExercises(u: Unit, lang: string, max = 8): Exercise[] {
	const r = rnd(u.unit * 97);
	const lines = u.dialogues.flatMap((d) => d.lines).filter((l) => l.t && l.it && l.t.split(/\s+/).length >= 2);
	const its = [...new Set(lines.map((l) => l.it))];
	const listen: Exercise[] = [];
	for (const l of shuffle(lines.filter((l) => l.t.length <= 70), r)) {
		if (listen.length >= max) break;
		// distrattori ben diversi (niente «Piacere!» contro «Molto piacere!»)
		const ws = (x: string) => new Set(x.toLowerCase().split(/[^\p{L}']+/u).filter(Boolean));
		const far = (x: string) => {
			const a = ws(x), b = ws(l.it);
			const common = [...a].filter((w) => b.has(w)).length;
			return common / Math.min(a.size, b.size) < 0.5;
		};
		const others = shuffle(its.filter((x) => x !== l.it && far(x)), r).slice(0, 2);
		if (others.length < 2) break;
		const options = shuffle([l.it, ...others], r);
		listen.push({ type: 'listen', say: l.t, options, answer: options.indexOf(l.it) });
	}
	const write: Exercise[] = [];
	const used = new Set<string>();
	for (const l of shuffle(lines, r)) {
		if (write.length >= max) break;
		// parola più lunga (≥ 4 lettere), mai un nome proprio (le parole con la maiuscola restano)
		const toks = [...l.t.matchAll(/[\p{L}\u0301'’-]+/gu)];
		const cand = toks.filter((m) => norm(m[0]).length >= 4 && !/^\p{Lu}/u.test(m[0]) && !used.has(norm(m[0])));
		if (!cand.length) continue;
		const m = cand.sort((a, b) => norm(b[0]).length - norm(a[0]).length)[0];
		used.add(norm(m[0]));
		const i = m.index ?? 0;
		const ans = m[0];
		const letters = [...norm(ans)];
		const tiles = lang === 'ru' ? shuffle([...letters, ...shuffle([...CYR].filter((c) => !letters.includes(c)), r).slice(0, 3)], r) : undefined;
		write.push({ type: 'write', before: l.t.slice(0, i), after: l.t.slice(i + ans.length), answer: ans, it: l.it, tiles });
	}
	const out: Exercise[] = [];
	for (let k = 0; k < Math.max(listen.length, write.length); k++) {
		if (listen[k]) out.push(listen[k]);
		if (write[k]) out.push(write[k]);
	}
	return out;
}
