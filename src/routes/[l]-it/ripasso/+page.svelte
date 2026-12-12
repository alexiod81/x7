<script lang="ts">
	import { onMount } from 'svelte';
	import { words, hasText, speakIt, isFree, type WordIt } from '#lib/italiano';
	import { seenFirst } from '#lib/mappa.svelte';
	import type { PairId } from '#lib/pairs';
	import { bookWordsIt, keyIt } from '#lib/gamesIt';
	import { account, logEvent, hasCourse } from '#lib/account.svelte';
	import { t } from '#lib/i18n.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { review, loadStates, isDue, answer, shuffle } from '#lib/review.svelte';

	let { data } = $props();
	const l = $derived(data.l);
	const K = (w: WordIt) => keyIt(l, w.concept);
	const MINUTES = 5;
	const NEW_PER_SESSION = 8;
	let queue = $state<WordIt[]>([]);
	let current = $derived(queue[0]);
	let shown = $state(false);
	let done = $state(0);
	let ok = $state(0);
	let started = $state(0);
	let now = $state(Date.now());
	let ready = $state(false);
	let full = $state(true);
	const left = $derived(Math.max(0, MINUTES * 60 - Math.floor((now - started) / 1000)));

	async function start() {
		await loadStates();
		const book = bookWordsIt(l);
		const course = [...book, ...words(l).filter((w) => hasText(w) && !book.includes(w)).sort((a, b) => a.volume - b.volume)];
		full = hasCourse(l);
		const inPool = (w: WordIt) => full || isFree(l, w);
		const due = words(l).filter((w) => w.it && inPool(w) && review.states[K(w)] && isDue(K(w)));
		const fresh = seenFirst(`${l}-it` as PairId, course.filter(inPool)).filter((w) => !review.states[K(w)]).slice(0, NEW_PER_SESSION);
		queue = shuffle([...due, ...fresh]);
		done = ok = 0;
		shown = false;
		started = Date.now();
		ready = true;
		if (queue[0]) void speakIt(queue[0].it);
	}
	onMount(() => {
		const timer = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(timer);
	});
	$effect(() => {
		void account.activeId;
		if (account.ready) void start();
	});

	async function grade(knew: boolean) {
		const w = current;
		if (!w) return;
		await answer(K(w), knew);
		void logEvent('review_answer', K(w), { ok: knew });
		done++;
		if (knew) ok++;
		shown = false;
		queue = knew ? queue.slice(1) : [...queue.slice(1), w];
		if (queue[0]) void speakIt(queue[0].it);
	}
	const finished = $derived(ready && (!current || left === 0));
	const mm = $derived(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
</script>

<svelte:head><title>Paroloop · {t('lang.it')} · {t('nav.review')}</title></svelte:head>

<h1>{t('r.title', { m: MINUTES })}</h1>
<LoginGate what={t('what.review')}>
<p class="hint">
	{t('r.hint')}
	{#if !account.activeId}<br /><a href="/profili">{t('r.profile')}</a>{/if}
</p>
<p><Speed /></p>

{#if !ready}
	<p>{t('gate.loading')}</p>
{:else if finished}
	<section class="end">
		<p class="big">{t('r.well')}</p>
		<p>{t('r.done', { d: done, ok })}</p>
		{#if !current}<p>{t('r.none')}</p>{/if}
		{#if !full}<p class="hint">{t('r.free')}</p>{/if}
		<button class="primary" onclick={start}>{t('r.restart')}</button>
	</section>
{:else if current}
	<p class="bar"><span>⏱ {mm}</span><span>{t('r.todo', { n: queue.length })}</span></p>
	<div class="card">
		<button type="button" class="face" onclick={() => (shown = true)}>
			{#if current.img}<img src={current.img} alt="" width="120" height="120" />{/if}
			<span class={`word g-${current.g ?? 'x'}`} lang="it">{current.it}</span>
			<span class="tr">{current.tr}</span>
			{#if shown}<span class="nat">{current.nat}</span>{:else}<span class="tap">{t('r.tap')}</span>{/if}
		</button>
		<button type="button" class="hear" onclick={() => speakIt(current.it)}>{t('g.listen')}</button>
	</div>
	{#if shown}
		<div class="grade">
			<button class="no" onclick={() => grade(false)}>{t('r.no')}</button>
			<button class="yes" onclick={() => grade(true)}>{t('r.yes')}</button>
		</div>
	{/if}
{/if}
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.bar { display: flex; justify-content: space-between; color: #6b7280; }
	.card { background: white; border-radius: 22px; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); padding: 1rem; text-align: center; }
	.face { width: 100%; min-height: 13rem; border: none; background: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.4rem; font: inherit; cursor: pointer; }
	.face img { width: 120px; height: 120px; object-fit: contain; }
	.word { font-size: 2.1rem; font-weight: 800; }
	.g-m { color: #1f6fb2; }
	.g-f { color: #d6336c; }
	.tr { color: #92400e; font-style: italic; }
	.nat { font-size: 1.3rem; color: #1F6FB2; }
	.tap { color: #9ca3af; font-size: 0.85rem; }
	.hear { border: 2px solid var(--ink); background: white; border-radius: 999px; padding: 0.3rem 0.9rem; font: inherit; cursor: pointer; }
	.grade { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; margin-top: 1rem; }
	.grade button { border: none; border-radius: 999px; padding: 0.8rem; font-size: 1.05rem; color: white; cursor: pointer; }
	.no { background: #e07b24; }
	.yes { background: #3e8e6e; }
	.end { text-align: center; margin-top: 2rem; }
	.big { font-size: 2rem; }
</style>
