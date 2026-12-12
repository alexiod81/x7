<script lang="ts">
	import { type Word, isFreeWord, hasText, playWord, wordAudioUrl, character } from '#lib/content';
	import { account, logEvent, hasCourse } from '#lib/account.svelte';
	import esempi from '../../content/ru-it/esempi_ids.json';
	const HAS_EX = new Set(esempi as string[]);
	let { w, small = false }: { w: Word; small?: boolean } = $props();
	let flipped = $state(false);
	const locked = $derived(!isFreeWord(w) && !(hasCourse('ru') && hasText(w)));
	const who = $derived(character(w.presenter));
</script>

{#snippet pic()}
	{#if w.img}
		<img src={w.img} alt="" loading="lazy" />
	{:else}
		<span class="letter" style={`background:${who.color}`} lang="ru">{w.ru.replace(/[^\p{L}]/gu, '').charAt(0).toUpperCase()}</span>
	{/if}
{/snippet}

{#if locked}
	<a class="card locked" class:small href={`/it-ru/parola/${w.concept}`} title="Questa parola si apre con l’abbonamento">
		{@render pic()}
		<span class="tr">🔒 con l’abbonamento</span>
	</a>
{:else}
	<div class="card" class:flipped class:small>
		<button
			type="button"
			class="face"
			onclick={() => {
				flipped = !flipped;
				if (flipped) void logEvent('card_flip', w.concept);
				else playWord(w.concept);
			}}
		>
			{@render pic()}
			{#if flipped}
				<span class="it">{w.it}</span>
			{:else}
				<span class="ru" lang="ru">{w.ru}</span>
				{#if w.tr}<span class="tr">{w.tr}</span>{/if}
			{/if}
		</button>
		<span class="foot">
			{#if wordAudioUrl(w.concept)}
				<button type="button" class="voice" style={`color:${who.color}`} onclick={() => playWord(w.concept)}>🔊 {who.name}</button>
			{/if}
			{#if HAS_EX.has(w.concept)}<a href={`/it-ru/parola/${w.concept}#frase`} class="more" title="La frase del libro con questa parola">📖</a>{/if}
			<a href={`/it-ru/parola/${w.concept}`} class="more" title="Parole collegate">{w.rel?.length ? `🔗 ${w.rel.length}` : '›'}</a>
		</span>
	</div>
{/if}

<style>
	.card {
		min-height: 150px;
		border-radius: 18px;
		background: white;
		box-shadow: 0 2px 6px rgb(0 0 0 / 0.08);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 0.6rem;
		text-decoration: none;
		color: inherit;
	}
	.card.flipped { background: #e0f2f7; }
	.locked { opacity: 0.6; justify-content: center; gap: 0.4rem; }
	.locked img, .locked .letter { filter: grayscale(1); }
	.face {
		border: none;
		background: none;
		font: inherit;
		color: inherit;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		width: 100%;
		padding: 0;
	}
	img { width: 72px; height: 72px; object-fit: contain; }
	.letter {
		width: 64px; height: 64px; border-radius: 50%; color: white;
		display: grid; place-items: center; font-size: 2rem; font-weight: 700; margin: 4px;
	}
	.small img { width: 48px; height: 48px; }
	.small .letter { width: 44px; height: 44px; font-size: 1.4rem; }
	.ru { font-size: 1.3rem; font-weight: 700; text-align: center; }
	.small .ru { font-size: 1.05rem; }
	.tr { color: #92400e; font-style: italic; font-size: 0.9rem; text-align: center; }
	.it { font-size: 1.1rem; text-align: center; }
	.foot { display: flex; width: 100%; justify-content: space-between; align-items: center; margin-top: 0.3rem; }
	.voice { border: none; background: none; font: inherit; font-size: 0.75rem; cursor: pointer; padding: 0; }
	.more { margin-left: auto; font-size: 0.8rem; text-decoration: none; padding: 0.1rem 0.4rem; border-radius: 999px; background: #f3f4f6; }
</style>
