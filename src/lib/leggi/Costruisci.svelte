<script lang="ts">
	/** Costruisci la parola: disegno + audio, la parola si compone con le tessere (sillabe o lettere).
	 *  Si parte dalle parole più corte; ogni 3 parole giuste si passa a parole un po' più lunghe. */
	import { onMount } from 'svelte';
	import type { Kit, Item } from '#lib/leggi';
	import { logEvent } from '#lib/account.svelte';
	let { kit }: { kit: Kit } = $props();
	const all = kit.items();
	let mode = $state<'syl' | 'let'>('syl');
	let level = $state(0); // finestra nella lista ordinata per facilità
	let it = $state<Item>(all[0]);
	let got = $state(0);
	let tiles = $state<{ t: string; used: boolean; bad: boolean }[]>([]);
	let done = $state(false);
	let streak = 0;
	const parts = $derived(mode === 'syl' ? it.syl : [...it.plain]);
	const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
	function pickWord() {
		const n = all.length;
		const from = Math.min(level * 6, Math.max(0, n - 12));
		const win = all.slice(from, from + 12).filter((x) => x.concept !== it?.concept);
		return win[Math.floor(Math.random() * win.length)] ?? all[0];
	}
	function setup(next: Item) {
		it = next; got = 0; done = false;
		const ps = mode === 'syl' ? next.syl : [...next.plain];
		const pool = mode === 'syl' ? [...new Set(all.flatMap((x) => x.syl))] : [...new Set(all.flatMap((x) => [...x.plain]))];
		const extra = shuffle(pool.filter((p) => !ps.includes(p))).slice(0, mode === 'syl' ? 2 : 3);
		tiles = shuffle([...ps, ...extra]).map((t) => ({ t, used: false, bad: false }));
		setTimeout(() => kit.sayWord(next), 250);
	}
	function tap(i: number) {
		const tl = tiles[i];
		if (done || tl.used) return;
		if (tl.t === parts[got]) {
			tl.used = true; got++;
			if (mode === 'syl') kit.say(tl.t);
			if (got === parts.length) {
				done = true;
				setTimeout(() => kit.sayWord(it), 500);
				void logEvent('leggi_parola', it.concept, { mode });
				if (++streak % 3 === 0) level++;
				setTimeout(() => done && setup(pickWord()), 2800);
			}
		} else {
			tl.bad = false;
			requestAnimationFrame(() => (tl.bad = true));
		}
	}
	function setMode(m: 'syl' | 'let') { mode = m; setup(it); }
	onMount(() => setup(all[0]));
</script>

<div class="modes">
	<button type="button" class:on={mode === 'syl'} onclick={() => setMode('syl')}>{kit.ui.bySyl}</button>
	<button type="button" class:on={mode === 'let'} onclick={() => setMode('let')}>{kit.ui.byLet}</button>
</div>

<button type="button" class="pic" onclick={() => kit.sayWord(it)} aria-label={kit.ui.listen}>
	<img src={it.img} alt={it.mean} width="180" height="180" />
</button>
<p class="mean">{it.mean}</p>

{#if done}
	<p class="done">{it.word}</p>
{:else}
	<div class="slots">
		{#each parts as p, i (i)}<span class="slot" class:f={i < got}>{i < got ? p : ''}</span>{/each}
	</div>
{/if}

<div class="tiles">
	{#each tiles as tl, i (i)}
		<button type="button" class="tile" class:bad={tl.bad} disabled={tl.used || done} onclick={() => tap(i)}>{tl.t}</button>
	{/each}
</div>

<p class="ctl">
	<button type="button" class="btn" onclick={() => kit.sayWord(it)}>🔊 {kit.ui.listen}</button>
	<button type="button" class="btn" onclick={() => setup(pickWord())}>{kit.ui.skip} →</button>
</p>

<style>
	.modes { display: flex; gap: 0.4rem; justify-content: center; margin: 0.5rem 0; }
	.modes button { font: inherit; font-weight: 800; min-height: 40px; padding: 0.3rem 1rem; border-radius: 999px; border: 2px solid #1f6fb2; background: white; color: #1f6fb2; cursor: pointer; }
	.modes button.on { background: #1f6fb2; color: white; }
	.pic { display: block; margin: 0.4rem auto 0; border: 0; background: white; border-radius: 20px; padding: 0.4rem; cursor: pointer; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.pic img { display: block; width: 180px; height: 180px; object-fit: contain; }
	.mean { text-align: center; color: #6b7280; font-weight: 700; margin: 0.3rem 0; }
	.slots { display: flex; justify-content: center; gap: 0.3rem; flex-wrap: wrap; margin: 0.6rem 0; min-height: 3.6rem; }
	.slot { min-width: 2.6rem; height: 3.4rem; border-bottom: 4px solid #e5dccb; font: 800 2rem/3.2rem Nunito, system-ui, sans-serif; text-align: center; padding: 0 0.2rem; }
	.slot.f { border-color: #1f6fb2; }
	.done { text-align: center; font: 800 2.4rem Nunito, system-ui, sans-serif; color: #1f6fb2; margin: 0.6rem 0; min-height: 3.6rem; }
	.tiles { display: flex; justify-content: center; flex-wrap: wrap; gap: 0.5rem; }
	.tile { font: 800 1.7rem Nunito, system-ui, sans-serif; min-width: 3.4rem; height: 3.4rem; padding: 0 0.7rem; border-radius: 14px; border: 0; background: #ffb547; color: #2a2438; cursor: pointer; box-shadow: 0 4px 0 #d48a1c; }
	.tile:disabled { visibility: hidden; }
	.tile.bad { animation: sh 0.3s; }
	@keyframes sh { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
	.ctl { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; margin: 1rem 0 0; }
	.btn { font: inherit; font-weight: 800; min-height: 44px; padding: 0.3rem 1rem; border-radius: 999px; border: 2px solid #2a2438; background: white; cursor: pointer; }
	@media (prefers-reduced-motion: reduce) { .tile.bad { animation: none; } }
</style>
