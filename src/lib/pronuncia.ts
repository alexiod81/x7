/** Controllo della pronuncia: registra pochi secondi dal microfono, li converte in WAV 16 kHz mono
 *  e li manda al Worker (/api/pronuncia), che risponde sempre nel formato Paroloop v1 qualunque sia il fornitore.
 *  La voce non viene salvata da nessuna parte. Si usa solo dopo il consenso di un adulto (vedi consenso*). */
import { account } from '#lib/account.svelte';

export type Sound = { letters: string; score: number | null; ipa?: string };
export type WordScore = { text: string; score: number; error: string; sounds: Sound[] };
export type Result = {
	v: 1; provider: string; lang: string; text: string; heard: string;
	score: number; accuracy: number; fluency: number; completeness: number;
	words: WordScore[]; silence?: boolean;
};
export type Pair = 'ru-it' | 'en-it';

/* ---------- consenso (per dispositivo) ---------- */
const CONSENT_KEY = 'x7.voce.consenso';
export const hasConsent = () => typeof localStorage !== 'undefined' && !!localStorage.getItem(CONSENT_KEY);
export const giveConsent = () => localStorage.setItem(CONSENT_KEY, new Date().toISOString());
export const revokeConsent = () => localStorage.removeItem(CONSENT_KEY);

/* ---------- registrazione ---------- */
export const canRecord = () =>
	typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

export type Recording = { stop: () => Promise<Blob> };

/** Avvia il microfono. stop() restituisce il WAV pronto da mandare. Si ferma da solo dopo maxMs. */
export async function record(maxMs = 4000, onAutoStop?: () => void): Promise<Recording> {
	const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
	const rec = new MediaRecorder(stream);
	const chunks: Blob[] = [];
	rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
	const ended = new Promise<Blob>((res) => {
		rec.onstop = () => {
			stream.getTracks().forEach((t) => t.stop());
			res(new Blob(chunks, { type: rec.mimeType }));
		};
	});
	rec.start();
	const timer = setTimeout(() => {
		if (rec.state === 'recording') {
			rec.stop();
			onAutoStop?.();
		}
	}, maxMs);
	return {
		async stop() {
			clearTimeout(timer);
			if (rec.state === 'recording') rec.stop();
			return toWav16k(await ended);
		}
	};
}

/** Qualunque formato del browser (webm/opus, mp4...) → WAV PCM 16 kHz mono 16 bit (quello che vuole il fornitore). */
async function toWav16k(blob: Blob): Promise<Blob> {
	const ctx = new AudioContext();
	const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
	void ctx.close();
	const rate = 16000;
	const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * rate)), rate);
	const src = off.createBufferSource();
	src.buffer = decoded;
	src.connect(off.destination);
	src.start();
	const pcm = (await off.startRendering()).getChannelData(0);
	const buf = new ArrayBuffer(44 + pcm.length * 2);
	const v = new DataView(buf);
	const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
	str(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); str(8, 'WAVE');
	str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
	v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
	str(36, 'data'); v.setUint32(40, pcm.length * 2, true);
	for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
	return new Blob([buf], { type: 'audio/wav' });
}

/* ---------- invio ---------- */
export class PronunciaError extends Error {
	constructor(public code: 'login' | 'abbonamento' | 'non-attivo' | 'occupato' | 'rete', msg: string) {
		super(msg);
	}
}

/** Testo da dire: senza accenti grafici, senza parentesi, una sola variante (come fa il Worker). */
export function target(t: string): string {
	return t.normalize('NFD').replace(/́/g, '').normalize('NFC').replace(/\(.*?\)/g, ' ').split(/\s*[/;]\s*/)[0].replace(/\s+/g, ' ').trim();
}

export async function assess(text: string, pair: Pair, wav: Blob): Promise<Result> {
	const token = account.session?.access_token;
	if (!token) throw new PronunciaError('login', 'Accedi per usare la pronuncia.');
	let r: Response;
	try {
		r = await fetch(`/api/pronuncia?pair=${pair}&text=${encodeURIComponent(target(text))}`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'audio/wav' },
			body: wav
		});
	} catch {
		throw new PronunciaError('rete', 'Connessione assente, riprova.');
	}
	if (r.status === 403) throw new PronunciaError('abbonamento', 'Il controllo della pronuncia è compreso nell’abbonamento.');
	if (r.status === 503) throw new PronunciaError('non-attivo', 'Il controllo della pronuncia non è ancora attivo.');
	if (r.status === 429) throw new PronunciaError('occupato', 'Troppe prove insieme: riprova tra qualche secondo.');
	if (!r.ok) throw new PronunciaError('rete', 'Non sono riuscito a sentire bene, riprova.');
	return r.json();
}

/* ---------- giudizio ---------- */
export const level = (s: number | null) => (s == null ? 'na' : s >= 80 ? 'ok' : s >= 60 ? 'quasi' : 'no');
export function verdict(r: Result): { emoji: string; text: string } {
	if (r.silence || !r.heard) return { emoji: '🙉', text: 'Non ti ho sentito. Avvicinati al telefono e riprova.' };
	if (r.score >= 85) return { emoji: '🌟', text: 'Perfetto!' };
	if (r.score >= 70) return { emoji: '👍', text: 'Bravo, quasi perfetto!' };
	if (r.score >= 50) return { emoji: '🙂', text: 'Ci sei quasi: ascolta e riprova.' };
	return { emoji: '🔁', text: 'Ascolta bene il modello e riprova.' };
}
