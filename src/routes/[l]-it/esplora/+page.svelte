<script lang="ts">
	import EsploraView from '../../../lib/mappa/EsploraView.svelte';
	import type { PairId } from '#lib/pairs';
	let { data } = $props();
</script>

<svelte:head><title>Paroloop · {data.l === 'ru' ? 'Обзор' : 'Explore'}</title></svelte:head>
<EsploraView t={`${data.l}-it` as PairId} />
