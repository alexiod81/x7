<script lang="ts" generics="Q extends { level: number; item: string; concept: string; optConcepts?: Record<string, string>; prompt: string; promptLang: string; hint?: string; options?: string[]; answer: string }">
	/** Giochi (russo e inglese): stessa pagina, cambiano parole, lingua e voce.
	 *  Ogni parola della lingua studiata si può ascoltare (🔊); dopo la risposta la parola giusta si sente da sola. */
	import { account, logEvent } from '#lib/account.svelte';
	import { t } from '#lib/i18n.svelte';
	import GameIcon from './GameIcon.svelte';
	import SegnalaLink from './SegnalaLink.svelte';
	import LetterCatch from './LetterCatch.svelte';
	import CardListen from './CardListen.svelte';
	import CopyWord, { type CopyItem } from './CopyWord.svelte';

	type Level = { n: number; icon: string; title: string; desc: string; kind?: string };
	let {
		levels, makeRound, isRight, lang, letter, langName, play: say, copyWords, abc = '', nat = 'it'
	}: {
		levels: Level[]; makeRound: (n: number) => Q[]; isRight: (q: Q, v: string) => boolean;
		lang: string; letter: string; langName: string; play: (concept: string) => void;
		copyWords?: () => CopyItem[]; abc?: string; nat?: string;
	} = $props();

	let level = $state<number | null>(null);
	let round = $state<Q[]>([]);
	let i = $state(0);
	let score = $state(0);
	let picked = $state<string | null>(null);
	let typed = $state('');
	const q = $derived(round[i]);
	const cur = $derived(levels.find((l) => l.n === level));

	/** al livello 1 la parola si sente appena compare */
	function autoplay() {
		const x = round[i];
		if (x?.level === 1) say(x.concept);
	}
	function start(n: number) {
		level = n;
		if (levels.find((l) => l.n === n)?.kind) return;
		round = makeRound(n);
		i = score = 0;
		picked = null;
		typed = '';
		autoplay();
	}
	function choose(v: string) {
		if (picked !== null || !q) return;
		picked = v;
		const ok = isRight(q, v);
		if (ok) score++;
		say(q.concept);
		void logEvent('game_answer', q.item, { level: q.level, ok, given: v });
	}
	function next() {
		i++;
		picked = null;
		typed = '';
		autoplay();
	}
	/** prima della risposta il 🔊 del livello 3 (frase) e 4 (scrivi) svelerebbe la soluzione */
	const canHearPrompt = $derived(!!q && (q.level === 1 || q.level === 2));
</script>

{#if !account.ready}
	<p>{t('gate.loading')}</p>
{:else if level === null}
	<ul class="levels">
		{#each levels as l (l.n)}
			<li>
				<button type="button" onclick={() => start(l.n)}>
					<GameIcon name={l.icon} {letter} />
					<span><strong>{l.title}</strong><br /><small>{l.desc}</small></span>
				</button>
			</li>
		{/each}
	</ul>
{:else if cur?.kind}
	<p class="bar">
		<button class="link" onclick={() => (level = null)}>{t('g.back')}</button>
		<span class="name"><GameIcon name={cur.icon} {letter} size={28} /> {cur.title}</span>
	</p>
	{#if cur.kind === 'lettere'}
		<LetterCatch onexit={() => (level = null)} />
	{:else if cur.kind === 'carte' && copyWords}
		<CardListen words={copyWords} {lang} play={say} onexit={() => (level = null)} />
	{:else if cur.kind === 'penna' && copyWords}
		<CopyWord words={copyWords} {abc} {lang} play={say} onexit={() => (level = null)} recordKey={`x7.record.penna.${lang}`} />
	{/if}
{:else if !q}
	<section class="end">
		{#if cur}<GameIcon name={cur.icon} {letter} size={80} />{/if}
		<p class="big">⭐ {score} / {round.length}</p>
		<button class="primary" onclick={() => start(level!)}>{t('g.again')}</button>
		<p><button class="link" onclick={() => (level = null)}>{t('g.other')}</button></p>
	</section>
{:else}
	<p class="bar">
		<button class="link" onclick={() => (level = null)}>{t('g.back')}</button>
		{#if cur}<span class="name"><GameIcon name={cur.icon} {letter} size={28} /> {cur.title}</span>{/if}
		<span>{i + 1} / {round.length} · ⭐ {score}</span>
	</p>
	<section class="q">
		<p class={q.promptLang === lang ? 'tl' : 'it'} lang={q.promptLang}>{q.prompt}</p>
		{#if q.hint}<p class="hint">{q.hint}</p>{/if}
		{#if canHearPrompt || picked !== null}
			<button type="button" class="hear" onclick={() => say(q.concept)} aria-label={t('b.listen')}>{t('g.listen')}</button>
		{/if}
		<SegnalaLink detail={`${cur?.title ?? ''} ${i + 1}/${round.length}: «${q.prompt}» (${q.item})`} />
	</section>
	{#if q.options}
		<div class="opts">
			{#each q.options as o (o)}
				<div class="opt">
					<button
						type="button"
						class="choice"
						lang={q.level === 1 ? (q.promptLang === lang ? nat : lang) : lang}
						class:right={picked !== null && isRight(q, o)}
						class:wrong={picked === o && !isRight(q, o)}
						onclick={() => choose(o)}>{o}</button
					>
					{#if q.optConcepts?.[o]}
						<button type="button" class="mini" onclick={() => say(q.optConcepts![o])} aria-label={`${t('b.listen')} ${o}`}>🔊</button>
					{/if}
				</div>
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
			<input {lang} bind:value={typed} disabled={picked !== null} placeholder={t('g.write_in', { lang: langName })} autocapitalize="off" autocomplete="off" />
			<button class="primary" disabled={picked !== null || !typed.trim()}>{t('g.check')}</button>
		</form>
	{/if}
	{#if picked !== null && (!q.options || q.level === 2)}
		<p class={isRight(q, picked) ? 'ok' : 'ko'}>
			{isRight(q, picked) ? t('g.right') : t('g.was')}
			{#if q.level === 2}<span {lang}>{q.prompt.replace('_', q.answer)}</span>{:else}<span {lang}>{q.answer}</span>{/if}
		</p>
	{/if}
	{#if picked !== null}<button class="primary next" onclick={next}>{t('g.next')}</button>{/if}
{/if}

<style>
	.end { text-align: center; margin-top: 1.5rem; }
	.big { font-size: 2rem; margin: 0.3rem; }
	.levels { list-style: none; padding: 0; display: grid; gap: 0.7rem; }
	.levels button {
		width: 100%; display: flex; gap: 0.9rem; align-items: center; text-align: left; border: none;
		background: white; border-radius: 16px; padding: 0.8rem; box-shadow: 0 1px 4px rgb(0 0 0 / 0.07); font: inherit; cursor: pointer;
	}
	.levels :global(svg) { flex: none; }
	small { color: #6b7280; }
	.bar { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; color: #6b7280; }
	.name { display: flex; align-items: center; gap: 0.3rem; font-weight: 700; color: #374151; font-size: 0.95rem; }
	.link { background: none; border: none; color: #1F6FB2; font: inherit; cursor: pointer; padding: 0; }
	.q { background: white; border-radius: 20px; padding: 1.2rem; text-align: center; box-shadow: 0 2px 8px rgb(0 0 0 / 0.07); }
	.q .tl { font-size: 1.8rem; font-weight: 700; margin: 0; }
	.q .it { font-size: 1.5rem; margin: 0; }
	.hint { color: #6b7280; margin: 0.4rem 0 0; }
	.hear { margin-top: 0.7rem; border: none; background: #e3effa; color: #1F6FB2; border-radius: 999px; padding: 0.45rem 1rem; font: inherit; font-weight: 700; cursor: pointer; }
	.opts { display: grid; gap: 0.6rem; margin-top: 1rem; }
	.opt { display: flex; gap: 0.5rem; }
	.choice { flex: 1; border: 2px solid #e5e7eb; background: white; border-radius: 14px; padding: 0.8rem; font-size: 1.2rem; cursor: pointer; }
	.mini { flex: none; width: 3.2rem; border: 2px solid #e5e7eb; background: white; border-radius: 14px; font-size: 1.2rem; cursor: pointer; }
	.right { border-color: #3e8e6e; background: #e7f6ef; }
	.wrong { border-color: #e07b24; background: #fdeee2; }
	.write { display: flex; gap: 0.5rem; margin-top: 1rem; }
	.write input { flex: 1; font-size: 1.3rem; padding: 0.6rem; border-radius: 12px; border: 2px solid #e5e7eb; }
	.ok { color: #3e8e6e; font-weight: 700; font-size: 1.2rem; }
	.ko { color: #e07b24; font-weight: 700; font-size: 1.2rem; }
	.next { margin-top: 1rem; width: 100%; }
</style>
