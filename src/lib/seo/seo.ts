// Pagine SEO gratuite (alessio 12/12/2026): dati, voce e numeri scritti in lettere.
// Le parole vengono da content/seo/*.json (tools/build_seo.py): sono le stesse delle flashcard, con gli stessi disegni.
import ru from '../../../content/seo/ru.json';
import en from '../../../content/seo/en.json';
import it from '../../../content/seo/it.json';
import { settings } from '#lib/settings.svelte';
import { applySpeed } from '#lib/settings.svelte';

export type RuWord = { ru: string; tr: string; it: string; img: string | null; audio: boolean };
export type EnWord = { en: string; tr: string; it: string; img: string | null };
export const ruWord = (c: string) => (ru.words as Record<string, RuWord>)[c];
export const enWord = (c: string) => (en.words as Record<string, EnWord>)[c];
export const ruPage = (p: keyof typeof ru.pages) => ru.pages[p].map((c) => ({ c, ...ruWord(c) }));
export const enPage = (p: keyof typeof en.pages) => en.pages[p].map((c) => ({ c, ...enWord(c) }));

/* ---------- voce ---------- */
let player: HTMLAudioElement | null = null;
function stop() {
	player?.pause();
	player = null;
	if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
/** Voce del dispositivo (sintesi del browser) nella lingua chiesta, alla velocità scelta con 🐢. */
export function speak(text: string, lang: 'en-GB' | 'ru-RU' | 'it-IT') {
	stop();
	if (typeof speechSynthesis === 'undefined') return;
	const u = new SpeechSynthesisUtterance(text.replace(/\u0301/g, ''));
	u.lang = lang;
	const vs = speechSynthesis.getVoices();
	const v = vs.find((x) => x.lang.replace('_', '-') === lang) ?? vs.find((x) => x.lang.startsWith(lang.slice(0, 2)));
	if (v) u.voice = v;
	u.rate = (lang === 'en-GB' ? 0.9 : 0.85) * settings.speed;
	speechSynthesis.speak(u);
}
export const hasVoice = (lang: string) => typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().some((x) => x.lang.startsWith(lang.slice(0, 2)));

/** Registrazione russa (voce del personaggio) di UNA parola o frase; altrimenti la voce del dispositivo.
 *  Regola di alessio (12/12/2026): una frase non si compone mai con gli audio di parole diverse (voci diverse),
 *  quindi i numeri composti (два́дцать оди́н) li legge la voce del dispositivo. */
export async function playRu(concepts: (string | null)[], fallback: string) {
	stop();
	if (concepts.length !== 1 || concepts.some((c) => !c || !ruWord(c)?.audio && !NUM_AUDIO.has(c))) return speak(fallback, 'ru-RU');
	for (const c of concepts) {
		const a = new Audio(`/audio/parole/ru/${c}.mp3`);
		applySpeed(a);
		player = a;
		const ok = await new Promise<boolean>((res) => {
			a.onended = () => res(true);
			a.onerror = () => res(false);
			a.play().catch(() => res(false));
		});
		if (player !== a) return; // fermato da un altro ascolto
		if (!ok) return speak(fallback, 'ru-RU');
	}
}
/** Ascolta una parola russa: la registrazione se c'è, altrimenti la voce del dispositivo. */
export function sayRu(c: string | null, text: string) {
	return playRu(c ? [c] : [], text);
}
export const sayEn = (text: string) => speak(text.replace(/\s*\(.*?\)\s*/g, ' ').trim(), 'en-GB');
/** Italiano con la voce del dispositivo (niente registrazioni composte: regola di alessio). «/» = due forme: le legge entrambe con una pausa. */
export const sayIt = (text: string) => speak(text.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s*\/\s*/g, ', ').replace(/…/g, ' ').trim(), 'it-IT');

/* ---------- pagine per chi parla inglese e impara l'italiano ---------- */
export type ItEntry = { it: string; en: string; pron: string; img: string | null; note: string };
export const IT = it as unknown as {
	greetings: Record<string, ItEntry[]>; phrases: Record<string, ItEntry[]>; family: Record<string, ItEntry[]>;
	alphabet: { l: string; name: string; pron: string; city: string; cityPron: string; foreign: boolean; ex: { it: string; en: string; pron: string; img: string } | null }[];
	numbers: { table: { n: number; it: string; pron: string; img: string | null }[]; parts: Record<string, string>; big: ItEntry[]; ords: ItEntry[]; use: ItEntry[] };
};
const IT_U = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'];
const IT_T = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta'];
/** 1–999 in pezzi: venti+tré, cent+ottanta… (la parola si scrive tutta attaccata) */
function it999(n: number): string[] {
	const out: string[] = [];
	const h = Math.floor(n / 100), r = n % 100;
	if (h) { if (h > 1) out.push(IT_U[h]); out.push(r >= 80 && r < 90 ? 'cent' : 'cento'); }
	if (r >= 20) {
		const u = r % 10;
		out.push(u === 1 || u === 8 ? IT_T[Math.floor(r / 10)].slice(0, -1) : IT_T[Math.floor(r / 10)]);
		if (u) out.push(IT_U[u]);
	} else if (r) out.push(IT_U[r]);
	return out;
}
/** 0 – 999 999 999 in italiano: la parola (o le parole), i pezzi con la pronuncia per anglofoni. */
export function numIt(n: number): { text: string; parts: { w: string; pron: string }[] } {
	if (n === 0) return { text: 'zero', parts: [{ w: 'zero', pron: IT.numbers.parts.zero }] };
	const m = Math.floor(n / 1e6), k = Math.floor((n % 1e6) / 1000), r = n % 1000;
	const flat: string[] = [];
	if (m) flat.push(...(m === 1 ? ['un', ' ', 'milione'] : [...it999(m), ' ', 'milioni']), ...(k || r ? [' '] : []));
	if (k) flat.push(...(k === 1 ? ['mille'] : [...it999(k), 'mila']));
	if (r) flat.push(...it999(r));
	// uno → un davanti a mila (ventunmila); tre finale → tré nei composti (ventitré, centotré)
	for (let i = 0; i < flat.length; i++) if (flat[i] === 'uno' && flat[i + 1] === 'mila') flat[i] = 'un';
	const text0 = flat.join('').replace(/ +/g, ' ').trim();
	const text = text0 !== 'tre' && /tre$/.test(text0) ? text0.slice(0, -3) + 'tré' : text0;
	const ps = flat.filter((w) => w !== ' ').map((w) => ({ w, pron: IT.numbers.parts[w] ?? w }));
	if (text.endsWith('tré') && ps.length > 1) ps[ps.length - 1] = { w: 'tré', pron: 'TREH' };
	return { text, parts: ps };
}
/** 1° → primo; dall'11 in poi: numero senza l'ultima vocale + -esimo (trentatreesimo tiene la e). */
const ORD_IT = ['', 'primo', 'secondo', 'terzo', 'quarto', 'quinto', 'sesto', 'settimo', 'ottavo', 'nono', 'decimo'];
export function ordIt(n: number): string {
	if (n <= 10) return ORD_IT[n];
	const w = numIt(n).text.replace(/ /g, '');
	if (w.endsWith('tré')) return w.slice(0, -1) + 'eesimo';
	if (w.endsWith('sei')) return w + 'esimo';
	return w.replace(/[aeiou]$/, '') + 'esimo';
}

/* ---------- numeri in inglese (britannico: «a hundred and five») ---------- */
const EN_U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const EN_TR: Record<string, string> = {
	zero: 'zíerou', one: 'uan', two: 'tuu', three: 'thrii', four: 'foo', five: 'faiv', six: 'siks', seven: 'séven', eight: 'eit', nine: 'nain', ten: 'ten',
	eleven: 'iléven', twelve: 'tuelv', thirteen: 'thöötíin', fourteen: 'footíin', fifteen: 'fiftíin', sixteen: 'sikstíin', seventeen: 'seventíin', eighteen: 'eitíin', nineteen: 'naintíin',
	twenty: 'tuénti', thirty: 'thööti', forty: 'fóoti', fifty: 'fífti', sixty: 'síksti', seventy: 'séventi', eighty: 'éiti', ninety: 'náinti',
	hundred: 'hándred', thousand: 'tháuzend', million: 'mílien', and: 'end'
};
function en99(n: number): string {
	if (n < 20) return EN_U[n];
	return EN_T[Math.floor(n / 10)] + (n % 10 ? '-' + EN_U[n % 10] : '');
}
function en999(n: number): string {
	const h = Math.floor(n / 100), r = n % 100;
	if (!h) return en99(r);
	return `${EN_U[h]} hundred` + (r ? ` and ${en99(r)}` : '');
}
/** 0 – 999 999 999 in lettere, inglese britannico. */
export function numEn(n: number): string {
	if (n === 0) return 'zero';
	const parts: string[] = [];
	const m = Math.floor(n / 1e6), k = Math.floor((n % 1e6) / 1000), r = n % 1000;
	if (m) parts.push(`${en999(m)} million`);
	if (k) parts.push(`${en999(k)} thousand`);
	if (r) parts.push((parts.length && r < 100 ? 'and ' : '') + en999(r));
	return parts.join(' ');
}
/** Lettura all'italiana di un numero inglese scritto in lettere. */
export const trEn = (words: string) => words.split(/([ -])/).map((w) => EN_TR[w] ?? w).join('');

const ORD_IRR: Record<string, string> = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const ORD_TR: Record<string, string> = { first: 'föst', second: 'sékend', third: 'thööd', fifth: 'fifth', eighth: 'eitth', ninth: 'nainth', twelfth: 'tuelfth' };
/** Ordinale in lettere: 1 → first, 21 → twenty-first, 30 → thirtieth. */
export function ordEn(n: number): string {
	const w = numEn(n);
	const m = w.match(/^(.*?)([a-z]+)$/)!;
	const last = m[2];
	const o = ORD_IRR[last] ?? (last.endsWith('y') ? last.slice(0, -1) + 'ieth' : last + 'th');
	return m[1] + o;
}
export const trOrdEn = (w: string) =>
	w.split(/([ -])/).map((x) => ORD_TR[x] ?? (x.endsWith('ieth') ? (EN_TR[x.slice(0, -4) + 'y'] ?? x).replace(/i$/, 'ieth') : x.endsWith('th') && EN_TR[x.slice(0, -2)] ? EN_TR[x.slice(0, -2)] + 'th' : EN_TR[x] ?? x)).join('');
/** 1 → 1st, 2 → 2nd, 3 → 3rd, 11 → 11th, 22 → 22nd */
export function ordSuffix(n: number) {
	const t = n % 100;
	if (t >= 11 && t <= 13) return n + 'th';
	return n + (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
}

/* ---------- numeri in russo ---------- */
type Part = { tr: string; c: string | null };
const RU_NUM = ru.num as Record<string, Part>;
const NUM_AUDIO = new Set(Object.values(RU_NUM).map((p) => p.c).filter(Boolean) as string[]);
const RU_U = ['', 'оди́н', 'два', 'три', 'четы́ре', 'пять', 'шесть', 'семь', 'во́семь', 'де́вять', 'де́сять', 'оди́ннадцать', 'двена́дцать', 'трина́дцать', 'четы́рнадцать', 'пятна́дцать', 'шестна́дцать', 'семна́дцать', 'восемна́дцать', 'девятна́дцать'];
const RU_T = ['', '', 'два́дцать', 'три́дцать', 'со́рок', 'пятьдеся́т', 'шестьдеся́т', 'се́мьдесят', 'во́семьдесят', 'девяно́сто'];
const RU_H = ['', 'сто', 'две́сти', 'три́ста', 'четы́реста', 'пятьсо́т', 'шестьсо́т', 'семьсо́т', 'восемьсо́т', 'девятьсо́т'];
function ru999(n: number, fem = false): string[] {
	const out: string[] = [];
	const h = Math.floor(n / 100), r = n % 100;
	if (h) out.push(RU_H[h]);
	if (r >= 20) {
		out.push(RU_T[Math.floor(r / 10)]);
		if (r % 10) out.push(RU_U[r % 10]);
	} else if (r) out.push(RU_U[r]);
	const last = out.length - 1;
	if (fem && r % 10 === 1 && r !== 11) out[last] = 'одна́';
	if (fem && r % 10 === 2 && r !== 12) out[last] = 'две';
	return out;
}
/** «тысяча / тысячи / тысяч» secondo il numero (1 тысяча, 2–4 тысячи, 5+ тысяч; 11–14 тысяч). */
export function ruForm(n: number, one: string, few: string, many: string) {
	const t = n % 100, u = n % 10;
	if (t >= 11 && t <= 14) return many;
	if (u === 1) return one;
	if (u >= 2 && u <= 4) return few;
	return many;
}
/** 0 – 999 999 in parole russe con l'accento: le parole, la lettura all'italiana, le registrazioni da mettere in fila. */
export function numRu(n: number): { words: string[]; text: string; tr: string; audio: (string | null)[] } {
	let words: string[];
	if (n === 0) words = ['ноль'];
	else {
		const k = Math.floor(n / 1000), r = n % 1000;
		words = [];
		if (k) {
			if (k === 1) words.push('ты́сяча');
			else words.push(...ru999(k, true), ruForm(k, 'ты́сяча', 'ты́сячи', 'ты́сяч'));
		}
		words.push(...ru999(r));
	}
	return {
		words,
		text: words.join(' '),
		tr: words.map((w) => RU_NUM[w]?.tr ?? w).join(' '),
		audio: words.map((w) => RU_NUM[w]?.c ?? null)
	};
}

/* ---------- nomi italiani in cirillico (trascrizione pratica, indicativa) ---------- */
const V = 'aeiouàèéìòù';
const IOT: Record<string, string> = { a: 'я', o: 'о', e: 'е', u: 'ю' };
/** «Giulia» → «Джулия», «Chiara» → «Кьяра», «Gnocchi» → «Ньокки». Regole della trascrizione italiano→russo più usata. */
export function nomeRu(name: string): string {
	return name.split(/(\s+|-)/).map((part) => {
		const w = part.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
		if (!/[a-z]/.test(w)) return part;
		let out = '';
		for (let i = 0; i < w.length; ) {
			const r = w.slice(i);
			const prev = w[i - 1];
			const m = (re: RegExp) => r.match(re);
			let x: RegExpMatchArray | null;
			if ((x = m(/^(ch|gh)i([aoeu])/))) { out += (x[1] === 'ch' ? 'кь' : 'гь') + IOT[x[2]]; i += 4; continue; }
			if ((x = m(/^(sch)/))) { out += 'ск'; i += 3; continue; }
			if ((x = m(/^(sc)i([aou])/))) { out += 'ш' + { a: 'а', o: 'о', u: 'у' }[x[2]]; i += 4; continue; }
			if ((x = m(/^sc([ei])/))) { out += x[1] === 'e' ? 'ше' : 'ши'; i += 3; continue; }
			if ((x = m(/^c{1,2}i([aou])/))) { out += 'ч' + { a: 'а', o: 'о', u: 'у' }[x[1]]; i += x[0].length; continue; }
			if ((x = m(/^g{1,2}i([aou])/))) { out += 'дж' + { a: 'а', o: 'о', u: 'у' }[x[1]]; i += x[0].length; continue; }
			if ((x = m(/^c{1,2}([ei])/))) { out += 'ч' + (x[1] === 'e' ? 'е' : 'и'); i += x[0].length; continue; }
			if ((x = m(/^g{1,2}([ei])/))) { out += 'дж' + (x[1] === 'e' ? 'е' : 'и'); i += x[0].length; continue; }
			if ((x = m(/^(ch|gh)([ei])/))) { out += (x[1] === 'ch' ? 'к' : 'г') + (x[2] === 'e' ? 'е' : 'и'); i += 3; continue; }
			if ((x = m(/^gli/))) { out += 'льи'; i += 3; continue; }
			if ((x = m(/^gn([aeiou])/))) { out += 'нь' + ({ a: 'я', e: 'е', i: 'и', o: 'о', u: 'ю' } as Record<string, string>)[x[1]]; i += 3; continue; }
			if ((x = m(/^qu/))) { out += 'ку'; i += 2; continue; }
			if ((x = m(/^ia$/)) && prev && !V.includes(prev)) { out += 'ия'; i += 2; continue; }
			const c = w[i];
			if (c === 'e') out += !prev || V.includes(prev) ? 'э' : 'е';
			else if ((c === 'i' || c === 'j') && (!prev || V.includes(prev)) && IOT[w[i + 1] ?? '']) { out += (prev ? 'й' : '') + IOT[w[i + 1]]; i += 2; continue; }
			else if (c === 'l' && w[i + 1] && !V.includes(w[i + 1]) && w[i + 1] !== 'l') out += 'ль';
			else out += ({ a: 'а', b: 'б', c: 'к', d: 'д', f: 'ф', g: 'г', h: '', i: 'и', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс', y: 'и', z: 'ц' } as Record<string, string>)[c] ?? '';
			i++;
		}
		return out.charAt(0).toUpperCase() + out.slice(1);
	}).join('');
}

/* ---------- gioco ---------- */
export type Q = { q: string; font?: boolean; sub?: string; swatch?: string; img?: string; say?: () => void; opts: string[]; ok: string; optLang?: string };
/** n elementi a caso diversi da x (per le risposte sbagliate) */
export function others<T>(all: T[], x: T, n = 3): T[] {
	return [...new Set(all)].filter((y) => y !== x).map((y) => [Math.random(), y] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map((p) => p[1]);
}

/** n elementi a caso (per comporre un gioco con domande di tipi diversi) */
export const pickN = <T>(a: T[], n: number): T[] => a.map((y) => [Math.random(), y] as const).sort((p, q) => p[0] - q[0]).slice(0, n).map((p) => p[1]);

/* ---------- JSON-LD ---------- */
export const ld = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
