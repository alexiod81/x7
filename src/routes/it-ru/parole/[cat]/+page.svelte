<script lang="ts">
	import Speed from '../../../../lib/Speed.svelte';
	import { categories } from '#lib/content';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import WordCard from '../../../../lib/WordCard.svelte';
	let { data } = $props();
</script>

<svelte:head><title>Paroloop · {data.cat.name}</title></svelte:head>

<p class="crumb"><a href="/it-ru/parole">Carte parola</a> ›</p>
<h1>{data.cat.emoji} {data.cat.name}</h1>
<p class="speedrow"><Speed /></p>
<LoginGate what="le carte parola">
	<p class="hint">{data.words.length} parole. Tocca una carta per girarla, 🔗 per le parole collegate.</p>
	<div class="grid">
		{#each data.words as w (w.concept)}<WordCard {w} />{/each}
	</div>
	<nav class="other">
		{#each categories as c (c.id)}
			{#if c.id !== data.cat.id}<a href={`/it-ru/parole/${c.id}`}>{c.emoji} {c.name}</a>{/if}
		{/each}
	</nav>
</LoginGate>

<style>
	.crumb { margin: 0.3rem 0 0; font-size: 0.9rem; }
	h1 { font-size: 1.5rem; margin: 0.3rem 0; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.7rem; }
	.other { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 1.5rem; }
	.other a { background: white; border-radius: 999px; padding: 0.3rem 0.7rem; font-size: 0.85rem; text-decoration: none; box-shadow: 0 1px 2px rgb(0 0 0 / 0.1); }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
