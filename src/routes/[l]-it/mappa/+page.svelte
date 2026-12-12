<script lang="ts">
	import MapView from '../../../lib/mappa/MapView.svelte';
	import type { PairId } from '#lib/pairs';
	let { data } = $props();
</script>

<svelte:head><title>Paroloop · {data.l === 'ru' ? 'Карта' : 'Map'}</title></svelte:head>
<MapView t={`${data.l}-it` as PairId} />
