<script lang="ts">
	import { publishedVolumes as volumes, playWord, wordAudioUrl, presenter, character, isFreeWord } from '#lib/content';
	import { account, logEvent } from '#lib/account.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
	let { data } = $props();
	let flipped = $state<Record<string, boolean>>({});
</script>

<svelte:head><title>X7 · Carte parola · volume {data.volume}</title></svelte:head>

<h1>Carte parola</h1>
<LoginGate what="le carte parola">
<nav class="vols">
	{#each volumes as v (v.volume)}
		<a href={`/carte/${v.volume}`} class:active={v.volume === data.volume}>{v.volume}</a>
	{/each}
</nav>
<p class="hint">Volume {data.volume} · {data.title} · {data.words.length} parole. Tocca una carta per girarla.</p>

<div class="grid">
	{#each data.words as w (w.concept)}
		{@const locked = !isFreeWord(w) && !account.profile?.subscribed}
		{#if locked}
			<div class="card locked" title="Questa parola non è nel libro: si apre con l’abbonamento">
				<span class="ru" lang="ru">🔒</span>
				<span class="tr">con l’abbonamento</span>
			</div>
		{:else}
		<button
			type="button"
			class="card"
			class:flipped={flipped[w.concept]}
			onclick={() => {
				flipped[w.concept] = !flipped[w.concept];
				if (flipped[w.concept]) void logEvent('card_flip', w.concept);
				else playWord(w.concept);
			}}
		>
			{#if flipped[w.concept]}
				<span class="it">{w.it}</span>
			{:else}
				<span class="ru" lang="ru">{w.ru}</span>
				{#if w.tr}<span class="tr">{w.tr}</span>{/if}
				{#if wordAudioUrl(w.concept)}<span class="voice" style={`color:${character(presenter(w.concept) ?? '').color}`}>🔊 {character(presenter(w.concept) ?? '').name}</span>{/if}
			{/if}
		</button>
		{/if}
	{/each}
</div>
</LoginGate>

<style>
	.voice { font-size: 0.75rem; }
	.locked { opacity: 0.55; cursor: default; }
	h1 {
		font-size: 1.5rem;
		margin: 0.5rem 0;
	}
	.vols {
		display: flex;
		gap: 0.4rem;
		flex-wrap: wrap;
	}
	.vols a {
		width: 2.3rem;
		height: 2.3rem;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: white;
		text-decoration: none;
		font-weight: 700;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);
	}
	.vols a.active {
		background: #1f6f8b;
		color: white;
	}
	.hint {
		color: #6b7280;
		font-size: 0.9rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 0.7rem;
	}
	.card {
		min-height: 120px;
		border: none;
		border-radius: 18px;
		background: white;
		box-shadow: 0 2px 6px rgb(0 0 0 / 0.08);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.3rem;
		padding: 0.8rem;
		font: inherit;
		cursor: pointer;
	}
	.card.flipped {
		background: #e0f2f7;
	}
	.ru {
		font-size: 1.35rem;
		font-weight: 700;
	}
	.tr {
		color: #92400e;
		font-style: italic;
	}
	.it {
		font-size: 1.15rem;
	}
</style>
