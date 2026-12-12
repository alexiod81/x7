<script lang="ts">
	// Elenco di parole o frasi italiane per chi parla inglese: disegno (se c'è), italiano, pronuncia, inglese, nota, ascolto.
	import Ascolta from './Ascolta.svelte';
	import type { ItEntry } from './seo';
	let { list, cards = false }: { list: ItEntry[]; cards?: boolean } = $props();
</script>

{#if cards}
	<ul class="cards">
		{#each list as p (p.it)}
			<li>
				{#if p.img}<img src={p.img} alt={p.en} width="72" height="72" loading="lazy" />{/if}
				<b lang="it">{p.it}</b><span class="tr">{p.pron}</span><small>{p.en}</small>
				{#if p.note}<small><i>{p.note}</i></small>{/if}
				<Ascolta text={p.it} lang="it" />
			</li>
		{/each}
	</ul>
{:else}
	<ul class="frasi">
		{#each list as p (p.it)}
			<li>
				{#if p.img}<img src={p.img} alt="" width="48" height="48" loading="lazy" />{/if}
				<span class="t"><b lang="it">{p.it}</b><small><span class="tr">{p.pron}</span> · {p.en}{#if p.note} · <i>{p.note}</i>{/if}</small></span>
				<Ascolta text={p.it} lang="it" />
			</li>
		{/each}
	</ul>
{/if}

<style>
	.frasi li img { width: 48px; height: 48px; object-fit: contain; flex: none; }
	.frasi .t { flex: 1; display: flex; flex-direction: column; }
	.frasi b { font-size: 1.15rem; }
	.cards .tr { font-size: 0.85rem; }
</style>
