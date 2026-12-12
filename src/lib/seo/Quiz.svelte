<script lang="ts">
	// Gioco a scelta multipla per le pagine SEO: 10 domande a caso, punteggio, ricomincia.
	// Ogni domanda: testo (o colore/immagine), cosa far sentire, opzioni e la giusta.
	import type { Q } from './seo';
	// en: interfaccia in inglese (pagine /en-it per chi parla inglese e impara l'italiano)
	let { make, title = 'Gioca', n = 10, en = false }: { make: () => Q[]; title?: string; n?: number; en?: boolean } = $props();
	const T = $derived(en
		? { intro: `${n} questions, one at a time. Play as a family: a grown-up reads, the child taps the answer.`, start: 'Start', perfect: 'Perfect!', good: 'Very good!', retry: 'Try again: the questions change every time.', again: 'Play again', listen: '🔊 Listen', right: '✅ Right!', was: '❌ It was:', next: 'Next', score: 'See your score' }
		: { intro: `${n} domande, una alla volta. Si gioca in famiglia: un adulto legge, il bambino tocca la risposta.`, start: 'Comincia', perfect: 'Perfetto!', good: 'Molto bene!', retry: 'Riprova: le domande cambiano ogni volta.', again: 'Gioca ancora', listen: '🔊 Ascolta', right: '✅ Giusto!', was: '❌ Era:', next: 'Avanti', score: 'Vedi il punteggio' });
	const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
	let qs = $state<Q[]>([]);
	let i = $state(0);
	let score = $state(0);
	let picked = $state<string | null>(null);
	let started = $state(false);
	const cur = $derived(qs[i]);
	function start() {
		qs = mix(make()).slice(0, n).map((q) => ({ ...q, opts: mix([...new Set(q.opts)]) }));
		i = score = 0;
		picked = null;
		started = true;
		qs[0]?.say?.();
	}
	function choose(o: string) {
		if (picked !== null) return;
		picked = o;
		if (o === cur.ok) score++;
	}
	function next() {
		i++;
		picked = null;
		qs[i]?.say?.();
	}
</script>

<section class="quiz">
	<h2>🎲 {title}</h2>
	{#if !started}
		<p class="muted">{T.intro}</p>
		<button class="go" onclick={start}>{T.start}</button>
	{:else if !cur}
		<p class="score">⭐ {score} / {qs.length}</p>
		<p class="muted">{score === qs.length ? T.perfect : score >= qs.length * 0.7 ? T.good : T.retry}</p>
		<button class="go" onclick={start}>{T.again}</button>
	{:else}
		<p class="bar"><span>{i + 1} / {qs.length}</span><span>⭐ {score}</span></p>
		<div class="q">
			{#if cur.swatch}<span class="sw" style={`background:${cur.swatch}`}></span>{/if}
			{#if cur.img}<img src={cur.img} alt="" width="90" height="90" />{/if}
			<p class="qt" class:cur={cur.font}>{cur.q}</p>
			{#if cur.sub}<p class="muted">{cur.sub}</p>{/if}
			{#if cur.say}<button class="again" onclick={() => cur.say?.()}>{T.listen}</button>{/if}
		</div>
		<div class="opts">
			{#each cur.opts as o (o)}
				<button lang={cur.optLang} class:ok={picked !== null && o === cur.ok} class:ko={picked === o && o !== cur.ok} onclick={() => choose(o)} disabled={picked !== null}>{o}</button>
			{/each}
		</div>
		{#if picked !== null}
			<p class="res">{picked === cur.ok ? T.right : `${T.was} ${cur.ok}`}</p>
			<button class="go" onclick={next}>{i + 1 < qs.length ? T.next : T.score}</button>
		{/if}
	{/if}
</section>

<style>
	.quiz { background: #fff; border: 3px solid var(--ink, #2a2438); border-radius: 20px; padding: 0.8rem 1rem 1rem; margin: 1.5rem 0; box-shadow: 0 4px 0 var(--ink, #2a2438); }
	h2 { margin: 0.2rem 0 0.5rem; font-size: 1.2rem; }
	.muted { color: #6b7280; font-size: 0.9rem; margin: 0.3rem 0; }
	.go { background: var(--cta, #ff7a59); color: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 999px; padding: 0.45rem 1.2rem; font: inherit; font-weight: 800; cursor: pointer; }
	.bar { display: flex; justify-content: space-between; font-weight: 700; margin: 0 0 0.4rem; }
	.q { display: flex; flex-direction: column; align-items: center; gap: 0.3rem; text-align: center; margin-bottom: 0.6rem; }
	.qt { font-size: 1.25rem; font-weight: 800; margin: 0; }
	.qt.cur { font-family: 'Marck Script', cursive; font-weight: 400; font-size: 3rem; color: #1e3a8a; }
	.sw { width: 90px; height: 90px; border-radius: 50%; border: 3px solid var(--ink, #2a2438); }
	.again { border: 2px solid var(--ink, #2a2438); background: #fff; border-radius: 999px; padding: 0.2rem 0.8rem; font: inherit; cursor: pointer; }
	.opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 0.5rem; }
	.opts button { border: 2px solid var(--ink, #2a2438); background: #fff; border-radius: 14px; padding: 0.6rem; font: inherit; font-size: 1.05rem; font-weight: 700; cursor: pointer; }
	.opts button.ok { background: #d1fae5; border-color: #059669; }
	.opts button.ko { background: #fee2e2; border-color: #dc2626; }
	.opts button:disabled { cursor: default; color: inherit; }
	.res { font-weight: 800; margin: 0.6rem 0 0.4rem; }
	.score { font-size: 2rem; font-weight: 800; margin: 0.3rem 0; }
</style>
