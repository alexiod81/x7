/** «Что это?» / «What is it?»: alla domanda si risponde con la frase intera (alessio 11/12/2026):
 *  «Это кошка.» / «It's a cat.» Qui si sceglie quali carte vanno bene (solo cose: nomi) e si costruisce la frase. */
const strip = (s: string) => s.normalize('NFD').replace(/́/g, '').normalize('NFC');

/** Categorie di cose (nomi) che si possono disegnare: niente «tempo» (giorni, mesi, ore). Le altre (saluti, azioni, qualità, colori, numeri, parole funzione…) non rispondono a «che cos'è?». */
const NOUN_CATS = new Set(['persone', 'animali', 'cibo', 'casa', 'vestiti', 'corpo', 'natura', 'citta', 'viaggi', 'negozi', 'scuola', 'gioco', 'fantasia']);
const NOT_NOUNS = new Set(['сегодня', 'завтра', 'сейчас', 'больно', 'устал', 'пуск', 'гол', 'сон', 'холодно']);

export function isThing(w: { cat: string; kind?: string }, text: string | null | undefined): boolean {
	if (w.kind && w.kind !== 'object') return false;
	if (!NOUN_CATS.has(w.cat)) return false;
	const r = strip(text ?? '').toLowerCase();
	if (!r || /[/?!]/.test(r)) return false;
	if (NOT_NOUNS.has(r.split(' ')[0])) return false;
	// aggettivi e verbi finiti in una categoria di cose
	if (r.split(' ').length === 1 && /(ый|ий|ой|ть|ться|ся)$/.test(r)) return false;
	return true;
}

/** Russo: «Это …» (il nome resta al nominativo, va bene per singolare e plurale). */
export const sayRu = (ru: string, tr: string | null) => ({
	say: `Это ${ru.replace(/\s*\(.*?\)/g, '').split(' / ')[0]}`,
	sayTr: tr ? `éta ${tr.split(' / ')[0]}` : null
});

/** Inglese: «It's a/an …», «It's …» per le cose che non si contano, «It's the …» per quelle uniche, «They're …» per i plurali. */
const MASS = new Set(['tennis', 'butter', 'oil', 'sugar', 'salt', 'coffee', 'sour cream', 'medicine', 'time', 'free time', 'work', 'grass', 'porridge', 'water', 'sand', 'bread', 'cheese', 'milk', 'soup', 'juice', 'rain', 'wind', 'music', 'sport', 'space', 'snow', 'ice', 'chocolate', 'tea', 'pasta', 'rice', 'meat', 'paint', 'money', 'fruit', 'weather', 'friendship', 'breakfast', 'lunch', 'dinner', 'football', 'winter', 'summer', 'autumn']);
const UNIQUE = new Set(['sky', 'sun', 'moon', 'sea', 'earth', 'wind', 'internet']);
const NAMES = new Set(['mum', 'dad', 'grandma', 'grandpa']); // «It's Mum»
const PLURAL = new Set(['mittens', 'boots', 'glasses', 'trousers', 'shoes', 'socks', 'candles', 'clothes', 'gloves']);
export function sayEn(en: string, tr: string | null) {
	const w = en.replace(/\s*\(.*?\)/g, '').split(/ \/ |, /)[0].trim();
	const k = w.toLowerCase();
	const first = tr?.split(/ \/ |, /)[0] ?? null;
	const last = k.split(' ').pop() ?? k;
	if (NAMES.has(k)) return { say: `It's ${w[0].toUpperCase()}${w.slice(1)}`, sayTr: first ? `its ${first}` : null };
	if (PLURAL.has(k) || k === 'skis' || (/s$/.test(last) && !/(ss|us|is|'s)$/.test(last))) return { say: `They're ${w}`, sayTr: first ? `dhèe ${first}` : null };
	if (UNIQUE.has(k)) return { say: `It's the ${w}`, sayTr: first ? `its dhe ${first}` : null };
	if (MASS.has(k) || /^[A-Z][a-z]/.test(w)) return { say: `It's ${w}`, sayTr: first ? `its ${first}` : null };
	const an = /^[aeiou]/i.test(w) && !/^(uni|use|eu)/i.test(w);
	return { say: `It's ${an ? 'an' : 'a'} ${w}`, sayTr: first ? `its ${an ? 'en' : 'e'} ${first}` : null };
}
