<script lang="ts">
	import Speed from '../../../lib/Speed.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
	import GamesView from '../../../lib/GamesView.svelte';
	import { playWordEn } from '#lib/en';
	import { LEVELS_EN, makeRoundEn, isRightEn, copyWordsEn, ABC_EN } from '#lib/gamesEn';
</script>

<svelte:head><title>Paroloop · Inglese · Giochi</title></svelte:head>

<h1>Giochi · inglese</h1>
<p class="speedrow"><Speed /></p>
<LoginGate what="i giochi" paid course="en">
	<GamesView levels={LEVELS_EN} makeRound={makeRoundEn} isRight={isRightEn} lang="en-GB" letter="A" langName="inglese" play={playWordEn} copyWords={copyWordsEn} abc={ABC_EN} />
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
