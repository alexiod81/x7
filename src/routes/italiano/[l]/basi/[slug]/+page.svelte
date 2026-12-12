<script lang="ts">
	import { account, hasCourse } from '#lib/account.svelte';
	import { loadBasi, type Scheda } from '#lib/basi';
	import { pairId } from '#lib/italiano';
	import { t, tr3 } from '#lib/i18n.svelte';
	import LoginGate from '../../../../../lib/LoginGate.svelte';
	import BasiView from '../../../../../lib/basi/BasiView.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	let s = $state<Scheda | null>(null);
	let failed = $state(false);
	$effect(() => {
		const token = account.session?.access_token;
		const slug = data.idx.slug;
		if (!hasCourse(l === 'ru' ? 'itru' : 'iten') || !token) return;
		void loadBasi(pairId(l), token).then((list) => {
			s = list?.find((x) => x.slug === slug) ?? null;
			failed = !s;
		});
	});
</script>

<svelte:head><title>Paroloop · {t('lang.it')} · {data.idx.title}</title></svelte:head>

<p class="crumb"><a href={`/italiano/${l}/basi`}>{t('nav.basics')}</a> › {data.idx.n}</p>
<h1>{data.idx.icon} {data.idx.title}</h1>

<LoginGate what={t('what.card')} paid>
	{#if s}
		{#key s.slug}<BasiView {s} pair={pairId(l)} lang="it" />{/key}
	{:else if failed}
		<p>{tr3({ it: '', ru: 'Не получается загрузить карточку. Попробуйте чуть позже.', en: 'I can’t load this page. Please try again shortly.' }, l)}</p>
	{:else}
		<p>{t('gate.loading')}</p>
	{/if}
</LoginGate>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0; }
</style>
