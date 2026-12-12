// X7 - Worker: serve il sito statico (build/) e riceve i webhook di Lemon Squeezy.
// Segreti (Cloudflare > Workers > x7 > Settings > Variables and Secrets, MAI nel codice):
//   LEMON_SIGNING_SECRET  = "Signing secret" del webhook creato in Lemon Squeezy
//   SUPABASE_SECRET_KEY   = chiave segreta Supabase (sb_secret_..., Project Settings > API Keys)
//   AZURE_SPEECH_KEY, AZURE_SPEECH_REGION = controllo della pronuncia (vedi worker/pronuncia.js)
//   ELEVENLABS_API_KEY = voci dei personaggi dal vivo nell'ascolto del test finale A1 (vedi worker/testa1.js)
//   BREVO_API_KEY (+ SEGNALA_TO facoltativa) = email delle segnalazioni «Segnala un errore» (vedi worker/segnala.js)
//   ANTHROPIC_API_KEY (+ LUP_PER_USER_DAY, LUP_ALL_DAY facoltativi) = chat «Chiedi a Lup» (vedi worker/lup.js)
const SUPABASE_URL = 'https://jpoqblikdjoofueohepp.supabase.co';
const SUPABASE_PUBLISHABLE = 'sb_publishable_88lQWS-ByXXo51K8xHwNYQ__5pMgWfz'; // pubblica, come nel sito
import extra from '../content/ru-it/lessico_extra.json';
import esempi from '../content/ru-it/alfabeto_esempi.json';
import seoLibero from '../content/seo/audio_libero.json';
import extraEn from '../content/en-it/lessico_extra.json';
import percorsoEn from '../content/en-it/percorso_extra.json';
import percorsoRu from '../content/ru-it/percorso_extra.json';
import basiEn from '../content/en-it/basi_extra.json';
import basiRu from '../content/ru-it/basi_extra.json';
import extraItRu from '../content/it-ru/lessico_extra.json';
import extraItEn from '../content/it-en/lessico_extra.json';
import percorsoItRu from '../content/it-ru/percorso_extra.json';
import percorsoItEn from '../content/it-en/percorso_extra.json';
import basiItRu from '../content/it-ru/basi_extra.json';
import basiItEn from '../content/it-en/basi_extra.json';
import { pronuncia } from './pronuncia.js';
import { lup } from './lup.js';
import { segnala, rispondi } from './segnala.js';
import { speak, sha, testA1, testA1Audio } from './testa1.js';
const PERCORSO = { 'en-it': percorsoEn, 'ru-it': percorsoRu, 'it-ru': percorsoItRu, 'it-en': percorsoItEn };
const BASI = { 'en-it': basiEn, 'ru-it': basiRu, 'it-ru': basiItRu, 'it-en': basiItEn };
const EXTRA = { 'ru-it': extra, 'en-it': extraEn, 'it-ru': extraItRu, 'it-en': extraItEn };
// parole riservate agli abbonati (testo e audio); quelle d'esempio dell'alfabeto hanno l'audio libero
const LOCKED = new Set(extra.map((w) => w.concept));
for (const list of Object.values(esempi)) for (const c of list) LOCKED.delete(c);
// parole delle pagine pubbliche (saluti, frasi, numeri in russo…): testo già pubblico, audio libero
for (const c of seoLibero) LOCKED.delete(c);
// stati Lemon Squeezy che danno accesso: "cancelled" resta valido fino alla fine del periodo pagato
const ACTIVE = new Set(['on_trial', 'active', 'past_due', 'cancelled']);

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		if (url.pathname === '/api/lemon' && request.method === 'POST') return lemon(request, env);
		// «Segnala un errore»: aperto a tutti (anche senza account), con freni anti-spam
		if (url.pathname === '/api/segnala') return segnala(request, env, ctx, { url: SUPABASE_URL, publishable: SUPABASE_PUBLISHABLE });
		if (url.pathname === '/api/segnala/rispondi') return rispondi(request, env, { url: SUPABASE_URL, publishable: SUPABASE_PUBLISHABLE });
		if (url.pathname === '/api/parole-extra') {
			if (!(await isSubscriber(request, courseOfPair(url)))) return new Response('abbonamento richiesto', { status: 403 });
			const list = EXTRA[url.searchParams.get('pair') || 'ru-it'] ?? extra;
			return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' } });
		}
		if (url.pathname === '/api/pronuncia') {
			// controllo della pronuncia: solo abbonati del corso (la voce non viene salvata)
			if (!(await isSubscriber(request, courseOfPair(url)))) return new Response('abbonamento richiesto', { status: 403 });
			return pronuncia(request, env, url);
		}
		if (url.pathname === '/api/lup') {
			// «Chiedi a Lup»: solo abbonati del corso, con un limite di messaggi al giorno
			if (!(await isSubscriber(request, courseOfPair(url)))) return new Response('abbonamento richiesto', { status: 403 });
			const userId = await userOf(request);
			if (!userId) return new Response('accesso richiesto', { status: 401 });
			return lup(request, env, url, { userId, supabaseUrl: SUPABASE_URL });
		}
		if (url.pathname === '/api/test-a1' || url.pathname === '/api/test-a1/audio') {
			// test finale A1: solo abbonati del corso; un test al mese (worker/testa1.js)
			if (!(await isSubscriber(request, courseOfPair(url)))) return new Response('abbonamento richiesto', { status: 403 });
			if (url.pathname === '/api/test-a1/audio') return testA1Audio(url, env, ctx);
			const token = (request.headers.get('Authorization') || '').slice(7);
			return testA1(request, url, { token, supabaseUrl: SUPABASE_URL, publishable: SUPABASE_PUBLISHABLE });
		}
		if (url.pathname === '/api/percorso/audio') {
			// una battuta dei dialoghi del percorso con la voce del personaggio (ElevenLabs, poi in cache): solo abbonati
			if (!(await isSubscriber(request, courseOfPair(url)))) return new Response('abbonamento richiesto', { status: 403 });
			return percorsoAudio(url, env, ctx);
		}
		if (url.pathname === '/api/percorso' || url.pathname === '/api/basi') {
			// percorso A1 e «Le basi di Lup»: solo abbonati del corso
			const list = (url.pathname === '/api/basi' ? BASI : PERCORSO)[url.searchParams.get('pair') || ''];
			if (!list) return new Response('not found', { status: 404 });
			if (!(await isSubscriber(request, courseOfPair(url)))) return new Response('abbonamento richiesto', { status: 403 });
			return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' } });
		}
		const m = url.pathname.match(/^\/audio\/parole\/ru\/(C-[A-Z0-9]+)\.mp3$/);
		if (m && LOCKED.has(m[1])) {
			if (!(await isSubscriber(request, 'ru'))) return new Response('abbonamento richiesto', { status: 403 });
			const r = await env.ASSETS.fetch(request);
			const h = new Headers(r.headers);
			h.set('Cache-Control', 'private, no-store');
			return new Response(r.body, { status: r.status, headers: h });
		}
		if (url.pathname === '/api/admin/invito' && request.method === 'POST') return adminInvite(request, env);
		if (url.pathname.startsWith('/api/')) return new Response('not found', { status: 404 });
		return env.ASSETS.fetch(request);
	}
};

// Un abbonamento Famiglia per ogni coppia di lingue, valido nei due versi (alessio 11-12/12/2026):
// en-it e it-en -> corso 'en'; ru-it e it-ru -> corso 'ru'.
// voce solo per le lingue con il cast (russo, inglese); per l'italiano il sito usa la voce del dispositivo
async function percorsoAudio(url, env, ctx) {
	const pair = url.searchParams.get('pair') || '';
	if (pair !== 'ru-it' && pair !== 'en-it') return new Response('not found', { status: 404 });
	if (!env.ELEVENLABS_API_KEY) return new Response('voce non attiva', { status: 503 });
	const [u, d, l] = ['u', 'd', 'l'].map((k) => Number(url.searchParams.get(k)));
	const line = PERCORSO[pair].find((x) => x.unit === u)?.dialogues[d]?.lines[l];
	if (!line?.t) return new Response('not found', { status: 404 });
	const cacheKey = new Request(`https://cache.paroloop.internal/percorso/${pair}/${line.who}/${await sha(line.who + line.t)}.mp3`);
	const hit = await caches.default.match(cacheKey);
	if (hit) return new Response(hit.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' } });
	let mp3;
	try {
		mp3 = await speak(pair, { t: line.t }, line.who, env.ELEVENLABS_API_KEY);
	} catch {
		return new Response('voce non disponibile', { status: 502 });
	}
	ctx?.waitUntil?.(caches.default.put(cacheKey, new Response(mp3, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000' } })));
	return new Response(mp3, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' } });
}

const courseOfPair = (url) => (['en-it', 'it-en'].includes(url.searchParams.get('pair') || '') ? 'en' : 'ru');

// Abbonato a quel corso? Chiede a Supabase con la sessione dell'utente (le regole RLS fanno vedere solo le sue righe).
// account_profile.subscribed = accesso completo dato a mano (prove, alessio); subscription = abbonamenti pagati, uno per corso.
const subCache = new Map(); // token|corso -> { ok, until }
async function isSubscriber(request, course) {
	const auth = request.headers.get('Authorization') || '';
	const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
	if (!token) return false;
	const key = `${token}|${course}`;
	const hit = subCache.get(key);
	if (hit && hit.until > Date.now()) return hit.ok;
	const headers = { apikey: SUPABASE_PUBLISHABLE, Authorization: `Bearer ${token}` };
	let ok = false;
	try {
		const [p, s, a] = await Promise.all([
			fetch(`${SUPABASE_URL}/rest/v1/account_profile?select=subscribed`, { headers }),
			fetch(`${SUPABASE_URL}/rest/v1/subscription?select=status,ends_at&course=eq.${course}`, { headers }),
			// stato dell'account (db/009): sospeso = niente contenuti, prova attiva = accesso completo
			fetch(`${SUPABASE_URL}/rest/v1/rpc/my_access`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: '{}' })
		]);
		const prof = p.ok ? await p.json() : [];
		const subs = s.ok ? await s.json() : [];
		const acc = a.ok ? await a.json() : null;
		const now = Date.now();
		// con la famiglia (db/006) RLS fa vedere anche le righe del titolare: basta che una sia valida
		ok = !acc?.suspended && (acc?.trial === true || prof.some((x) => x.subscribed === true) || subs.some((x) => ACTIVE.has(x.status) && (!x.ends_at || Date.parse(x.ends_at) > now)));
	} catch {
		return false;
	}
	if (subCache.size > 500) subCache.clear();
	subCache.set(key, { ok, until: Date.now() + 5 * 60 * 1000 });
	return ok;
}

// Chi è l'utente (id Supabase) a partire dalla sua sessione: Supabase verifica il token.
async function userOf(request) {
	const auth = request.headers.get('Authorization') || '';
	if (!auth.startsWith('Bearer ')) return null;
	try {
		const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_PUBLISHABLE, Authorization: auth } });
		if (!r.ok) return null;
		const u = await r.json();
		return typeof u?.id === 'string' ? u.id : null;
	} catch {
		return null;
	}
}

// ---------- Pannello admin (db/009) ----------
// Solo per gli account nella tabella app_admin: lo verifica Supabase con la sessione di chi chiama (rpc is_admin).
async function isAdmin(request) {
	const auth = request.headers.get('Authorization') || '';
	if (!auth.startsWith('Bearer ')) return false;
	try {
		const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, {
			method: 'POST',
			headers: { apikey: SUPABASE_PUBLISHABLE, Authorization: auth, 'Content-Type': 'application/json' },
			body: '{}'
		});
		return r.ok && (await r.json()) === true;
	} catch {
		return false;
	}
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

// Crea un account di prova: invito Supabase (email «Sei invitato») + riga account_access con trial = true.
// Serve la chiave segreta SUPABASE_SECRET_KEY, che resta nel Worker: il browser non la vede mai.
async function adminInvite(request, env) {
	if (!(await isAdmin(request))) return json({ error: 'Solo per gli amministratori.' }, 403);
	if (!env.SUPABASE_SECRET_KEY) return json({ error: 'Manca la chiave segreta SUPABASE_SECRET_KEY nel Worker x7 (Cloudflare → Workers → x7 → Settings → Variables and Secrets).' }, 503);
	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Richiesta non valida.' }, 400);
	}
	const email = String(body?.email || '').trim().toLowerCase();
	if (email.length > 200 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Email non valida.' }, 400);
	const note = typeof body?.note === 'string' ? body.note.slice(0, 500) : null;
	const headers = { apikey: env.SUPABASE_SECRET_KEY, Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`, 'Content-Type': 'application/json' };
	const origin = new URL(request.url).origin;
	const inv = await fetch(`${SUPABASE_URL}/auth/v1/invite?redirect_to=${encodeURIComponent(origin + '/profili')}`, {
		method: 'POST',
		headers,
		body: JSON.stringify({ email, data: { trial: true } })
	});
	const out = await inv.json().catch(() => ({}));
	if (!inv.ok) {
		const msg = String(out?.msg || out?.message || out?.error_description || out?.error || inv.status);
		if (inv.status === 422 || /already/i.test(msg)) return json({ error: 'Esiste già un account con questa email: trovalo nell\'elenco e usa «Metti in prova».' }, 409);
		return json({ error: 'Supabase non ha creato l\'invito: ' + msg }, 502);
	}
	const userId = out?.id || out?.user?.id;
	if (!userId) return json({ error: 'Invito inviato, ma Supabase non ha restituito l\'account.' }, 502);
	const row = { user_id: userId, trial: true, note, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
	const up = await fetch(`${SUPABASE_URL}/rest/v1/account_access?on_conflict=user_id`, {
		method: 'POST',
		headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
		body: JSON.stringify(row)
	});
	if (!up.ok) return json({ error: 'Invito inviato, ma non sono riuscito a segnarlo come prova (manca db/009?).', id: userId }, 502);
	// segna nella lista d'attesa che la prova è stata data (se c'era)
	await fetch(`${SUPABASE_URL}/rest/v1/waitlist?email=eq.${encodeURIComponent(email)}`, {
		method: 'PATCH',
		headers: { ...headers, Prefer: 'return=minimal' },
		body: JSON.stringify({ note: `prova data il ${new Date().toISOString().slice(0, 10)}`, updated_at: new Date().toISOString() })
	}).catch(() => {});
	return json({ ok: true, id: userId });
}

async function hmacHex(secret, body) {
	const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
	return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function same(a, b) {
	if (a.length !== b.length) return false;
	let d = 0;
	for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return d === 0;
}

async function lemon(request, env) {
	if (!env.LEMON_SIGNING_SECRET || !env.SUPABASE_SECRET_KEY) return new Response('not configured', { status: 500 });
	const body = await request.text();
	const sig = (request.headers.get('X-Signature') || '').toLowerCase();
	if (!same(await hmacHex(env.LEMON_SIGNING_SECRET, body), sig)) return new Response('bad signature', { status: 401 });

	const ev = JSON.parse(body);
	const name = ev.meta?.event_name || '';
	if (!name.startsWith('subscription_')) return new Response('ignored');
	const userId = ev.meta?.custom_data?.user_id;
	const a = ev.data?.attributes || {};
	if (!userId || !/^[0-9a-f-]{36}$/i.test(userId)) return new Response('no user_id', { status: 200 });

	const course = ev.meta?.custom_data?.course === 'en' ? 'en' : 'ru';
	const subId = String(ev.data?.id ?? '');
	if (!subId) return new Response('no subscription id', { status: 200 });
	const row = {
		sub_id: subId,
		user_id: userId,
		course,
		status: a.status || null,
		renews_at: a.renews_at || null,
		ends_at: a.ends_at || null,
		portal_url: a.urls?.customer_portal || null,
		updated_at: new Date().toISOString()
	};
	const headers = {
		apikey: env.SUPABASE_SECRET_KEY,
		Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
		'Content-Type': 'application/json'
	};
	// un abbonamento = una riga (chiave sub_id): crea o aggiorna
	const r = await fetch(`${SUPABASE_URL}/rest/v1/subscription?on_conflict=sub_id`, {
		method: 'POST',
		headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
		body: JSON.stringify(row)
	});
	if (!r.ok) return new Response(`supabase ${r.status}: ${await r.text()}`, { status: 500 }); // Lemon Squeezy riprova
	// l'utente ha pagato prima di creare il profilo: lo creiamo noi (se c'è già, resta com'è)
	await fetch(`${SUPABASE_URL}/rest/v1/account_profile?on_conflict=user_id`, {
		method: 'POST',
		headers: { ...headers, Prefer: 'resolution=ignore-duplicates,return=minimal' },
		body: JSON.stringify({ user_id: userId, kind: 'family' })
	});
	return new Response('ok');
}
