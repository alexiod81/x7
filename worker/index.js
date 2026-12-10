// X7 - Worker: serve il sito statico (build/) e riceve i webhook di Lemon Squeezy.
// Segreti (Cloudflare > Workers > x7 > Settings > Variables and Secrets, MAI nel codice):
//   LEMON_SIGNING_SECRET  = "Signing secret" del webhook creato in Lemon Squeezy
//   SUPABASE_SECRET_KEY   = chiave segreta Supabase (sb_secret_..., Project Settings > API Keys)
const SUPABASE_URL = 'https://jpoqblikdjoofueohepp.supabase.co';
// stati Lemon Squeezy che danno accesso: "cancelled" resta valido fino alla fine del periodo pagato
const ACTIVE = new Set(['on_trial', 'active', 'past_due', 'cancelled']);

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.pathname === '/api/lemon' && request.method === 'POST') return lemon(request, env);
		return env.ASSETS.fetch(request);
	}
};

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

	const now = Date.now();
	const endsOk = !a.ends_at || Date.parse(a.ends_at) > now;
	const row = {
		subscribed: ACTIVE.has(a.status) && endsOk,
		sub_status: a.status || null,
		sub_renews_at: a.renews_at || null,
		sub_ends_at: a.ends_at || null,
		sub_portal_url: a.urls?.customer_portal || null,
		sub_id: String(ev.data?.id ?? '')
	};
	const headers = {
		apikey: env.SUPABASE_SECRET_KEY,
		Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
		'Content-Type': 'application/json',
		Prefer: 'return=representation'
	};
	const base = `${SUPABASE_URL}/rest/v1/account_profile`;
	let r = await fetch(`${base}?user_id=eq.${userId}`, { method: 'PATCH', headers, body: JSON.stringify(row) });
	if (r.ok && (await r.json()).length === 0) {
		// l'utente ha pagato prima di creare il profilo: lo creiamo noi
		r = await fetch(base, { method: 'POST', headers, body: JSON.stringify({ user_id: userId, kind: 'family', ...row }) });
	}
	if (!r.ok) return new Response(`supabase ${r.status}: ${await r.text()}`, { status: 500 }); // Lemon Squeezy riprova
	return new Response('ok');
}
