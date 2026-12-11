<script lang="ts">
	import type { Rel } from '#lib/content';
	import { getWordEn, isFreeWordEn, hasTextEn, BASE, LAUNCH_EN, PUBLISHED_EN, SUBSCRIPTION_EN } from '#lib/en';
	import { account, hasCourse } from '#lib/account.svelte';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import WordCardEn from '../../../../lib/WordCardEn.svelte';
	import Pronuncia from '../../../../lib/Pronuncia.svelte';
	let { data } = $props();
	const w = $derived(getWordEn(data.w.concept) ?? data.w);
	const locked = $derived(!isFreeWordEn(w) && (!hasCourse('en') || !hasTextEn(w)));
	const groups = $derived(
		(['ant', 'pair', 'sim', 'sound'] as Rel['t'][])
			.map((t) => ({ t, ws: (w.rel ?? []).filter((r) => r.t === t).map((r) => getWordEn(r.c)!).filter(Boolean) }))
			.filter((g) => g.ws.length)
	);
</script>

<svelte:head><title>Paroloop · English · Carta parola</title></svelte:head>

<p class="crumb"><a href={`${BASE}/parole`}>Carte parola · inglese</a> › <a href={`${BASE}/parole/${data.cat.id}`}>{data.cat.emoji} {data.cat.name}</a></p>
<LoginGate what="le carte parola">
	{#if locked}
		<section class="big locked">
			{#if w.img}<img src={w.img} alt="" />{/if}
			{#if w.book_vol && !PUBLISHED_EN.includes(w.book_vol)}
				<p>🔒 Questa parola è nel libro {w.book_vol}: sarà gratis con l’account quando il libro esce ({LAUNCH_EN}). Prima si apre con l’abbonamento (online da {SUBSCRIPTION_EN}).</p>
			{:else}
				<p>🔒 Questa parola non è scritta nel libro: si apre con l’abbonamento (online da {SUBSCRIPTION_EN}).</p>
			{/if}
		</section>
	{:else}
		<section class="big">
			{#if w.img}<img src={w.img} alt="" />{/if}
			<p class="en" lang="en-GB">{w.en}</p>
			{#if w.tr}<p class="tr">{w.tr}</p>{/if}
			<p class="it">{w.it}</p>
			{#if w.forms}<p class="info" lang="en-GB">{w.forms}{#if w.forms_tr}<br /><i>{w.forms_tr}</i>{/if}</p>{/if}
			{#if w.kind === 'construction'}<p class="info">🧩 Costruzione della frase</p>{/if}
			{#if w.book_vol}<p class="info">📖 Nel libro <a href={`${BASE}/carte/${w.book_vol}`}>{w.book_vol}</a></p>{/if}
		</section>
		{#if w.kind !== 'construction'}<Pronuncia text={w.en} pair="en-it" item={w.concept} />{/if}
	{/if}

	{#each groups as g (g.t)}
		<h2>{g.t === 'ant' ? 'Contrari' : g.t === 'pair' ? 'In coppia' : g.t === 'sim' ? 'Parole collegate' : 'Suono simile'}</h2>
		<div class="grid">
			{#each g.ws as x (x.concept)}<WordCardEn w={x} small />{/each}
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
	.en { font-size: 2rem; font-weight: 700; margin: 0.3rem 0 0; }
	.tr { color: #92400e; font-style: italic; margin: 0.2rem 0; font-size: 1.1rem; }
	.it { font-size: 1.2rem; margin: 0.4rem 0; }
	.info { color: #6b7280; font-size: 0.9rem; margin: 0.3rem 0; }
	h2 { font-size: 1.05rem; margin: 1.2rem 0 0.5rem; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.6rem; }
</style>
