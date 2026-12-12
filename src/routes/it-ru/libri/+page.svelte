<script lang="ts">
	import LibriView from '../../../lib/mappa/LibriView.svelte';
	import { volumes, PUBLISHED } from '#lib/content';
	const books = volumes.map((v) => ({ v: v.volume, title: v.title_it ?? `Volume ${v.volume}`, readable: PUBLISHED.includes(v.volume), lang: 'it' }));
</script>

<svelte:head><title>Paroloop · Russo · Libri</title></svelte:head>
<LibriView t="it-ru" {books} />
