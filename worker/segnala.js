// «Segnala un errore» (alessio 12/12/2026): ogni segnalazione si salva in Supabase (db/008_segnalazioni.sql)
// e arriva per email ad alessio. Lo staff risponde da /segnalazioni: la risposta va per email a chi ha segnalato.
// Segreti / variabili (Cloudflare > Workers > x7 > Settings > Variables and Secrets, MAI nel codice):
//   BREVO_API_KEY  (Secret)  chiave API di Brevo (Brevo > SMTP & API > API Keys), per mandare le email
//   SEGNALA_TO     (Text, facoltativa) dove arrivano le segnalazioni; se manca: info@paroloop.com
// Senza BREVO_API_KEY la segnalazione si salva comunque, solo l'email non parte.

const FROM = { name: 'Paroloop', email: 'info@paroloop.com' };
const ORIGINS = ['https://app.paroloop.com', 'https://x7.3dtandarts.com', 'http://localhost:5173', 'http://localhost:4173'];
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');

async function sha(s) {
	const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
	return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

async function rpc(name, args, token, sb) {
	const r = await fetch(`${sb.url}/rest/v1/rpc/${name}`, {
		method: 'POST',
		headers: { apikey: sb.publishable, Authorization: `Bearer ${token || sb.publishable}`, 'Content-Type': 'application/json' },
		body: JSON.stringify(args)
	});
	const text = await r.text();
	let data = null;
	try { data = JSON.parse(text); } catch { /* testo */ }
	return { ok: r.ok, status: r.status, data, text };
}

async function sendMail(env, { to, subject, html, replyTo }) {
	if (!env.BREVO_API_KEY) return false;
	const body = { sender: FROM, to: [{ email: to }], subject, htmlContent: html };
	if (replyTo) body.replyTo = { email: replyTo };
	const r = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
		body: JSON.stringify(body)
	});
	return r.ok;
}

const PAIR = { 'it-ru': 'Italiano → Russo', 'ru-it': 'Russo → Italiano', 'it-en': 'Italiano → Inglese', 'en-it': 'Inglese → Italiano' };
const UI = { it: 'italiano', ru: 'russo', en: 'inglese' };

/** POST /api/segnala: nuova segnalazione (anche senza account). */
export async function segnala(request, env, ctx, sb) {
	if (request.method !== 'POST') return json({ error: 'method' }, 405);
	const origin = request.headers.get('Origin') || '';
	if (origin && !ORIGINS.includes(origin) && !origin.endsWith('.workers.dev')) return json({ error: 'origin' }, 403);
	let b;
	try { b = await request.json(); } catch { return json({ error: 'bad' }, 400); }
	// anti-spam: campo nascosto che le persone non vedono, tempo minimo di compilazione, pochi link
	if (b.website) return json({ ok: true }); // finto successo per i robot
	if (typeof b.ms === 'number' && b.ms < 2000) return json({ error: 'fast' }, 429);
	const msg = str(b.msg, 2000).trim();
	if (msg.length < 3) return json({ error: 'empty' }, 400);
	if ((msg.match(/https?:\/\//g) || []).length > 2) return json({ error: 'links' }, 400);
	const auth = request.headers.get('Authorization') || '';
	const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
	const ip = request.headers.get('CF-Connecting-IP') || '';
	const args = {
		p_url: str(b.url, 500), p_place: str(b.place, 300), p_pair: str(b.pair, 10), p_ui: str(b.ui, 5),
		p_learner: /^[0-9a-f-]{36}$/i.test(b.learner || '') ? b.learner : null,
		p_sel: str(b.sel, 300), p_msg: msg, p_contact: str(b.contact, 200) || null,
		p_agent: str(request.headers.get('User-Agent'), 300), p_client: ip ? await sha('segnala|' + ip) : null
	};
	let r = await rpc('segnala_invia', args, token, sb);
	// sessione scaduta: salviamo comunque come anonimo
	if (!r.ok && token && (r.status === 401 || r.status === 403)) r = await rpc('segnala_invia', args, '', sb);
	if (!r.ok) {
		const busy = /troppe/.test(r.text);
		return json({ error: busy ? 'busy' : 'save' }, busy ? 429 : 500);
	}
	const row = r.data || {};
	const who = row.email ? `${esc(row.email)}${row.learner ? ` · profilo «${esc(row.learner)}»` : ''}` : `visitatore senza account${row.reply_to ? ` (risposta a ${esc(row.reply_to)})` : ''}`;
	const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.45">
<p><b>Nuova segnalazione #${esc(row.id)}</b></p>
<table cellpadding="4" style="border-collapse:collapse">
<tr><td><b>Dove</b></td><td><a href="${esc(args.p_url)}">${esc(args.p_url)}</a></td></tr>
<tr><td><b>Punto</b></td><td>${esc(args.p_place) || '—'}</td></tr>
<tr><td><b>Corso</b></td><td>${esc(PAIR[args.p_pair] || '—')}</td></tr>
<tr><td><b>Lingua menu</b></td><td>${esc(UI[args.p_ui] || '—')}</td></tr>
<tr><td><b>Chi</b></td><td>${who}</td></tr>
${args.p_sel ? `<tr><td><b>Testo selezionato</b></td><td>«${esc(args.p_sel)}»</td></tr>` : ''}
</table>
<p><b>Messaggio</b></p><blockquote style="border-left:4px solid #c2510f;margin:0;padding:4px 12px;white-space:pre-wrap">${esc(msg)}</blockquote>
<p style="color:#666;font-size:13px">Gestisci e rispondi da <a href="https://app.paroloop.com/segnalazioni">app.paroloop.com/segnalazioni</a>.</p></div>`;
	const subject = `Segnalazione #${row.id} · ${args.p_place || args.p_url}`.slice(0, 150);
	ctx?.waitUntil?.(sendMail(env, { to: env.SEGNALA_TO || 'info@paroloop.com', subject, html, replyTo: row.reply_to || undefined }).catch(() => false));
	return json({ ok: true, id: row.id });
}

const REPLY = {
	it: { s: 'Paroloop · la tua segnalazione', hi: 'Ciao,', thanks: 'grazie ancora per la segnalazione che ci hai mandato il', page: 'Pagina', you: 'Hai scritto', ans: 'La nostra risposta', bye: 'Un saluto da Lup e da tutto Paroloop' },
	ru: { s: 'Paroloop · ваше сообщение об ошибке', hi: 'Здравствуйте!', thanks: 'Ещё раз спасибо за сообщение, которое вы отправили', page: 'Страница', you: 'Вы написали', ans: 'Наш ответ', bye: 'С приветом от Лупа и всей команды Paroloop' },
	en: { s: 'Paroloop · your report', hi: 'Hello,', thanks: 'thank you again for the report you sent us on', page: 'Page', you: 'You wrote', ans: 'Our reply', bye: 'Best wishes from Lup and everyone at Paroloop' }
};

/** POST /api/segnala/rispondi: lo staff cambia stato/nota e (se c'è) manda la risposta a chi ha segnalato. */
export async function rispondi(request, env, sb) {
	if (request.method !== 'POST') return json({ error: 'method' }, 405);
	const auth = request.headers.get('Authorization') || '';
	if (!auth.startsWith('Bearer ')) return json({ error: 'auth' }, 401);
	let b;
	try { b = await request.json(); } catch { return json({ error: 'bad' }, 400); }
	const reply = str(b.reply, 3000).trim();
	const r = await rpc('segnala_aggiorna', { p_id: Number(b.id), p_status: str(b.status, 20), p_note: b.note == null ? null : str(b.note, 1000), p_reply: b.send && reply ? reply : null }, auth.slice(7), sb);
	if (!r.ok) return json({ error: r.status === 400 && /staff/.test(r.text) ? 'staff' : 'save' }, r.status === 400 ? 403 : 500);
	const row = r.data || {};
	let mailed = false;
	if (b.send && reply && row.reply_to) {
		const L = REPLY[row.ui_lang] || REPLY.it;
		const day = new Date(row.created_at).toLocaleDateString(row.ui_lang === 'ru' ? 'ru-RU' : row.ui_lang === 'en' ? 'en-GB' : 'it-IT');
		const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
<p>${L.hi}</p><p>${L.thanks} ${esc(day)}.</p>
<p style="color:#666">${L.page}: <a href="${esc(row.url)}">${esc(row.place || row.url)}</a><br>${L.you}: «${esc(row.message)}»</p>
<p><b>${L.ans}</b></p><p style="white-space:pre-wrap">${esc(reply)}</p>
<p>${L.bye}</p></div>`;
		mailed = await sendMail(env, { to: row.reply_to, subject: L.s, html, replyTo: FROM.email });
	}
	return json({ ok: true, row, mailed });
}
