<script lang="ts">
	import { account, hasCourse } from '#lib/account.svelte';
	import { enState } from '#lib/enstate.svelte';
	import { loadExtraEn } from '#lib/en';
	let { children } = $props();
	// abbonati: carichiamo le carte inglesi riservate (solo sulle pagine inglesi)
	$effect(() => {
		const token = account.session?.access_token;
		if (hasCourse('en') && token && !enState.ready) void loadExtraEn(token);
	});
</script>

{#key enState.ready}{@render children()}{/key}
