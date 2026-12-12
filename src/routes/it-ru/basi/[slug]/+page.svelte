<script lang="ts">
	import { account, hasCourse } from '#lib/account.svelte';
	import { loadBasi, type Scheda } from '#lib/basi';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import BasiView from '../../../../lib/basi/BasiView.svelte';
	import { pr } from '#lib/pron';
	let { data } = $props();
	let s = $state<Scheda | null>(null);
	let failed = $state(false);
	$effect(() => {
		const token = account.session?.access_token;
		const slug = data.idx.slug; // letto qui (non nel .then) così «Scheda dopo» ricarica la scheda
		if (!hasCourse('ru') || !token) return;
		void loadBasi('ru-it', token).then((list) => {
			s = list?.find((x) => x.slug === slug) ?? null;
			failed = !s;
		});
	});
</script>

<svelte:head><title>Paroloop · Russo · {data.idx.title}</title></svelte:head>

<p class="crumb"><a href="/it-ru/basi">Le basi di Lup</a> › {data.idx.n}</p>
<h1>{data.idx.icon} {pr(data.idx.title)}</h1>

<LoginGate what="le basi di Lup" paid>
	{#if s}
		{#key s.slug}<BasiView {s} pair="ru-it" lang="ru" />{/key}
	{:else if failed}
		<p>Non riesco a caricare la scheda. Riprova tra poco.</p>
	{:else}
		<p>Carico la scheda…</p>
	{/if}
</LoginGate>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0; }
</style>
