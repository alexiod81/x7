<script lang="ts">
	import Leggi from '../../../../lib/leggi/Leggi.svelte';
	import { IT } from '#lib/leggi';
	import { SITE } from '#lib/site';
	import { tr3 } from '#lib/i18n.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const x = (ru: string, en: string) => tr3({ it: '', ru, en }, l);
	const title = $derived(x('Учимся читать и писать по-итальянски: слоги, слова и буквы', 'Learn to read and write Italian: syllables, words and letters'));
	const desc = $derived(x('Бесплатная игра для русскоговорящих: горка слогов (твёрдые и мягкие C и G), слова из книг по слогам и по буквам, латинские буквы пальцем.', 'A free game for English speakers: the syllable slide (hard and soft C and G), words from the books by syllables and letters, and letters to write with your finger.'));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/${l}-it/suoni/leggi`} />
	<link rel="alternate" hreflang="ru" href={`${SITE}/ru-it/suoni/leggi`} />
	<link rel="alternate" hreflang="en" href={`${SITE}/en-it/suoni/leggi`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:locale" content={l === 'ru' ? 'ru_RU' : 'en_GB'} />
</svelte:head>

<p><a href={`/${l}-it/suoni`}>← {x('Звуки итальянского', 'The sounds of Italian')}</a></p>
<h1>{x('Читаем и пишем по-итальянски', 'Read and write Italian')}</h1>
{#key l}<Leggi kit={IT[l]} uiLang={l} />{/key}

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
</style>
