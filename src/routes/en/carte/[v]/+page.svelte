<script lang="ts">
	import { volumesEn, BASE, PUBLISHED_EN, LAUNCH_EN, SUBSCRIPTION_EN } from '#lib/en';
	import WordCardEn from '../../../../lib/WordCardEn.svelte';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import { account } from '#lib/account.svelte';
	let { data } = $props();
</script>

<svelte:head><title>Paroloop · English · Carte parola · volume {data.volume}</title></svelte:head>

<h1>Carte parola · inglese</h1>
<LoginGate what="le carte parola">
	<nav class="vols">
		{#each volumesEn as v (v.volume)}
			<a href={`${BASE}/carte/${v.volume}`} class:active={v.volume === data.volume}>{v.volume}</a>
		{/each}
	</nav>
	<p class="hint">Volume {data.volume} · <span lang="en-GB">{data.title}</span>. Tocca una carta per girarla, 🔗 per le parole collegate.
		{#if !account.profile?.subscribed}
			{#if PUBLISHED_EN.includes(data.volume)}Le parole del libro sono gratis con l’account; le altre si aprono con l’abbonamento.{:else}I libri in inglese e l’abbonamento arrivano a {LAUNCH_EN}: da allora le parole del libro saranno gratis con l’account, le altre con l’abbonamento.{/if}
		{/if}
	</p>

	<h2>📖 Nel libro ({data.book.length})</h2>
	<div class="grid">{#each data.book as w (w.concept)}<WordCardEn {w} />{/each}</div>

	<h2>➕ Parole in più del tema ({data.more.length})</h2>
	<div class="grid">{#each data.more as w (w.concept)}<WordCardEn {w} />{/each}</div>

	{#if data.cons.length}
		<h2>🧩 Come si costruisce la frase</h2>
		<div class="grid">{#each data.cons as w (w.concept)}<WordCardEn {w} />{/each}</div>
	{/if}
	<p class="hint"><a href={`${BASE}/parole`}>Tutte le carte per gruppo (animali, cibo, casa…)</a> · <a href={`${BASE}/r/${data.volume}`}>Torna al libro</a></p>
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.05rem; margin: 1.2rem 0 0.5rem; }
	.vols { display: flex; gap: 0.4rem; flex-wrap: wrap; }
	.vols a {
		width: 2.3rem; height: 2.3rem; border-radius: 50%; display: grid; place-items: center; background: white;
		text-decoration: none; font-weight: 700; box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);
	}
	.vols a.active { background: #1f6fb2; color: white; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.7rem; }
</style>
