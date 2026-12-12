<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	// Indice di «Le basi di Lup» (russo e inglese): tutte le schede previste, in ordine; quelle non pronte «in preparazione».
	import { onMount } from 'svelte';
	import { BASI, basiHref, doneKey } from '#lib/basi';
	import { pr } from '#lib/pron';
	let { pair }: { pair: string } = $props();
	const list = $derived(BASI[pair]);
	let done = $state<Record<string, boolean>>({});
	onMount(() => {
		for (const b of list) done[b.slug] = localStorage.getItem(doneKey(pair, b.slug)) === '1';
	});
</script>

<ol class="basi">
	{#each list as b (b.slug)}
		<li>
			{#if b.ready || b.href}
				<a href={basiHref(pair, b)}>
					<span class="ic">{b.icon}</span>
					<div><strong>{pr(b.title, pair.split('-')[0])}</strong><small>{t('b.units', { u: b.units.join(', ') })}{#if b.href} · {t('b.page_apart')}{/if}</small></div>
					{#if done[b.slug]}<span class="ok" title="✓">✓</span>{/if}
				</a>
			{:else}
				<div class="soon"><span class="ic">{b.icon}</span><div><strong>{pr(b.title, pair.split('-')[0])}</strong><small>{t('b.soon')} · {t('b.units', { u: b.units.join(', ') })}</small></div></div>
			{/if}
		</li>
	{/each}
</ol>

<style>
	.basi { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.basi a, .soon { display: flex; gap: 0.8rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 0.9rem; text-decoration: none; color: inherit; }
	.soon { opacity: 0.5; border-style: dashed; }
	.ic { font-size: 1.6rem; width: 2rem; text-align: center; }
	small { display: block; color: #6b7280; }
	.ok { margin-left: auto; color: #15803d; font-weight: 800; font-size: 1.3rem; }
</style>
