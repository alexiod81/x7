<script lang="ts">
	import TappaView from '../../../../lib/mappa/TappaView.svelte';
	let { data } = $props();
</script>

<svelte:head><title>Paroloop · Tappa {data.u}</title></svelte:head>
{#key data.u}<TappaView t="it-ru" u={data.u} />{/key}
