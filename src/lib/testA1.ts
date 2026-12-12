/** Test finale A1: ultimo passo del Percorso A1 (alessio 12/12/2026).
 *  5 parti come l'esame ufficiale (ТЭУ per il russo, Cambridge per l'inglese): parole e grammatica, lettura,
 *  ascolto, scrittura, parlato (con il controllo della pronuncia). Si supera con circa il 66% in ogni parte.
 *  Un test al mese per account, sempre diverso: il Worker pesca le domande dalla banca (/api/test-a1?pair=…);
 *  i risultati si salvano in Supabase (test_a1_save), una volta per parte. */
import { settings } from './settings.svelte';
import { supabase } from './supabase';

export type Choice = { type: 'choice'; unit: number; q: string; options: string[]; answer: number };
export type Write = { type: 'write'; unit: number; label: string; it?: string; accept: string[]; model: string };
export type Speak = { type: 'speak'; unit: number; label: string; t: string };
export type Item = Choice | Write | Speak;
export type Line = { who: string; t: string; mood?: string };
export type Block = { id?: string; title?: string; text?: string; profile?: string; script?: Line[]; audio?: string; items: Item[] };
export type PartId = 'lessico' | 'lettura' | 'ascolto' | 'scrittura' | 'parlato';
export type Part = { id: PartId; icon: string; title: string; minutes: number; intro: string; blocks: Block[] };
export type Test = { pair: string; lang: string; pass: number; minutes: number; parts: Part[] };
export type PublicPart = Pick<Part, 'id' | 'icon' | 'title' | 'minutes'> & { n: number };
export type PublicTest = { minutes: number; pass: number; parts: PublicPart[] };

/** Risposta data a una domanda: indice scelto, testo scritto o punteggio della pronuncia. */
export type Given = number | string | null;
export type Review = { unit: number; q: string; given: string; right: string; ok: boolean };
export type PartResult = { ok: number; n: number; at: string; skipped?: boolean; review: Review[] };
export type Results = Partial<Record<PartId, PartResult>>;

export type Attempt = { id: string; n: number; started_at: string; until: string; results: Results };
export type Status = { status: 'ready' | 'active' | 'error'; attempt?: Attempt; last?: Attempt; test?: Test };

/** Stato del test del mese (POST = inizia; nuovo = ricomincia, solo admin). */
export async function testStatus(pair: string, token: string, start = false, nuovo = false): Promise<Status> {
	const r = await fetch(`/api/test-a1?pair=${pair}${nuovo ? '&nuovo=1' : ''}`, { method: start ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token}` } });
	if (!r.ok) return { status: 'error' };
	return r.json();
}
/** Salva il risultato di una parte (una volta sola per tentativo). */
export async function saveResult(attempt: string, part: PartId, r: PartResult): Promise<boolean> {
	if (!supabase) return false;
	const { data, error } = await supabase.rpc('test_a1_save', { p_id: attempt, p_part: part, p_result: r });
	return !error && data === true;
}
export const passed = (r: PartResult | undefined, pass: number) => !!r && !r.skipped && r.ok / r.n >= pass - 1e-9;

/* ---------- scrittura: confronto tollerante ---------- */
const EN_SHORT: [RegExp, string][] = [
	[/\bi'?m\b/g, 'i am'], [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'],
	[/n't\b/g, ' not'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/\b(it|that|what|he|she|there|name)'s\b/g, '$1 is'],
	[/\bo'clock\b/g, 'oclock']
];
/** minuscolo, senza accenti grafici (in italiano anche senza è/à), ё = е, senza punteggiatura; in inglese le forme brevi diventano lunghe (I'm = I am). */
export function norm(s: string, lang: string): string {
	// in italiano gli accenti (è, à, ù…) si possono anche non scrivere: si tolgono tutti
	let x = s.normalize('NFD').replace(lang.startsWith('it') ? /[\u0300-\u036f]/g : /́/g, '').normalize('NFC').toLowerCase().replace(/ё/g, 'е').replace(/[’‘`]/g, "'");
	if (lang.startsWith('en')) for (const [a, b] of EN_SHORT) x = x.replace(a, b);
	return x.replace(/[^\p{L}\p{N}']+/gu, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim();
}
/** distanza tra due scritture: lettere tolte, aggiunte, cambiate o scambiate di posto (прак = парк: 1) */
function lev(a: string, b: string): number {
	const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
	for (let i = 1; i <= a.length; i++)
		for (let j = 1; j <= b.length; j++) {
			d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
		}
	return d[a.length][b.length];
}
/** 'ok' = giusta; 'typo' = una lettera sbagliata in una risposta lunga (vale come giusta); 'no' = sbagliata. */
export function checkWrite(given: string, it: Write, lang: string): 'ok' | 'typo' | 'no' {
	const g = norm(given, lang);
	if (!g) return 'no';
	const acc = it.accept.map((a) => norm(a, lang));
	if (acc.includes(g)) return 'ok';
	if (g.length >= 6 && acc.some((a) => lev(a, g) <= 1)) return 'typo';
	return 'no';
}

/** Punteggio minimo della pronuncia (0–100) per contare la frase come detta bene. */
export const SPEAK_OK = 60;

/* ---------- ascolto: registrazioni o voce del dispositivo ---------- */
/** Finché le registrazioni con le voci dei personaggi non ci sono, legge la voce del dispositivo,
 *  con un tono diverso per personaggio (bambini più acuti, Milo e Lup più gravi). */
const PITCH: Record<string, number> = { lup: 0.75, milo: 0.8, dario: 1.15, tomas: 1.3, kalyna: 1.3, fleur: 1.25, romy: 1.2, esmee: 1.3 };
export const VOICES = ['lup', 'dario', 'milo', 'kalyna', 'fleur', 'tomas', 'romy', 'esmee'];
const VKEY = 'paroloop.testa1.voce';
export const savedVoice = () => (typeof localStorage === 'undefined' ? '' : localStorage.getItem(VKEY) ?? '');
export const saveVoice = (v: string) => localStorage.setItem(VKEY, v);

let current: HTMLAudioElement | null = null;
const blobs = new Map<string, string>();
/** Voci dei personaggi generate dal vivo dal Worker (ElevenLabs); null = non disponibili (si usa la voce del dispositivo). */
async function liveAudio(pair: string, id: string, voce: string, token: string): Promise<string | null> {
	const k = `${pair}/${id}/${voce}`;
	if (blobs.has(k)) return blobs.get(k)!;
	try {
		const r = await fetch(`/api/test-a1/audio?pair=${pair}&id=${encodeURIComponent(id)}&voce=${voce}`, { headers: { Authorization: `Bearer ${token}` } });
		if (!r.ok) return null;
		const u = URL.createObjectURL(await r.blob());
		blobs.set(k, u);
		return u;
	} catch {
		return null;
	}
}

export function stopAudio() {
	current?.pause();
	current = null;
	if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
export function hasVoice(lang: string) {
	return typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().some((x) => x.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
}
/** 'live' = voci dei personaggi (ElevenLabs o file); 'device' = voce del dispositivo */
export async function playBlock(b: Block, lang: string, live?: { pair: string; voce: string; token: string }): Promise<'live' | 'device'> {
	stopAudio();
	const src = b.audio ?? (live && b.id ? await liveAudio(live.pair, b.id, live.voce, live.token) : null);
	if (src) {
		const a = new Audio(src);
		a.playbackRate = settings.speed;
		current = a;
		await new Promise<void>((res) => {
			a.onended = () => res();
			a.onerror = () => res();
			void a.play().catch(() => res());
		});
		return 'live';
	}
	if (typeof speechSynthesis === 'undefined' || !b.script) return 'device';
	const vs = speechSynthesis.getVoices();
	const voices = vs.filter((x) => x.lang.replace('_', '-') === lang);
	const pool = voices.length ? voices : vs.filter((x) => x.lang.startsWith(lang.slice(0, 2)));
	await b.script.reduce<Promise<void>>(
		(p, l) =>
			p.then(
				() =>
					new Promise<void>((res) => {
						const u = new SpeechSynthesisUtterance(l.t.replace(/́/g, ''));
						u.lang = lang;
						if (pool[0]) u.voice = pool[0];
						u.pitch = PITCH[live?.voce || l.who] ?? 1;
						u.rate = 0.85 * settings.speed;
						u.onend = () => setTimeout(res, 450);
						u.onerror = () => res();
						speechSynthesis.speak(u);
					})
			),
		Promise.resolve()
	);
	return 'device';
}
