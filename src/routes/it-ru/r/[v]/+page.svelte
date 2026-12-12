<script lang="ts">
	import { account } from '#lib/account.svelte';
	let { data } = $props();
	import GamePanel from '../../../../lib/GamePanel.svelte';
</script>

<svelte:head><title>Paroloop · Volume {data.volume}</title></svelte:head>

<p class="where">Volume {data.volume}</p>
<h1>{data.title ?? `Volume ${data.volume}`}</h1>
<p class="lead">Tocca una doppia pagina per leggerla e ascoltarla in russo.</p>

<ol class="spreads">
	{#each data.spreads as s (s.slug)}
		<li>
			<a href={`/it-ru/r/${data.volume}/${s.slug}`}>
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
<div class="panels">
		<GamePanel href={`/it-ru/carte/${data.volume}`} explore="carte" title="Carte parola" desc="Le parole di questo libro, con disegno e voce: girale e ascoltale." go="Apri le carte" />
		<GamePanel href="/it-ru/ripasso" explore="ripasso" title="Ripasso" desc="5 minuti al giorno: il portale ti ripropone le parole che stai per dimenticare." go="Ripassa" />
		<GamePanel href="/it-ru/giochi" explore="giochi" title="Giochi" desc="Lente magica, lettera scappata, ponte delle frasi e altri: giochi con le parole del libro." go="Gioca" />
	</div>
	{:else}
		<p>Con un account gratuito hai anche le carte parola e il ripasso; con l’abbonamento i giochi.</p>
		<a class="btn" href="/profili" onclick={() => localStorage.setItem('x7.next', `/it-ru/carte/${data.volume}`)}>Accedi</a>
	{/if}
</section>

<style>
	.panels { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.8rem; margin: 0.8rem 0; }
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
	.more p { width: 100%; color: #4b5563; margin: 0; }
</style>
