<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	// Una scheda di «Le basi di Lup» (russo e inglese): l'idea, Lup spiega (una pagina alla volta, poi il trucco), prova.
	import { onMount } from 'svelte';
	import { type Scheda, type BEx, BASI, basiBase, basiHref, doneKey, percorsoBase } from '#lib/basi';
	import { speakIt } from '#lib/italiano';
	import { playWord, wordAudioUrl } from '#lib/content';
	import { speakEn } from '#lib/en';
	import { settings, saveSettings } from '#lib/settings.svelte';
	import { logEvent } from '#lib/account.svelte';
	import Speed from '../Speed.svelte';
	import Exercise from '../percorso/Exercise.svelte';
	import { pr } from '#lib/pron';
	let { s, pair, lang }: { s: Scheda; pair: string; lang: string } = $props();

	const STEPS = [
		{ id: 'idea', icon: '💡', label: t('b.idea') },
		{ id: 'lup', icon: '🐌', label: t('u.lup') },
		{ id: 'prova', icon: '✏️', label: t('b.try') }
	] as const;
	type StepId = (typeof STEPS)[number]['id'];
	let step = $state<StepId>('idea');
	const si = $derived(STEPS.findIndex((x) => x.id === step));
	let gp = $state(0);
	let ep = $state(0);
	const gPages = $derived(s.pages.length + 1); // + il trucco di Lup
	const percorso = $derived(percorsoBase(pair));
	const list = $derived(BASI[pair].filter((b) => b.ready || b.href));
	const next = $derived(list[list.findIndex((b) => b.slug === s.slug) + 1]);

	function fromHash() {
		const h = location.hash.slice(1) as StepId;
		step = STEPS.some((x) => x.id === h) ? h : 'idea';
	}
	function go(id: StepId) {
		if (id === step) return;
		history.pushState(null, '', `#${id}`);
		step = id;
		top();
	}
	const top = () => window.scrollTo({ top: 0, behavior: 'smooth' });
	let done = $state(false);
	onMount(() => {
		done = localStorage.getItem(doneKey(pair, s.slug)) === '1';
		fromHash();
		addEventListener('popstate', fromHash);
		return () => removeEventListener('popstate', fromHash);
	});

	let exDone = $state<boolean[]>([]);
	let exOk = $state(0);
	const answered = $derived(exDone.filter(Boolean).length);
	function answer(i: number, ok: boolean) {
		void logEvent('basi_answer', `${pair}:${s.slug}:${i + 1}`, { ok });
		exDone[i] = true;
		if (ok) exOk++;
		if (exDone.filter(Boolean).length === s.exercises.length) {
			done = true;
			localStorage.setItem(doneKey(pair, s.slug), '1');
		}
	}
	// 🔊 russo: la registrazione della carta parola (se c'è); inglese: voce britannica del dispositivo
	// italiano (corsi per russi e inglesi): voce italiana del dispositivo finché non c'è l'audio registrato
	const canPlay = (x: BEx) => (lang === 'ru' ? !!x.c && !!wordAudioUrl(x.c) : true);
	const play = (x: BEx) => (lang === 'ru' ? x.c && playWord(x.c) : lang === 'it' ? speakIt(x.t) : speakEn(x.t));
	const G: Record<string, string> = $derived({ m: t('b.m'), f: t('b.f'), n: t('b.n') });
</script>

{#snippet word(x: BEx, cell = false)}
	<span class="w g-{x.g ?? 'x'}">
		<span class="t">
			<span {lang}>{x.t}</span>
			{#if canPlay(x)}<button type="button" class="play" aria-label={t('b.listen')} onclick={() => play(x)}>🔊</button>{/if}
		</span>
		{#if settings.showTr && x.tr}<i>{x.tr}</i>{/if}
		<small>{x.it}{#if x.g && !cell}{' · '}<b>{G[x.g]}</b>{/if}</small>
	</span>
{/snippet}

<nav class="steps" aria-label={t('b.parts')}>
	{#each STEPS as x, i (x.id)}
		<button type="button" class:on={x.id === step} aria-current={x.id === step ? 'step' : undefined} onclick={() => go(x.id)}>
			<span class="n">{i + 1}</span><span class="l">{x.icon}<span class="lt"> {x.label}</span></span>
		</button>
	{/each}
</nav>

{#if step === 'idea'}
	<section class="idea">
		<p class="big">{s.icon}</p>
		<p>{pr(s.idea, lang)}</p>
		{#if done}<p class="ok">{t('b.done')}</p>{/if}
	</section>
	{#if (lang === 'ru' || lang === 'it') && s.pages.some((p) => p.ex.some((x) => x.g) || p.table?.rows.some((r) => r.some((c) => typeof c !== 'string' && c.g)))}
		<p class="legend"><span class="g-m">■ {G.m}</span> <span class="g-f">■ {G.f}</span>{#if lang === 'ru'} <span class="g-n">■ {G.n}</span>{/if}</p>
	{/if}
	<section class="where">
		<h2>{t('b.where')}</h2>
		<p>{t('b.in_path')}
			{#each s.units as u, i (u)}{i ? ', ' : ''}<a href={`${percorso}/${u}`}>{t('b.unit_n', { n: u })}</a>{/each}.
		</p>
		<p class="hint">{t('b.length', { p: s.pages.length, q: s.exercises.length })}</p>
	</section>
{:else if step === 'lup'}
	<section>
		<div class="toggles">
			<label><input type="checkbox" bind:checked={settings.showTr} onchange={saveSettings} /> {t('u.pron')}</label>
			<Speed />
		</div>
		<p class="pager">{t('b.page_of', { a: gp + 1, b: gPages })}</p>
		<div class="card">
			{#if gp < s.pages.length}
				{@const p = s.pages[gp]}
				<h3>{pr(p.h, lang)}</h3>
				<p>{pr(p.text, lang)}</p>
				{#if p.table}
					<div class="tw">
						<table class:wide={p.table.head.length > 3}>
							<thead><tr>{#each p.table.head as h, i (i)}<th>{pr(h, lang)}</th>{/each}</tr></thead>
							<tbody>
								{#each p.table.rows as r, i (i)}
									<tr>{#each r as c, j (j)}{#if typeof c === 'string'}<td class="s">{pr(c, lang)}</td>{:else}<td>{@render word(c, true)}</td>{/if}{/each}</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
				{#each p.ex as x (x.t)}
					<p class="exl">{@render word(x)}</p>
				{/each}
			{:else}
				<h3>{t('b.trick')}</h3>
				<p class="trick">{pr(s.trick, lang)}</p>
			{/if}
		</div>
		<div class="dots">{#each Array(gPages) as _, i (i)}<button type="button" aria-label={`${i + 1}`} class:on={i === gp} onclick={() => (gp = i)}></button>{/each}</div>
		<div class="inner">
			<button type="button" disabled={gp === 0} onclick={() => { gp--; top(); }}>{t('b.prev')}</button>
			{#if gp < gPages - 1}<button type="button" class="cta" onclick={() => { gp++; top(); }}>{t('b.next')}</button>{/if}
		</div>
	</section>
{/if}

<!-- le domande restano montate (nascoste) per non perdere le risposte cambiando parte -->
<section hidden={step !== 'prova'}>
	<div class="bar"><div style={`width:${(answered / s.exercises.length) * 100}%`}></div></div>
	<p class="pager">{t('u.q_of_ok', { a: ep + 1, b: s.exercises.length, ok: exOk })}</p>
	{#each s.exercises as e, i (i)}
		<div hidden={i !== ep}><Exercise {e} {lang} onanswer={(ok) => answer(i, ok)} /></div>
	{/each}
	<div class="inner">
		<button type="button" disabled={ep === 0} onclick={() => ep--}>{t('u.prev')}</button>
		{#if ep < s.exercises.length - 1}<button type="button" class:cta={exDone[ep]} onclick={() => ep++}>{exDone[ep] ? t('u.next') : t('u.skip')}</button>{/if}
	</div>
	{#if answered === s.exercises.length}
		<div class="end">
			<p class="score">{t('b.finished', { ok: exOk, n: s.exercises.length })} {exOk >= Math.ceil(s.exercises.length * 0.75) ? '🎉' : t('u.retry')}</p>
			<p>
				{#each s.units as u, i (u)}<a class="btn" href={`${percorso}/${u}`}>{t('u.unit')} {u} →</a>{#if i < s.units.length - 1}{' '}{/if}{/each}
				{#if next}<a class="btn cta" href={basiHref(pair, next)}>{t('b.next_card')}: {pr(next.title, lang)} →</a>{:else}<a class="btn cta" href={basiBase(pair)}>{t('b.all')}</a>{/if}
			</p>
		</div>
	{/if}
</section>

<div class="next">
	{#if si > 0}<button type="button" onclick={() => go(STEPS[si - 1].id)}>← {STEPS[si - 1].label}</button>{:else}<span></span>{/if}
	{#if si < STEPS.length - 1}<button type="button" class="cta" onclick={() => go(STEPS[si + 1].id)}>{STEPS[si + 1].label} →</button>{/if}
</div>

<style>
	.steps { position: sticky; top: 0; z-index: 5; display: flex; gap: 0.35rem; padding: 0.5rem 0; background: var(--cream, #fffaf0); }
	.steps button { display: flex; align-items: center; gap: 0.35rem; border: 2px solid var(--ink, #1f2937); background: white; border-radius: 999px; padding: 0.3rem 0.6rem 0.3rem 0.3rem; font: inherit; font-size: 0.9rem; cursor: pointer; }
	.steps .n { display: inline-grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: #f3f4f6; font-weight: 800; font-size: 0.8rem; }
	.steps button:not(.on) .lt { display: none; }
	@media (min-width: 520px) { .steps button:not(.on) .lt { display: inline; } }
	.steps button.on { background: var(--ink, #1f2937); color: white; }
	.steps button.on .n { background: var(--cta, #f59e0b); color: var(--ink, #1f2937); }
	section { margin: 1rem 0; }
	h2 { font-size: 1.1rem; margin: 0 0 0.4rem; }
	h3 { font-size: 1.05rem; margin: 0 0 0.4rem; }
	.idea { background: #fff3c4; border-radius: 16px; padding: 0.8rem 1rem; font-size: 1.1rem; }
	.idea p { margin: 0.3rem 0; }
	.big { font-size: 2.2rem; }
	.ok { color: #15803d; font-weight: 700; font-size: 0.95rem; }
	.hint, .pager { color: #6b7280; font-size: 0.85rem; margin: 0.2rem 0 0.5rem; }
	.legend { display: flex; gap: 1rem; font-weight: 700; font-size: 0.9rem; }
	.card { background: white; border: 2px solid var(--ink, #1f2937); border-radius: 16px; padding: 0.8rem 1rem; }
	.card p { margin: 0 0 0.6rem; }
	.trick { font-size: 1.1rem; background: #ecfccb; border-radius: 12px; padding: 0.6rem 0.8rem; }
	.tw { overflow-x: auto; }
	table { border-collapse: collapse; width: 100%; font-size: 0.95rem; }
	th, td { padding: 0.4rem 0.6rem; border-bottom: 1px solid #f3f4f6; text-align: left; vertical-align: top; }
	th { color: #6b7280; font-weight: 600; }
	td.s { color: #4b5563; }
	/* tabelle con 4-5 colonne: più strette sul telefono */
	table.wide { font-size: 0.85rem; }
	table.wide th, table.wide td { padding: 0.35rem 0.3rem; }
	table.wide .w { padding-left: 0.3rem; border-left-width: 3px; }
	table.wide .w .t { font-size: 0.95rem; gap: 0.1rem; }
	table.wide .play { font-size: 0.8rem; padding: 0; }
	.w { display: flex; flex-direction: column; border-left: 5px solid transparent; padding-left: 0.5rem; }
	.w .t { display: flex; align-items: center; gap: 0.4rem; font-weight: 700; font-size: 1.1rem; }
	.w i { color: #92400e; }
	.w small { color: #4b5563; }
	.play { border: none; background: none; font-size: 1rem; cursor: pointer; padding: 0 0.2rem; }
	.exl { background: #f9fafb; border-radius: 12px; padding: 0.5rem 0.8rem; margin: 0.35rem 0; }
	/* colori del genere, uguali in tutto il portale: blu maschile, rosso femminile, verde neutro */
	.g-m { border-left-color: #2563eb; } .g-m .t, span.g-m, .g-m b { color: #1d4ed8; }
	.g-f { border-left-color: #dc2626; } .g-f .t, span.g-f, .g-f b { color: #b91c1c; }
	.g-n { border-left-color: #16a34a; } .g-n .t, span.g-n, .g-n b { color: #15803d; }
	.toggles { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; font-size: 0.9rem; margin-bottom: 0.3rem; }
	.dots { display: flex; justify-content: center; gap: 0.4rem; margin: 0.7rem 0; }
	.dots button { width: 0.7rem; height: 0.7rem; border-radius: 50%; border: 2px solid var(--ink, #1f2937); background: white; padding: 0; cursor: pointer; }
	.dots button.on { background: var(--ink, #1f2937); }
	.bar { height: 0.5rem; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
	.bar div { height: 100%; background: var(--cta, #f59e0b); transition: width 0.3s; }
	.inner, .next { display: flex; justify-content: space-between; gap: 0.5rem; margin-top: 0.8rem; }
	.next { border-top: 2px dashed #d1d5db; padding-top: 0.8rem; margin-top: 1.2rem; }
	.inner button, .next button, .btn { border: 2px solid var(--ink, #1f2937); background: white; border-radius: 12px; padding: 0.45rem 0.8rem; font: inherit; font-weight: 700; cursor: pointer; color: inherit; text-decoration: none; display: inline-block; margin: 0.2rem 0; }
	.inner button:disabled { opacity: 0.35; cursor: default; }
	.cta { background: var(--cta, #f59e0b) !important; }
	.end { margin-top: 1rem; }
	.score { font-weight: 800; font-size: 1.1rem; }
	[hidden] { display: none !important; }
</style>
