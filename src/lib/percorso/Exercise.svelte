<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	import { norm, type Exercise } from '#lib/percorso';
	import { settings } from '#lib/settings.svelte';
	import { pr } from '#lib/pron';
	import SegnalaLink from '../SegnalaLink.svelte';
	let { e, lang, onanswer }: { e: Exercise; lang: string; onanswer?: (ok: boolean) => void } = $props();
	let picked = $state<number | null>(null);
	let built = $state<number[]>([]);
	let typed = $state('');
	let sent = $state(false);
	let typing = $state(false); // dettato: scrivo io invece delle parole
	const need = $derived(e.type === 'dictation' ? e.answer.split(' ').length : e.type === 'order' ? e.words.length : 0);
	const sameWords = (a: string, b: string) => a.split(/\s+/).map(norm).filter(Boolean).join(' ') === b.split(/\s+/).map(norm).filter(Boolean).join(' ');
	const done = $derived(
		e.type === 'choice' || e.type === 'listen'
			? picked !== null
			: e.type === 'write' || e.type === 'form' || (e.type === 'dictation' && typing)
				? sent
				: built.length === need
	);
	const ok = $derived(
		e.type === 'choice' || e.type === 'listen'
			? picked === e.answer
			: e.type === 'write' || e.type === 'form'
				? norm(typed) === norm(e.answer) || sameWords(typed, e.answer)
				: e.type === 'dictation'
					? sameWords(typing ? typed : built.map((i) => e.words[i]).join(' '), e.answer)
					: built.map((i) => e.words[i]).join(' ') === e.answer
	);
	function pick(i: number) {
		if (picked !== null) return;
		picked = i;
		onanswer?.(i === (e as { answer: number }).answer);
	}
	function send() {
		if (sent || !typed.trim()) return;
		sent = true;
		onanswer?.(ok);
		if (e.type === 'write') say(e.before + e.answer + e.after);
		if (e.type === 'form') say(e.answer);
	}
	// voce del dispositivo nella lingua che si impara (gli esercizi generati non hanno audio registrato)
	const VOICE: Record<string, string> = { ru: 'ru-RU', en: 'en-GB', 'en-GB': 'en-GB', it: 'it-IT' };
	function say(text: string) {
		if (typeof speechSynthesis === 'undefined') return;
		speechSynthesis.cancel();
		const u = new SpeechSynthesisUtterance(text.replace(/\u0301/g, ''));
		u.lang = VOICE[lang] ?? lang;
		const vs = speechSynthesis.getVoices();
		const v = vs.find((x) => x.lang === u.lang) ?? vs.find((x) => x.lang.startsWith(u.lang.slice(0, 2)));
		if (v) u.voice = v;
		u.rate = 0.85 * settings.speed;
		speechSynthesis.speak(u);
	}
	function add(i: number) {
		if (done || built.includes(i)) return;
		built = [...built, i];
		if ((e.type === 'order' || e.type === 'dictation') && built.length === need) onanswer?.(ok);
	}
	/** testo dell'esercizio per la segnalazione d'errore (dove si trova esattamente) */
	const exText = $derived(
		e.type === 'choice' ? e.q
			: e.type === 'write' ? `${e.before}___${e.after}`
				: e.type === 'form' ? `${e.base} (${e.hint})`
					: e.type === 'listen' || e.type === 'dictation' ? e.say
						: e.answer
	);
	const join = (ws: string[]) => ws.join(' ').replace(/ ([?.!,])/g, '$1');
</script>

<div class="ex" class:right={done && ok} class:wrong={done && !ok}>
	{#if e.type === 'choice'}
		<p class="q" {lang}>{e.q}</p>
		{#if settings.showTr && e.qtr}<p class="ptr q2">{e.qtr}</p>{/if}
		<div class="opts">
			{#each e.options as o, i (i)}
				<button type="button" {lang} class:sel={picked === i} class:good={picked !== null && i === e.answer} onclick={() => pick(i)}>{o}{#if settings.showTr && e.otr?.[i]}<i class="ptr" lang="it">{e.otr[i]}</i>{/if}</button>
			{/each}
		</div>
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.answer', { a: e.options[e.answer] })} {#if e.why}<span>{pr(e.why, lang)}</span>{/if}</p>{/if}
	{:else if e.type === 'listen'}
		<p class="q">{t('ex.listen')}</p>
		<button type="button" class="play" onclick={() => say(e.say)}>🔊 {t('ex.play')}</button>
		<div class="opts col">
			{#each e.options as o, i (i)}
				<button type="button" class:sel={picked === i} class:good={picked !== null && i === e.answer} onclick={() => pick(i)}>{o}</button>
			{/each}
		</div>
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.answer', { a: e.options[e.answer] })} <span {lang}>{e.say}</span></p>{/if}
	{:else if e.type === 'write'}
		<p class="q">{t('ex.write', { t: e.it })}</p>
		<p class="gap" {lang}>{e.before}<input {lang} bind:value={typed} disabled={sent} size={Math.max(4, e.answer.length)} autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown={(ev) => ev.key === 'Enter' && send()} />{e.after}</p>
		{#if e.tiles && !sent}
			<div class="opts tiles">
				{#each e.tiles as c, i (i)}<button type="button" {lang} onclick={() => (typed += c)}>{c}</button>{/each}
				<button type="button" class="undo" onclick={() => (typed = typed.slice(0, -1))}>⌫</button>
			</div>
		{/if}
		{#if !sent}<button type="button" class="check" disabled={!typed.trim()} onclick={send}>{t('ex.check')}</button>{/if}
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.answer', { a: e.answer })}</p>{/if}
	{:else if e.type === 'form'}
		<p class="q">{t('ex.form')}</p>
		<p class="base"><span {lang}>{e.base}</span>{#if e.it}<small>{e.it}</small>{/if}</p>
		{#if e.hint}<p class="hintl">→ {e.hint}</p>{/if}
		<p class="gap" {lang}><input {lang} bind:value={typed} disabled={sent} size={Math.max(6, e.answer.length + 2)} autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown={(ev) => ev.key === 'Enter' && send()} /></p>
		{#if e.tiles && !sent}
			<div class="opts tiles">
				{#each e.tiles as c, i (i)}<button type="button" {lang} onclick={() => (typed += c)}>{c}</button>{/each}
				<button type="button" onclick={() => (typed += ' ')}>␣</button>
				<button type="button" class="undo" onclick={() => (typed = typed.slice(0, -1))}>⌫</button>
			</div>
		{/if}
		{#if !sent}<button type="button" class="check" disabled={!typed.trim()} onclick={send}>{t('ex.check')}</button>{/if}
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.answer', { a: e.answer })}</p>{/if}
	{:else if e.type === 'dictation'}
		<p class="q">{t('ex.dictation')}</p>
		<button type="button" class="play" onclick={() => say(e.say)}>🔊 {t('ex.play')}</button>
		<button type="button" class="slow" onclick={() => { const s0 = settings.speed; settings.speed = s0 * 0.7; say(e.say); settings.speed = s0; }}>🐢</button>
		{#if typing}
			<p class="gap" {lang}><input class="wide" {lang} bind:value={typed} disabled={sent} autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown={(ev) => ev.key === 'Enter' && send()} /></p>
			{#if !sent}<button type="button" class="check" disabled={!typed.trim()} onclick={send}>{t('ex.check')}</button>{/if}
		{:else}
			<p class="built" {lang}>{join(built.map((i) => e.words[i])) || '…'}</p>
			<div class="opts">
				{#each e.words as w, i (i)}
					<button type="button" {lang} disabled={built.includes(i) || done} onclick={() => add(i)}>{w}</button>
				{/each}
				{#if built.length && !done}<button type="button" class="undo" onclick={() => (built = built.slice(0, -1))}>⌫</button>{/if}
			</div>
		{/if}
		{#if !done && !built.length}<button type="button" class="mode" onclick={() => (typing = !typing)}>{typing ? t('ex.dict_tiles') : t('ex.dict_type')}</button>{/if}
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.answer', { a: e.say })} <span>{e.it}</span></p>{/if}
	{:else}
		{#if e.it}<p class="q">{t('ex.order_it', { t: e.it })}</p>{:else}<p class="q">{t('ex.order')}</p>{/if}
		<p class="built" {lang}>{join(built.map((i) => e.words[i])) || '…'}</p>
		{#if settings.showTr && e.wtr && built.length}<p class="ptr q2">{join(built.map((i) => e.wtr?.[i] || e.words[i]))}</p>{/if}
		<div class="opts">
			{#each e.words as w, i (i)}
				<button type="button" {lang} disabled={built.includes(i)} onclick={() => add(i)}>{w}{#if settings.showTr && e.wtr?.[i]}<i class="ptr" lang="it">{e.wtr[i]}</i>{/if}</button>
			{/each}
			{#if built.length && !done}<button type="button" class="undo" onclick={() => (built = built.slice(0, -1))}>⌫</button>{/if}
		</div>
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.say', { a: join(e.answer.split(' ')) })}</p>{/if}
	{/if}
	<div class="rep"><SegnalaLink detail={`«${exText}»`} /></div>
</div>

<style>
	.ex { background: white; border-radius: 16px; padding: 0.8rem 0.9rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); border-left: 6px solid #e5e7eb; }
	.right { border-left-color: #3e8e6e; }
	.wrong { border-left-color: #c2510f; }
	.q { font-size: 1.1rem; margin: 0 0 0.5rem; font-weight: 700; }
	.opts { display: flex; flex-wrap: wrap; gap: 0.4rem; }
	button { border: 2px solid var(--ink); border-radius: 999px; background: #fff8ee; padding: 0.35rem 0.85rem; font: inherit; cursor: pointer; }
	button:disabled { opacity: 0.35; }
	.sel { background: #fde2d0; }
	.good { background: #d6f0e3; }
	.undo { border-style: dashed; }
	.built { min-height: 1.6rem; font-size: 1.1rem; margin: 0 0 0.5rem; border-bottom: 2px dashed #d1d5db; }
	.col { flex-direction: column; align-items: stretch; }
	.col button { border-radius: 12px; text-align: left; }
	.play { margin-bottom: 0.6rem; background: #dbeafe; font-weight: 700; }
	.gap { font-size: 1.15rem; line-height: 2; margin: 0 0 0.5rem; }
	.gap input { font: inherit; border: 0; border-bottom: 2px solid var(--ink); background: #fff8ee; padding: 0 0.3rem; margin: 0 0.15rem; }
	.tiles button { min-width: 2.4rem; padding: 0.3rem 0.5rem; }
	.check { margin-top: 0.5rem; background: var(--cta, #fde2d0); font-weight: 700; }
	.base { margin: 0 0 0.3rem; font-size: 1.2rem; font-weight: 700; }
	.base small { display: block; font-size: 0.85rem; font-weight: 400; color: #4b5563; }
	.hintl { margin: 0 0 0.3rem; color: #4b5563; }
	.wide { width: 100%; box-sizing: border-box; }
	.slow { margin: 0 0 0.6rem 0.3rem; background: #dbeafe; }
	.mode { margin-top: 0.5rem; border-style: dashed; font-size: 0.85rem; }
	.fb { margin: 0.5rem 0 0; font-size: 0.95rem; }
	/* pronuncia in caratteri latini sotto il cirillico (stesso colore delle schede) */
	.ptr { display: block; font-size: 0.8em; font-style: italic; color: #8a4b12; line-height: 1.2; }
	.q2 { margin: -0.35rem 0 0.5rem; font-size: 0.95rem; }
	.rep { text-align: right; }
	.rep :global(.segnala-link) { margin-top: 0.3rem; }
	.fb span { color: #4b5563; display: block; margin-top: 0.2rem; }
</style>
