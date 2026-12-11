import { publishedVolumes, publishedWords, wordAudioUrl, type Word } from '#lib/content';
import { plain, shuffle } from '#lib/review.svelte';

export type Question = {
	level: number;
	item: string;
	concept: string; // parola da ascoltare (🔊)
	optConcepts?: Record<string, string>; // opzioni in russo → parola, per ascoltarle
	prompt: string; // testo mostrato (con ___ dove manca qualcosa)
	promptLang: 'ru' | 'it';
	hint?: string; // italiano o trascrizione di aiuto
	options?: string[]; // risposte a scelta; se assente si scrive
	answer: string;
};

export const LEVELS = [
	{ n: 1, icon: 'lente', title: 'La lente magica', desc: 'Ascolta e leggi la parola russa, poi scegli che cosa vuol dire.' },
	{ n: 2, icon: 'lettera', title: 'La lettera scappata', desc: 'Una lettera è scappata dalla parola: riportala al suo posto.' },
	{ n: 3, icon: 'ponte', title: 'Il ponte delle frasi', desc: 'Manca un’asse nel ponte: completa la frase del libro con la parola giusta.' },
	{ n: 4, icon: 'bottiglia', title: 'Messaggio in bottiglia', desc: 'Leggi l’italiano e scrivi la parola in russo per spedire il messaggio.' },
	{ n: 5, icon: 'retino', kind: 'lettere', title: 'Acchiappa-lettere', desc: 'Una lettera alla volta: trovala e toccala prima che scada il tempo. 20 lettere, 3 vite.' },
	{ n: 7, icon: 'orecchio', kind: 'carte', title: 'L’orecchio fino', desc: 'Senti una parola russa e tocca la carta giusta tra tre.' },
	{ n: 6, icon: 'penna', kind: 'penna', title: 'La penna lampo', desc: 'Guarda la parola e ricopiala in russo prima che finisca il tempo. 10 parole, 3 vite.' }
];
export const ABC_RU = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
/** parole da ricopiare: quelle dei libri, con il disegno */
export const copyWords = () =>
	single.filter((w) => w.img && w.ru && wordAudioUrl(w.concept)).map((w) => ({ concept: w.concept, item: w.concept, t: w.ru, tr: w.tr, it: w.it, img: w.img }));

const CYR = 'абвгдежзиклмнопрстуфхцчшщыэюя';
const single = publishedWords.filter((w) => !w.ru.includes(' '));

function others<T>(pool: T[], not: T, n: number) {
	return shuffle(pool.filter((x) => x !== not)).slice(0, n);
}

function q1(w: Word): Question {
	const opts = shuffle([w.it, ...others([...new Set(publishedWords.map((x) => x.it))], w.it, 2)]);
	return { level: 1, item: w.concept, concept: w.concept, prompt: w.ru, promptLang: 'ru', hint: w.tr ?? undefined, options: opts, answer: w.it };
}

function q2(w: Word): Question | null {
	// posizioni di lettere vere (non l'accento)
	const chars = [...w.ru];
	const pos = chars.map((c, i) => (CYR.includes(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
	if (pos.length < 3) return null;
	const i = pos[Math.floor(Math.random() * pos.length)];
	const letter = chars[i].toLowerCase();
	const shown = chars.map((c, k) => (k === i ? '_' : c)).join('').replace('_́', '_');
	const wrong = others([...CYR], letter, 2);
	return { level: 2, item: w.concept, concept: w.concept, prompt: shown, promptLang: 'ru', hint: w.it, options: shuffle([letter, ...wrong]), answer: letter };
}

type Sent = { ru: string; it: string };
const sentences: Sent[] = publishedVolumes.flatMap((v) =>
	v.spreads.flatMap((s) => [s.refrain, ...s.lines].filter((l) => l.ru && l.it).map((l) => ({ ru: l.ru, it: l.it as string })))
);

function q3(w: Word): Question | null {
	const re = new RegExp(`(^|[^\\p{L}\\u0301])(${w.ru.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^\\p{L}\\u0301])`, 'iu');
	const hits = sentences.filter((s) => re.test(s.ru));
	if (!hits.length) return null;
	const s = hits[Math.floor(Math.random() * hits.length)];
	const prompt = s.ru.replace(re, '$1___');
	const opts = shuffle([w.ru, ...others(single.map((x) => x.ru), w.ru, 2)]);
	const optConcepts = Object.fromEntries(opts.map((o) => [o, o === w.ru ? w.concept : (single.find((x) => x.ru === o)?.concept ?? '')]));
	return { level: 3, item: w.concept, concept: w.concept, optConcepts, prompt, promptLang: 'ru', hint: s.it, options: opts, answer: w.ru };
}

function q4(w: Word): Question {
	return { level: 4, item: w.concept, concept: w.concept, prompt: w.it, promptLang: 'it', hint: w.tr ? `aiuto: ${w.tr}` : undefined, answer: w.ru };
}

export function makeRound(level: number, n = 10): Question[] {
	const out: Question[] = [];
	for (const w of shuffle(level === 3 ? publishedWords : single)) {
		const q = level === 1 ? q1(w) : level === 2 ? q2(w) : level === 3 ? q3(w) : q4(w);
		if (q) out.push(q);
		if (out.length >= n) break;
	}
	return out;
}

export function isRight(q: Question, given: string) {
	return plain(given) === plain(q.answer);
}
