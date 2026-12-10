<script lang="ts">
	import { categoriesEn, wordsEn, isFreeWordEn, volumesEn, BASE, SUBSCRIPTION_EN } from '#lib/en';
	import { account } from '#lib/account.svelte';
	const count = (id: string) => wordsEn.filter((w) => w.cat === id);
</script>

<svelte:head><title>Paroloop · English · Carte parola</title></svelte:head>

<h1>Carte parola · inglese</h1>
<p class="hint">Tutte le {wordsEn.length} carte del percorso A0→A1 di inglese (inglese britannico), con immagine, pronuncia per italiani e parole collegate.
	{#if !account.profile?.subscribed}Le parole scritte nei libri pubblicati sono gratis con l’account, le altre si aprono con l’abbonamento (online da {SUBSCRIPTION_EN}).{/if}</p>

<h2>Per libro</h2>
<nav class="books">
	{#each volumesEn as v (v.volume)}
		<a href={`${BASE}/carte/${v.volume}`}><b>{v.volume}</b> <span lang="en-GB">{v.title_en}</span> <small>{v.title_it}</small></a>
	{/each}
</nav>

<h2>Per gruppo</h2>
<div class="cats">
	{#each categoriesEn as c (c.id)}
		{@const ws = count(c.id)}
		{#if ws.length}
			<a href={`${BASE}/parole/${c.id}`} class="cat">
				<span class="emoji">{c.emoji}</span>
				<span class="name">{c.name}</span>
				<span class="n">{ws.length} carte{#if !account.profile?.subscribed && ws.some(isFreeWordEn)}{' · '}{ws.filter(isFreeWordEn).length} gratis{/if}</span>
			</a>
		{/if}
	{/each}
</div>

<p class="credits">Immagini delle parole in più: <a href="https://openmoji.org" rel="noopener">OpenMoji</a>, licenza <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">CC BY-SA 4.0</a>.</p>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.1rem; margin: 1.2rem 0 0.5rem; }
	.hint, .credits { color: #6b7280; font-size: 0.9rem; }
	.credits { margin-top: 2rem; font-size: 0.75rem; }
	.books { display: flex; flex-direction: column; gap: 0.4rem; }
	.books small { color: #6b7280; }
	.books a, .cat { background: white; border-radius: 14px; padding: 0.7rem 0.9rem; text-decoration: none; color: inherit; box-shadow: 0 1px 3px rgb(0 0 0 / 0.1); }
	.cats { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.6rem; }
	.cat { display: flex; flex-direction: column; gap: 0.2rem; }
	.emoji { font-size: 1.8rem; }
	.name { font-weight: 700; }
	.n { color: #6b7280; font-size: 0.8rem; }
</style>
