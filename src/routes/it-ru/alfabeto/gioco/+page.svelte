<script lang="ts">
	import LetterCatch from '../../../../lib/LetterCatch.svelte';
	import GameIcon from '../../../../lib/GameIcon.svelte';
	import { SITE } from '#lib/site';
	const title = 'Acchiappa-lettere: gioco per imparare l’alfabeto russo';
	const desc = 'Un gioco veloce e gratuito per riconoscere le 33 lettere dell’alfabeto cirillico: senti la lettera, trovala e toccala prima che scada il tempo.';
	let playing = $state(false);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-ru/alfabeto/gioco`} />
</svelte:head>

<p><a href="/it-ru/alfabeto">← Alfabeto russo</a></p>
<h1 class="h"><GameIcon name="retino" letter="Ж" size={44} /> Acchiappa-lettere</h1>
{#if playing}
	<LetterCatch />
{:else}
	<p>Compare una lettera russa e la senti. Trovala tra le sei e toccala prima che la barra finisca. Le lettere sono 20, hai 3 vite, e il tempo si accorcia: più sei veloce, più punti fai.</p>
	<button class="primary" onclick={() => (playing = true)}>Gioca</button>
{/if}

<style>
	.h { display: flex; align-items: center; gap: 0.5rem; font-size: 1.4rem; }
</style>
