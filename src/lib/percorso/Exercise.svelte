<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	import type { Exercise } from '#lib/percorso';
	let { e, lang, onanswer }: { e: Exercise; lang: string; onanswer?: (ok: boolean) => void } = $props();
	let picked = $state<number | null>(null);
	let built = $state<number[]>([]);
	const done = $derived(e.type === 'choice' ? picked !== null : built.length === (e.type === 'order' ? e.words.length : 0));
	const ok = $derived(
		e.type === 'choice' ? picked === e.answer : built.map((i) => (e as { words: string[] }).words[i]).join(' ') === (e as { answer: string }).answer
	);
	function pick(i: number) {
		if (picked !== null) return;
		picked = i;
		onanswer?.(i === (e as { answer: number }).answer);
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
	.fb { margin: 0.5rem 0 0; font-size: 0.95rem; }
	.fb span { color: #4b5563; display: block; margin-top: 0.2rem; }
</style>
