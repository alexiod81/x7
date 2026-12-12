<script lang="ts">
	import BasiList from '../../../../lib/basi/BasiList.svelte';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import { pairId } from '#lib/italiano';
	import { t, tr3 } from '#lib/i18n.svelte';
	let { data } = $props();
	const l = $derived(data.l);
</script>

<svelte:head><title>Paroloop · {t('lang.it')} · {t('nav.basics')}</title></svelte:head>

<h1>🐌 {tr3({ it: '', ru: 'Основы от Лупа', en: 'Lup’s basics' }, l)} · {t('lang.it')}</h1>
<p class="lead">{tr3({ it: '', ru: 'То, что курс A1 считает само собой разумеющимся, объяснено с нуля: одна карточка на тему, 5 минут, примеры с транскрипцией и несколько вопросов. Каждый урок курса подсказывает, какие основы ему нужны.', en: 'The things the A1 course takes for granted, explained from scratch: one page per topic, 5 minutes, examples with pronunciation and a few questions. Each unit tells you which basics it needs.' }, l)}</p>

<LoginGate what={t('what.basics')} paid>
	<BasiList pair={pairId(l)} />
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.lead { color: #4b5563; }
</style>
