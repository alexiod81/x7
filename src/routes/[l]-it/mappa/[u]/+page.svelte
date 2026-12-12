<script lang="ts">
	import TappaView from '../../../../lib/mappa/TappaView.svelte';
	import type { PairId } from '#lib/pairs';
	let { data } = $props();
</script>

<svelte:head><title>Paroloop · {data.u}</title></svelte:head>
{#key data.u}<TappaView t={`${data.l}-it` as PairId} u={data.u} />{/key}
