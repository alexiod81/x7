<script lang="ts">
	import { account, logEvent } from '#lib/account.svelte';
	import LoginGate from '../../lib/LoginGate.svelte';
	import { LEVELS, makeRound, isRight, type Question } from '#lib/games';

	let level = $state<number | null>(null);
	let round = $state<Question[]>([]);
	let i = $state(0);
	let score = $state(0);
	let picked = $state<string | null>(null);
	let typed = $state('');
	const q = $derived(round[i]);
	const subscribed = $derived(!!account.profile?.subscribed);

	function play(n: number) {
		level = n;
		round = makeRound(n);
		i = score = 0;
		picked = null;
		typed = '';
	}
	function choose(v: string) {
		if (picked !== null || !q) return;
		picked = v;
		const ok = isRight(q, v);
		if (ok) score++;
		void logEvent('game_answer', q.item, { level: q.level, ok, given: v });
	}
	function next() {
		i++;
		picked = null;
		typed = '';
	}
</script>

<svelte:head><title>X7 · Giochi</title></svelte:head>

<h1>Giochi</h1>
<LoginGate what="i giochi">

{#if !account.ready}
	<p>Carico…</p>
{:else if !subscribed}
	<section class="lock">
		<p class="big">🔒</p>
		<p>I giochi fanno parte dell’abbonamento. Con il libro e un account gratuito hai l’ascolto delle pagine, le carte parola e il ripasso.</p>
	</section>
{:else if level === null}
	<ul class="levels">
		{#each LEVELS as l (l.n)}
			<li>
				<button type="button" onclick={() => play(l.n)}>
					<span class="n">{l.n}</span>
					<span><strong>{l.title}</strong><br /><small>{l.desc}</small></span>
				</button>
			</li>
		{/each}
	</ul>
{:else if !q}
	<section class="lock">
		<p class="big">⭐ {score} / {round.length}</p>
		<button class="primary" onclick={() => play(level!)}>Gioca ancora</button>
		<p><button class="link" onclick={() => (level = null)}>Scegli un altro gioco</button></p>
	</section>
{:else}
	<p class="bar"><button class="link" onclick={() => (level = null)}>← Giochi</button><span>{i + 1} / {round.length} · ⭐ {score}</span></p>
	<section class="q">
		<p class={q.promptLang} lang={q.promptLang}>{q.prompt}</p>
		{#if q.hint}<p class="hint">{q.hint}</p>{/if}
	</section>
	{#if q.options}
		<div class="opts">
			{#each q.options as o (o)}
				<button
					type="button"
					lang={q.level === 1 ? 'it' : 'ru'}
					class:right={picked !== null && isRight(q, o)}
					class:wrong={picked === o && !isRight(q, o)}
					onclick={() => choose(o)}>{o}</button
				>
			{/each}
		</div>
	{:else}
		<form
			class="write"
			onsubmit={(e) => {
				e.preventDefault();
				choose(typed);
			}}
		>
			<input lang="ru" bind:value={typed} disabled={picked !== null} placeholder="scrivi in russo" autocomplete="off" />
			<button class="primary" disabled={picked !== null || !typed.trim()}>Controlla</button>
		</form>
		{#if picked !== null}
			<p class={isRight(q, picked) ? 'ok' : 'ko'}>
				{isRight(q, picked) ? 'Giusto!' : 'Era:'} <span lang="ru">{q.answer}</span>
			</p>
		{/if}
	{/if}
	{#if picked !== null}<button class="primary next" onclick={next}>Avanti →</button>{/if}
{/if}
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.lock { text-align: center; margin-top: 1.5rem; }
	.big { font-size: 2rem; margin: 0.3rem; }
	.levels { list-style: none; padding: 0; display: grid; gap: 0.7rem; }
	.levels button {
		width: 100%; display: flex; gap: 0.9rem; align-items: center; text-align: left; border: none;
		background: white; border-radius: 16px; padding: 0.9rem; box-shadow: 0 1px 4px rgb(0 0 0 / 0.07); font: inherit; cursor: pointer;
	}
	.n { background: #1f6f8b; color: white; border-radius: 50%; width: 2.2rem; height: 2.2rem; display: grid; place-items: center; font-weight: 700; flex: none; }
	small { color: #6b7280; }
	.bar { display: flex; justify-content: space-between; color: #6b7280; }
	.link { background: none; border: none; color: #1f6f8b; font: inherit; cursor: pointer; padding: 0; }
	.q { background: white; border-radius: 20px; padding: 1.2rem; text-align: center; box-shadow: 0 2px 8px rgb(0 0 0 / 0.07); }
	.q .ru { font-size: 1.8rem; font-weight: 700; margin: 0; }
	.q .it { font-size: 1.5rem; margin: 0; }
	.hint { color: #6b7280; margin: 0.4rem 0 0; }
	.opts { display: grid; gap: 0.6rem; margin-top: 1rem; }
	.opts button { border: 2px solid #e5e7eb; background: white; border-radius: 14px; padding: 0.8rem; font-size: 1.2rem; cursor: pointer; }
	.opts .right { border-color: #3e8e6e; background: #e7f6ef; }
	.opts .wrong { border-color: #e07b24; background: #fdeee2; }
	.write { display: flex; gap: 0.5rem; margin-top: 1rem; }
	.write input { flex: 1; font-size: 1.3rem; padding: 0.6rem; border-radius: 12px; border: 2px solid #e5e7eb; }
	.ok { color: #3e8e6e; font-weight: 700; }
	.ko { color: #e07b24; font-weight: 700; }
	.next { margin-top: 1rem; width: 100%; }
</style>
