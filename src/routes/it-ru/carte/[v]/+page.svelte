<script lang="ts">
	import Speed from '../../../../lib/Speed.svelte';
	import { publishedVolumes as volumes } from '#lib/content';
	import WordCard from '../../../../lib/WordCard.svelte';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	let { data } = $props();
</script>

<svelte:head><title>Paroloop · Carte parola · volume {data.volume}</title></svelte:head>

<h1>Carte parola</h1>
<p class="speedrow"><Speed /></p>
<LoginGate what="le carte parola">
<nav class="vols">
	{#each volumes as v (v.volume)}
		<a href={`/it-ru/carte/${v.volume}`} class:active={v.volume === data.volume}>{v.volume}</a>
	{/each}
</nav>
<p class="hint">Volume {data.volume} · {data.title} · {data.words.length} parole: prima quelle del libro, poi quelle in più del tema. Tocca una carta per girarla.</p>

<div class="grid">
	{#each data.words as w (w.concept)}<WordCard {w} />{/each}
</div>
<p class="hint"><a href="/it-ru/parole">Tutte le carte per gruppo (animali, cibo, casa…)</a></p>
</LoginGate>

<style>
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
		background: #1F6FB2;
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
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
