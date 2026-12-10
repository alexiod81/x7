import { supabase } from '#lib/supabase';
import { account } from '#lib/account.svelte';

/** Ripasso a scatole (Leitner): scatola 1–5, intervallo in giorni per scatola. */
export const INTERVALS = [0, 1, 2, 4, 7, 14];
export type ItemState = { item: string; box: number; due: string; seen: number; correct: number };

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const localKey = () => `x7.review.${account.activeId ?? 'ospite'}`;

export const review = $state<{ states: Record<string, ItemState>; loadedFor: string | null }>({
	states: {},
	loadedFor: null
});

export async function loadStates() {
	const who = account.activeId ?? 'ospite';
	if (review.loadedFor === who) return;
	let list: ItemState[] = [];
	if (supabase && account.activeId) {
		const { data } = await supabase.from('item_state').select('item, box, due, seen, correct').eq('learner', account.activeId);
		list = (data as ItemState[]) ?? [];
	} else {
		list = JSON.parse(localStorage.getItem(localKey()) ?? '[]');
	}
	review.states = Object.fromEntries(list.map((s) => [s.item, s]));
	review.loadedFor = who;
}

export function isDue(item: string) {
	const s = review.states[item];
	return !s || s.due <= today();
}

export async function answer(item: string, ok: boolean) {
	const prev = review.states[item] ?? { item, box: 1, due: today(), seen: 0, correct: 0 };
	const box = ok ? Math.min(prev.box + 1, 5) : 1;
	const next: ItemState = {
		item,
		box,
		due: ok ? addDays(INTERVALS[box]) : today(),
		seen: prev.seen + 1,
		correct: prev.correct + (ok ? 1 : 0)
	};
	review.states[item] = next;
	if (supabase && account.activeId) {
		await supabase.from('item_state').upsert({ learner: account.activeId, ...next });
	} else {
		localStorage.setItem(localKey(), JSON.stringify(Object.values(review.states)));
	}
}

/** Toglie accenti e maiuscole per confrontare parole russe scritte dall'utente. */
export function plain(s: string) {
	return s.normalize('NFC').replace(/\u0301/g, '').replace(/[ёЁ]/g, 'е').replace(/[!?.,…«»—-]/g, '').trim().toLowerCase();
}

export function shuffle<T>(a: T[]): T[] {
	const b = [...a];
	for (let i = b.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[b[i], b[j]] = [b[j], b[i]];
	}
	return b;
}
