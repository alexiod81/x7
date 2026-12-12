<script lang="ts">
	let { k }: { k?: 'oggi' | 'mappa' | 'libri' | 'esplora' } = $props();
</script>

{#if k}
	<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		{#if k === 'oggi'}<circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
		{:else if k === 'mappa'}<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" />
		{:else if k === 'libri'}<path d="M2 5c4-1 7 0 10 2 3-2 6-3 10-2v14c-4-1-7 0-10 2-3-2-6-3-10-2z" /><path d="M12 7v14" />
		{:else}<circle cx="11" cy="11" r="7" /><path d="M16 16l5 5" />{/if}
	</svg>
{/if}
