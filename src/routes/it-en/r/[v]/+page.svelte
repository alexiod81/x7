<script lang="ts">
	import { account } from '#lib/account.svelte';
	import { BASE } from '#lib/en';
	let { data } = $props();
	import GamePanel from '../../../../lib/GamePanel.svelte';
</script>

<svelte:head><title>Paroloop · English · Volume {data.volume}</title></svelte:head>

<p class="where">Italiano → Inglese · Volume {data.volume}</p>
<h1 lang="en-GB">{data.title}</h1>
<p class="sub">{#if data.titleTr}<i>{data.titleTr}</i> · {/if}{data.titleIt}</p>
<p class="lead">Tocca una doppia pagina per leggerla in inglese, con pronuncia e traduzione.</p>

<ol class="spreads">
	{#each data.spreads as s (s.slug)}
		<li>
			<a href={`${BASE}/r/${data.volume}/${s.slug}`}>
				<img src={`/img/doppie/en/${data.volume}/${s.slug}.webp`} alt="" loading="lazy" width="720" height="360" />
				<span class="pp">pp. {s.pages.join('–')}</span>
				<span class="en" lang="en-GB">{s.refrain}</span>
				{#if s.refrainIt}<span class="it">{s.refrainIt}</span>{/if}
			</a>
		</li>
	{/each}
</ol>

<section class="more">
	{#if account.session}
<div class="panels">
		<GamePanel href={`${BASE}/carte/${data.volume}`} explore="carte" title="Carte parola" desc="Le parole di questo libro, con disegno e voce: girale e ascoltale." go="Apri le carte" />
		<GamePanel href={`${BASE}/parole`} explore="carte" title="Tutte le carte" desc="Tutte le parole del corso, divise per argomento." go="Sfoglia" />
	</div>
	{:else}
		<p>Con un account hai anche le carte parola con immagini e parole collegate.</p>
		<a class="btn" href="/profili" onclick={() => localStorage.setItem('x7.next', `${BASE}/carte/${data.volume}`)}>Accedi</a>
	{/if}
</section>

<style>
	.panels { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.8rem; margin: 0.8rem 0; }
	.where { color: #6b7280; font-size: 0.85rem; margin: 0; }
	h1 { font-size: 1.5rem; margin: 0.2rem 0 0; }
	.sub { color: #6b7280; margin: 0.1rem 0 0; font-size: 0.9rem; }
	.sub i { color: #92400e; }
	.lead { color: #4b5563; }
	.spreads { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.spreads a {
		display: grid; grid-template-columns: 5.2rem 1fr; gap: 0 0.6rem; background: white; border-radius: 14px;
		padding: 0.6rem 0.8rem; text-decoration: none; color: inherit; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06);
	}
	.spreads img { grid-column: 1 / -1; width: 100%; height: auto; border-radius: 8px; margin-bottom: 0.5rem; }
	.pp { color: #6b7280; font-size: 0.85rem; grid-row: span 2; align-self: center; }
	.en { font-weight: 700; font-size: 1.1rem; }
	.it { color: #6b7280; font-size: 0.85rem; }
	.more { text-align: center; margin: 1.4rem 0 2rem; display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: center; }
	.more a { background: white; border-radius: 999px; padding: 0.5rem 0.9rem; text-decoration: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.more p { width: 100%; color: #4b5563; margin: 0; }
</style>
