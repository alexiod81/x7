<script lang="ts">
	import { account } from '#lib/account.svelte';
	let { data } = $props();
</script>

<svelte:head><title>X7 · Volume {data.volume}</title></svelte:head>

<p class="where">Volume {data.volume}</p>
<h1>{data.title ?? `Volume ${data.volume}`}</h1>
<p class="lead">Tocca una doppia pagina per leggerla e ascoltarla in russo.</p>

<ol class="spreads">
	{#each data.spreads as s (s.slug)}
		<li>
			<a href={`/r/${data.volume}/${s.slug}`}>
				<img src={`/img/doppie/${data.volume}/${s.slug}.webp`} alt="" loading="lazy" width="720" height="360" />
				<span class="pp">pp. {s.pages.join('–')}</span>
				<span class="ru" lang="ru">{s.refrain}</span>
				{#if s.refrainIt}<span class="it">{s.refrainIt}</span>{/if}
			</a>
		</li>
	{/each}
</ol>

<section class="more">
	{#if account.session}
		<a href={`/carte/${data.volume}`}>🃏 Carte parola</a>
		<a href="/ripasso">🔁 Ripasso</a>
		<a href="/giochi">🎲 Giochi</a>
	{:else}
		<p>Con un account gratuito hai anche le carte parola e il ripasso; con l’abbonamento i giochi.</p>
		<a class="btn" href="/profili" onclick={() => localStorage.setItem('x7.next', `/carte/${data.volume}`)}>Accedi</a>
	{/if}
</section>

<style>
	.where { color: #6b7280; font-size: 0.85rem; margin: 0; }
	h1 { font-size: 1.5rem; margin: 0.2rem 0; }
	.lead { color: #4b5563; }
	.spreads { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.spreads a {
		display: grid; grid-template-columns: 5.2rem 1fr; gap: 0 0.6rem; background: white; border-radius: 14px;
		padding: 0.6rem 0.8rem; text-decoration: none; color: inherit; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06);
	}
	.spreads img { grid-column: 1 / -1; width: 100%; height: auto; border-radius: 8px; margin-bottom: 0.5rem; }
	.pp { color: #6b7280; font-size: 0.85rem; grid-row: span 2; align-self: center; }
	.ru { font-weight: 700; font-size: 1.1rem; }
	.it { color: #6b7280; font-size: 0.85rem; }
	.more { text-align: center; margin: 1.4rem 0 2rem; display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: center; }
	.more a { background: white; border-radius: 999px; padding: 0.5rem 0.9rem; text-decoration: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.more .btn { background: #1f6f8b; color: white; }
	.more p { width: 100%; color: #4b5563; margin: 0; }
</style>
