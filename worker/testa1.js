// Paroloop · Test finale A1 (alessio 12/12/2026): un test al mese, sempre diverso, ascolto con le voci dei personaggi dal vivo.
// - Banca: ogni «posto» del test ha 3 versioni; il tentativo n prende la versione (base + n) % 3, così tre mesi di fila
//   non ripetono nessuna domanda; anche l'ordine delle risposte cambia a ogni tentativo.
// - Tentativi in Supabase (db/007_test_a1.sql), letti e creati con la sessione dell'utente (RLS + funzioni).
// - Ascolto: ElevenLabs v4 con le voci dei libri e l'indicazione di tono di ogni battuta (segreto ELEVENLABS_API_KEY).
//   Il testo arriva SOLO dalla banca (nessun testo libero): un blocco generato resta nella cache di Cloudflare e non si paga due volte.
import bankRu from '../content/ru-it/test_a1_extra.json';
import bankEn from '../content/en-it/test_a1_extra.json';
import bankItRu from '../content/it-ru/test_a1_extra.json';
import bankItEn from '../content/it-en/test_a1_extra.json';

// coppie: ru-it = russo per italiani, en-it = inglese; it-ru / it-en = italiano per chi parla russo / inglese (tools/italiano/test_a1_it.py)
const BANK = { 'ru-it': bankRu, 'en-it': bankEn, 'it-ru': bankItRu, 'it-en': bankItEn };
const COURSE = { 'ru-it': 'ru', 'en-it': 'en', 'it-ru': 'itru', 'it-en': 'iten' }; // db/010_test_a1_italiano.sql
const DAY = 86400000;

/* ---------- estrazione ---------- */
function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
export function draw(bank, seed, n) {
	const r = rng(seed);
	const parts = bank.parts.map((p) => ({
		id: p.id, icon: p.icon, title: p.title, minutes: p.minutes, intro: p.intro,
		blocks: p.slots.map((variants) => {
			const v = variants[(Math.floor(r() * variants.length) + n - 1) % variants.length];
			return {
				...v,
				items: v.items.map((it) => {
					if (it.type !== 'choice') return it;
					const order = it.options.map((_, i) => i);
					for (let i = order.length - 1; i > 0; i--) {
						const j = Math.floor(r() * (i + 1));
						[order[i], order[j]] = [order[j], order[i]];
					}
					return { ...it, options: order.map((i) => it.options[i]), answer: order.indexOf(it.answer) };
				})
			};
		})
	}));
	return { pair: bank.pair, lang: bank.lang, pass: bank.pass, minutes: bank.minutes, parts };
}

/* ---------- tentativi ---------- */
async function rest(supabaseUrl, publishable, token, path, init = {}) {
	const r = await fetch(`${supabaseUrl}${path}`, {
		...init,
		headers: { apikey: publishable, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) }
	});
	if (!r.ok) throw new Error(`supabase ${r.status}`);
	return r.json();
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' } });

function view(pair, a) {
	if (!a) return { status: 'ready' };
	const until = Date.parse(a.started_at) + 30 * DAY;
	const base = { attempt: { id: a.id, n: a.n, started_at: a.started_at, until: new Date(until).toISOString(), results: a.results || {} } };
	if (until <= Date.now()) return { status: 'ready', last: base.attempt };
	return { status: 'active', ...base, test: draw(BANK[pair], a.seed, a.n) };
}

/** GET /api/test-a1?pair= (stato + test del mese, se iniziato) · POST /api/test-a1?pair=&nuovo=1 (inizia) */
export async function testA1(request, url, { token, supabaseUrl, publishable }) {
	const pair = url.searchParams.get('pair') || '';
	if (!BANK[pair]) return new Response('not found', { status: 404 });
	const course = COURSE[pair];
	try {
		if (request.method === 'POST') {
			const a = await rest(supabaseUrl, publishable, token, '/rest/v1/rpc/test_a1_start', {
				method: 'POST',
				body: JSON.stringify({ p_course: course, p_new: url.searchParams.get('nuovo') === '1' })
			});
			return json(view(pair, a));
		}
		const rows = await rest(supabaseUrl, publishable, token, `/rest/v1/test_a1_attempt?select=*&course=eq.${course}&order=started_at.desc&limit=1`);
		return json(view(pair, rows[0]));
	} catch {
		return json({ status: 'error' }, 503);
	}
}

/* ---------- ascolto dal vivo ---------- */
const RU_CAST = {
	dario: 'Alex - Clear Russian Educator', tomas: 'Daniel - Clear, Warm', milo: 'Igor - Calm & Warm Bedtime Storyteller.',
	kalyna: 'Ekaterina - Soft, Silky and Tender', fleur: 'Marina - Soft, Clear and Warm', romy: 'Viktoriia - Energetic and Inviting',
	esmee: 'Lunya - Little Fairy', lup: 'X7 Lup', mamma: 'Mariia - Measured, Calm and Engaging', papa: 'Anton - Deep & Warm'
};
// voci inglesi scelte da alessio l'11/12/2026 (tools/audio/voci_en.json)
const EN_IDS = {
	dario: 'ynTHHllfDmGsZ3G8QJt9', milo: 'auq43ws1oslv0tO4BDa7', kalyna: 'wJqPPQ618aTW29mptyoc', fleur: 'rCmVtv8cYU60uhlsOo1M',
	romy: 'ZtcPZrt9K4w8e1OB9M6w', esmee: 'ZF6FPAbjXT4488VcRRnw', tomas: '2mltbVQP21Fq8XgIfRQJ', lup: 'chcMmmtY1cmQh2ye1oXi',
	mamma: 'vxO9F6g9yqYJ4RsWvMbc', papa: 'kLhAstPcnnPxqzk6gS5i'
};
export const VOICES = ['lup', 'dario', 'milo', 'kalyna', 'fleur', 'tomas', 'romy', 'esmee'];
let ruIds = null;
async function voiceId(pair, who, key) {
	// italiano: le stesse voci dei personaggi inglesi (modelli multilingue), con language_code 'it'
	if (pair !== 'ru-it') return EN_IDS[who] ?? EN_IDS.lup;
	if (!ruIds) {
		const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } });
		if (!r.ok) throw new Error(`voices ${r.status}`);
		const mine = Object.fromEntries((await r.json()).voices.map((v) => [v.name, v.voice_id]));
		ruIds = Object.fromEntries(Object.entries(RU_CAST).map(([k, n]) => [k, mine[n]]).filter(([, id]) => id));
	}
	return ruIds[who] ?? ruIds.lup;
}
export async function speak(pair, line, voice, key) {
	const id = await voiceId(pair, voice, key);
	const body = (model, text) => JSON.stringify({ text, model_id: model, language_code: pair === 'ru-it' ? 'ru' : pair.startsWith('it-') ? 'it' : 'en', voice_settings: { stability: 0.4, similarity_boost: 0.75 } });
	const call = (model, text) =>
		fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
			method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: body(model, text)
		});
	let r = await call('eleven_v4', line.mood ? `[${line.mood}] ${line.t}` : line.t);
	if (!r.ok) r = await call('eleven_multilingual_v2', line.t); // se v4 non c'è: stessa voce, senza indicazione di tono
	if (!r.ok) throw new Error(`tts ${r.status}`);
	return new Uint8Array(await r.arrayBuffer());
}
export async function sha(s) {
	const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
	return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** GET /api/test-a1/audio?pair=&id=<blocco>&voce=<personaggio | vuoto = ognuno la sua> */
export async function testA1Audio(url, env, ctx) {
	const pair = url.searchParams.get('pair') || '';
	const bank = BANK[pair];
	if (!bank) return new Response('not found', { status: 404 });
	if (!env.ELEVENLABS_API_KEY) return new Response('voce non attiva', { status: 503 });
	const id = url.searchParams.get('id') || '';
	const block = bank.parts.find((p) => p.id === 'ascolto')?.slots.flat().find((b) => b.id === id);
	if (!block?.script) return new Response('not found', { status: 404 });
	const v = url.searchParams.get('voce') || '';
	const voce = VOICES.includes(v) ? v : '';
	const lines = block.script.map((l) => ({ ...l, voice: voce || l.who }));
	const cacheKey = new Request(`https://cache.paroloop.internal/test-a1/${pair}/${id}/${voce || 'cast'}/${await sha(JSON.stringify(lines))}.mp3`);
	const cache = caches.default;
	const hit = await cache.match(cacheKey);
	if (hit) return new Response(hit.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' } });
	let clips;
	try {
		clips = await Promise.all(lines.map((l) => speak(pair, l, l.voice, env.ELEVENLABS_API_KEY)));
	} catch {
		return new Response('voce non disponibile', { status: 502 });
	}
	// le battute una dopo l'altra (stesso formato mp3: si possono accodare)
	const all = new Uint8Array(clips.reduce((s, c) => s + c.length, 0));
	let o = 0;
	for (const c of clips) {
		all.set(c, o);
		o += c.length;
	}
	const res = new Response(all, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000' } });
	ctx?.waitUntil?.(cache.put(cacheKey, res.clone()));
	return new Response(all, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' } });
}
