/** Percorso A1: 7 unità nel portale, una per libro. Stessa struttura per ogni lingua (campo "t" = lingua che si impara).
 *  L'indice è pubblico; le unità complete le dà il Worker agli abbonati (/api/percorso?pair=…). */
export type Ex = { t: string; tr: string; it: string };
/** cella della tabella di Lup: testo semplice, oppure parola con pronuncia e traduzione (livello A0: ogni esempio tradotto) */
export type Cell = string | { t: string; tr?: string; it?: string };
export type Exercise =
	/** qtr, otr, wtr = pronuncia in caratteri latini (russo: tools/pron_esercizi.py), mostrata con «Pronuncia» acceso */
	| { type: 'choice'; q: string; options: string[]; answer: number; why?: string; qtr?: string; otr?: string[] }
	| { type: 'order'; words: string[]; answer: string; it?: string; wtr?: string[] }
	/** ascolta una frase (voce del dispositivo) e scegli il significato; generato dai dialoghi */
	| { type: 'listen'; say: string; options: string[]; answer: number }
	/** scrivi la parola che manca; generato dai dialoghi. tiles = lettere da toccare (cirillico senza tastiera russa) */
	| { type: 'write'; before: string; after: string; answer: string; it: string; tiles?: string[] }
	/** dettato: ascolti la frase e la ricostruisci con le parole (o la scrivi); generato da frasi già approvate */
	| { type: 'dictation'; say: string; words: string[]; answer: string; it: string }
	/** esercizio di forma: dalla parola base alla forma giusta (tabelle di Lup, forme dei verbi del lessico) */
	| { type: 'form'; base: string; hint: string; answer: string; it?: string; tiles?: string[] };
/** una riga di testo con pronuncia e traduzione (letture, consegne, battute del libro) */
export type Line = Ex & { who?: string };
/** lettura breve della tappa (fase 4: testi nuovi, da rivedere) */
export type Reading = { title: string; intro?: string; lines: Line[]; questions: Exercise[] };
/** compito di scrittura guidata: consegna, parole da usare, esempio di risposta */
export type Writing = { task: string; use?: string[]; model: Line[] };
/** battuta del libro della tappa (per «Dal libro») */
export type BookLine = { s: string; who: string; name: string; t: string; tr?: string; it: string };
export type Unit = {
	unit: number; book: number; theme: string; title: string; cando: string[];
	grammar: { title: string; intro: string; table?: { head: string[]; rows: Cell[][] }; points: { h: string; text: string; ex: Ex[] }[] };
	dialogues: { title: string; scene: string; lines: (Ex & { who: string })[] }[];
	exercises: Exercise[];
	test: Exercise[];
	/** fase 3–4 (pratica): facoltativi */
	readings?: Reading[];
	writing?: Writing[];
	/** forme dei verbi della tappa dal lessico: [infinito, significato, persona, forma] */
	verbs?: [string, string, string, string][];
	book_lines?: BookLine[];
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

// ---------- pratica (fase 3, 12/12/2026): tutto generato da testi già approvati ----------
const words = (x: string) => x.match(/[\p{L}́'’-]+|[?!.,…]/gu) ?? [];
const plain = (x: string) => x.replace(/́/g, '');
/** Frasi della tappa già approvate: dialoghi + esempi di Lup (senza doppioni). */
export function approvedLines(u: Unit): Ex[] {
	const seen = new Set<string>();
	const out: Ex[] = [];
	for (const l of [...u.dialogues.flatMap((d) => d.lines), ...u.grammar.points.flatMap((p) => p.ex), ...(u.readings ?? []).flatMap((r) => r.lines)]) {
		const k = norm(l.t);
		// solo frasi vere: niente schemi «ча́йка → ча́йки», alternative «a / b», puntini da riempire
		if (!l.t || !l.it || seen.has(k) || /[→/_]|\.\.\.|…\s*$|^\s*…/.test(l.t)) continue;
		seen.add(k);
		out.push({ t: l.t, tr: l.tr, it: l.it });
	}
	return out;
}
function letterTiles(ans: string, lang: string, r: () => number): string[] | undefined {
	if (lang !== 'ru') return undefined;
	const letters = [...new Set([...plain(ans).toLowerCase()].filter((c) => c !== ' '))];
	return shuffle([...letters, ...shuffle([...CYR].filter((c) => !letters.includes(c)), r).slice(0, 3)], r);
}
/** Esercizi di forma: dalle tabelle di Lup (parola → forma) e dalle forme dei verbi della tappa. */
export function formExercises(u: Unit, lang: string, max = 16): Exercise[] {
	const r = rnd(u.unit * 131);
	const out: Exercise[] = [];
	for (const row of u.grammar.table?.rows ?? []) {
		const cells = row.filter((c): c is { t: string; tr?: string; it?: string } => typeof c !== 'string' && !!c.t);
		if (cells.length < 2) continue;
		const [b, ...rest] = cells;
		for (const f of rest) {
			if (norm(f.t) === norm(b.t) || f.t.length > 28) continue;
			out.push({ type: 'form', base: b.t, hint: f.it ?? '', answer: f.t, it: b.it, tiles: letterTiles(f.t, lang, r) });
		}
	}
	for (const [inf, mean, who, form] of u.verbs ?? []) {
		out.push({ type: 'form', base: `${who} … (${inf})`, hint: mean, answer: form, tiles: letterTiles(form, lang, r) });
	}
	return shuffle(out, r).slice(0, max);
}
/** Dettati: ascolti una frase breve e la ricostruisci (parole + 2 intruse) o la scrivi. */
export function dictations(u: Unit, max = 20): Exercise[] {
	const r = rnd(u.unit * 173);
	const lines = approvedLines(u).filter((l) => {
		const n = words(l.t).filter((w) => /\p{L}/u.test(w)).length;
		return n >= 2 && n <= 9;
	});
	const pool = [...new Set(lines.flatMap((l) => words(l.t).filter((w) => /\p{L}/u.test(w) && !/^\p{Lu}/u.test(w))))];
	return shuffle(lines, r).slice(0, max).map((l) => {
		const ws = words(l.t).filter((w) => /\p{L}/u.test(w));
		const mine = new Set(ws.map(norm));
		const extra = shuffle(pool.filter((w) => !mine.has(norm(w))), r).slice(0, 2);
		return { type: 'dictation', say: l.t, words: shuffle([...ws, ...extra], r), answer: ws.join(' '), it: l.it } as Exercise;
	});
}
/** Frasi da dire ad alta voce (giudizio di pronuncia): brevi, già approvate. */
export function aloudLines(u: Unit, max = 20): Ex[] {
	const r = rnd(u.unit * 211);
	return shuffle(approvedLines(u).filter((l) => {
		const n = words(l.t).filter((w) => /\p{L}/u.test(w)).length;
		return n >= 2 && n <= 7;
	}), r).slice(0, max);
}
/** «Dal libro»: chi lo dice? che cosa vuol dire? (battute del libro della tappa) */
export function bookExercises(u: Unit, max = 10): Exercise[] {
	const b = (u.book_lines ?? []).filter((l) => l.t && l.it);
	if (b.length < 4) return [];
	const r = rnd(u.unit * 257);
	const names = [...new Set(b.filter((l) => l.who !== 'tutti').map((l) => l.name))];
	const its = [...new Set(b.map((l) => l.it))];
	const out: Exercise[] = [];
	for (const l of shuffle(b.filter((l) => l.who !== 'tutti' && l.who !== 'narratore' && l.t.length <= 80), r)) {
		if (out.length >= max / 2 || names.length < 3) break;
		const opts = shuffle([l.name, ...shuffle(names.filter((n) => n !== l.name), r).slice(0, 2)], r);
		out.push({ type: 'choice', q: `«${l.t}»`, qtr: l.tr ? `«${l.tr}»` : undefined, options: opts, answer: opts.indexOf(l.name), why: l.it });
	}
	for (const l of shuffle(b.filter((l) => l.t.length <= 80), r)) {
		if (out.length >= max) break;
		const others = shuffle(its.filter((x) => x !== l.it), r).slice(0, 2);
		if (others.length < 2) break;
		const opts = shuffle([l.it, ...others], r);
		out.push({ type: 'choice', q: l.t, qtr: l.tr || undefined, options: opts, answer: opts.indexOf(l.it) });
	}
	return shuffle(out, r);
}
/** «La parte di Dario»: il personaggio con più battute nel dialogo; per ogni sua battuta 3 scelte. */
export function rolePlay(u: Unit, d: number) {
	const dl = u.dialogues[d];
	const count = new Map<string, number>();
	for (const l of dl.lines) count.set(l.who, (count.get(l.who) ?? 0) + 1);
	const me = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? dl.lines[0].who;
	const r = rnd(u.unit * 307 + d);
	const others = u.dialogues.flatMap((x, k) => (k === d ? [] : x.lines.map((l) => l.t)));
	const turns = dl.lines.map((l) => {
		if (l.who !== me) return { line: l, options: null as string[] | null, answer: -1 };
		const opts = shuffle([l.t, ...shuffle(others.filter((o) => norm(o) !== norm(l.t)), r).slice(0, 2)], r);
		return { line: l, options: opts, answer: opts.indexOf(l.t) };
	});
	return { me, turns };
}
