<script lang="ts">
	// Pratica della tappa (fase 3, 12/12/2026): Leggi · Ascolta e scrivi · Parla · Scrivi.
	// Quasi tutto è generato da testi già approvati (dialoghi, esempi di Lup, libro, forme del lessico);
	// le letture e i compiti di scrittura vengono dalla tappa (campi readings / writing), se ci sono.
	import { t } from '#lib/i18n.svelte';
	import { pr } from '#lib/pron';
	import { onMount } from 'svelte';
	import { type Unit, extraExercises, formExercises, dictations, aloudLines, bookExercises, rolePlay } from '#lib/percorso';
	import { character } from '#lib/content';
	import { CONTENT, bookReadable } from '#lib/mappa.svelte';
	import type { PairId } from '#lib/pairs';
	import { settings, saveSettings } from '#lib/settings.svelte';
	import { logEvent } from '#lib/account.svelte';
	import { ask, render } from '#lib/lup';
	import Exercise from './Exercise.svelte';
	import Pronuncia from '../Pronuncia.svelte';
	let { u, pair, lang, part }: { u: Unit; pair: string; lang: string; part: string } = $props();

	const VOICE: Record<string, string> = { ru: 'ru-RU', en: 'en-GB', 'en-GB': 'en-GB', it: 'it-IT' };
	function say(text: string, slow = 1) {
		if (typeof speechSynthesis === 'undefined') return;
		speechSynthesis.cancel();
		const m = new SpeechSynthesisUtterance(text.replace(/́/g, ''));
		m.lang = VOICE[lang] ?? lang;
		const vs = speechSynthesis.getVoices();
		const v = vs.find((x) => x.lang === m.lang) ?? vs.find((x) => x.lang.startsWith(m.lang.slice(0, 2)));
		if (v) m.voice = v;
		m.rate = 0.85 * settings.speed * slow;
		speechSynthesis.speak(m);
	}
	const lk = $derived(lang === 'en-GB' ? 'en' : lang);
	const ans = (kind: string, i: number, ok: boolean) => void logEvent('a1_answer', `${pair}:u${u.unit}:${kind}${i + 1}`, { ok });

	// ---------- Leggi ----------
	let rp = $state(0);
	// «Dal libro» solo se il libro della tappa si può già leggere in questo corso (volumi pubblicati)
	const track = $derived(Object.entries(CONTENT).find(([, c]) => c === pair)?.[0] as PairId | undefined);
	const book = $derived(track && bookReadable(track, u.book) ? bookExercises(u) : []);
	let bp = $state(0);
	// ---------- Ascolta e scrivi ----------
	// prima «ascolta e scegli» (più facile), poi i dettati: tutto ascolto, una sola sequenza
	const dict = $derived([...extraExercises(u, lk).filter((e) => e.type === 'listen'), ...dictations(u)]);
	let dp = $state(0);
	const forms = $derived(formExercises(u, lk));
	let fp = $state(0);
	// ---------- Parla ----------
	const aloud = $derived(aloudLines(u));
	let ap = $state(0);
	let rd = $state(0); // dialogo del gioco di ruolo
	const role = $derived(rolePlay(u, rd));
	let rt = $state(0); // battuta a cui si è arrivati
	let rpick = $state<number | null>(null);
	function roleNext() {
		rpick = null;
		rt++;
		while (rt < role.turns.length && !role.turns[rt].options) rt++;
	}
	function roleStart(d: number) {
		rd = d;
		rt = 0;
		rpick = null;
		while (rt < role.turns.length && !role.turns[rt].options) rt++;
	}
	$effect(() => {
		void u;
		roleStart(0);
	});
	// ---------- Scrivi ----------
	const tasks = $derived(
		u.writing?.length
			? u.writing
			: u.cando.slice(0, 3).map((c) => ({ task: t('p.cando_task', { c }), use: [] as string[], model: [] }))
	);
	let wp = $state(0);
	let text = $state<string[]>([]);
	let showModel = $state(false);
	let lupReply = $state('');
	let lupBusy = $state(false);
	const wKey = (i: number) => `paroloop.scrivi.${pair}.${u.unit}.${i}`;
	onMount(() => {
		text = tasks.map((_, i) => localStorage.getItem(wKey(i)) ?? '');
	});
	function saveText(i: number) {
		localStorage.setItem(wKey(i), text[i] ?? '');
	}
	const canLup = $derived(pair === 'ru-it' || pair === 'en-it');
	async function lup() {
		const x = (text[wp] ?? '').trim();
		if (!x || lupBusy) return;
		lupBusy = true;
		lupReply = '';
		const a = await ask(pair as 'ru-it' | 'en-it', [{ role: 'user', content: t('p.write_lup_q', { task: tasks[wp].task, text: x }).slice(0, 500) }], `percorso/${u.unit}#scrivi`);
		lupBusy = false;
		lupReply = a.ok ? a.reply : a.message;
		void logEvent('a1_write', `${pair}:u${u.unit}:w${wp + 1}`, { lup: a.ok });
	}
	const name = (who: string) => character(who).name;
</script>

{#if part === 'leggi'}
	<section>
		<h2>📖 {t('p.read_h')}</h2>
		<div class="toggles">
			<label><input type="checkbox" bind:checked={settings.showTr} onchange={saveSettings} /> {t('u.pron')}</label>
			<label><input type="checkbox" bind:checked={settings.showIt} onchange={saveSettings} /> {t('u.transl')}</label>
		</div>
		{#if u.readings?.length}
			<div class="tabs">
				{#each u.readings as r, i (i)}<button type="button" class:on={i === rp} onclick={() => (rp = i)}><span {lang}>{i + 1}. {r.title}</span></button>{/each}
			</div>
			{#each u.readings as r, k (k)}
				<div hidden={k !== rp}>
					{#if r.intro}<p class="scene">{pr(r.intro, lang)}</p>{/if}
					<div class="card text">
						{#each r.lines as l, i (i)}
							<p class="rl">
								<span {lang}>{l.t}</span> <button type="button" class="say" aria-label={t('u.listen')} onclick={() => say(l.t)}>🔊</button>
								{#if settings.showTr}<i>{l.tr}</i>{/if}
								{#if settings.showIt}<small>{l.it}</small>{/if}
							</p>
						{/each}
					</div>
					{#if r.questions.length}
						<h3>{t('p.questions')}</h3>
						<div class="list">
							{#each r.questions as e, i (i)}<Exercise {e} {lang} onanswer={(ok) => ans(`r${k + 1}q`, i, ok)} />{/each}
						</div>
					{/if}
				</div>
			{/each}
		{:else}
			<p class="hint">{t('p.read_none')}</p>
		{/if}
	</section>
{:else if part === 'frasi'}
	{#if book.length}
		<section>
			<h2>📚 {t('p.book_h')}</h2>
			<p class="hint">{t('p.book_hint')}</p>
			{#each book as e, i (i)}<div hidden={i !== bp}><Exercise {e} {lang} onanswer={(ok) => ans('libro', i, ok)} /></div>{/each}
			<div class="inner">
				<button type="button" disabled={bp === 0} onclick={() => bp--}>{t('u.prev')}</button>
				<span class="pager">{bp + 1} / {book.length}</span>
				{#if bp < book.length - 1}<button type="button" class="cta" onclick={() => bp++}>{t('u.next')}</button>{:else}<span></span>{/if}
			</div>
		</section>
	{/if}
{:else if part === 'ascolta'}
	<section>
		<h2>🎧 {t('u.listenw')}</h2>
		<p class="hint">{t('p.dict_hint')}</p>
		<div class="bar"><div style={`width:${((dp + 1) / Math.max(1, dict.length)) * 100}%`}></div></div>
		{#each dict as e, i (i)}<div hidden={i !== dp}><Exercise {e} {lang} onanswer={(ok) => ans('dettato', i, ok)} /></div>{/each}
		<div class="inner">
			<button type="button" disabled={dp === 0} onclick={() => dp--}>{t('u.prev')}</button>
			<span class="pager">{dp + 1} / {dict.length}</span>
			{#if dp < dict.length - 1}<button type="button" class="cta" onclick={() => dp++}>{t('u.next')}</button>{:else}<span></span>{/if}
		</div>
	</section>
{:else if part === 'forme'}
	{#if forms.length}
		<section>
			<h2>🔧 {t('p.forms_h')}</h2>
			<p class="hint">{t('p.forms_hint')}</p>
			{#each forms as e, i (i)}<div hidden={i !== fp}><Exercise {e} {lang} onanswer={(ok) => ans('forma', i, ok)} /></div>{/each}
			<div class="inner">
				<button type="button" disabled={fp === 0} onclick={() => fp--}>{t('u.prev')}</button>
				<span class="pager">{fp + 1} / {forms.length}</span>
				{#if fp < forms.length - 1}<button type="button" class="cta" onclick={() => fp++}>{t('u.next')}</button>{:else}<span></span>{/if}
			</div>
		</section>
	{/if}
{:else if part === 'parla'}
	<section>
		<h2>🎤 {t('p.aloud_h')}</h2>
		<p class="hint">{t('p.aloud_hint')}</p>
		{#if aloud.length}
			{@const l = aloud[ap]}
			<div class="card">
				<p class="rl big"><span {lang}>{l.t}</span><span class="row"><button type="button" class="say" aria-label={t('u.listen')} onclick={() => say(l.t)}>🔊</button><button type="button" class="say" onclick={() => say(l.t, 0.7)}>🐢</button></span>
					{#if settings.showTr}<i>{l.tr}</i>{/if}<small>{l.it}</small></p>
				<Pronuncia text={l.t} pair={pair as 'ru-it'} item={`${pair}:u${u.unit}:voce${ap + 1}`} maxMs={7000} onplay={() => say(l.t)} />
			</div>
			<div class="inner">
				<button type="button" disabled={ap === 0} onclick={() => ap--}>{t('u.prev')}</button>
				<span class="pager">{ap + 1} / {aloud.length}</span>
				{#if ap < aloud.length - 1}<button type="button" class="cta" onclick={() => ap++}>{t('u.next')}</button>{:else}<span></span>{/if}
			</div>
		{/if}
	</section>
{:else if part === 'ruolo'}
	<section>
		<h2>🎭 {t('p.role_h')}</h2>
		<div class="tabs">
			{#each u.dialogues as d, i (i)}<button type="button" class:on={i === rd} onclick={() => roleStart(i)}><span {lang}>{i + 1}. {d.title}</span></button>{/each}
		</div>
		<p class="hint">{t('p.role_hint', { who: name(role.me) })}</p>
		<ol class="lines">
			{#each role.turns.slice(0, Math.min(rt, role.turns.length)) as x, i (i)}
				<li style={`--c:${character(x.line.who).color}`} class:mine={x.line.who === role.me}>
					<span class="who">{name(x.line.who)} <button type="button" class="say" onclick={() => say(x.line.t)}>🔊</button></span>
					<p class="t" {lang}>{x.line.t}</p>
					{#if settings.showIt}<p class="it">{x.line.it}</p>{/if}
				</li>
			{/each}
		</ol>
		{#if rt < role.turns.length}
			{@const x = role.turns[rt]}
			<div class="card turn" style={`--c:${character(role.me).color}`}>
				<p class="who">{name(role.me)} · {x.line.it}</p>
				<div class="opts">
					{#each x.options ?? [] as o, i (i)}
						<button type="button" {lang} class:good={rpick !== null && i === x.answer} class:sel={rpick === i} disabled={rpick !== null} onclick={() => { rpick = i; ans(`ruolo${rd + 1}-`, rt, i === x.answer); }}>{o}</button>
					{/each}
				</div>
				{#if rpick !== null}
					<Pronuncia text={x.line.t} pair={pair as 'ru-it'} item={`${pair}:u${u.unit}:ruolo${rd + 1}.${rt + 1}`} maxMs={7000} onplay={() => say(x.line.t)} />
					<button type="button" class="cta nx" onclick={roleNext}>{t('u.next')}</button>
				{/if}
			</div>
		{:else}
			<button type="button" class="nx" onclick={() => roleStart(rd)}>↻ {t('p.role_again')}</button>
		{/if}
	</section>
{:else if part === 'scrivi'}
	<section>
		<h2>✍️ {t('p.write_h')}</h2>
		<div class="tabs">
			{#each tasks as _, i (i)}<button type="button" class:on={i === wp} onclick={() => { wp = i; showModel = false; lupReply = ''; }}>{i + 1}</button>{/each}
		</div>
		<div class="card">
			<p class="task">{pr(tasks[wp].task, lang)}</p>
			{#if tasks[wp].use?.length}<p class="hint">{t('p.write_use')} <span {lang}>{tasks[wp].use?.join(' · ')}</span></p>{/if}
			<textarea {lang} rows="5" placeholder={t('p.write_ph')} bind:value={text[wp]} oninput={() => saveText(wp)} autocapitalize="sentences" spellcheck="false"></textarea>
			<p class="hint">{t('p.write_saved')}</p>
			<div class="opts">
				{#if tasks[wp].model.length}<button type="button" onclick={() => (showModel = !showModel)}>{t('p.write_model')}</button>{/if}
				{#if canLup}<button type="button" class="cta" disabled={lupBusy || !(text[wp] ?? '').trim()} onclick={lup}>{lupBusy ? '…' : t('p.write_lup')}</button>{/if}
			</div>
			{#if showModel}
				<div class="model">
					{#each tasks[wp].model as l, i (i)}<p class="rl"><span {lang}>{l.t}</span>{#if settings.showTr}<i>{l.tr}</i>{/if}<small>{l.it}</small></p>{/each}
				</div>
			{/if}
			{#if lupReply}<div class="lup">{@html render(lupReply)}</div>{/if}
		</div>
	</section>
{/if}

<style>
	section { margin: 1rem 0; }
	h2 { font-size: 1.15rem; margin: 0 0 0.5rem; }
	h3 { font-size: 1rem; margin: 0.8rem 0 0.4rem; }
	.hint, .pager { color: #6b7280; font-size: 0.85rem; margin: 0.2rem 0 0.5rem; }
	.toggles { display: flex; gap: 1rem; font-size: 0.9rem; margin-bottom: 0.3rem; }
	.tabs { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.5rem; }
	.tabs button { border: 2px solid var(--ink, #1f2937); background: white; border-radius: 12px; padding: 0.3rem 0.6rem; font: inherit; font-size: 0.9rem; cursor: pointer; }
	.tabs button.on { background: var(--blue, #dbeafe); font-weight: 700; }
	.card { background: white; border: 2px solid var(--ink, #1f2937); border-radius: 16px; padding: 0.8rem 1rem; }
	.scene { color: #6b7280; font-size: 0.9rem; margin: 0.4rem 0; }
	.rl { margin: 0 0 0.6rem; display: flex; flex-direction: column; }
	.rl span { font-size: 1.1rem; }
	.rl.big span { font-size: 1.3rem; font-weight: 700; }
	.rl i { color: #92400e; }
	.rl small { color: #4b5563; }
	.rl .say { align-self: flex-start; }
	.rl .row { display: flex; gap: 0.6rem; font-size: 1.1rem; }
	.say { border: 0; background: none; cursor: pointer; font-size: 1rem; padding: 0 0.2rem; }
	.list { display: grid; gap: 0.6rem; }
	.bar { height: 0.5rem; background: #e5e7eb; border-radius: 999px; overflow: hidden; margin-bottom: 0.5rem; }
	.bar div { height: 100%; background: var(--cta, #f59e0b); }
	.inner { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-top: 0.8rem; }
	.inner button, .nx { border: 2px solid var(--ink, #1f2937); background: white; border-radius: 12px; padding: 0.45rem 0.8rem; font: inherit; font-weight: 700; cursor: pointer; }
	.inner button:disabled { opacity: 0.35; }
	button.cta { background: var(--cta, #f59e0b); }
	.lines { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.lines li { background: white; border-left: 6px solid var(--c); border-radius: 12px; padding: 0.5rem 0.8rem; }
	.lines li.mine { background: #fff8ee; }
	.who { font-size: 0.75rem; font-weight: 700; color: var(--c); text-transform: uppercase; margin: 0 0 0.3rem; }
	.t { font-size: 1.1rem; margin: 0.1rem 0 0; }
	.it { margin: 0.1rem 0 0; color: #4b5563; }
	.turn { border-left: 6px solid var(--c); margin-top: 0.5rem; }
	.opts { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.4rem 0; }
	.opts button { border: 2px solid var(--ink, #1f2937); border-radius: 12px; background: #fff8ee; padding: 0.4rem 0.8rem; font: inherit; cursor: pointer; text-align: left; }
	.opts button:disabled { cursor: default; opacity: 1; color: inherit; }
	.sel { background: #fde2d0 !important; }
	.good { background: #d6f0e3 !important; }
	.nx { margin-top: 0.6rem; }
	.task { font-weight: 700; margin: 0 0 0.4rem; }
	textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 1.05rem; border: 2px solid var(--ink, #1f2937); border-radius: 12px; padding: 0.5rem; background: #fffdf8; }
	.model { background: #f9fafb; border-radius: 12px; padding: 0.6rem 0.8rem; margin-top: 0.5rem; }
	.lup { background: #ecfccb; border-radius: 12px; padding: 0.6rem 0.8rem; margin-top: 0.5rem; line-height: 1.45; }
	[hidden] { display: none !important; }
</style>
