/** Pannello dei progressi (alessio 12/12/2026): per chi impara («I miei progressi») e per il genitore («La famiglia»).
 *  Nessun dato nuovo: rilegge quello che il portale salva già sull'account per ogni profilo
 *  (tabella event: passi della mappa, parole incontrate, risposte a esercizi, basi, giochi, test A1, pronuncia;
 *  tabella item_state: le carte del ripasso a scatole). Le regole di sicurezza fanno vedere solo i profili della propria famiglia. */
import { supabase } from '#lib/supabase';
import { account, learnerPair, type Learner } from '#lib/account.svelte';
import { PAIRS, type PairId } from '#lib/pairs';
import { CONTENT, TAPPE, tappaName, tappeOf, stepIdsOf, stepHref, stepLabel, candoTotal, type Lane, type StepId } from '#lib/mappa.svelte';
import { tr3 } from '#lib/i18n.svelte';
import { BASI } from '#lib/basi';
import { getWord } from '#lib/content';
import { getWordEn } from '#lib/en';
import { getWord as getWordIt } from '#lib/italiano';
import { courseSize } from '#lib/mappa/pagewords';

export type Ev = { learner: string; type: string; item: string | null; result: Record<string, unknown> | null; at: string };
export type St = { learner: string; item: string; box: number; due: string; seen: number; correct: number };
export type Score = { n: number; ok: number };
export type HardWord = { key: string; t: string; tr: string; n: number; wrong: number };
export type TrackStats = {
	t: PairId;
	tappe: { u: number; done: number; total: number }[];
	next: { u: number; id: StepId; href: string } | null;
	seen: number; known: number; learning: number; due: number; total: number;
	hard: HardWord[];
	ex: Score; ex7: Score;
	units: ({ u: number } & Score)[];
	/** risposte dei passi di pratica (leggi, frasi, ascolta, forme, ruolo) per unità */
	practice: ({ u: number; step: StepId } & Score)[];
	basi: { slug: string; title: string; icon: string; n: number; ok: number }[];
	basiTotal: number;
	test: { part: string; ok: number; n: number; at: string }[];
	cando: { u: number; done: number; total: number }[];
	last: string | null;
};
export type LearnerStats = {
	l: Learner; lane: Lane; main: PairId | null;
	last: string | null; week: { day: string; n: number }[]; days30: number; streak: number; actions7: number;
	/** minuti attivi negli ultimi 7 giorni (evento 'tempo') */
	minutes7: number;
	pron: { n: number; avg: number } | null;
	tracks: TrackStats[];
};

const PAIR_IDS = PAIRS.map((p) => p.id) as string[];
const TRACK_OF: Record<string, PairId> = Object.fromEntries(Object.entries(CONTENT).map(([t, c]) => [c, t as PairId]));
/** Chiave di una carta (ripasso, giochi) → corso: russo senza prefisso, en:, itru:, iten:. */
export function keyTrack(item: string): PairId | null {
	if (item.startsWith('en:')) return 'it-en';
	if (item.startsWith('itru:')) return 'ru-it';
	if (item.startsWith('iten:')) return 'en-it';
	if (/^C-/.test(item)) return 'it-ru';
	return null;
}
const conceptOf = (key: string) => key.replace(/^(en|itru|iten):/, '');
function evTrack(e: Ev): PairId | null {
	const item = e.item ?? '';
	const head = item.slice(0, item.indexOf(':'));
	switch (e.type) {
		case 'map_step': case 'word_seen': case 'last_page':
			return PAIR_IDS.includes(head) ? (head as PairId) : null;
		case 'cando': case 'a1_answer': case 'basi_answer': case 'a1_test':
			return TRACK_OF[head] ?? null;
		case 'game_answer':
			return keyTrack(item);
		default:
			return null;
	}
}
/** La parola di una carta nel corso, con la traduzione nella lingua di chi impara. */
export function wordOf(t: PairId, key: string): { t: string; tr: string } {
	const c = conceptOf(key);
	if (t === 'it-ru') { const w = getWord(c); return { t: w?.ru || '…', tr: w?.it ?? '' }; }
	if (t === 'it-en') { const w = getWordEn(c); return { t: w?.en || '…', tr: w?.it ?? '' }; }
	const w = getWordIt(t === 'ru-it' ? 'ru' : 'en', c);
	return { t: w?.it || '…', tr: w?.nat ?? '' };
}

const day = (iso: string) => new Date(iso).toLocaleDateString('sv-SE');
const today = () => new Date().toLocaleDateString('sv-SE');
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toLocaleDateString('sv-SE');

/** Legge dall'account eventi e carte di tutti i profili della famiglia. */
export async function loadFamily(): Promise<{ events: Ev[]; states: St[] } | null> {
	if (!supabase || !account.session || !account.learners.length) return null;
	const ids = account.learners.map((l) => l.id);
	const events: Ev[] = [];
	for (let from = 0; from < 40000; from += 1000) {
		const { data, error } = await supabase.from('event').select('learner, type, item, result, at').in('learner', ids).order('at').range(from, from + 999);
		if (error || !data) break;
		events.push(...(data as Ev[]));
		if (data.length < 1000) break;
	}
	const states: St[] = [];
	for (let from = 0; from < 20000; from += 1000) {
		const { data, error } = await supabase.from('item_state').select('learner, item, box, due, seen, correct').in('learner', ids).range(from, from + 999);
		if (error || !data) break;
		states.push(...(data as St[]));
		if (data.length < 1000) break;
	}
	return { events, states };
}

const ok = (e: Ev) => e.result?.ok === true;
const add = (s: Score, e: Ev) => { s.n++; if (ok(e)) s.ok++; };

/** I numeri di un profilo. */
export function statsOf(l: Learner, all: { events: Ev[]; states: St[] }): LearnerStats {
	const ev = all.events.filter((e) => e.learner === l.id);
	const st = all.states.filter((s) => s.learner === l.id);
	let lane: Lane = l.mode === 'child' ? 'kids' : 'grown';
	try {
		const s = localStorage.getItem(`paroloop.corsia.${l.id}`);
		if (s === 'kids' || s === 'grown') lane = s;
	} catch { /* niente */ }
	for (const e of ev) if (e.type === 'lane' && (e.item === 'kids' || e.item === 'grown')) lane = e.item;

	// attività: giorni con almeno un'azione
	const perDay = new Map<string, number>();
	for (const e of ev) { const d = day(e.at); perDay.set(d, (perDay.get(d) ?? 0) + 1); }
	const week = Array.from({ length: 7 }, (_, i) => { const d = daysAgo(6 - i); return { day: d, n: perDay.get(d) ?? 0 }; });
	const d30 = daysAgo(29);
	const days30 = [...perDay.keys()].filter((d) => d >= d30).length;
	let streak = 0;
	for (let i = perDay.has(today()) ? 0 : 1; perDay.has(daysAgo(i)); i++) streak++;
	const d7 = daysAgo(6);
	const actions7 = ev.filter((e) => day(e.at) >= d7 && e.type !== 'tempo').length;
	const minutes7 = Math.round(ev.filter((e) => e.type === 'tempo' && day(e.at) >= d7).reduce((a, e) => a + Number(e.result?.s ?? 0), 0) / 60);
	const prons = ev.filter((e) => e.type === 'pron' && typeof e.result?.score === 'number').slice(-20);
	const pron = prons.length ? { n: prons.length, avg: Math.round(prons.reduce((a, e) => a + (e.result!.score as number), 0) / prons.length) } : null;

	// corsi: quello del profilo per primo, poi gli altri dove ha fatto qualcosa
	const main = learnerPair(l);
	const used = new Set<PairId>();
	for (const e of ev) { const t = evTrack(e); if (t) used.add(t); }
	for (const s of st) { const t = keyTrack(s.item); if (t) used.add(t); }
	const order = [...(main ? [main] : []), ...PAIRS.map((p) => p.id).filter((t) => t !== main && used.has(t))];
	const tracks = order.map((t) => trackStats(t, lane, ev.filter((e) => evTrack(e) === t), st.filter((s) => keyTrack(s.item) === t)));
	return { l, lane, main, last: ev.length ? ev[ev.length - 1].at : null, week, days30, streak, actions7, minutes7, pron, tracks };
}

const PART_ORDER = ['lessico', 'lettura', 'ascolto', 'scrittura', 'parlato'];

function trackStats(t: PairId, lane: Lane, ev: Ev[], st: St[]): TrackStats {
	const cp = CONTENT[t];
	// passi della mappa
	const done = new Set(ev.filter((e) => e.type === 'map_step').map((e) => (e.item ?? '').split(':').slice(1).join(':')));
	const tappe = tappeOf(t, lane).map((u) => {
		const ids = stepIdsOf(t, u, lane);
		return { u, done: ids.filter((id) => done.has(`${u}:${id}`)).length, total: ids.length };
	});
	let next: TrackStats['next'] = null;
	for (const tp of tappe) {
		const id = stepIdsOf(t, tp.u, lane).find((x) => !done.has(`${tp.u}:${x}`));
		if (id) { next = { u: tp.u, id, href: stepHref(t, tp.u, id)! }; break; }
	}
	// parole
	const seen = new Set(ev.filter((e) => e.type === 'word_seen').map((e) => (e.item ?? '').slice(t.length + 1))).size;
	const known = st.filter((s) => s.box >= 3).length;
	const due = st.filter((s) => s.due <= today()).length;
	const per = new Map<string, Score>();
	for (const s of st) per.set(s.item, { n: s.seen, ok: s.correct });
	for (const e of ev) if (e.type === 'game_answer' && e.item) { const x = per.get(e.item) ?? { n: 0, ok: 0 }; add(x, e); per.set(e.item, x); }
	const hard = [...per.entries()]
		.map(([key, x]) => ({ key, n: x.n, wrong: x.n - x.ok }))
		.filter((x) => x.n >= 2 && x.wrong >= 1 && x.wrong / x.n >= 0.34)
		.sort((a, b) => b.wrong / b.n - a.wrong / a.n || b.wrong - a.wrong)
		.slice(0, 10)
		.map((x) => ({ ...x, ...wordOf(t, x.key) }));
	// esercizi (unità, basi, giochi)
	const ex: Score = { n: 0, ok: 0 }, ex7: Score = { n: 0, ok: 0 };
	const d7 = daysAgo(6);
	const unitMap = new Map<number, Score>();
	const pracMap = new Map<string, { u: number; step: StepId } & Score>();
	const basiMap = new Map<string, Score>();
	for (const e of ev) {
		if (e.type !== 'a1_answer' && e.type !== 'basi_answer' && e.type !== 'game_answer') continue;
		add(ex, e);
		if (day(e.at) >= d7) add(ex7, e);
		const parts = (e.item ?? '').split(':');
		if (e.type === 'a1_answer') {
			const u = Number(parts[1]?.replace('u', ''));
			const step = stepOfKind(parts[2] ?? '');
			if (u && step === 'esercizi') { const x = unitMap.get(u) ?? { n: 0, ok: 0 }; add(x, e); unitMap.set(u, x); }
			else if (u && step && step !== 'test') { const k = `${u}:${step}`; const x = pracMap.get(k) ?? { u, step, n: 0, ok: 0 }; add(x, e); pracMap.set(k, x); }
		} else if (e.type === 'basi_answer' && parts[1]) {
			const x = basiMap.get(parts[1]) ?? { n: 0, ok: 0 }; add(x, e); basiMap.set(parts[1], x);
		}
	}
	const units = [...unitMap.entries()].sort((a, b) => a[0] - b[0]).map(([u, x]) => ({ u, ...x }));
	const idx = BASI[cp] ?? [];
	const basi = idx.filter((b) => basiMap.has(b.slug)).map((b) => ({ slug: b.slug, title: b.title, icon: b.icon, ...basiMap.get(b.slug)! }));
	// test A1: l'ultimo risultato di ogni parte
	const lastPart = new Map<string, TrackStats['test'][number]>();
	for (const e of ev) if (e.type === 'a1_test' && !e.result?.skipped) {
		const part = (e.item ?? '').split(':')[1];
		lastPart.set(part, { part, ok: Number(e.result?.ok ?? 0), n: Number(e.result?.n ?? 0), at: e.at });
	}
	const test = PART_ORDER.filter((p) => lastPart.has(p)).map((p) => lastPart.get(p)!);
	// «so fare»: l'ultima scelta per unità
	const cmap = new Map<number, boolean[]>();
	for (const e of ev) if (e.type === 'cando' && Array.isArray(e.result?.c)) cmap.set(Number((e.item ?? '').split(':')[1]), e.result!.c as boolean[]);
	const cando = [...cmap.entries()].sort((a, b) => a[0] - b[0]).map(([u, c]) => ({ u, done: c.filter(Boolean).length, total: candoTotal(t, u) || c.length }));
	return {
		t, tappe, next, seen, known, learning: st.length - known, due, total: courseSize(t), hard, ex, ex7, units, practice: [...pracMap.values()], basi,
		basiTotal: idx.filter((b) => b.ready).length, test, cando, last: ev.length ? ev[ev.length - 1].at : null
	};
}

/** Il tipo di risposta (ex3, dettato5, forma2, r1q2, libro4, ruolo1-3, test1) → il passo dell'unità. */
function stepOfKind(k: string): StepId | null {
	if (/^ex\d/.test(k)) return 'esercizi';
	if (/^test\d/.test(k)) return 'test';
	if (k.startsWith('dettato')) return 'ascolta';
	if (k.startsWith('forma')) return 'forme';
	if (k.startsWith('libro')) return 'frasi';
	if (k.startsWith('ruolo')) return 'ruolo';
	if (/^r\d+q/.test(k)) return 'leggi';
	return null;
}

export const pct = (s: Score) => (s.n ? Math.round((s.ok / s.n) * 100) : 0);

/** Che cosa fare adesso: al massimo tre consigli, i più utili per primi. */
export function advice(s: LearnerStats): { text: string; href: string }[] {
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const tk = s.tracks[0];
	if (!tk) return [];
	const b = `/${tk.t}`;
	const out: { text: string; href: string }[] = [];
	if (tk.due > 0) out.push({ text: `${L('Ripassare', 'Повторить', 'Review')} ${tk.due} ${L('carte di oggi', 'карточек на сегодня', 'cards due today')}`, href: `${b}/ripasso` });
	const weak = tk.units.filter((u) => u.n >= 4 && pct(u) < 70).sort((a, b) => pct(a) - pct(b))[0];
	if (weak) out.push({ text: `${L('Rifare gli esercizi dell’unità', 'Повторить упражнения раздела', 'Redo the exercises of unit')} ${weak.u} (${pct(weak)}% ${L('giuste', 'верно', 'right')})`, href: `${b}/percorso/${weak.u}#esercizi` });
	const weakB = tk.basi.filter((x) => x.n >= 3 && pct(x) < 70)[0];
	const weakP = tk.practice.filter((x) => x.n >= 5 && pct(x) < 70).sort((a, b) => pct(a) - pct(b))[0];
	if (weakP) out.push({ text: `${L('Rifare', 'Повторить', 'Redo')} «${stepLabel(weakP.step, tk.t)}» · ${L('unità', 'раздел', 'unit')} ${weakP.u} (${pct(weakP)}% ${L('giuste', 'верно', 'right')})`, href: `${b}/percorso/${weakP.u}#${weakP.step}` });
	const lastU = tk.units.at(-1)?.u ?? tk.practice.at(-1)?.u;
	if (s.pron && s.pron.n >= 5 && s.pron.avg < 60 && lastU) out.push({ text: `${L('Ripetere le frasi ad alta voce', 'Повторять фразы вслух', 'Repeat the lines out loud')} · ${L('pronuncia', 'произношение', 'pronunciation')} ${s.pron.avg}/100`, href: `${b}/percorso/${lastU}#parla` });
	if (weakB) out.push({ text: `${L('Rileggere la scheda', 'Перечитать карточку', 'Read again')} «${weakB.title}»`, href: `${b}/basi/${weakB.slug}` });
	if (tk.next) out.push({ text: `${stepLabel(tk.next.id, tk.t)} · ${L('tappa', 'этап', 'stop')} ${tk.next.u} (${tappaName(tk.next.u)})`, href: tk.next.href });
	if (tk.hard.length && !tk.due) out.push({ text: `${L('Ripassare le parole difficili', 'Повторить трудные слова', 'Practise the tricky words')}: ${tk.hard.slice(0, 3).map((h) => h.t).join(', ')}`, href: `${b}/ripasso` });
	return out.slice(0, 3);
}
/** «oggi», «ieri», «3 giorni fa». */
export function ago(iso: string | null): string {
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	if (!iso) return L('mai', 'ещё ни разу', 'never');
	const d = Math.round((Date.parse(today()) - Date.parse(day(iso))) / 86400000);
	if (d <= 0) return L('oggi', 'сегодня', 'today');
	if (d === 1) return L('ieri', 'вчера', 'yesterday');
	return `${d} ${L('giorni fa', 'дн. назад', 'days ago')}`;
}
