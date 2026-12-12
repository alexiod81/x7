<script lang="ts">
	import Speed from '../../../lib/Speed.svelte';
	import { categories, words, isFreeWord, publishedVolumes } from '#lib/content';
	import { account, hasCourse } from '#lib/account.svelte';
	import { subFrom, shopReady } from '#lib/abbonamento';
	const count = (id: string) => words.filter((w) => w.cat === id);
</script>

<svelte:head><title>Paroloop · Carte parola</title></svelte:head>

<h1>Carte parola</h1>
<p class="speedrow"><Speed /></p>
<p class="hint">Tutte le {words.length} parole del percorso A0→A1, con immagine e voce.
	{#if !hasCourse('ru')}Le parole scritte nei libri sono gratis con l’account, le altre si aprono con l’abbonamento{#if !shopReady('ru')} (disponibile da {subFrom('ru')}){/if}.{/if}</p>

<h2>Per libro</h2>
<nav class="books">
	{#each publishedVolumes as v (v.volume)}
		<a href={`/it-ru/carte/${v.volume}`}><b>{v.volume}</b> {v.title_it}</a>
	{/each}
</nav>

<h2>Per gruppo</h2>
<div class="cats">
	{#each categories as c (c.id)}
		{@const ws = count(c.id)}
		<a href={`/it-ru/parole/${c.id}`} class="cat">
			<span class="emoji">{c.emoji}</span>
			<span class="name">{c.name}</span>
			<span class="n">{ws.length} parole{#if !hasCourse('ru') && ws.some(isFreeWord)}{' · '}{ws.filter(isFreeWord).length} gratis{/if}</span>
		</a>
	{/each}
</div>

<p class="credits">Immagini delle parole in più: <a href="https://openmoji.org" rel="noopener">OpenMoji</a>, licenza <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">CC BY-SA 4.0</a>.</p>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.1rem; margin: 1.2rem 0 0.5rem; }
	.hint, .credits { color: #6b7280; font-size: 0.9rem; }
	.credits { margin-top: 2rem; font-size: 0.75rem; }
	.books { display: flex; flex-direction: column; gap: 0.4rem; }
	.books a, .cat { background: white; border-radius: 14px; padding: 0.7rem 0.9rem; text-decoration: none; color: inherit; box-shadow: 0 1px 3px rgb(0 0 0 / 0.1); }
	.cats { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.6rem; }
	.cat { display: flex; flex-direction: column; gap: 0.2rem; }
	.emoji { font-size: 1.8rem; }
	.name { font-weight: 700; }
	.n { color: #6b7280; font-size: 0.8rem; }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
