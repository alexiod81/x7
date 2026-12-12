<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	/** «L'orecchio fino»: senti una parola e tocca la carta giusta tra tre (solo disegni: si gioca con l'orecchio).
	 *  Dopo la risposta compaiono parola, lettura e traduzione. 10 parole. */
	import { onMount } from 'svelte';
	import { logEvent } from '#lib/account.svelte';
	import { shuffle } from '#lib/review.svelte';
	import GameIcon from './GameIcon.svelte';
	import type { CopyItem } from './CopyWord.svelte';

	let { words, lang, play, onexit }: { words: () => CopyItem[]; lang: string; play: (c: string) => void; onexit?: () => void } = $props();
	const N = 10;
	type R = { w: CopyItem; opts: CopyItem[] };
	let rounds = $state<R[]>([]);
	let i = $state(0);
	let score = $state(0);
	let picked = $state<string | null>(null);
	const r = $derived(rounds[i]);

	function start() {
		const pool = words().filter((w) => w.img);
		// un disegno per parola: niente due carte con la stessa immagine
		rounds = shuffle(pool).slice(0, N).map((w) => ({
			w,
			opts: shuffle([w, ...shuffle(pool.filter((x) => x.img !== w.img)).slice(0, 2)])
		}));
		i = score = 0;
		picked = null;
		if (rounds[0]) play(rounds[0].w.concept);
	}
	function choose(o: CopyItem) {
		if (picked !== null || !r) return;
		picked = o.concept;
		const ok = o.concept === r.w.concept;
		if (ok) score++;
		void logEvent('game_answer', r.w.item, { level: 'orecchio', ok });
	}
	function next() {
		i++;
		picked = null;
		if (rounds[i]) play(rounds[i].w.concept);
	}
	onMount(start);
</script>

{#if !r}
	<section class="end">
		<GameIcon name="orecchio" size={80} />
		<p class="big">⭐ {score} / {rounds.length}</p>
		<button class="primary" onclick={start}>{t('g.again')}</button>
		{#if onexit}<p><button class="link" onclick={onexit}>{t('g.other')}</button></p>{/if}
	</section>
{:else}
	<p class="bar"><span>{i + 1} / {rounds.length}</span><span>⭐ {score}</span></p>
	<section class="q">
		<button type="button" class="hear" onclick={() => play(r.w.concept)}>{t('g.listen_again')}</button>
		<p class="muted">{t('g.which_card')}</p>
	</section>
	<div class="cards">
		{#each r.opts as o (o.concept)}
			<button
				type="button"
				class="card"
				class:right={picked !== null && o.concept === r.w.concept}
				class:wrong={picked === o.concept && o.concept !== r.w.concept}
				onclick={() => (picked === null ? choose(o) : play(o.concept))}
			>
				<img src={o.img} alt="" />
				{#if picked !== null}
					<span class="w" {lang}>{o.t}</span>
					{#if o.tr}<span class="tr">{o.tr}</span>{/if}
					<span class="it">{o.it}</span>
				{/if}
			</button>
		{/each}
	</div>
	{#if picked !== null}
		<p class="muted center">{t('g.tap_card')}</p>
		<button class="primary next" onclick={next}>{t('g.next')}</button>
	{/if}
{/if}

<style>
	.bar { display: flex; justify-content: space-between; color: #6b7280; margin: 0.3rem 0; }
	.q { text-align: center; margin: 0.6rem 0 0.9rem; }
	.hear { border: none; background: #1F6FB2; color: white; border-radius: 999px; padding: 0.8rem 1.6rem; font: inherit; font-size: 1.15rem; font-weight: 700; cursor: pointer; }
	.muted { color: #6b7280; margin: 0.5rem 0 0; }
	.center { text-align: center; }
	.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.6rem; }
	.card { display: flex; flex-direction: column; align-items: center; gap: 0.15rem; background: white; border: 3px solid #e5e7eb; border-radius: 18px; padding: 0.6rem 0.3rem; cursor: pointer; font: inherit; min-height: 8rem; }
	.card img { width: 84px; height: 84px; object-fit: contain; }
	.w { font-weight: 800; font-size: 1.05rem; }
	.tr { color: #b45309; font-style: italic; font-size: 0.85rem; }
	.it { color: #6b7280; font-size: 0.8rem; text-align: center; }
	.right { border-color: #3e8e6e; background: #e7f6ef; }
	.wrong { border-color: #e07b24; background: #fdeee2; }
	.next { margin-top: 1rem; width: 100%; }
	.end { text-align: center; margin-top: 1rem; }
	.big { font-size: 2rem; margin: 0.3rem; }
	.link { background: none; border: none; color: #1F6FB2; font: inherit; cursor: pointer; padding: 0; }
</style>
