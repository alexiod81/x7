// node tools/test/pronuncia.test.mjs : prova il modulo di pronuncia con risposte Azure di esempio (senza rete)
import assert from 'node:assert/strict';
import { clean, normalizeAzure, mapRu } from '../../worker/pronuncia.js';

assert.equal(clean('ко́шка'), 'кошка');
assert.equal(clean('кот (кошка)'), 'кот');
assert.equal(clean('«Привет!»'), 'Привет!');

const ph = (...s) => s.map((x) => ({ Phoneme: '', PronunciationAssessment: { AccuracyScore: x } }));
// кошка = 5 lettere, 5 suoni
let r = mapRu('кошка', ph(90, 80, 30, 95, 100).map((p) => ({ p: '', s: p.PronunciationAssessment.AccuracyScore })));
assert.deepEqual(r.map((u) => u.letters), ['к', 'о', 'ш', 'к', 'а']);
assert.equal(r[2].score, 30);
// мать: ь si attacca alla т
r = mapRu('мать', [90, 90, 40].map((s) => ({ p: '', s })));
assert.deepEqual(r.map((u) => [u.letters, u.score]), [['м', 90], ['а', 90], ['ть', 40]]);
// яблоко: я iniziale = 2 suoni (й + а) → 7 suoni per 6 lettere
r = mapRu('яблоко', [50, 70, 90, 90, 90, 90, 90].map((s) => ({ p: '', s })));
assert.equal(r[0].letters, 'я');
assert.equal(r[0].score, 60);
assert.equal(r.length, 6);
// conti diversi: proporzionale, nessuna lettera senza voto
r = mapRu('здравствуйте', [80, 80, 80, 80, 80, 80, 80, 80, 80].map((s) => ({ p: '', s })));
assert.ok(r.every((u) => u.score === 80));

// risposta Azure (forma con PronunciationAssessment annidato)
const raw = {
	RecognitionStatus: 'Success',
	DisplayText: 'Кошка.',
	NBest: [{
		Display: 'Кошка.',
		PronunciationAssessment: { AccuracyScore: 72, FluencyScore: 100, CompletenessScore: 100, PronScore: 80 },
		Words: [{ Word: 'кошка', PronunciationAssessment: { AccuracyScore: 72, ErrorType: 'None' }, Phonemes: ph(90, 80, 30, 95, 100) }]
	}]
};
const n = normalizeAzure(raw, 'ru-RU', 'кошка');
assert.equal(n.v, 1);
assert.equal(n.score, 80);
assert.equal(n.heard, 'Кошка.');
assert.equal(n.words[0].sounds[2].letters, 'ш');
assert.equal(n.words[0].sounds[2].score, 30);
// silenzio
const s = normalizeAzure({ RecognitionStatus: 'InitialSilenceTimeout' }, 'ru-RU', 'кот');
assert.equal(s.silence, true);
assert.equal(s.score, 0);
// inglese con IPA
const en = normalizeAzure({ RecognitionStatus: 'Success', DisplayText: 'Cat.', NBest: [{ AccuracyScore: 90, FluencyScore: 90, CompletenessScore: 100, PronScore: 91,
	Words: [{ Word: 'cat', AccuracyScore: 90, ErrorType: 'None', Phonemes: [{ Phoneme: 'k', AccuracyScore: 100 }, { Phoneme: 'æ', AccuracyScore: 70 }, { Phoneme: 't', AccuracyScore: 100 }] }] }] }, 'en-GB', 'cat');
assert.deepEqual(en.words[0].sounds.map((u) => [u.letters, u.ipa, u.score]), [['c', 'k', 100], ['a', 'æ', 70], ['t', 't', 100]]);
console.log('pronuncia: tutti i test ok');

// Worker: richiesta ad Azure ben formata e risposta normalizzata (fetch finto, niente rete)
const { pronuncia } = await import('../../worker/pronuncia.js');
let seen;
globalThis.fetch = async (u, o) => {
	seen = { u, o };
	return new Response(JSON.stringify(raw), { status: 200 });
};
const env = { AZURE_SPEECH_KEY: 'k', AZURE_SPEECH_REGION: 'westeurope' };
const wav = new Uint8Array(5000);
const req = (t, e = env) => pronuncia(new Request('https://x/api/pronuncia', { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav }), e, new URL(`https://x/api/pronuncia?pair=ru-it&text=${encodeURIComponent(t)}`));
let resp = await req('ко́шка');
assert.equal(resp.status, 200);
assert.ok(seen.u.startsWith('https://westeurope.stt.speech.microsoft.com/') && seen.u.includes('language=ru-RU'));
const pa = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(seen.o.headers['Pronunciation-Assessment']), (c) => c.charCodeAt(0))));
assert.equal(pa.ReferenceText, 'кошка');
assert.equal((await resp.json()).score, 80);
assert.equal((await req('кошка', {})).status, 503); // segreti mancanti
assert.equal((await req('x'.repeat(200))).status, 400);
console.log('worker pronuncia: ok');
