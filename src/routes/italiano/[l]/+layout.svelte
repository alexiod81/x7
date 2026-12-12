<script lang="ts">
	// Corso di italiano per chi parla russo o inglese: gli abbonati della coppia ricevono le carte riservate.
	import { account, hasCourse } from '#lib/account.svelte';
	import { itState } from '#lib/itstate.svelte';
	import { loadExtra } from '#lib/italiano';
	let { data, children } = $props();
	$effect(() => {
		const token = account.session?.access_token;
		if (hasCourse(data.l === 'ru' ? 'itru' : 'iten') && token && !itState[data.l]) void loadExtra(data.l, token);
	});
</script>

{#key itState[data.l]}{@render children()}{/key}
