<script lang="ts">
	import Speed from '../../../lib/Speed.svelte';
	import { getWord, isFreeWord, hasText, playWord, wordAudioUrl, character, REL_LABEL, type Rel } from '#lib/content';
	import { account } from '#lib/account.svelte';
	import { SUB_FROM, shopReady } from '#lib/abbonamento';
	import LoginGate from '../../../lib/LoginGate.svelte';
	import WordCard from '../../../lib/WordCard.svelte';
	let { data } = $props();
	const w = $derived(getWord(data.w.concept) ?? data.w);
	const locked = $derived(!isFreeWord(w) && !(account.profile?.subscribed && hasText(w)));
	const groups = $derived(
		(['ant', 'pair', 'sim', 'sound'] as Rel['t'][])
			.map((t) => ({ t, ws: (w.rel ?? []).filter((r) => r.t === t).map((r) => getWord(r.c)!).filter(Boolean) }))
			.filter((g) => g.ws.length)
	);
	const GENDER: Record<string, string> = { m: 'maschile', f: 'femminile', n: 'neutro', pl: 'plurale' };
</script>

<svelte:head><title>Paroloop · Carta parola</title></svelte:head>

<p class="crumb"><a href="/parole">Carte parola</a> › <a href={`/parole/${data.cat.id}`}>{data.cat.emoji} {data.cat.name}</a></p>
<p class="speedrow"><Speed /></p>
<LoginGate what="le carte parola">
	{#if locked}
		<section class="big locked">
			{#if w.img}<img src={w.img} alt="" />{/if}
			<p>🔒 Questa parola non è scritta nel libro: si apre con l’abbonamento{#if !shopReady()}, disponibile da {SUB_FROM}{/if}.</p>
		</section>
	{:else}
		<section class="big">
			{#if w.img}<img src={w.img} alt="" />{/if}
			<p class="ru" lang="ru">{w.ru}</p>
			{#if w.tr}<p class="tr">{w.tr}</p>{/if}
			<p class="it">{w.it}</p>
			{#if w.gender && GENDER[w.gender]}<p class="info">{GENDER[w.gender]}</p>{/if}
			{#if w.forms}<p class="info" lang="ru">{w.forms}{#if w.forms_tr}<br /><i>{w.forms_tr}</i>{/if}</p>{/if}
			{#if wordAudioUrl(w.concept)}
				<button type="button" class="primary" onclick={() => playWord(w.concept)}>🔊 Ascolta ({character(w.presenter).name})</button>
			{/if}
			{#if w.book_vol}<p class="info">📖 Nel libro {w.book_vol}</p>{/if}
		</section>
	{/if}

	{#each groups as g (g.t)}
		<h2>{g.t === 'ant' ? 'Contrari' : g.t === 'pair' ? 'In coppia' : g.t === 'sim' ? 'Parole collegate' : 'Suono simile'}</h2>
		<div class="grid">
			{#each g.ws as x (x.concept)}<WordCard w={x} small />{/each}
		</div>
	{/each}
	{#if !groups.length}<p class="hint">Nessuna parola collegata per ora.</p>{/if}
</LoginGate>

<style>
	.crumb { margin: 0.3rem 0 0.6rem; font-size: 0.9rem; }
	.big { background: white; border-radius: 22px; padding: 1.2rem; text-align: center; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); }
	.big img { width: 140px; height: 140px; object-fit: contain; }
	.locked { opacity: 0.7; }
	.locked img { filter: grayscale(1); }
	.ru { font-size: 2rem; font-weight: 700; margin: 0.3rem 0 0; }
	.tr { color: #92400e; font-style: italic; margin: 0.2rem 0; font-size: 1.1rem; }
	.it { font-size: 1.2rem; margin: 0.4rem 0; }
	.info { color: #6b7280; font-size: 0.9rem; margin: 0.3rem 0; }
	h2 { font-size: 1.05rem; margin: 1.2rem 0 0.5rem; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.6rem; }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
