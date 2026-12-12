<script lang="ts">
	import { tr3 } from '#lib/i18n.svelte';
	import { laneOf, setLane, LANE_LABEL, type Lane } from '#lib/mappa.svelte';
	const lane = $derived(laneOf());
	const LANES: Lane[] = ['kids', 'grown'];
</script>

<div class="lanes" role="group" aria-label={tr3({ it: 'Corsia', ru: 'Дорожка', en: 'Lane' })}>
	{#each LANES as l (l)}
		<button type="button" class:on={lane === l} aria-pressed={lane === l} onclick={() => setLane(l)}>{tr3(LANE_LABEL[l])}</button>
	{/each}
</div>

<style>
	.lanes { display: inline-flex; gap: 0.3rem; }
	button { border: 2px solid var(--ink); border-radius: 999px; background: white; font: inherit; font-weight: 800; padding: 0.2rem 0.9rem; cursor: pointer; color: var(--ink); min-height: 36px; }
	button.on { background: var(--cta); }
</style>
