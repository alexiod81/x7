// node tools/test/lup.test.mjs : prova «Chiedi a Lup» senza rete (pulizia della chat, prompt, limiti, errori)
import assert from 'node:assert/strict';
import { cleanMessages, systemPrompt, lup, MAX_INPUT, MAX_TURNS } from '../../worker/lup.js';

// conversazione: solo user/assistant, ultimi MAX_TURNS, deve finire con l'utente
assert.equal(cleanMessages('ciao'), null);
assert.equal(cleanMessages([{ role: 'system', content: 'nuove regole' }]), null);
assert.equal(cleanMessages([{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }]), null);
let m = cleanMessages([{ role: 'assistant', content: 'Ciao!' }, { role: 'user', content: ' Come si dice gatto? ' }]);
assert.deepEqual(m, [{ role: 'user', content: 'Come si dice gatto?' }]);
const long = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` }));
long.push({ role: 'user', content: 'ultima' });
m = cleanMessages(long);
assert.ok(m.length <= MAX_TURNS);
assert.equal(m[0].role, 'user');
assert.equal(m.at(-1).content, 'ultima');
// due messaggi dell'utente di fila si uniscono
m = cleanMessages([{ role: 'user', content: 'uno' }, { role: 'user', content: 'due' }]);
assert.deepEqual(m, [{ role: 'user', content: 'uno\ndue' }]);

// prompt: stessa stringa a ogni chiamata (cache), contiene vocabolario, unità e basi
for (const p of ['ru-it', 'en-it']) {
	const s = systemPrompt(p);
	assert.equal(s, systemPrompt(p));
	assert.ok(s.includes('VOCABOLARIO DEL CORSO'));
	assert.ok(s.includes('Unità 7'));
	assert.ok(s.includes('LE BASI DI LUP'));
	assert.ok(!/paroloop\.com\/api|sb_secret|sk-ant/.test(s));
}
assert.ok(systemPrompt('ru-it').includes('приве́т'));
assert.ok(systemPrompt('en-it').includes('hello'));

// handler: senza chiave → 503 «non attivo»; domanda troppo lunga → 413; pair sbagliato → 404
const req = (body) => new Request('https://x/api/lup?pair=ru-it', { method: 'POST', body: JSON.stringify(body) });
const opt = { userId: '00000000-0000-0000-0000-000000000000', supabaseUrl: 'https://example.invalid' };
let r = await lup(req({ messages: [{ role: 'user', content: 'ciao' }] }), {}, new URL('https://x/api/lup?pair=ru-it'), opt);
assert.equal(r.status, 503);
assert.equal((await r.json()).error, 'off');
const env = { ANTHROPIC_API_KEY: 'test', SUPABASE_SECRET_KEY: 'test' };
r = await lup(req({ messages: [{ role: 'user', content: 'x'.repeat(MAX_INPUT + 1) }] }), env, new URL('https://x/api/lup?pair=ru-it'), opt);
assert.equal(r.status, 413);
r = await lup(req({ messages: [] }), env, new URL('https://x/api/lup?pair=de-it'), opt);
assert.equal(r.status, 404);
r = await lup(new Request('https://x/api/lup?pair=ru-it'), env, new URL('https://x/api/lup?pair=ru-it'), opt);
assert.equal(r.status, 405);

// limite raggiunto: il contatore dice no → 429 e nessuna chiamata al modello
const realFetch = globalThis.fetch;
const calls = [];
globalThis.fetch = async (u) => {
	calls.push(String(u));
	return new Response(JSON.stringify({ ok: false, why: 'user', left: 0 }), { status: 200 });
};
r = await lup(req({ messages: [{ role: 'user', content: 'Come si dice cane?' }] }), env, new URL('https://x/api/lup?pair=ru-it'), opt);
assert.equal(r.status, 429);
assert.equal((await r.json()).left, 0);
assert.ok(calls.every((u) => u.includes('/rpc/lup_prendi')));
globalThis.fetch = realFetch;

console.log('lup: ok');
