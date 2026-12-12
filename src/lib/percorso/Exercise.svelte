<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	import { norm, type Exercise } from '#lib/percorso';
	import { settings } from '#lib/settings.svelte';
	let { e, lang, onanswer }: { e: Exercise; lang: string; onanswer?: (ok: boolean) => void } = $props();
	let picked = $state<number | null>(null);
	let built = $state<number[]>([]);
	let typed = $state('');
	let sent = $state(false);
	const done = $derived(
		e.type === 'choice' || e.type === 'listen' ? picked !== null : e.type === 'write' ? sent : built.length === e.words.length
	);
	const ok = $derived(
		e.type === 'choice' || e.type === 'listen'
			? picked === e.answer
			: e.type === 'write'
				? norm(typed) === norm(e.answer)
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
		if (e.type === 'order' && built.length === e.words.length) onanswer?.(ok);
	}
	const join = (ws: string[]) => ws.join(' ').replace(/ ([?.!,])/g, '$1');
</script>

<div class="ex" class:right={done && ok} class:wrong={done && !ok}>
	{#if e.type === 'choice'}
		<p class="q" {lang}>{e.q}</p>
		<div class="opts">
			{#each e.options as o, i (i)}
				<button type="button" {lang} class:sel={picked === i} class:good={picked !== null && i === e.answer} onclick={() => pick(i)}>{o}</button>
			{/each}
		</div>
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.answer', { a: e.options[e.answer] })} {#if e.why}<span>{e.why}</span>{/if}</p>{/if}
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
	{:else}
		{#if e.it}<p class="q">{t('ex.order_it', { t: e.it })}</p>{:else}<p class="q">{t('ex.order')}</p>{/if}
		<p class="built" {lang}>{join(built.map((i) => e.words[i])) || '…'}</p>
		<div class="opts">
			{#each e.words as w, i (i)}
				<button type="button" {lang} disabled={built.includes(i)} onclick={() => add(i)}>{w}</button>
			{/each}
			{#if built.length && !done}<button type="button" class="undo" onclick={() => (built = built.slice(0, -1))}>⌫</button>{/if}
		</div>
		{#if done}<p class="fb">{ok ? t('ex.right') : t('ex.say', { a: join(e.answer.split(' ')) })}</p>{/if}
	{/if}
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
	.fb { margin: 0.5rem 0 0; font-size: 0.95rem; }
	.fb span { color: #4b5563; display: block; margin-top: 0.2rem; }
</style>
