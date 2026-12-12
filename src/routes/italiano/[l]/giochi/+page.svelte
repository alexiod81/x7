<script lang="ts">
	import Speed from '../../../../lib/Speed.svelte';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import GamesView from '../../../../lib/GamesView.svelte';
	import { levelsIt, makeRoundIt, isRightIt, copyWordsIt, playIt, loadSentences, ABC_IT } from '#lib/gamesIt';
	import { t } from '#lib/i18n.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	$effect(() => void loadSentences(l));
</script>

<svelte:head><title>Paroloop · {t('lang.it')} · {t('nav.games')}</title></svelte:head>

<h1>{t('nav.games')} · {t('lang.it')}</h1>
<p class="speedrow"><Speed /></p>
<LoginGate what={t('what.games')} paid>
	{#key l}
		<GamesView levels={levelsIt(l)} makeRound={makeRoundIt(l)} isRight={isRightIt} lang="it" letter="A" langName={t('lang.it_in')} play={playIt(l)} copyWords={copyWordsIt(l)} abc={ABC_IT} nat={l} />
	{/key}
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
