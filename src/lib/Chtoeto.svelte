<script lang="ts" module>
	/** say = la frase da dire («Это кошка», «It's a cat»), sayTr = la sua pronuncia all'italiana */
	export type Item = { concept: string; word: string; tr: string | null; it: string; img: string; say: string; sayTr: string | null };
</script>

<script lang="ts">
	// «Что это?» / «What is it?»: si vede solo il disegno, si dice la parola, il portale dà il voto,
	// poi mostra la parola giusta, fa ascoltare il modello e si può riprovare.
	import Pronuncia from './Pronuncia.svelte';
	import { shuffle } from '#lib/review.svelte';
	import type { Pair, Result } from '#lib/pronuncia';

	let { items, pair, play, ask, hint }: { items: Item[]; pair: Pair; play?: (c: string) => void; ask: string; hint: string } = $props();

	const ROUND = 10;
	let deck = $state<Item[]>([]);
	let i = $state(0);
	let shown = $state(false); // parola rivelata
	let best = $state<Record<string, number>>({});
	const cur = $derived(deck[i]);
	const lang = $derived(pair === 'en-it' ? 'en-GB' : 'ru');
	const done = $derived(deck.length > 0 && i >= deck.length);
	const good = $derived(Object.values(best).filter((s) => s >= 70).length);

	function newRound() {
		deck = shuffle([...items]).slice(0, ROUND);
		i = 0;
		shown = false;
		best = {};
	}
	$effect(() => {
		if (items.length && !deck.length) newRound();
	});
	function result(r: Result) {
		shown = true;
		best[cur.concept] = Math.max(best[cur.concept] ?? 0, r.score);
	}
	function next() {
		i++;
		shown = false;
	}
</script>

{#if !items.length}
	<p>Carico le carte…</p>
{:else if done}
	<section class="end">
		<p class="big">🎉</p>
		<p>{good} parole su {deck.length} dette bene!</p>
		<button type="button" class="primary" onclick={newRound}>Altre {ROUND} carte</button>
	</section>
{:else if cur}
	<p class="bar"><span>{i + 1} / {deck.length}</span><span>⭐ {good}</span></p>
	<section class="card">
		<h2 {lang}>{ask}</h2>
		<img src={cur.img} alt="" />
		{#if shown}
			<p class="word" {lang}>{cur.say}.</p>
			{#if cur.sayTr}<p class="tr">{cur.sayTr}</p>{/if}
			<p class="it">{cur.it}</p>
		{:else}
			<p class="hintline" {lang}>{hint}</p>
			<button type="button" class="hint" onclick={() => (shown = true)}>Non lo so: fammi vedere la parola</button>
		{/if}
	</section>
	<Pronuncia text={cur.say} {pair} item={cur.concept} reveal={shown} label="🎤 Dillo ad alta voce" onresult={result} onplay={play ? () => play(cur.concept) : undefined} />
	<p class="nav"><button type="button" class="primary" onclick={next}>{shown ? 'Avanti →' : 'Salta →'}</button></p>
{/if}

<style>
	.bar { display: flex; justify-content: space-between; color: #6b7280; }
	.card { background: white; border-radius: 22px; padding: 1rem; text-align: center; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); }
	.card h2 { margin: 0; font-size: 1.5rem; }
	.card img { width: 180px; height: 180px; object-fit: contain; }
	.word { font-size: 2rem; font-weight: 800; margin: 0.2rem 0 0; }
	.tr { color: #92400e; font-style: italic; margin: 0.1rem 0; }
	.it { color: #1F6FB2; margin: 0.2rem 0; }
	.hintline { color: #6b7280; font-size: 1.1rem; margin: 0.2rem 0; }
	.hint { background: none; border: none; color: #6b7280; text-decoration: underline; cursor: pointer; font: inherit; font-size: 0.85rem; }
	.nav { text-align: right; margin-top: 0.8rem; }
	.end { text-align: center; margin-top: 2rem; }
	.big { font-size: 2.5rem; margin: 0; }
</style>
