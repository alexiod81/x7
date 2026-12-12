<script lang="ts">
	import type { Rel } from '#lib/content';
	import { getWord, isFree, hasText, base, playWordIt, type L } from '#lib/italiano';
	import { hasCourse } from '#lib/account.svelte';
	import { t, tr3 } from '#lib/i18n.svelte';
	import { subFrom } from '#lib/abbonamento';
	import LoginGate from '../../../../../lib/LoginGate.svelte';
	import WordCardIt from '../../../../../lib/WordCardIt.svelte';
	import Pronuncia from '../../../../../lib/Pronuncia.svelte';
	import Speed from '../../../../../lib/Speed.svelte';
	let { data } = $props();
	const l = $derived(data.l as L);
	const w = $derived(getWord(l, data.c)!);
	const pair = $derived(l === 'ru' ? 'ru' : 'en');
	const locked = $derived(!isFree(l, w) && (!hasCourse(pair) || !hasText(w)));
	const groups = $derived(
		(['ant', 'pair', 'sim'] as Rel['t'][])
			.map((k) => ({ k, ws: (w.rel ?? []).filter((r) => r.t === k).map((r) => getWord(l, r.c)!).filter(Boolean) }))
			.filter((g) => g.ws.length)
	);
	const LOCK = {
		book: { it: '', ru: '🔒 Это слово из книги {n}: оно станет бесплатным с аккаунтом, когда книга выйдет. До этого — по подписке.', en: '🔒 This word is in book {n}: it will be free with an account when the book comes out. Until then it comes with the subscription.' },
		sub: { it: '', ru: '🔒 Этого слова нет в книге: оно открывается по подписке «Семья» (онлайн с {when}).', en: '🔒 This word is not in the book: it opens with the Family subscription (online from {when}).' }
	};
	const G = $derived(w.g === 'm' ? t('b.m') : w.g === 'f' ? t('b.f') : '');
</script>

<svelte:head><title>Paroloop · Italiano · {w.it || w.concept}</title></svelte:head>

<p class="crumb"><a href={`${base(l)}/parole`}>{t('nav.cards')}</a> › <a href={`${base(l)}/parole/${data.cat.id}`}>{data.cat.emoji} {data.cat.name}</a></p>
<LoginGate what={t('what.cards')}>
	{#if locked}
		<section class="big locked">
			{#if w.img}<img src={w.img} alt="" />{/if}
			<p>{w.origin === 'book' && w.book_vol ? tr3(LOCK.book, l).replace('{n}', String(w.book_vol)) : tr3(LOCK.sub, l).replace('{when}', subFrom(pair))}</p>
		</section>
	{:else}
		<section class="big g-{w.g ?? 'x'}">
			{#if w.img}<img src={w.img} alt="" />{/if}
			<p class="it" lang="it">{w.it} <button type="button" class="hear" aria-label={t('b.listen')} onclick={() => playWordIt(l, w.concept)}>🔊</button></p>
			{#if w.tr}<p class="tr">{w.tr}</p>{/if}
			<p class="nat">{w.nat}</p>
			{#if G}<p class="info"><b class="g">{G}</b>{#if w.num === 'pl'} · {t('c.only_pl')}{/if}</p>{/if}
			{#if w.pl}
				<p class="info"><span>{t('c.plural')}:</span> <b lang="it">{w.pl}</b>{#if w.inv} ({t('c.same_pl')}){/if}{#if w.pl_tr}<br /><i>{w.pl_tr}</i>{/if}</p>
			{/if}
			{#if w.forms}
				<p class="info forms"><span>{t('c.forms')}:</span> <b lang="it">{w.forms}</b>{#if w.forms_tr}<br /><i>{w.forms_tr}</i>{/if}</p>
			{/if}
			{#if w.book_vol}<p class="info">{t('c.in_book', { n: w.book_vol })} · <a href={`${base(l)}/carte/${w.book_vol}`}>{t('nav.cards')}</a></p>{/if}
			<p><Speed /></p>
		</section>
		<Pronuncia text={w.it.replace(/^(il|lo|la|i|gli|le)\s+/i, '').replace(/^l'/i, '')} pair={l === 'ru' ? 'it-ru' : 'it-en'} item={w.concept} />
	{/if}

	{#each groups as g (g.k)}
		<h2>{t(g.k === 'ant' ? 'c.ant' : g.k === 'pair' ? 'c.pair' : 'c.sim')}</h2>
		<div class="grid">{#each g.ws as x (x.concept)}<WordCardIt w={x} {l} small />{/each}</div>
	{/each}
	{#if !groups.length}<p class="hint">{t('c.none')}</p>{/if}
</LoginGate>

<style>
	.crumb { margin: 0.3rem 0 0.6rem; font-size: 0.9rem; }
	.big { background: white; border-radius: 22px; padding: 1.2rem; text-align: center; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); border-top: 8px solid #e5e7eb; }
	.g-m { border-top-color: #1f6fb2; }
	.g-f { border-top-color: #d6336c; }
	.g-m .g { color: #1f6fb2; }
	.g-f .g { color: #d6336c; }
	.big img { width: 140px; height: 140px; object-fit: contain; }
	.locked { opacity: 0.7; }
	.locked img { filter: grayscale(1); }
	.it { font-size: 2rem; font-weight: 700; margin: 0.3rem 0 0; }
	.hear { border: none; background: #e3effa; border-radius: 999px; padding: 0.2rem 0.6rem; cursor: pointer; font-size: 1rem; vertical-align: middle; }
	.tr { color: #92400e; font-style: italic; margin: 0.2rem 0; font-size: 1.1rem; }
	.nat { font-size: 1.2rem; margin: 0.4rem 0; }
	.info { color: #4b5563; font-size: 0.95rem; margin: 0.4rem 0; }
	.info i { color: #92400e; }
	.forms b { font-weight: 600; }
	h2 { font-size: 1.05rem; margin: 1.2rem 0 0.5rem; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.6rem; }
</style>
