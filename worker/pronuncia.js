// Controllo della pronuncia (decisione alessio 06/12/2026).
// Il sito parla solo con QUESTO modulo e riceve sempre lo stesso risultato normalizzato (versione 1):
//   { v: 1, provider, lang, text, heard, score, accuracy, fluency, completeness,
//     words: [{ text, score, error, sounds: [{ letters, score }] }] }
// score = 0..100. sounds = punteggio per suono riportato sulle lettere della parola scritta.
// Oggi il fornitore è Azure Speech (pronunciation assessment, piano gratuito F0); domani può essere
// un modello open source (wav2vec2...): basta aggiungere un altro "provider" che dia lo stesso formato.
//
// Privacy: la voce arriva qui, va al fornitore e il risultato torna al browser. Non si salva niente
// (né audio né testo riconosciuto). Il sito manda la voce solo dopo il consenso di un adulto.
//
// Segreti nel pannello Cloudflare (Workers > x7 > Settings > Variables and Secrets), MAI nel codice:
//   AZURE_SPEECH_KEY     = KEY 1 della risorsa Speech (piano Free F0)
//   AZURE_SPEECH_REGION  = regione della risorsa, es. swedencentral (o northeurope)

const LANGS = { 'ru-it': 'ru-RU', 'en-it': 'en-GB', 'it-ru': 'it-IT', 'it-en': 'it-IT' };
const MAX_BYTES = 16000 * 2 * 15 + 44; // 15 secondi di WAV 16 kHz mono 16 bit
const MAX_TEXT = 80;

/** POST /api/pronuncia?pair=ru-it&text=кошка  (corpo: audio/wav 16 kHz mono) */
export async function pronuncia(request, env, url) {
	if (request.method !== 'POST') return json({ error: 'metodo' }, 405);
	const pair = url.searchParams.get('pair') || 'ru-it';
	const lang = LANGS[pair];
	if (!lang) return json({ error: 'lingua' }, 400);
	const text = clean(url.searchParams.get('text') || '');
	if (!text || text.length > MAX_TEXT) return json({ error: 'testo' }, 400);
	const type = request.headers.get('Content-Type') || '';
	if (!type.startsWith('audio/wav')) return json({ error: 'formato' }, 415);
	const audio = await request.arrayBuffer();
	if (audio.byteLength < 1000) return json({ error: 'vuoto' }, 400);
	if (audio.byteLength > MAX_BYTES) return json({ error: 'troppo lungo' }, 413);
	if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) return json({ error: 'non configurato' }, 503);
	try {
		const raw = await azure(env, lang, text, audio);
		if (raw.error) return json(raw, raw.status || 502);
		return json(normalizeAzure(raw, lang, text));
	} catch {
		return json({ error: 'fornitore non raggiungibile' }, 502);
	}
}

/** Testo di riferimento: senza accenti grafici (ударение), senza parentesi, una sola variante. */
export function clean(t) {
	return t
		.normalize('NFD')
		.replace(/́/g, '')
		.normalize('NFC')
		.replace(/\(.*?\)/g, ' ')
		.split(/\s*[\/;]\s*/)[0]
		.replace(/[«»"“”]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

async function azure(env, lang, text, audio) {
	const params = {
		ReferenceText: text,
		GradingSystem: 'HundredMark',
		Granularity: 'Phoneme',
		Dimension: 'Comprehensive',
		EnableMiscue: 'True'
	};
	if (lang.startsWith('en')) params.PhonemeAlphabet = 'IPA';
	const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(params))));
	const endpoint = `https://${env.AZURE_SPEECH_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${lang}&format=detailed`;
	const r = await fetch(endpoint, {
		method: 'POST',
		headers: {
			'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY,
			'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
			Accept: 'application/json',
			'Pronunciation-Assessment': b64
		},
		body: audio
	});
	if (r.status === 429) return { error: 'troppe richieste, riprova tra poco', status: 429 };
	if (r.status === 401 || r.status === 403) return { error: 'chiave Azure non valida', status: 503 };
	if (!r.ok) return { error: `azure ${r.status}`, status: 502 };
	return r.json();
}

/** Azure → formato Paroloop v1. Esportata per i test (tools/test_pronuncia.mjs). */
export function normalizeAzure(raw, lang, text) {
	const out = { v: 1, provider: 'azure', lang, text, heard: '', score: 0, accuracy: 0, fluency: 0, completeness: 0, words: [] };
	if (raw.RecognitionStatus !== 'Success' || !raw.NBest?.length) {
		out.words = text.split(' ').map((w) => ({ text: w, score: 0, error: 'Omission', sounds: [] }));
		out.heard = '';
		out.silence = raw.RecognitionStatus === 'NoMatch' || raw.RecognitionStatus === 'InitialSilenceTimeout';
		return out;
	}
	const best = raw.NBest[0];
	const pa = best.PronunciationAssessment ?? best; // le due forme di risposta di Azure
	out.heard = raw.DisplayText || best.Display || '';
	out.accuracy = round(pa.AccuracyScore);
	out.fluency = round(pa.FluencyScore);
	out.completeness = round(pa.CompletenessScore);
	out.score = round(pa.PronScore ?? pa.AccuracyScore);
	const ref = text.split(' ');
	let i = 0;
	for (const w of best.Words ?? []) {
		const wa = w.PronunciationAssessment ?? w;
		const error = wa.ErrorType || 'None';
		if (error === 'Insertion') continue; // parola detta in più: non è nel testo
		const written = ref[i] ?? w.Word;
		i++;
		const phonemes = (w.Phonemes ?? []).map((p) => ({ p: p.Phoneme ?? '', s: round((p.PronunciationAssessment ?? p).AccuracyScore) }));
		out.words.push({
			text: written,
			score: round(wa.AccuracyScore),
			error,
			sounds: lang.startsWith('ru') ? mapRu(written, phonemes) : mapEven(written, phonemes)
		});
	}
	// se una sola parola e Azure non l'ha detta "Omission", il punteggio parola vale come totale
	if (out.words.length === 1 && out.words[0].error === 'Omission') out.score = 0;
	return out;
}

const round = (x) => (typeof x === 'number' && isFinite(x) ? Math.round(x) : 0);
const RU_VOWEL = 'аеёиоуыэюя';
const RU_IOT = 'еёюя';

/** Russo: la scrittura è quasi fonetica. Ogni lettera ≈ 1 suono; е ё ю я a inizio parola o dopo vocale/ь/ъ ≈ 2 (й + vocale);
 *  ь ъ nessun suono (si attaccano alla lettera prima). Se i conti tornano, abbinamento esatto; se no, proporzionale. */
export function mapRu(word, phonemes) {
	const units = [];
	const chars = [...word];
	chars.forEach((ch, k) => {
		const lc = ch.toLowerCase();
		const prev = (chars[k - 1] || '').toLowerCase();
		if ((lc === 'ь' || lc === 'ъ') && units.length) {
			units[units.length - 1].letters += ch;
			return;
		}
		if (!/\p{L}/u.test(ch)) {
			if (units.length) units[units.length - 1].letters += ch;
			return;
		}
		const iot = RU_IOT.includes(lc) && (k === 0 || RU_VOWEL.includes(prev) || prev === 'ь' || prev === 'ъ');
		units.push({ letters: ch, n: iot ? 2 : 1 });
	});
	return spread(units, phonemes);
}

/** Inglese (e lingue non fonetiche): i suoni si spalmano sulle lettere in proporzione. Si tiene anche il simbolo IPA. */
export function mapEven(word, phonemes) {
	const units = [...word].map((ch) => ({ letters: ch, n: 1 }));
	return spread(units, phonemes, true);
}

function spread(units, phonemes, keepIpa = false) {
	if (!units.length) return [];
	if (!phonemes.length) return units.map((u) => ({ letters: u.letters, score: null }));
	const need = units.reduce((a, u) => a + u.n, 0);
	const res = [];
	if (need === phonemes.length) {
		let j = 0;
		for (const u of units) {
			const ps = phonemes.slice(j, j + u.n);
			j += u.n;
			res.push(unit(u.letters, ps, keepIpa));
		}
		return res;
	}
	// conti diversi: ogni lettera prende i suoni che cadono nella sua porzione di parola
	const total = need;
	let acc = 0;
	for (const u of units) {
		const a = Math.floor((acc / total) * phonemes.length);
		acc += u.n;
		const b = Math.max(a + 1, Math.floor((acc / total) * phonemes.length));
		res.push(unit(u.letters, phonemes.slice(a, Math.min(b, phonemes.length)), keepIpa));
	}
	return res;
}

function unit(letters, ps, keepIpa) {
	const o = { letters, score: ps.length ? Math.round(ps.reduce((a, p) => a + p.s, 0) / ps.length) : null };
	if (keepIpa && ps.some((p) => p.p)) o.ipa = ps.map((p) => p.p).join('');
	return o;
}

const json = (o, status = 200) =>
	new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
