import { volumesEn, wordsEn, hasTextEn, PUBLISHED_EN, type WordEn } from '#lib/en';
import { plain, shuffle } from '#lib/review.svelte';

/** Giochi del corso di inglese: stessi 4 livelli del russo, sulle parole dei libri inglesi.
 *  Prima dell'uscita su Amazon (PUBLISHED_EN vuoto) si gioca con i volumi 1–2, solo per gli abbonati. */
export type QuestionEn = {
	level: number;
	item: string; // en:C-xxx (i progressi dell'inglese restano separati dal russo)
	concept: string; // parola da ascoltare (🔊)
	optConcepts?: Record<string, string>;
	prompt: string;
	promptLang: 'en-GB' | 'it';
	hint?: string;
	options?: string[];
	answer: string;
};

export const LEVELS_EN = [
	{ n: 1, icon: 'lente', title: 'La lente magica', desc: 'Ascolta e leggi la parola inglese, poi scegli che cosa vuol dire.' },
	{ n: 2, icon: 'lettera', title: 'La lettera scappata', desc: 'Una lettera è scappata dalla parola: riportala al suo posto.' },
	{ n: 3, icon: 'ponte', title: 'Il ponte delle frasi', desc: 'Manca un’asse nel ponte: completa la frase del libro con la parola giusta.' },
	{ n: 4, icon: 'bottiglia', title: 'Messaggio in bottiglia', desc: 'Leggi l’italiano e scrivi la parola in inglese per spedire il messaggio.' },
	{ n: 7, icon: 'orecchio', kind: 'carte', title: 'L’orecchio fino', desc: 'Senti una parola inglese e tocca la carta giusta tra tre.' },
	{ n: 6, icon: 'penna', kind: 'penna', title: 'La penna lampo', desc: 'Guarda la parola e ricopiala in inglese prima che finisca il tempo. 10 parole, 3 vite.' }
];
export const ABC_EN = 'abcdefghijklmnopqrstuvwxyz';
export const copyWordsEn = () =>
	bookWordsEn().filter((w) => w.img && w.en && !w.en.includes(' ')).map((w) => ({ concept: w.concept, item: key(w), t: w.en, tr: w.tr, it: w.it, img: w.img }));

const ABC = 'abcdefghijklmnopqrstuvwxyz';
const bookVols = () => (PUBLISHED_EN.length ? PUBLISHED_EN : [1, 2]);
/** parole dei libri disponibili (testo caricato) */
export const bookWordsEn = () => wordsEn.filter((w) => hasTextEn(w) && w.origin === 'book' && w.book_vol != null && bookVols().includes(w.book_vol));
const isSingle = (w: WordEn) => !w.en.includes(' ');

function others<T>(pool: T[], not: T, n: number) {
	return shuffle(pool.filter((x) => x !== not)).slice(0, n);
}
const key = (w: WordEn) => `en:${w.concept}`;

function q1(w: WordEn, pool: WordEn[]): QuestionEn {
	const opts = shuffle([w.it, ...others([...new Set(pool.map((x) => x.it))], w.it, 2)]);
	return { level: 1, item: key(w), concept: w.concept, prompt: w.en, promptLang: 'en-GB', hint: w.tr ?? undefined, options: opts, answer: w.it };
}

function q2(w: WordEn): QuestionEn | null {
	const chars = [...w.en];
	const pos = chars.map((c, i) => (ABC.includes(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
	if (pos.length < 3) return null;
	const i = pos[Math.floor(Math.random() * pos.length)];
	const letter = chars[i].toLowerCase();
	const shown = chars.map((c, k) => (k === i ? '_' : c)).join('');
	return { level: 2, item: key(w), concept: w.concept, prompt: shown, promptLang: 'en-GB', hint: w.it, options: shuffle([letter, ...others([...ABC], letter, 2)]), answer: letter };
}

type Sent = { en: string; it: string };
const sentences = (): Sent[] =>
	volumesEn
		.filter((v) => bookVols().includes(v.volume))
		.flatMap((v) => v.spreads.flatMap((s) => [s.refrain, ...s.lines].filter((l) => l?.en && l.it).map((l) => ({ en: l.en, it: l.it as string }))));

function q3(w: WordEn, single: WordEn[], sents: Sent[]): QuestionEn | null {
	const re = new RegExp(`(^|[^\\p{L}'’])(${w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^\\p{L}'’])`, 'iu');
	const hits = sents.filter((s) => re.test(s.en));
	if (!hits.length) return null;
	const s = hits[Math.floor(Math.random() * hits.length)];
	const prompt = s.en.replace(re, '$1___');
	const opts = shuffle([w.en, ...others(single.map((x) => x.en), w.en, 2)]);
	const optConcepts = Object.fromEntries(opts.map((o) => [o, o === w.en ? w.concept : (single.find((x) => x.en === o)?.concept ?? '')]));
	return { level: 3, item: key(w), concept: w.concept, optConcepts, prompt, promptLang: 'en-GB', hint: s.it, options: opts, answer: w.en };
}

function q4(w: WordEn): QuestionEn {
	return { level: 4, item: key(w), concept: w.concept, prompt: w.it, promptLang: 'it', hint: w.tr ? `aiuto: ${w.tr}` : undefined, answer: w.en };
}

export function makeRoundEn(level: number, n = 10): QuestionEn[] {
	const pool = bookWordsEn();
	const single = pool.filter(isSingle);
	const sents = level === 3 ? sentences() : [];
	const out: QuestionEn[] = [];
	for (const w of shuffle(level === 3 ? pool : single)) {
		const q = level === 1 ? q1(w, pool) : level === 2 ? q2(w) : level === 3 ? q3(w, single, sents) : q4(w);
		if (q) out.push(q);
		if (out.length >= n) break;
	}
	return out;
}

const norm = (s: string) => plain(s.replace(/[’‘]/g, "'").replace(/^(to|a|an|the)\s+/i, ''));
export function isRightEn(q: QuestionEn, given: string) {
	return norm(given) === norm(q.answer);
}
