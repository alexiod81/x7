/** «Chiedi a Lup»: la chat scritta sul corso. Parla solo con il Worker (/api/lup), che ha la chiave e i limiti.
 *  La conversazione resta nel browser (sessionStorage) e al Worker vanno solo gli ultimi messaggi. */
import { account } from '#lib/account.svelte';

export type Pair = 'ru-it' | 'en-it';
export type Msg = { role: 'user' | 'assistant'; content: string };
export const MAX_INPUT = 500;
const SEND_LAST = 6;

const key = (pair: Pair) => `x7.lup.${pair}`;
export function loadChat(pair: Pair): Msg[] {
	try {
		return JSON.parse(sessionStorage.getItem(key(pair)) || '[]');
	} catch {
		return [];
	}
}
export function saveChat(pair: Pair, msgs: Msg[]) {
	sessionStorage.setItem(key(pair), JSON.stringify(msgs.slice(-40)));
}
export const clearChat = (pair: Pair) => sessionStorage.removeItem(key(pair));

export type Answer = { ok: true; reply: string; left: number | null } | { ok: false; message: string; left: number | null };

export async function ask(pair: Pair, history: Msg[], where?: string): Promise<Answer> {
	const token = account.session?.access_token;
	if (!token) return { ok: false, message: 'Accedi per parlare con Lup.', left: null };
	let r: Response;
	try {
		r = await fetch(`/api/lup?pair=${pair}`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({ messages: history.slice(-SEND_LAST), where })
		});
	} catch {
		return { ok: false, message: 'Niente connessione: riprova tra poco.', left: null };
	}
	const data = await r.json().catch(() => ({}));
	const left = typeof data.left === 'number' ? data.left : null;
	if (r.ok && typeof data.reply === 'string') return { ok: true, reply: data.reply, left };
	if (r.status === 403) return { ok: false, message: 'Lup risponde agli abbonati del corso.', left };
	return { ok: false, message: data.message || 'Lup è occupato, riprova tra poco.', left };
}

/** Testo della risposta → HTML sicuro: solo **grassetto** e righe «- » come elenco. */
export function render(text: string): string {
	const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const lines = esc.split('\n');
	let html = '';
	let inList = false;
	for (const raw of lines) {
		const line = raw.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
		const li = line.match(/^\s*[-•]\s+(.*)$/);
		if (li) {
			if (!inList) html += '<ul>';
			inList = true;
			html += `<li>${li[1]}</li>`;
			continue;
		}
		if (inList) html += '</ul>';
		inList = false;
		if (line.trim()) html += `<p>${line}</p>`;
	}
	if (inList) html += '</ul>';
	return html;
}
