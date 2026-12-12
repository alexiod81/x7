<script lang="ts">
	// Carta parola dei corsi di italiano: davanti l'italiano con l'articolo (colore del genere) e la pronuncia, dietro la traduzione.
	import { character } from '#lib/content';
	import { type WordIt, type L, isFree, hasText, base, playWordIt } from '#lib/italiano';
	import { logEvent, hasCourse } from '#lib/account.svelte';
	import { t } from '#lib/i18n.svelte';
	let { w, l, small = false }: { w: WordIt; l: L; small?: boolean } = $props();
	let flipped = $state(false);
	const sub = $derived(hasCourse(l === 'ru' ? 'itru' : 'iten'));
	const locked = $derived(!isFree(l, w) && (!sub || !hasText(w)));
	const who = $derived(character(w.presenter));
	const initial = $derived(!w.it ? '?' : w.it.replace(/^(il|lo|la|i|gli|le|l')\s*/i, '').replace(/[^\p{L}]/gu, '').charAt(0).toUpperCase());
</script>

{#snippet pic()}
	{#if w.img}
		<img src={w.img} alt="" loading="lazy" />
	{:else}
		<span class="letter" style={`background:${who.color}`}>{initial}</span>
	{/if}
{/snippet}

{#if locked}
	<a class="card locked" class:small href={`${base(l)}/parola/${w.concept}`}>
		{@render pic()}
		<span class="tr">{sub ? '…' : t('c.locked_sub')}</span>
	</a>
{:else}
	<div class="card g-{w.g ?? 'x'}" class:flipped class:small>
		<button
			type="button"
			class="face"
			onclick={() => {
				flipped = !flipped;
				if (flipped) void logEvent('card_flip', `it-${l}:${w.concept}`);
				else playWordIt(l, w.concept);
			}}
		>
			{@render pic()}
			{#if flipped}
				<span class="nat">{w.nat}</span>
			{:else}
				<span class="it" lang="it">{w.it}</span>
				{#if w.tr}<span class="tr">{w.tr}</span>{/if}
			{/if}
		</button>
		<span class="foot">
			<button type="button" class="hear" aria-label={t('b.listen')} onclick={() => playWordIt(l, w.concept)}>🔊</button>
			<a href={`${base(l)}/parola/${w.concept}`} class="more">{w.rel?.length ? `🔗 ${w.rel.length}` : '›'}</a>
		</span>
	</div>
{/if}

<style>
	.card { min-height: 150px; border-radius: 18px; background: white; box-shadow: 0 2px 6px rgb(0 0 0 / 0.08); display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 0.6rem; text-decoration: none; color: inherit; border-top: 6px solid #e5e7eb; }
	.g-m { border-top-color: #1f6fb2; }
	.g-f { border-top-color: #d6336c; }
	.card.flipped { background: #e0f2f7; }
	.locked { opacity: 0.6; justify-content: center; gap: 0.4rem; }
	.locked img, .locked .letter { filter: grayscale(1); }
	.face { border: none; background: none; font: inherit; color: inherit; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 0.25rem; width: 100%; padding: 0; }
	img { width: 72px; height: 72px; object-fit: contain; }
	.letter { width: 64px; height: 64px; border-radius: 50%; color: white; display: grid; place-items: center; font-size: 2rem; font-weight: 700; margin: 4px; }
	.small img { width: 48px; height: 48px; }
	.small .letter { width: 44px; height: 44px; font-size: 1.4rem; }
	.it { font-size: 1.2rem; font-weight: 700; text-align: center; }
	.small .it { font-size: 1rem; }
	.tr { color: #92400e; font-style: italic; font-size: 0.9rem; text-align: center; }
	.nat { font-size: 1.1rem; text-align: center; }
	.foot { display: flex; width: 100%; justify-content: space-between; align-items: center; margin-top: 0.3rem; }
	.hear { border: none; background: #e3effa; border-radius: 999px; padding: 0.1rem 0.5rem; cursor: pointer; font-size: 0.85rem; }
	.more { font-size: 0.8rem; text-decoration: none; padding: 0.1rem 0.4rem; border-radius: 999px; background: #f3f4f6; }
</style>
