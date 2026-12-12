<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	import { onMount } from 'svelte';
	import { type Unit, candoKey, extraExercises, bookExercises } from '#lib/percorso';
	import { character } from '#lib/content';
	import { settings, saveSettings } from '#lib/settings.svelte';
	import { logEvent, account } from '#lib/account.svelte';
	import Exercise from './Exercise.svelte';
	import { pr } from '#lib/pron';
	import Pratica from './Pratica.svelte';
	import { unitStep, saveCando, CONTENT, bookReadable } from '#lib/mappa.svelte';
	import type { PairId } from '#lib/pairs';
	import { basiForUnit, basiHref, basiBase, courseBase } from '#lib/basi';
	let { u, pair, lang }: { u: Unit; pair: string; lang: string } = $props();

	// L'unità è divisa in tappe (una alla volta), con l'indirizzo #tappa così «indietro» del telefono funziona.
	const ALL_STEPS = [
		{ id: 'obiettivi', icon: '🎯', label: t('u.goals') },
		{ id: 'lup', icon: '🐌', label: t('u.lup') },
		{ id: 'dialoghi', icon: '💬', label: t('u.dialogues') },
		{ id: 'esercizi', icon: '✏️', label: t('u.exercises') },
		{ id: 'leggi', icon: '📖', label: t('u.read') },
		{ id: 'frasi', icon: '📚', label: t('u.book') },
		{ id: 'ascolta', icon: '🎧', label: t('u.listenw') },
		{ id: 'forme', icon: '🔧', label: t('u.forms') },
		{ id: 'parla', icon: '🎤', label: t('u.speak') },
		{ id: 'ruolo', icon: '🎭', label: t('u.role') },
		{ id: 'scrivi', icon: '✍️', label: t('u.writeh') },
		{ id: 'test', icon: '🏁', label: t('u.test') }
	] as const;
	type StepId = (typeof ALL_STEPS)[number]['id'];
	// «Frasi dal libro» solo se il libro della tappa si può già leggere in questo corso
	const track = $derived(Object.entries(CONTENT).find(([, c]) => c === pair)?.[0] as PairId | undefined);
	const hasBook = $derived(!!track && bookReadable(track, u.book) && bookExercises(u).length > 0);
	const STEPS = $derived(ALL_STEPS.filter((s) => s.id !== 'frasi' || hasBook));
	let step = $state<StepId>('obiettivi');
	const si = $derived(STEPS.findIndex((s) => s.id === step));
	// pagina interna di ogni tappa (regola: intro + un punto per pagina; dialoghi; esercizi e test uno alla volta)
	let gp = $state(0);
	let dp = $state(0);
	let ep = $state(0);
	let tp = $state(0);
	const gPages = $derived(1 + u.grammar.points.length);

	function fromHash() {
		const h = location.hash.slice(1) as StepId;
		step = ALL_STEPS.some((s) => s.id === h) ? h : 'obiettivi';
	}
	function go(id: StepId) {
		if (id === step) return;
		history.pushState(null, '', `#${id}`);
		step = id;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}
	function top() {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	let checked = $state<boolean[]>([]);
	let seen = $state<Record<string, boolean>>({});
	const seenKey = $derived(`paroloop.tappe.${pair}.${u.unit}`);
	onMount(() => {
		checked = JSON.parse(localStorage.getItem(candoKey(pair, u.unit)) ?? '[]');
		seen = JSON.parse(localStorage.getItem(seenKey) ?? '{}');
		fromHash();
		addEventListener('popstate', fromHash);
		return () => removeEventListener('popstate', fromHash);
	});
	$effect(() => {
		if (seen[step]) return;
		seen[step] = true;
		unitStep(pair, u.unit, step);
		localStorage.setItem(seenKey, JSON.stringify(seen));
	});
	function tick(i: number) {
		checked[i] = !checked[i];
		localStorage.setItem(candoKey(pair, u.unit), JSON.stringify(checked));
		saveCando(pair, u.unit, checked);
	}

	// esercizi del libro + ascolto e scrittura generati dai dialoghi
	// gli esercizi di ascolto («ascolta e scegli») stanno nel passo Ascolta, qui solo esercizi scritti (alessio 12/12)
	const exs = $derived([...u.exercises, ...extraExercises(u, lang === 'en-GB' ? 'en' : lang).filter((e) => e.type !== 'listen')]);
	// ---------- audio dei dialoghi (fase 3): voce del personaggio dal Worker, altrimenti voce del dispositivo ----------
	let playing = $state(''); // "d:l" della battuta che suona
	let run = 0;
	let el: HTMLAudioElement | null = null;
	const clips = new Map<string, string | null>();
	async function clip(d: number, l: number): Promise<string | null> {
		const k = `${d}:${l}`;
		if (clips.has(k)) return clips.get(k)!;
		let url: string | null = null;
		const token = account.session?.access_token;
		if (token && (pair === 'ru-it' || pair === 'en-it')) {
			try {
				const r = await fetch(`/api/percorso/audio?pair=${pair}&u=${u.unit}&d=${d}&l=${l}`, { headers: { Authorization: `Bearer ${token}` } });
				if (r.ok) url = URL.createObjectURL(await r.blob());
			} catch {
				/* voce del dispositivo */
			}
		}
		clips.set(k, url);
		return url;
	}
	function device(text: string): Promise<void> {
		if (typeof speechSynthesis === 'undefined') return Promise.resolve();
		const m = new SpeechSynthesisUtterance(text.replace(/\u0301/g, ''));
		m.lang = lang === 'ru' ? 'ru-RU' : lang === 'it' ? 'it-IT' : 'en-GB';
		const v = speechSynthesis.getVoices().find((x) => x.lang === m.lang);
		if (v) m.voice = v;
		m.rate = 0.9 * settings.speed;
		return new Promise((res) => {
			m.onend = m.onerror = () => res();
			speechSynthesis.speak(m);
		});
	}
	async function one(d: number, l: number, my: number) {
		playing = `${d}:${l}`;
		const url = await clip(d, l);
		if (my !== run) return;
		if (url) {
			el ??= new Audio();
			el.src = url;
			el.playbackRate = settings.speed;
			await new Promise<void>((res) => {
				el!.onended = el!.onerror = el!.onpause = () => res();
				void el!.play().catch(() => res());
			});
		} else await device(u.dialogues[d].lines[l].t);
	}
	function stop() {
		run++;
		el?.pause();
		if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
		playing = '';
	}
	async function playLine(d: number, l: number) {
		const was = playing === `${d}:${l}`;
		stop();
		if (was) return;
		const my = run;
		await one(d, l, my);
		if (my === run) playing = '';
	}
	async function playAll(d: number) {
		stop();
		const my = run;
		for (let l = 0; l < u.dialogues[d].lines.length && my === run; l++) await one(d, l, my);
		if (my === run) playing = '';
	}
	$effect(() => {
		void step;
		void dp;
		return () => stop();
	});

	let exDone = $state<boolean[]>([]);
	let exOk = $state(0);
	let tDone = $state<boolean[]>([]);
	let score = $state(0);
	const answered = $derived(tDone.filter(Boolean).length);
	function answer(kind: 'ex' | 'test', i: number, ok: boolean) {
		void logEvent('a1_answer', `${pair}:u${u.unit}:${kind}${i + 1}`, { ok });
		if (kind === 'ex') {
			exDone[i] = true;
			if (ok) exOk++;
		} else {
			tDone[i] = true;
			if (ok) score++;
		}
	}
	const name = (who: string) => character(who).name;
	const basi = $derived(basiForUnit(pair, u.unit));
</script>

<nav class="steps" id="unit-steps" aria-label={t('u.steps')}>
	{#each STEPS as s, i (s.id)}
		<button type="button" class:on={s.id === step} class:seen={seen[s.id] && s.id !== step} aria-current={s.id === step ? 'step' : undefined} onclick={() => go(s.id)}>
			<span class="n">{seen[s.id] && s.id !== step ? '✓' : i + 1}</span><span class="l">{s.icon}<span class="lt"> {s.label}</span></span>
		</button>
	{/each}
</nav>

{#if step === 'obiettivi'}
	<section class="cando">
		<h2>{t('u.cando_h')}</h2>
		<p class="hint">{t('u.cando_hint')}</p>
		<ul>
			{#each u.cando as c, i (i)}
				<li><label><input type="checkbox" checked={!!checked[i]} onchange={() => tick(i)} /> {pr(c, lang)}</label></li>
			{/each}
		</ul>
	</section>
	{#if basi.length}
		<section class="basi">
			{#if u.unit === 1}
				<!-- alessio 12/12/2026: le basi dell'unità 1 vengono prima, nella tappa 0 della mappa -->
				<h2>{t('u.basics0_h')}</h2>
				<p class="hint">{t('u.basics0_hint')} <a href={`${courseBase(pair)}/mappa/0`}>{t('u.basics0_go')}</a></p>
			{:else}
				<h2>{t('u.basics_h')}</h2>
				<p class="hint">{t('u.basics_hint')}</p>
			{/if}
			<ul>
				{#each basi as b (b.slug)}<li><a href={basiHref(pair, b)}>{b.icon} {pr(b.title, lang)}</a></li>{/each}
			</ul>
			<p class="hint"><a href={basiBase(pair)}>{t('u.basics_all')}</a></p>
		</section>
	{/if}
	<section class="plan">
		<h2>{t('u.how')}</h2>
		<ol>
			<li>{@html t('u.how1', { n: gPages })}</li>
			<li>{@html t('u.how2', { n: u.dialogues.length })}</li>
			<li>{@html t('u.how3', { n: exs.length })}</li>
			<li>{@html t('u.how_p')}</li>
			<li>{@html t('u.how4', { n: u.test.length })}</li>
		</ol>
	</section>
{:else if step === 'lup'}
	<section>
		<h2>🐌 {t('u.lup')}: {u.grammar.title}</h2>
		<div class="toggles">
			<label><input type="checkbox" bind:checked={settings.showTr} onchange={saveSettings} /> {t('u.pron')}</label>
		</div>
		<p class="pager">{t('u.page_of', { a: gp + 1, b: gPages })}</p>
		<div class="card">
			{#if gp === 0}
				<p>{pr(u.grammar.intro, lang)}</p>
				{#if u.grammar.table}
					<div class="tw">
						<table>
							<thead><tr>{#each u.grammar.table.head as h, i (i)}<th>{pr(h, lang)}</th>{/each}</tr></thead>
							<tbody>
								{#each u.grammar.table.rows as r, i (i)}
									<tr>{#each r as c, j (j)}{#if typeof c === 'string'}<td>{pr(c, lang)}</td>{:else}<td class="cw"><span {lang}>{c.t}</span>{#if settings.showTr && c.tr}<i>{c.tr}</i>{/if}{#if c.it}<small>{c.it}</small>{/if}</td>{/if}{/each}</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			{:else}
				{@const p = u.grammar.points[gp - 1]}
				<h3>{pr(p.h, lang)}</h3>
				<p>{pr(p.text, lang)}</p>
				{#each p.ex as x (x.t)}
					<p class="exl"><span {lang}>{x.t}</span>{#if settings.showTr}<i>{x.tr}</i>{/if}<small>{x.it}</small></p>
				{/each}
			{/if}
		</div>
		<div class="dots">{#each Array(gPages) as _, i (i)}<button type="button" aria-label={`${i + 1}`} class:on={i === gp} onclick={() => (gp = i)}></button>{/each}</div>
		<div class="inner">
			<button type="button" disabled={gp === 0} onclick={() => { gp--; top(); }}>{t('u.prev_page')}</button>
			{#if gp < gPages - 1}<button type="button" class="cta" onclick={() => { gp++; top(); }}>{t('u.next_page')}</button>{/if}
		</div>
	</section>
{:else if step === 'dialoghi'}
	<section>
		<h2>💬 {t('u.dialogues')}</h2>
		<div class="tabs">
			{#each u.dialogues as d, i (d.title)}
				<button type="button" class:on={i === dp} onclick={() => (dp = i)}><span {lang}>{i + 1}. {d.title}</span></button>
			{/each}
		</div>
		<div class="toggles">
			<label><input type="checkbox" bind:checked={settings.showTr} onchange={saveSettings} /> {t('u.pron')}</label>
			<label><input type="checkbox" bind:checked={settings.showIt} onchange={saveSettings} /> {t('u.transl')}</label>
		</div>
		{#each u.dialogues as d, k (d.title)}
			<div hidden={k !== dp}>
				<p class="scene">{pr(d.scene, lang)}</p>
				<button type="button" class="playall" onclick={() => (playing ? stop() : playAll(k))}>{playing ? '⏹' : '▶'} {playing ? t('u.stop') : t('u.listen_all')}</button>
				<ol class="lines">
					{#each d.lines as l, i (i)}
						<li style={`--c:${character(l.who).color}`} class:now={playing === `${k}:${i}`}>
							<span class="who">{name(l.who)} <button type="button" class="say" aria-label={t('u.listen')} onclick={() => playLine(k, i)}>🔊</button></span>
							<p class="t" {lang}>{l.t}</p>
							{#if settings.showTr}<p class="tr">{l.tr}</p>{/if}
							{#if settings.showIt}<p class="it">{l.it}</p>{/if}
						</li>
					{/each}
				</ol>
			</div>
		{/each}
		<div class="inner">
			<button type="button" disabled={dp === 0} onclick={() => { dp--; top(); }}>{t('u.prev_dlg')}</button>
			{#if dp < u.dialogues.length - 1}<button type="button" class="cta" onclick={() => { dp++; top(); }}>{t('u.next_dlg')}</button>{/if}
		</div>
	</section>
{/if}

<!-- la pratica resta montata (nascosta) per non perdere risposte e testi cambiando tappa -->
{#each ['leggi', 'frasi', 'ascolta', 'forme', 'parla', 'ruolo', 'scrivi'] as p (p)}
	<div hidden={step !== p}><Pratica {u} {pair} {lang} part={p} /></div>
{/each}

<!-- esercizi e test restano montati (nascosti) per non perdere le risposte cambiando tappa -->
<section hidden={step !== 'esercizi'}>
	<h2>✏️ {t('u.exercises')}</h2>
	<div class="bar"><div style={`width:${(exDone.filter(Boolean).length / exs.length) * 100}%`}></div></div>
	<p class="pager">{t('u.ex_of', { a: ep + 1, b: exs.length, ok: exOk })}</p>
	{#each exs as e, i (i)}
		<div hidden={i !== ep}><Exercise {e} {lang} onanswer={(ok) => answer('ex', i, ok)} /></div>
	{/each}
	<div class="inner">
		<button type="button" disabled={ep === 0} onclick={() => ep--}>{t('u.prev')}</button>
		{#if ep < exs.length - 1}
			<button type="button" class:cta={exDone[ep]} onclick={() => ep++}>{exDone[ep] ? t('u.next') : t('u.skip')}</button>
		{:else if exDone[ep]}
			<button type="button" class="cta" onclick={() => go('test')}>{t('u.to_test')}</button>
		{/if}
	</div>
</section>

<section hidden={step !== 'test'}>
	<h2>🏁 {t('u.test')}</h2>
	<div class="bar"><div style={`width:${(answered / u.test.length) * 100}%`}></div></div>
	<p class="pager">{t('u.q_of', { a: tp + 1, b: u.test.length })}</p>
	{#each u.test as e, i (i)}
		<div hidden={i !== tp}><Exercise {e} {lang} onanswer={(ok) => answer('test', i, ok)} /></div>
	{/each}
	<div class="inner">
		<button type="button" disabled={tp === 0} onclick={() => tp--}>{t('u.prev')}</button>
		{#if tp < u.test.length - 1}<button type="button" class:cta={tDone[tp]} disabled={!tDone[tp]} onclick={() => tp++}>{t('u.next')}</button>{/if}
	</div>
	{#if answered === u.test.length}
		<p class="score">{t('u.result', { s: score, n: u.test.length })} {score >= Math.ceil(u.test.length * 0.75) ? t('u.passed') : t('u.retry')}</p>
	{/if}
</section>

<div class="next">
	{#if si > 0}<button type="button" onclick={() => go(STEPS[si - 1].id)}>← {STEPS[si - 1].label}</button>{:else}<span></span>{/if}
	{#if si < STEPS.length - 1}<button type="button" class="cta" onclick={() => go(STEPS[si + 1].id)}>{STEPS[si + 1].label} →</button>{/if}
</div>

<style>
	.steps { position: sticky; top: 0; z-index: 5; display: flex; gap: 0.35rem; overflow-x: auto; padding: 0.5rem 0; background: var(--cream, #fffaf0); scrollbar-width: none; }
	.steps button { flex: 0 0 auto; display: flex; align-items: center; gap: 0.35rem; border: 2px solid var(--ink, #1f2937); background: white; border-radius: 999px; padding: 0.3rem 0.6rem 0.3rem 0.3rem; font: inherit; font-size: 0.9rem; cursor: pointer; }
	.steps .n { display: inline-grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: #f3f4f6; font-weight: 800; font-size: 0.8rem; }
	.steps button:not(.on) .lt { display: none; }
	@media (min-width: 640px) { .steps button:not(.on) .lt { display: inline; } }
	.steps button.on { background: var(--ink, #1f2937); color: white; }
	.steps button.on .n { background: var(--cta, #f59e0b); color: var(--ink, #1f2937); }
	.steps button.seen .n { background: #bbf7d0; }
	section { margin: 1rem 0; }
	h2 { font-size: 1.15rem; margin: 0 0 0.5rem; }
	h3 { font-size: 1.05rem; margin: 0 0 0.4rem; }
	.hint, .pager { color: #6b7280; font-size: 0.85rem; margin: 0.2rem 0 0.5rem; }
	.cando { background: #fff3c4; border-radius: 16px; padding: 0.8rem 1rem; }
	.playall { border: 2px solid var(--ink, #1f2937); background: #dbeafe; border-radius: 999px; padding: 0.35rem 0.9rem; font: inherit; font-weight: 700; cursor: pointer; margin: 0 0 0.6rem; }
	.say { border: 0; background: none; cursor: pointer; font-size: 1rem; padding: 0 0.2rem; vertical-align: middle; }
	.lines li.now { outline: 3px solid var(--c, #ffb547); outline-offset: 2px; }
	.cando ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.4rem; }
	.basi { background: #ecfccb; border-radius: 16px; padding: 0.8rem 1rem; margin-top: 0.8rem; }
	.basi ul { list-style: none; padding: 0; margin: 0.3rem 0; display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.basi li a { display: inline-block; background: white; border: 2px solid var(--ink, #1f2937); border-radius: 999px; padding: 0.25rem 0.7rem; text-decoration: none; color: inherit; font-weight: 700; font-size: 0.9rem; }
	.plan ol { padding-left: 1.2rem; display: grid; gap: 0.3rem; }
	.card { background: white; border: 2px solid var(--ink, #1f2937); border-radius: 16px; padding: 0.8rem 1rem; }
	.card p { margin: 0 0 0.6rem; }
	.tw { overflow-x: auto; }
	table { border-collapse: collapse; width: 100%; font-size: 0.95rem; }
	th, td { padding: 0.4rem 0.6rem; border-bottom: 1px solid #f3f4f6; text-align: left; }
	th { color: #6b7280; font-weight: 600; }
	.cw span, .cw i, .cw small { display: block; }
	.cw span { font-weight: 700; font-size: 1.05rem; }
	.cw i { color: #92400e; }
	.cw small { color: #4b5563; }
	.exl { background: #f9fafb; border-radius: 12px; padding: 0.5rem 0.8rem; margin: 0.3rem 0; display: flex; flex-direction: column; }
	.exl span { font-weight: 700; font-size: 1.05rem; }
	.exl i, .tr { color: #92400e; font-style: italic; }
	.exl small, .it { color: #4b5563; }
	.dots { display: flex; justify-content: center; gap: 0.4rem; margin: 0.7rem 0; }
	.dots button { width: 0.7rem; height: 0.7rem; border-radius: 50%; border: 2px solid var(--ink, #1f2937); background: white; padding: 0; cursor: pointer; }
	.dots button.on { background: var(--ink, #1f2937); }
	.tabs { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.5rem; }
	.tabs button { border: 2px solid var(--ink, #1f2937); background: white; border-radius: 12px; padding: 0.3rem 0.6rem; font: inherit; font-size: 0.9rem; cursor: pointer; }
	.tabs button.on { background: var(--blue, #dbeafe); font-weight: 700; }
	.scene { color: #6b7280; font-size: 0.9rem; margin: 0.4rem 0; }
	.toggles { display: flex; gap: 1rem; font-size: 0.9rem; margin-bottom: 0.3rem; }
	.lines { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.lines li { background: white; border-left: 6px solid var(--c); border-radius: 12px; padding: 0.5rem 0.8rem; }
	.who { font-size: 0.75rem; font-weight: 700; color: var(--c); text-transform: uppercase; }
	.t { font-size: 1.15rem; margin: 0.1rem 0 0; }
	.tr, .it { margin: 0.1rem 0 0; }
	.bar { height: 0.5rem; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
	.bar div { height: 100%; background: var(--cta, #f59e0b); transition: width 0.3s; }
	.inner, .next { display: flex; justify-content: space-between; gap: 0.5rem; margin-top: 0.8rem; }
	.next { border-top: 2px dashed #d1d5db; padding-top: 0.8rem; margin-top: 1.2rem; }
	.inner button, .next button { border: 2px solid var(--ink, #1f2937); background: white; border-radius: 12px; padding: 0.45rem 0.8rem; font: inherit; font-weight: 700; cursor: pointer; }
	.inner button:disabled { opacity: 0.35; cursor: default; }
	button.cta { background: var(--cta, #f59e0b); }
	.score { font-weight: 800; font-size: 1.1rem; margin-top: 0.8rem; }
	[hidden] { display: none !important; }
</style>
