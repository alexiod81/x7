/** Minuti attivi (per il pannello /progressi): si conta solo quando la pagina è visibile e c'è stata
 *  un'azione (tocco, tasto, scorrimento) negli ultimi 90 secondi. Ogni 5 minuti, e quando si chiude
 *  o si nasconde la pagina, va un evento 'tempo' sul profilo attivo: result { s: secondi, t: coppia }. */
import { supabase } from '#lib/supabase';
import { account } from '#lib/account.svelte';
import { pairOfPath } from '#lib/pairs';

const TICK = 5, IDLE = 90, FLUSH = 300;
let acc = 0;
let pair: string | null = null;
let lastInput = 0;

function flush() {
	if (acc < 10 || !supabase || !account.activeId) { if (!account.activeId) acc = 0; return; }
	const s = acc;
	acc = 0;
	void supabase.from('event').insert({ learner: account.activeId, type: 'tempo', item: pair ?? 'portale', result: { s, t: pair } });
}

export function startTempo(): () => void {
	const poke = () => (lastInput = Date.now());
	const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
	for (const e of evs) addEventListener(e, poke, { passive: true });
	poke();
	const id = setInterval(() => {
		const p = pairOfPath(location.pathname)?.id ?? null;
		if (p !== pair) { flush(); pair = p; }
		if (document.visibilityState === 'visible' && Date.now() - lastInput < IDLE * 1000) acc += TICK;
		if (acc >= FLUSH) flush();
	}, TICK * 1000);
	const hide = () => { if (document.visibilityState === 'hidden') flush(); };
	document.addEventListener('visibilitychange', hide);
	addEventListener('pagehide', flush);
	return () => {
		clearInterval(id);
		for (const e of evs) removeEventListener(e, poke);
		document.removeEventListener('visibilitychange', hide);
		removeEventListener('pagehide', flush);
	};
}
