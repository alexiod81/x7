<script lang="ts">
	import { t, tr3 } from '#lib/i18n.svelte';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import TestA1 from '../../../../lib/percorso/TestA1.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const x = (ru: string, en: string) => tr3({ it: '', ru, en }, l);
</script>

<svelte:head><title>Paroloop · {t('lang.it')} · {x('Итоговый тест A1', 'Final A1 test')}</title></svelte:head>

<p class="crumb"><a href={`/${l}-it/percorso`}>{t('nav.path')}</a> › {x('Итоговый тест', 'Final test')}</p>
<h1>🏁 {x('Итоговый тест A1 · итальянский', 'Final A1 test · Italian')}</h1>

<LoginGate what={x('итоговый тест A1', 'the final A1 test')} paid>
	{#key l}<TestA1 pair={l === 'ru' ? 'it-ru' : 'it-en'} base={`/${l}-it/percorso`} />{/key}
</LoginGate>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0; }
</style>
