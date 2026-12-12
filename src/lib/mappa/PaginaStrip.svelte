<script lang="ts">
	/** «Su questa pagina» sotto ogni doppia pagina del libro: le parole (→ carta), un gioco, la regola, la tappa.
	 *  Chi arriva dal QR trova il passo dopo senza cercarlo. L'indirizzo stampato non cambia. */
	import type { PairId } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { TAPPE, tappaName, hasUnit, markSeen } from '#lib/mappa.svelte';
	import type { PW } from './pagewords';
	let { t, v, words, lang }: { t: PairId; v: number; words: PW[]; lang: string } = $props();
	const b = $derived(`/${t}`);
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	// le parole della pagina diventano «incontrate»: il ripasso del giorno parte da queste
	$effect(() => markSeen(t, words.map((w) => w.c)));
</script>

<section class="strip" aria-label={L('Su questa pagina', 'На этой странице', 'On this page')}>
	<h2>{L('Su questa pagina', 'На этой странице', 'On this page')}</h2>
	{#if words.length}
		<p class="chips">
			{#each words as w (w.c)}<a href={`${b}/parola/${w.c}`} {lang}>{w.label}</a>{/each}
		</p>
	{/if}
	<div class="two">
		<a class="tile" href={`${b}/giochi`}><strong>{L('Gioca', 'Играть', 'Play')}</strong><small>{L('con le parole del libro', 'со словами из книги', 'with the words of the book')}</small></a>
		{#if hasUnit(t, v)}
			<a class="tile" href={`${b}/percorso/${v}#lup`}><strong>{L('La regola', 'Правило', 'The rule')}</strong><small>{L('Lup spiega', 'Луп объясняет', 'Lup explains')}</small></a>
		{:else}
			<a class="tile" href={`${b}/carte/${v}`}><strong>{L('Le carte', 'Карточки', 'The cards')}</strong><small>{L('tutte le parole del libro', 'все слова книги', 'all the words of the book')}</small></a>
		{/if}
	</div>
	<a class="go" href={`${b}/mappa/${v}`}>
		<strong>{L('Sei alla tappa', 'Ты на этапе', 'You are at stop')} {v} · {tappaName(v)}</strong>
		<small>{L('Continua sulla mappa', 'Дальше по карте', 'Carry on along the map')} ▸</small>
	</a>
</section>

<style>
	.strip { background: #fff0d9; border: 3px dashed var(--ink); border-radius: 16px; padding: 0.7rem 0.9rem; margin: 1.2rem 0 0.4rem; }
	h2 { font-size: 1.1rem; margin: 0 0 0.4rem; }
	.chips { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0 0 0.6rem; }
	.chips a { border: 2px solid var(--ink); border-radius: 999px; background: white; padding: 0.15rem 0.7rem; font-weight: 700; color: var(--ink); text-decoration: none; }
	.two { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
	.tile, .go { display: block; background: white; border: 2px solid var(--ink); border-radius: 12px; padding: 0.5rem 0.7rem; text-decoration: none; color: var(--ink); }
	.go { margin-top: 0.5rem; background: #ffe2ad; }
	small { display: block; color: var(--muted); }
</style>
