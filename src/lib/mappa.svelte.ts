/** La mappa dell'isola (alessio 12/12/2026, opzione A): un solo sentiero suggerito, mai bloccato.
 *  Sette tappe, una per libro; ogni tappa ha i suoi passi (libro, parole, gioco, basi, Lup spiega, dialoghi,
 *  esercizi, ripasso, mini test) e alla fine il faro: il test A1. Due corsie nella stessa tappa: bambini e adulti.
 *  I passi si segnano da soli quando si apre la pagina giusta, da qualunque parte si arrivi (mappa, QR, Esplora).
 *  Fase 1: i progressi stanno sul dispositivo, per profilo. Fase 2: motore unico con le parole viste. */
import { getPair, type PairId } from '#lib/pairs';
import { account, activeLearner } from '#lib/account.svelte';
import { tr3 } from '#lib/i18n.svelte';
import { PUBLISHED } from '#lib/content';
import { PUBLISHED as PUB_IT } from '#lib/italiano';
import { BASI, basiForUnit, basiHref, basiBase } from '#lib/basi';
import { volConcepts } from '#lib/mappa/pagewords';
import { learnerPair } from '#lib/account.svelte';
import pRuIt from '../../content/ru-it/percorso_public.json';
import pEnIt from '../../content/en-it/percorso_public.json';
import pItRu from '../../content/it-ru/percorso_public.json';
import pItEn from '../../content/it-en/percorso_public.json';

type T3 = { it: string; ru: string; en: string };
const L = (it: string, ru: string, en: string): T3 => ({ it, ru, en });

/** Cartella dei contenuti di un corso (ru-it = russo per chi parla italiano, indirizzo /it-ru). */
export const CONTENT: Record<PairId, string> = { 'it-ru': 'ru-it', 'it-en': 'en-it', 'ru-it': 'it-ru', 'en-it': 'it-en' };
const UNITS: Record<string, { unit: number; title: string; cando?: string[] }[]> = { 'ru-it': pRuIt, 'en-it': pEnIt, 'it-ru': pItRu, 'it-en': pItEn };

/** Le sette tappe: il tema del libro. */
export const TAPPE: T3[] = [
	L('Il mare', 'Море', 'The sea'),
	L('La festa', 'Праздник', 'The party'),
	L('La neve', 'Снег', 'The snow'),
	L('Il giardino', 'Сад', 'The garden'),
	L('Lo sport', 'Спорт', 'Sports day'),
	L('Il razzo', 'Ракета', 'The rocket'),
	L('Il concerto', 'Концерт', 'The concert')
];
export const N_TAPPE = 7;

export type Lane = 'kids' | 'grown';
export type StepId = 'libro' | 'parole' | 'gioco' | 'basi' | 'lup' | 'dialoghi' | 'esercizi' | 'ripasso' | 'test' | 'ponte' | 'lettere';
export type Step = { id: StepId; label: string; hint: string; href: string | null; done: boolean };

const LABEL: Record<StepId, T3> = {
	libro: L('Leggi e ascolta il libro', 'Читай и слушай книгу', 'Read and listen to the book'),
	parole: L('Le parole del libro', 'Слова из книги', 'The words of the book'),
	gioco: L('Un gioco', 'Игра', 'A game'),
	basi: L('Le basi che servono', 'Нужные основы', 'The basics you need'),
	lup: L('Lup spiega', 'Луп объясняет', 'Lup explains'),
	dialoghi: L('Dialoghi', 'Диалоги', 'Dialogues'),
	esercizi: L('Esercizi', 'Упражнения', 'Exercises'),
	ripasso: L('Ripasso', 'Повторение', 'Review'),
	test: L('Mini test · so fare', 'Мини-тест', 'Mini test'),
	ponte: L('Il ponte: giocate insieme', 'Мостик: играем вместе', 'The bridge: play together'),
	lettere: L('Lettere e suoni', 'Буквы и звуки', 'Letters and sounds')
};
const HINT: Partial<Record<StepId, T3>> = {
	libro: L('ogni pagina con la voce dei personaggi', 'каждая страница голосами героев', 'every page in the characters’ voices'),
	parole: L('carte con disegno e audio', 'карточки с картинкой и звуком', 'cards with picture and sound'),
	gioco: L('5 minuti, con le parole che conosci', '5 минут, со знакомыми словами', '5 minutes with words you know'),
	ripasso: L('le carte che servono oggi', 'карточки на сегодня', 'the cards you need today'),
	ponte: L('un adulto e un bambino, ognuno nella sua lingua', 'взрослый и ребёнок, каждый на своём языке', 'an adult and a child, each in their language'),
	lettere: L('leggere e scrivere, un passo alla volta', 'читать и писать, шаг за шагом', 'reading and writing, step by step'),
	test: L('per vedere che cosa sai fare', 'проверь, что умеешь', 'see what you can do')
};
export const LANE_LABEL: Record<Lane, T3> = { kids: L('Bambini', 'Дети', 'Children'), grown: L('Adulti', 'Взрослые', 'Adults') };
const KIDS: StepId[] = ['libro', 'parole', 'gioco', 'ponte', 'lettere'];
const GROWN: StepId[] = ['libro', 'parole', 'gioco', 'basi', 'lup', 'dialoghi', 'esercizi', 'ripasso', 'test'];
/** Passi che si segnano sulla tappa in corso (non hanno un numero di libro nell'indirizzo). */
const LOOSE: StepId[] = ['gioco', 'ripasso', 'ponte', 'lettere'];

export const base = (t: PairId) => `/${t}`;
/** Il libro N si può leggere in questo corso? (russo: i volumi usciti; inglese: tutti in lettura; italiano: quelli dei corsi) */
export function bookReadable(t: PairId, v: number): boolean {
	if (t === 'it-ru') return PUBLISHED.includes(v);
	if (t === 'it-en') return true;
	const l = t === 'ru-it' ? 'ru' : 'en';
	return (PUB_IT[l].length ? PUB_IT[l] : [1, 2]).includes(v);
}
/** L'unità del percorso N esiste in questo corso? */
export const hasUnit = (t: PairId, u: number) => UNITS[CONTENT[t]].some((x) => x.unit === u);
export const unitTitle = (t: PairId, u: number) => UNITS[CONTENT[t]].find((x) => x.unit === u)?.title ?? '';
/** Tappe che hanno qualcosa: libro leggibile o unità del percorso. */
export const tappeOf = (t: PairId) => Array.from({ length: N_TAPPE }, (_, i) => i + 1).filter((u) => bookReadable(t, u) || hasUnit(t, u));
const lettereHref = (t: PairId) => (t === 'it-ru' ? '/it-ru/alfabeto' : `${base(t)}/suoni`);

function hrefOf(t: PairId, u: number, id: StepId): string | null {
	const b = base(t);
	const cp = CONTENT[t];
	switch (id) {
		case 'libro': return bookReadable(t, u) ? `${b}/r/${u}` : null;
		case 'parole': return `${b}/carte/${u}`;
		case 'gioco': return `${b}/giochi`;
		case 'basi': {
			const list = basiForUnit(cp, u);
			return list.length ? basiHref(cp, list[0]) : BASI[cp]?.length ? basiBase(cp) : null;
		}
		case 'lup': case 'dialoghi': case 'esercizi': case 'test':
			return hasUnit(t, u) ? `${b}/percorso/${u}#${id}` : null;
		case 'ripasso': return `${b}/ripasso`;
		case 'ponte': return `/ponte/${getPair(t)!.sub}`;
		case 'lettere': return lettereHref(t);
	}
}

// ---------- progressi (sul dispositivo, per profilo) ----------
type Prog = Record<string, Partial<Record<StepId, true>>>;
const who = () => account.activeId ?? 'ospite';
const key = (t: PairId) => `paroloop.mappa.${who()}.${t}`;
export const mappa = $state<{ v: number }>({ v: 0 }); // contatore: cambia quando si segna un passo
function read(t: PairId): Prog {
	try {
		return JSON.parse(localStorage.getItem(key(t)) ?? '{}') as Prog;
	} catch {
		return {};
	}
}
/** Le tappe dell'unità già viste nella pagina del percorso (UnitView le salva per conto suo). */
function unitSeen(t: PairId, u: number): Record<string, boolean> {
	try {
		return JSON.parse(localStorage.getItem(`paroloop.tappe.${CONTENT[t]}.${u}`) ?? '{}');
	} catch {
		return {};
	}
}
export function isDone(t: PairId, u: number, id: StepId): boolean {
	void mappa.v;
	if (typeof localStorage === 'undefined') return false;
	if (read(t)[u]?.[id]) return true;
	if (id === 'lup' || id === 'dialoghi' || id === 'esercizi' || id === 'test') return !!unitSeen(t, u)[id];
	if (id === 'basi') {
		const list = basiForUnit(CONTENT[t], u);
		return list.length > 0 && list.every((b) => localStorage.getItem(`paroloop.basi.${CONTENT[t]}.${b.slug}`) === '1');
	}
	return false;
}
export function mark(t: PairId, u: number, id: StepId) {
	if (typeof localStorage === 'undefined' || u < 1 || u > N_TAPPE) return;
	const p = read(t);
	if (p[u]?.[id]) return;
	p[u] = { ...(p[u] ?? {}), [id]: true };
	localStorage.setItem(key(t), JSON.stringify(p));
	mappa.v++;
}

// ---------- corsia ----------
const laneKey = () => `paroloop.corsia.${who()}`;
/** Corsia: scelta a mano, altrimenti dal profilo (bambino → bambini), altrimenti adulti. */
export function laneOf(): Lane {
	void mappa.v;
	if (typeof localStorage !== 'undefined') {
		const s = localStorage.getItem(laneKey());
		if (s === 'kids' || s === 'grown') return s;
	}
	return activeLearner()?.mode === 'child' ? 'kids' : 'grown';
}
export function setLane(l: Lane) {
	localStorage.setItem(laneKey(), l);
	mappa.v++;
}

export function stepsOf(t: PairId, u: number, lane: Lane = laneOf()): Step[] {
	return (lane === 'kids' ? KIDS : GROWN).map((id) => {
		return { id, label: tr3(LABEL[id]), hint: HINT[id] ? tr3(HINT[id]!) : '', href: hrefOf(t, u, id), done: isDone(t, u, id) };
	});
}
/** Passi che si possono fare (con un indirizzo) e quanti sono fatti. */
export function tappaScore(t: PairId, u: number, lane: Lane = laneOf()) {
	const s = stepsOf(t, u, lane).filter((x) => x.href);
	return { done: s.filter((x) => x.done).length, total: s.length };
}
/** La tappa in corso: la prima con passi ancora da fare (o l'ultima aperta, se l'ha scelta chi impara). */
export function currentTappa(t: PairId, lane: Lane = laneOf()): number {
	void mappa.v;
	const list = tappeOf(t);
	if (typeof localStorage !== 'undefined') {
		const c = Number(localStorage.getItem(`paroloop.tappa.${who()}.${t}`));
		if (list.includes(c)) {
			const sc = tappaScore(t, c, lane);
			if (sc.done < sc.total) return c;
		}
	}
	return list.find((u) => {
		const sc = tappaScore(t, u, lane);
		return sc.done < sc.total;
	}) ?? list[list.length - 1] ?? 1;
}
export function setCurrentTappa(t: PairId, u: number) {
	localStorage.setItem(`paroloop.tappa.${who()}.${t}`, String(u));
	mappa.v++;
}
/** Il prossimo passo suggerito: il primo da fare nella tappa in corso. */
export function nextStep(t: PairId, lane: Lane = laneOf()): { u: number; step: Step } | null {
	const u = currentTappa(t, lane);
	const s = stepsOf(t, u, lane).find((x) => x.href && !x.done);
	return s ? { u, step: s } : null;
}
/** Il faro: test A1, dopo l'ultima tappa (solo corsi con tutte e sette le unità). */
const FARO = Object.keys(import.meta.glob('/src/routes/*/percorso/test/+page.svelte')).map((k) => k.split('/')[3]);
export const faroHref = (t: PairId) => (UNITS[CONTENT[t]].length >= N_TAPPE && FARO.includes(t) ? `${base(t)}/percorso/test` : null);

/** Segna il passo che corrisponde alla pagina aperta (chiamata dal layout a ogni navigazione e cambio di #). */
export function markFromPath(path: string, hash: string) {
	const m = path.match(/^\/(it-ru|ru-it|it-en|en-it)(\/.*)?$/);
	if (!m) {
		const pm = path.match(/^\/ponte\/(ru|en)/);
		if (pm) {
			for (const t of (pm[1] === 'ru' ? ['it-ru', 'ru-it'] : ['it-en', 'en-it']) as PairId[]) markLoose(t, 'ponte');
		}
		return;
	}
	const t = m[1] as PairId;
	const rest = m[2] ?? '';
	let x: RegExpMatchArray | null;
	if ((x = rest.match(/^\/r\/(\d)\/(\w+)/))) {
		mark(t, +x[1], 'libro');
		localStorage.setItem(`paroloop.ultima.${who()}.${t}`, `${x[1]}/${x[2]}`);
	}
	else if ((x = rest.match(/^\/carte\/(\d)/))) {
		mark(t, +x[1], 'parole');
		markSeen(t, volConcepts(t, +x[1]));
	} else if ((x = rest.match(/^\/parola\/([\w-]+)/))) markSeen(t, [x[1]]);
	else if ((x = rest.match(/^\/percorso\/(\d)/))) {
		const h = hash.replace('#', '');
		if (h === 'lup' || h === 'dialoghi' || h === 'esercizi' || h === 'test') mark(t, +x[1], h);
		setCurrentTappa(t, +x[1]);
	} else if ((x = rest.match(/^\/mappa\/(\d)/))) setCurrentTappa(t, +x[1]);
	else if (/^\/giochi/.test(rest)) markLoose(t, 'gioco');
	else if (/^\/ripasso/.test(rest)) markLoose(t, 'ripasso');
	else if (/^\/(alfabeto|suoni)/.test(rest)) markLoose(t, 'lettere');
}
function markLoose(t: PairId, id: StepId) {
	if (!LOOSE.includes(id)) return;
	mark(t, currentTappa(t), id);
}

/** Ultima doppia pagina aperta in questo corso («Continua il libro»). */
export function lastPage(t: PairId): { v: number; slug: string } | null {
	void mappa.v;
	if (typeof localStorage === 'undefined') return null;
	const s = localStorage.getItem(`paroloop.ultima.${who()}.${t}`);
	if (!s) return null;
	const [v, slug] = s.split('/');
	return { v: +v, slug };
}
/** Un volume nella pagina «Libri». */
export type Libro = { v: number; title: string; sub?: string | null; readable: boolean; lang: string };

// ---------- parole incontrate (fase 2): libro, carte, giochi → ripasso del giorno ----------
const seenKey = (t: PairId, id: string = who()) => `paroloop.visto.${id}.${t}`;
/** Parole incontrate in questo corso: codice → giorno della prima volta. */
export function seenOf(t: PairId): Record<string, string> {
	void mappa.v;
	if (typeof localStorage === 'undefined') return {};
	try {
		return JSON.parse(localStorage.getItem(seenKey(t)) ?? '{}');
	} catch {
		return {};
	}
}
export function markSeen(t: PairId, concepts: string[]) {
	if (typeof localStorage === 'undefined' || !concepts.length) return;
	const s = seenOf(t);
	const day = new Date().toLocaleDateString('sv-SE');
	let n = 0;
	for (const c of concepts) if (!s[c]) (s[c] = day), n++;
	if (!n) return;
	localStorage.setItem(seenKey(t), JSON.stringify(s));
	mappa.v++;
}
/** Ordine delle parole nuove del ripasso: prima quelle incontrate (dalla più vecchia), poi l'ordine del corso. */
export function seenFirst<W extends { concept: string }>(t: PairId, list: W[]): W[] {
	const s = seenOf(t);
	const seen = list.filter((w) => s[w.concept]).sort((a, b) => s[a.concept].localeCompare(s[b.concept]));
	return [...seen, ...list.filter((w) => !s[w.concept])];
}

/** In famiglia: a che punto è ognuno (progressi su questo dispositivo). */
export function familyOf(t: PairId): { id: string; name: string; track: PairId; tappa: number; steps: number }[] {
	void mappa.v;
	if (typeof localStorage === 'undefined') return [];
	return account.learners.map((l) => {
		const tr = (learnerPair(l) ?? t) as PairId;
		let p: Prog = {};
		try {
			p = JSON.parse(localStorage.getItem(`paroloop.mappa.${l.id}.${tr}`) ?? '{}');
		} catch {
			/* niente */
		}
		const units = Object.keys(p).map(Number).filter((u) => Object.keys(p[u] ?? {}).length);
		const steps = units.reduce((n, u) => n + Object.keys(p[u] ?? {}).length, 0);
		return { id: l.id, name: l.nickname, track: tr, tappa: units.length ? Math.max(...units) : 1, steps };
	});
}

/** «So fare» di una tappa: obiettivi spuntati nell'unità del percorso. */
export function candoOf(t: PairId, u: number): { done: number; total: number } {
	void mappa.v;
	const total = UNITS[CONTENT[t]].find((x) => x.unit === u)?.cando?.length ?? 0;
	if (!total || typeof localStorage === 'undefined') return { done: 0, total };
	try {
		const c = JSON.parse(localStorage.getItem(`paroloop.cando.${CONTENT[t]}.${u}`) ?? '[]') as boolean[];
		return { done: c.filter(Boolean).length, total };
	} catch {
		return { done: 0, total };
	}
}
