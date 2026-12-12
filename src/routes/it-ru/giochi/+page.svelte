<script lang="ts">
	import Speed from '../../../lib/Speed.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
	import GamesView from '../../../lib/GamesView.svelte';
	import { playWord } from '#lib/content';
	import { LEVELS, makeRound, isRight, copyWords, ABC_RU } from '#lib/games';
</script>

<svelte:head><title>Paroloop · Giochi</title></svelte:head>

<h1>Giochi</h1>
<p class="speedrow"><Speed /></p>
<LoginGate what="i giochi" paid>
	<GamesView levels={LEVELS} {makeRound} {isRight} lang="ru" letter="Я" langName="russo" play={playWord} {copyWords} abc={ABC_RU} />
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
