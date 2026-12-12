<script lang="ts">
	import Leggi from '../../../../lib/leggi/Leggi.svelte';
	import { RU } from '#lib/leggi';
	import { SITE } from '#lib/site';
	const title = 'Imparare a leggere e scrivere il russo: sillabe, parole e lettere in cirillico';
	const desc = 'Gioco gratuito per leggere e scrivere il russo partendo dall’italiano: lo scivolo delle sillabe (consonanti dure e morbide), le parole dei libri da comporre e le lettere cirilliche da scrivere col dito.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-ru/alfabeto/leggi`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<p><a href="/it-ru/alfabeto">← Alfabeto russo</a></p>
<h1>Leggi e scrivi il russo</h1>
<Leggi kit={RU} uiLang="it" />

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
</style>
