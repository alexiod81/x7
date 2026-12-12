<script lang="ts">
		import { onMount } from 'svelte';
	import { wordsEn, hasTextEn, isFreeWordEn, type WordEn as Word } from '#lib/en';
	import { seenFirst } from '#lib/mappa.svelte';
	import { bookWordsEn } from '#lib/gamesEn';
	import { account, logEvent, hasCourse } from '#lib/account.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
	import { review, loadStates, isDue, answer, shuffle } from '#lib/review.svelte';

	const K = (w: Word) => `en:${w.concept}`;
	const MINUTES = 5;
	const NEW_PER_SESSION = 8;
	let queue = $state<Word[]>([]);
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
		// progressi dell'inglese con il prefisso en: (separati dal russo, stessi codici concetto)
		const book = bookWordsEn();
		const course = [...book, ...wordsEn.filter((w) => hasTextEn(w) && !book.includes(w)).sort((a, b) => a.volume - b.volume)];
		full = hasCourse('en');
		const inPool = (w: Word) => full || isFreeWordEn(w);
		const due = wordsEn.filter((w) => w.en && inPool(w) && review.states[K(w)] && isDue(K(w)));
		const fresh = seenFirst('it-en', course.filter(inPool)).filter((w) => !review.states[K(w)]).slice(0, NEW_PER_SESSION);
		queue = shuffle([...due, ...fresh]);
		done = ok = 0;
		shown = false;
		started = Date.now();
		ready = true;
	}
	onMount(() => {
		const t = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(t);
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
		// se non la sapeva, la ripropone più avanti nella stessa sessione
		queue = knew ? queue.slice(1) : [...queue.slice(1), w];
	}
	const finished = $derived(ready && (!current || left === 0));
	const mm = $derived(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
</script>

<svelte:head><title>Paroloop · Inglese · Ripasso</title></svelte:head>

<h1>Ripasso di {MINUTES} minuti · inglese</h1>
<LoginGate what="il ripasso">
<p class="hint">
	Prima le parole che hai incontrato nel libro e nelle carte, poi le altre del percorso A0→A1 di inglese. Le carte che sai tornano più tardi, quelle che non sai tornano presto.
	{#if !account.activeId}<br /><a href="/profili">Crea un profilo</a> per salvare i progressi di ogni bambino.{/if}
</p>

{#if !ready}
	<p>Carico…</p>
{:else if finished}
	<section class="end">
		<p class="big">Bravo! 🎉</p>
		<p>{done} carte ripassate, {ok} sapute.</p>
		{#if !current}<p>Per oggi non ci sono altre carte da ripassare.</p>{/if}
		{#if !full}<p class="hint">Senza abbonamento il ripasso usa le parole dei libri già usciti.</p>{/if}
		<button class="primary" onclick={start}>Ricomincia</button>
	</section>
{:else if current}
	<p class="bar"><span>⏱ {mm}</span><span>{queue.length} da fare</span></p>
	<button type="button" class="card" onclick={() => (shown = true)}>
		<span class="en" lang="en-GB">{current.en}</span>
		{#if current.tr}<span class="tr">{current.tr}</span>{/if}

		{#if shown}<span class="it">{current.it}</span>{:else}<span class="tap">Tocca per vedere che cosa significa</span>{/if}
	</button>
	{#if shown}
		<div class="grade">
			<button class="no" onclick={() => grade(false)}>Non ancora</button>
			<button class="yes" onclick={() => grade(true)}>Lo sapevo</button>
		</div>
	{/if}
{/if}
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.bar { display: flex; justify-content: space-between; color: #6b7280; }
	.card {
		width: 100%; min-height: 14rem; border: none; border-radius: 22px; background: white;
		box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); display: flex; flex-direction: column;
		align-items: center; justify-content: center; gap: 0.5rem; font: inherit; cursor: pointer; padding: 1rem;
	}
	.en { font-size: 2.2rem; font-weight: 700; }
	.tr { color: #92400e; font-style: italic; }
	.it { font-size: 1.3rem; color: #1F6FB2; }
	.tap { color: #9ca3af; font-size: 0.85rem; }
	.grade { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; margin-top: 1rem; }
	.grade button { border: none; border-radius: 999px; padding: 0.8rem; font-size: 1.05rem; color: white; cursor: pointer; }
	.no { background: #e07b24; }
	.yes { background: #3e8e6e; }
	.end { text-align: center; margin-top: 2rem; }
	.big { font-size: 2rem; }
</style>
