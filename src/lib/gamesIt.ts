/** Giochi del corso di ITALIANO (per chi parla russo o inglese): stessi giochi del russo e dell'inglese,
 *  sulle parole italiane dei libri. Spiegazioni nella lingua di casa. Progressi con il prefisso itru: / iten:
 *  (separati dai corsi italiano→russo e italiano→inglese, che usano gli stessi codici concetto). */
import { words, hasText, bookVols, getWord, speakIt, getVolume, type L, type WordIt, type VolumeIt } from '#lib/italiano';
import { plain, shuffle } from '#lib/review.svelte';
import { tr3 } from '#lib/i18n.svelte';

export type QuestionIt = {
	level: number; item: string; concept: string; optConcepts?: Record<string, string>;
	prompt: string; promptLang: string; hint?: string; options?: string[]; answer: string;
};

export const keyIt = (l: L, concept: string) => `${l === 'ru' ? 'itru' : 'iten'}:${concept}`;

export const levelsIt = (l: L) => {
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en }, l);
	return [
		{ n: 1, icon: 'lente', title: x('La lente magica', 'Волшебная лупа', 'The magic lens'), desc: x('Ascolta la parola italiana e scegli che cosa vuol dire.', 'Послушайте итальянское слово и выберите, что оно значит.', 'Listen to the Italian word and choose what it means.') },
		{ n: 2, icon: 'lettera', title: x('La lettera scappata', 'Сбежавшая буква', 'The runaway letter'), desc: x('Una lettera è scappata: riportala al suo posto.', 'Одна буква сбежала из слова: верните её на место.', 'A letter ran away from the word: put it back.') },
		{ n: 3, icon: 'ponte', title: x('Il ponte delle frasi', 'Мост из фраз', 'The sentence bridge'), desc: x('Completa la frase del libro.', 'В мосту не хватает доски: дополните фразу из книги нужным словом.', 'A plank is missing from the bridge: complete the sentence from the book.') },
		{ n: 4, icon: 'bottiglia', title: x('Messaggio in bottiglia', 'Письмо в бутылке', 'Message in a bottle'), desc: x('Scrivi la parola in italiano.', 'Прочитайте слово и напишите его по-итальянски.', 'Read the word and write it in Italian.') },
		{ n: 7, icon: 'orecchio', kind: 'carte', title: x('L’orecchio fino', 'Чуткое ухо', 'Sharp ears'), desc: x('Senti una parola e tocca la carta giusta.', 'Услышьте итальянское слово и нажмите на нужную карточку из трёх.', 'Hear an Italian word and tap the right card out of three.') },
		{ n: 6, icon: 'penna', kind: 'penna', title: x('La penna lampo', 'Ручка-молния', 'Lightning pen'), desc: x('Ricopia la parola prima che finisca il tempo.', 'Посмотрите на слово и перепишите его по-итальянски, пока не кончилось время. 10 слов, 3 жизни.', 'Look at the word and copy it in Italian before time runs out. 10 words, 3 lives.') }
	];
};
export const ABC_IT = 'abcdefghilmnopqrstuvzàèéìòù';
const ABC = 'abcdefghilmnopqrstuvz';

/** la parola senza articolo: «il gatto» → «gatto», «l’isola» → «isola» */
export const bare = (s: string) => s.replace(/^(il|lo|la|i|gli|le|un|uno|una)\s+/i, '').replace(/^(l|un)['’]/i, '').trim();
const single = (w: WordIt) => !bare(w.it).includes(' ');

/** parole dei libri disponibili (testo caricato) */
export const bookWordsIt = (l: L) => words(l).filter((w) => hasText(w) && w.origin === 'book' && w.book_vol != null && bookVols(l).includes(w.book_vol));

export const copyWordsIt = (l: L) => () =>
	bookWordsIt(l).filter((w) => w.img && single(w) && bare(w.it).length <= 10).map((w) => ({ concept: w.concept, item: keyIt(l, w.concept), t: bare(w.it), tr: w.tr, it: w.nat, img: w.img }));

export const playIt = (l: L) => (concept: string) => {
	const w = getWord(l, concept);
	if (w?.it) void speakIt(w.it);
};

function others<T>(pool: T[], not: T, n: number) {
	return shuffle(pool.filter((x) => x !== not)).slice(0, n);
}

type Sent = { it: string; nat: string };
const cache: Partial<Record<L, Sent[]>> = {};
/** frasi dei libri (si caricano una volta, prima del gioco 3) */
export async function loadSentences(l: L) {
	if (cache[l]) return;
	const vols = (await Promise.all(bookVols(l).map((v) => getVolume(l, v)))).filter(Boolean) as VolumeIt[];
	cache[l] = vols.flatMap((v) => v.spreads.flatMap((s) => [s.refrain, ...s.lines].filter((x) => x?.it && x.nat).map((x) => ({ it: x!.it, nat: x!.nat }))));
}

export function makeRoundIt(l: L) {
	return (level: number, n = 10): QuestionIt[] => {
		const pool = bookWordsIt(l);
		const one = pool.filter(single);
		const out: QuestionIt[] = [];
		const key = (w: WordIt) => keyIt(l, w.concept);
		for (const w of shuffle(level === 3 ? one : level === 1 ? pool : one)) {
			let q: QuestionIt | null = null;
			if (level === 1) {
				q = { level, item: key(w), concept: w.concept, prompt: w.it, promptLang: 'it', hint: w.tr, options: shuffle([w.nat, ...others([...new Set(pool.map((x) => x.nat))], w.nat, 2)]), answer: w.nat };
			} else if (level === 2) {
				const word = bare(w.it);
				const chars = [...word];
				const pos = chars.map((c, i) => (ABC.includes(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
				if (pos.length >= 3) {
					const i = pos[Math.floor(Math.random() * pos.length)];
					const letter = chars[i].toLowerCase();
					q = { level, item: key(w), concept: w.concept, prompt: chars.map((c, k) => (k === i ? '_' : c)).join(''), promptLang: 'it', hint: w.nat, options: shuffle([letter, ...others([...ABC], letter, 2)]), answer: letter };
				}
			} else if (level === 3) {
				const word = bare(w.it);
				const re = new RegExp(`(^|[^\\p{L}'’])(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^\\p{L}])`, 'iu');
				const hits = (cache[l] ?? []).filter((s) => re.test(s.it));
				if (hits.length) {
					const s = hits[Math.floor(Math.random() * hits.length)];
					const opts = shuffle([word, ...others(one.map((x) => bare(x.it)), word, 2)]);
					const optConcepts = Object.fromEntries(opts.map((o) => [o, o === word ? w.concept : (one.find((x) => bare(x.it) === o)?.concept ?? '')]));
					q = { level, item: key(w), concept: w.concept, optConcepts, prompt: s.it.replace(re, '$1___'), promptLang: 'it', hint: s.nat, options: opts, answer: word };
				}
			} else {
				q = { level, item: key(w), concept: w.concept, prompt: w.nat, promptLang: l, hint: `${tr3({ it: 'aiuto', ru: 'подсказка', en: 'hint' }, l)}: ${w.tr}`, answer: bare(w.it) };
			}
			if (q) out.push(q);
			if (out.length >= n) break;
		}
		return out;
	};
}

/** risposta giusta anche senza accenti e senza articolo (sulla tastiera russa o inglese gli accenti sono scomodi) */
const norm = (s: string) => plain(bare(s.replace(/[’‘]/g, "'"))).normalize('NFD').replace(/[̀-ͯ]/g, '');
export const isRightIt = (q: QuestionIt, given: string) => norm(given) === norm(q.answer);
