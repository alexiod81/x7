/** «Leggi e scrivi»: imparare a leggere e scrivere la lingua nuova (alessio 12/12/2026).
 *  Un solo motore per due direzioni: il russo per chi parla italiano (/it-ru/alfabeto/leggi)
 *  e l'italiano per chi parla russo o inglese (/ru-it/suoni/leggi, /en-it/suoni/leggi).
 *  Metodo: fonica sintetica a sillabe (sillabari russi, Žukova: «la lettera corre verso la lettera»).
 *  Tre passi: lo scivolo delle sillabe → costruisci la parola (sillabe, poi lettere) → scrivi la lettera col dito.
 *  Parole: solo quelle dei libri pubblicati, con disegno; sillabe lette dalla voce del dispositivo finché non sono registrate. */
import { words as ruWords, isFreeWord, wordAudioUrl, playWord } from './content';
import { words as itWords, isFree as itFree, type L } from './italiano';
import { settings } from './settings.svelte';

export type Item = { concept: string; word: string; plain: string; syl: string[]; img: string; mean: string };
export type Ui = {
	steps: string[]; stepsHint: string[]; how: string; howBody: string[]; next: string; back: string;
	cons: string; hard: string; soft: string; tap: string;
	bySyl: string; byLet: string; listen: string; skip: string;
	upper: string; lower: string; clear: string; check: string; traceRes: string[]; noVoice: string;
};
export type Kit = {
	lang: string; // voce del dispositivo
	cons: string[]; hard: string[]; soft: string[];
	no: Record<string, string[]>; noMsg: Record<string, string>;
	read: (c: string, v: string) => string;
	upper: string[]; lower: string[];
	items: () => Item[];
	say: (text: string) => void;
	sayWord: (it: Item) => void;
	ui: Ui;
};

/* ---------- voce ---------- */
export function speak(text: string, lang: string) {
	if (typeof speechSynthesis === 'undefined') return;
	speechSynthesis.cancel();
	const u = new SpeechSynthesisUtterance(text.replace(/́/g, ''));
	u.lang = lang;
	const vs = speechSynthesis.getVoices();
	const v = vs.find((x) => x.lang.replace('_', '-') === lang) ?? vs.find((x) => x.lang.startsWith(lang.slice(0, 2)));
	if (v) u.voice = v;
	u.rate = 0.8 * settings.speed;
	speechSynthesis.speak(u);
}
export const hasVoice = (lang: string) =>
	typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().some((x) => x.lang.startsWith(lang.slice(0, 2)));

/* ---------- sillabe ---------- */
const RU_V = 'аеёиоуыэюя';
const SON = 'лмнрй';
/** Divisione in sillabe per la lettura (sillaba aperta, sonora + consonante chiude: кар-та, ко-шка, ван-на). */
export function sylRu(w: string): string[] {
	const pos = [...w].flatMap((c, i) => (RU_V.includes(c) ? [i] : []));
	if (!pos.length) return [w];
	const out: string[] = [];
	let start = 0;
	for (let n = 0; n < pos.length - 1; n++) {
		const a = pos[n], b = pos[n + 1], cl = w.slice(a + 1, b);
		let cut = a + 1;
		if (cl.length === 1) cut = 'йьъ'.includes(cl) ? a + 2 : a + 1;
		else if (cl.length > 1) {
			let k = 0;
			while (cl[k] === 'й') k++;
			if (k) cut = a + 1 + k;
			else if ('ьъ'.includes(cl[1])) cut = a + 3;
			else if (cl[0] === cl[1] || (SON.includes(cl[0]) && !SON.includes(cl[1]))) cut = a + 2;
		}
		out.push(w.slice(start, cut));
		start = cut;
	}
	out.push(w.slice(start));
	return out;
}

const IT_V = 'aeiouàèéìíòóùú';
const LIQ = 'lr';
/** Divisione in sillabe dell'italiano: doppie divise, s+consonante e consonante+l/r vanno avanti, gn/gl/ch/gh/sc/qu restano insieme, i/u + vocale = dittongo. */
export function sylIt(w: string): string[] {
	// unità: gruppi consonantici inseparabili e gruppi vocalici (dittonghi)
	const u: { t: string; v: boolean }[] = [];
	let i = 0;
	while (i < w.length) {
		const r = w.slice(i);
		const m = r.match(/^(gli(?=[aeiouàèéìòù])|gl(?=i)|gn|ch|gh|sc(?=[ei])|qu)/);
		if (m) { u.push({ t: m[0], v: false }); i += m[0].length; continue; }
		if (IT_V.includes(w[i])) {
			let j = i + 1;
			// i/u atone + vocale, o vocale + i/u: stesso gruppo (chia-ve, cuo-re, pau-ra)
			while (j < w.length && IT_V.includes(w[j]) && ('iu'.includes(w[j - 1]) || 'iu'.includes(w[j]))) j++;
			u.push({ t: w.slice(i, j), v: true }); i = j; continue;
		}
		u.push({ t: w[i], v: false }); i++;
	}
	// c/g/sc + i + vocale: la i non si sente, sta con la vocale dopo (cia, gio, scia)
	const vi = u.map((x, k) => (x.v ? k : -1)).filter((k) => k >= 0);
	if (!vi.length) return [w];
	const out: string[] = [];
	let cur = u.slice(0, vi[0] + 1).map((x) => x.t).join('');
	for (let n = 0; n < vi.length - 1; n++) {
		const cl = u.slice(vi[n] + 1, vi[n + 1]).map((x) => x.t);
		let left = 0;
		if (cl.length >= 2) {
			const [a, b] = cl;
			if (a === b) left = 1;
			else if (a === 's') left = 0;
			else if (LIQ.includes(b) && !LIQ.includes(a)) left = 0;
			else left = 1;
		}
		out.push(cur + cl.slice(0, left).join(''));
		cur = cl.slice(left).join('') + u[vi[n + 1]].t;
	}
	out.push(cur + u.slice(vi[vi.length - 1] + 1).map((x) => x.t).join(''));
	return out;
}

/** parola di una sillaba: fusione + consonanti finali (до|м, ко|т), come nei sillabari */
function oneSyl(syl: string[], vowels: string): string[] {
	if (syl.length !== 1) return syl;
	const w = syl[0];
	let i = w.length;
	while (i > 0 && !vowels.includes(w[i - 1])) i--;
	if (i === 0 || i === w.length) return syl;
	// il segno molle/duro resta attaccato alla sua consonante (две|рь)
	return [w.slice(0, i), ...[...w.slice(i)].reduce<string[]>((o, c) => ('ьъ'.includes(c) && o.length ? (o[o.length - 1] += c, o) : (o.push(c), o)), [])];
}
/** dalle più facili: poche sillabe e lettere, poi le altre */
const byEase = (a: Item, b: Item) => a.syl.length - b.syl.length || a.plain.length - b.plain.length;

/* ---------- russo per chi parla italiano ---------- */
const RU_TC: Record<string, string> = {
	м: 'm', н: 'n', л: 'l', т: 't', к: 'k', п: 'p', р: 'r', в: 'v', с: 's', д: 'd', б: 'b', з: 's di «rosa»', г: 'g di «gatto»',
	ф: 'f', х: 'h aspirata', ш: 'sc di «scena»', ж: 'j francese', ч: 'c di «ciao»', щ: 'sc lunga, morbida', ц: 'z di «pizza»'
};
const RU_TV: Record<string, string> = { а: 'a', о: 'o', у: 'u', ы: 'y, una i cupa', э: 'e', я: 'ia', ё: 'io', ю: 'iu', и: 'i', е: 'ie' };
const always = 'шжц'; // sempre dure
const soft = 'чщ'; // sempre morbide
let ruCache: Item[] | null = null;
export const RU: Kit = {
	lang: 'ru-RU',
	// ordine del percorso: uguali all'italiano, falsi amici, nuove, sibilanti
	cons: [...'мнлткп', ...'рвс', ...'дбзгфх', ...'шжчщц'],
	hard: [...'аоуыэ'],
	soft: [...'яёюие'],
	no: { ж: [...'ыяю'], ш: [...'ыяю'], ч: [...'ыяю'], щ: [...'ыяю'], ц: [...'яюё'], к: [...'ыяю'], г: [...'ыяю'], х: [...'ыяю'] },
	noMsg: {
		ж: 'Regola d’oro: ЖИ e ШИ si scrivono con И, mai con Ы. E si scrive ЖА, ЖУ (non ЖЯ, ЖЮ).',
		ш: 'Regola d’oro: ЖИ e ШИ si scrivono con И, mai con Ы. E si scrive ША, ШУ (non ШЯ, ШЮ).',
		ч: 'Regola d’oro: ЧА e ЩА con А, ЧУ e ЩУ con У. Ч è già morbida da sola.',
		щ: 'Regola d’oro: ЧА e ЩА con А, ЧУ e ЩУ con У. Щ è già morbida da sola.',
		ц: 'Dopo Ц non si scrivono Я, Ю, Ё: Ц resta sempre dura.',
		к: 'Dopo К, Г, Х si scrive И, non Ы (e quasi mai Я, Ю).',
		г: 'Dopo К, Г, Х si scrive И, non Ы (e quasi mai Я, Ю).',
		х: 'Dopo К, Г, Х si scrive И, non Ы (e quasi mai Я, Ю).'
	},
	read(c, v) {
		let s = `«${RU_TC[c]}» + «${RU_TV[v]}»`;
		if (always.includes(c) && 'иеё'.includes(v)) s += ': qui la vocale si legge dura';
		else if (soft.includes(c)) s += ': questa consonante è sempre morbida';
		else if (RU.soft.includes(v)) s += ': la consonante diventa morbida';
		return s;
	},
	upper: [...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'],
	lower: [...'абвгдеёжзийклмнопрстуфхцчшщъыьэюя'],
	items() {
		ruCache ??= ruWords
			.filter((w) => isFreeWord(w) && w.img && w.ru && wordAudioUrl(w.concept) && !['saluti', 'parole', 'azioni'].includes(w.cat) && !w.kind)
			.flatMap((w) => {
				const plain = w.ru.replace(/́/g, '').toLowerCase();
				if (!/^[а-яё]{2,8}$/.test(plain)) return [];
				const syl = oneSyl(sylRu(plain), RU_V);
				return syl.length <= 3 ? [{ concept: w.concept, word: w.ru, plain, syl, img: w.img!, mean: w.it }] : [];
			})
			.sort(byEase);
		return ruCache;
	},
	say: (t) => speak(t, 'ru-RU'),
	sayWord: (it) => void playWord(it.concept),
	ui: {
		steps: ['Sillabe', 'Parole', 'Lettere'],
		stepsHint: [
			'Scegli una consonante, poi una vocale: la consonante scivola fino alla vocale e diventa una sillaba.',
			'Guarda il disegno, ascolta e metti in fila i pezzi.',
			'Ripassa la lettera grigia con il dito, poi premi «Fatto».'
		],
		how: 'Come si usa',
		howBody: [
			'Si impara a leggere come i bambini russi: prima le lettere, poi le sillabe, poi le parole. Bastano 5 minuti al giorno, sempre nello stesso ordine.',
			'Prima conosci le lettere nell’Alfabeto qui sopra. Poi lo scivolo: in russo è la vocale a dire se la consonante è dura (А О У Ы Э) o morbida (Я Ё Ю И Е). Poi costruisci le parole dei libri: prima a sillabe, poi a lettere, ed è così che si impara a scriverle. Per finire scrivi le lettere col dito.',
			'Bambini 3–4 anni: lo scivolo da ascoltare e qualche lettera da ripassare, con un grande vicino. 5–6 anni: tutti e tre i passi, a sillabe. Adulti: le consonanti in ordine, poi le parole a lettere.'
		],
		next: 'Avanti', back: 'Indietro',
		cons: 'Consonanti', hard: 'Vocali dure: la consonante resta dura', soft: 'Vocali morbide: la consonante diventa morbida', tap: 'Ora tocca una vocale',
		bySyl: 'A sillabe', byLet: 'A lettere', listen: 'Ascolta', skip: 'Un’altra',
		upper: 'Maiuscole', lower: 'Minuscole', clear: 'Cancella', check: 'Fatto',
		traceRes: ['Prova ancora: segui tutta la lettera', 'Quasi! Ancora un po’', 'Brava, bravo!', 'Perfetto!'],
		noVoice: 'Questo dispositivo non ha una voce russa: le sillabe si vedono ma non si sentono. Le parole dei libri si sentono sempre.'
	}
};

/* ---------- italiano per chi parla russo o inglese ---------- */
const IT_TC: Record<L, Record<string, string | [string, string]>> = {
	ru: { c: ['к', 'ч'], ch: 'к', ci: 'ч', g: ['г', 'дж'], gh: 'г', gi: 'дж', sc: ['ск', 'ш'], sci: 'ш', gn: 'нь', gl: 'ль', qu: 'кв', m: 'м', n: 'н', l: 'л', t: 'т', p: 'п', r: 'р', v: 'в', s: 'с', d: 'д', b: 'б', f: 'ф', z: 'ц / дз' },
	en: { c: ['k', 'ch (church)'], ch: 'k', ci: 'ch (church)', g: ['g (go)', 'j (jam)'], gh: 'g (go)', gi: 'j (jam)', sc: ['sk', 'sh'], sci: 'sh', gn: 'ny (canyon)', gl: 'lli (million)', qu: 'kw', m: 'm', n: 'n', l: 'l', t: 't', p: 'p', r: 'rolled r', v: 'v', s: 's', d: 'd', b: 'b', f: 'f', z: 'ts / dz' }
};
const IT_TV: Record<L, Record<string, string>> = {
	ru: { a: 'а', o: 'о', u: 'у', e: 'э', i: 'и' },
	en: { a: 'ah', o: 'oh', u: 'oo', e: 'eh', i: 'ee' }
};
const ART = /^(il|lo|la|i|gli|le|un|uno|una)\s+|^(l'|l’|un'|un’)/i;
const itCache: Partial<Record<L, Item[]>> = {};
function itKit(l: L): Kit {
	const R = l === 'ru';
	const x = (ru: string, en: string) => (R ? ru : en);
	const kit: Kit = {
		lang: 'it-IT',
		// prima come in russo/inglese, poi c e g dure e dolci, poi i gruppi
		cons: ['m', 'n', 'l', 't', 'p', 'b', 'd', 'f', 'v', 'r', 's', 'z', 'c', 'ch', 'ci', 'g', 'gh', 'gi', 'sc', 'sci', 'gn', 'gl', 'qu'],
		hard: ['a', 'o', 'u'],
		soft: ['e', 'i'],
		no: { ch: ['a', 'o', 'u'], gh: ['a', 'o', 'u'], ci: ['e', 'i'], gi: ['e', 'i'], sci: ['e', 'i'], gl: ['a', 'o', 'u', 'e'], qu: ['u'] },
		noMsg: {
			ch: x('CH пишем только перед E и I: che, chi (ке, ки). Перед A, O, U хватает одной C: ca, co, cu.', 'CH only comes before E and I: che, chi (keh, kee). Before A, O, U a plain C is enough: ca, co, cu.'),
			gh: x('GH пишем только перед E и I: ghe, ghi (ге, ги).', 'GH only comes before E and I: ghe, ghi (geh, gee).'),
			ci: x('CI пишем перед A, O, U: cia, cio, ciu (ча, чо, чу). Перед E и I хватает одной C: ce, ci.', 'CI comes before A, O, U: cia, cio, ciu (cha, cho, choo). Before E and I a plain C is enough.'),
			gi: x('GI пишем перед A, O, U: gia, gio, giu (джа, джо, джу).', 'GI comes before A, O, U: gia, gio, giu (ja, jo, joo).'),
			sci: x('SCI пишем перед A, O, U: scia, scio, sciu (ша, шо, шу). Перед E и I хватает SC: sce, sci.', 'SCI comes before A, O, U: scia, scio, sciu (sha, sho, shoo). Before E and I, SC is enough.'),
			gl: x('GL звучит как «ль» только в GLI: figlio, aglio.', 'GL sounds like «lli» only in GLI: figlio, aglio.'),
			qu: x('После QU всегда идёт ещё одна гласная: qua, que, qui, quo.', 'QU is always followed by another vowel: qua, que, qui, quo.')
		},
		read(c, v) {
			const t = IT_TC[l][c];
			const cs = Array.isArray(t) ? t[kit.soft.includes(v) ? 1 : 0] : t;
			const vs = c === 'gn' || c === 'gl' ? ({ a: x('я', 'ya'), o: x('ё', 'yo'), u: x('ю', 'yoo'), e: x('е', 'yeh'), i: x('и', 'ee') } as Record<string, string>)[v] : IT_TV[l][v];
			let s = x(`читается «${cs}${vs}»`, `sounds like «${cs} + ${vs}»`);
			if (c === 'c' || c === 'g') s += kit.soft.includes(v) ? x(': перед E и I звук мягкий', ': before E and I the sound is soft') : x(': перед A, O, U звук твёрдый', ': before A, O, U the sound is hard');
			return s;
		},
		upper: [...'ABCDEFGHILMNOPQRSTUVZ'],
		lower: [...'abcdefghilmnopqrstuvz'],
		items() {
			itCache[l] ??= itWords(l)
				.filter((w) => itFree(l, w) && w.img && w.it && !['saluti', 'parole', 'azioni', 'emozioni'].includes(w.cat))
				.flatMap((w) => {
					const word = w.it.replace(ART, '').trim();
					const plain = word.toLowerCase().replace(/’/g, "'");
					if (!/^[a-zàèéìíòóùú]{2,9}$/.test(plain)) return [];
					const syl = oneSyl(sylIt(plain), IT_V);
					return syl.length <= 3 ? [{ concept: w.concept, word, plain, syl, img: w.img!, mean: w.nat }] : [];
				})
				.sort(byEase);
			return itCache[l]!;
		},
		say: (t) => speak(t, 'it-IT'),
		sayWord: (it) => speak(it.word, 'it-IT'),
		ui: R
			? {
				steps: ['Слоги', 'Слова', 'Буквы'],
				stepsHint: [
					'Выбери согласную, потом гласную: согласная скатится к гласной, и получится слог.',
					'Посмотри на картинку, послушай и собери слово из кусочков.',
					'Обведи серую букву пальцем и нажми «Готово».'
				],
				how: 'Как заниматься',
				howBody: [
					'Читать по-итальянски легко: почти всё читается так, как пишется. Нужно выучить латинские буквы и несколько правил. 5 минут в день, всегда в одном порядке.',
					'Сначала посмотрите «Звуки итальянского». Потом горка: главное правило — C и G звучат твёрдо перед A, O, U (ка, га) и мягко перед E, I (ч, дж), а CH, GH, CI, GI это меняют. Потом собирайте слова из книг: сначала по слогам, потом по буквам — так учатся их писать. В конце пишите буквы пальцем, особенно b, d, g, h, q, r, которые похожи на русские, но читаются иначе.',
					'Дети 3–4 лет: горка на слух и несколько букв со взрослым. 5–6 лет: все три шага, по слогам. Взрослые: согласные по порядку, потом слова по буквам.'
				],
				next: 'Дальше', back: 'Назад',
				cons: 'Согласные', hard: 'A, O, U: C и G звучат твёрдо', soft: 'E, I: C и G звучат мягко', tap: 'Теперь нажми на гласную',
				bySyl: 'По слогам', byLet: 'По буквам', listen: 'Слушать', skip: 'Другое',
				upper: 'Заглавные', lower: 'Строчные', clear: 'Стереть', check: 'Готово',
				traceRes: ['Попробуй ещё: обведи всю букву', 'Почти! Ещё чуть-чуть', 'Молодец!', 'Отлично!'],
				noVoice: 'На этом устройстве нет итальянского голоса: слоги видны, но не слышны.'
			}
			: {
				steps: ['Syllables', 'Words', 'Letters'],
				stepsHint: [
					'Pick a consonant, then a vowel: the consonant slides down to the vowel and makes a syllable.',
					'Look at the picture, listen and put the pieces in order.',
					'Trace the grey letter with your finger, then press «Done».'
				],
				how: 'How to use it',
				howBody: [
					'Italian is easy to read: it is almost always read the way it is written. You only need a few rules. 5 minutes a day, always in the same order.',
					'Start with «The sounds of Italian». Then the slide: the key rule is that C and G are hard before A, O, U (k, g) and soft before E, I (ch, j), and CH, GH, CI, GI change that. Then build words from the books: first by syllables, then by letters, which is how you learn to spell them. Finally, write the letters with your finger.',
					'Children aged 3–4: the slide by ear and a few letters with a grown-up. Ages 5–6: all three steps, by syllables. Adults: the consonants in order, then the words by letters.'
				],
				next: 'Next', back: 'Back',
				cons: 'Consonants', hard: 'A, O, U: C and G are hard', soft: 'E, I: C and G are soft', tap: 'Now tap a vowel',
				bySyl: 'By syllables', byLet: 'By letters', listen: 'Listen', skip: 'Another one',
				upper: 'Capitals', lower: 'Small letters', clear: 'Clear', check: 'Done',
				traceRes: ['Try again: follow the whole letter', 'Nearly! A little more', 'Well done!', 'Perfect!'],
				noVoice: 'This device has no Italian voice: you can see the syllables but not hear them.'
			}
	};
	return kit;
}
export const IT: Record<L, Kit> = { ru: itKit('ru'), en: itKit('en') };
