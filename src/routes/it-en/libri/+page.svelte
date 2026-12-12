<script lang="ts">
	import LibriView from '../../../lib/mappa/LibriView.svelte';
	import { volumesEn, LAUNCH_EN } from '#lib/en';
	const books = volumesEn.map((v) => ({ v: v.volume, title: v.title_en, sub: v.title_it, readable: true, lang: 'en-GB' }));
</script>

<svelte:head><title>Paroloop · Inglese · Libri</title></svelte:head>
<LibriView t="it-en" {books} lead={`Ogni pagina si legge qui con la pronuncia e la traduzione; i volumi 1–2 hanno già l’audio. Su Amazon da ${LAUNCH_EN}.`} />
