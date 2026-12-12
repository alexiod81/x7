<script lang="ts">
	import { account, hasCourse } from '#lib/account.svelte';
	import { loadTest, type Test } from '#lib/testA1';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import TestA1 from '../../../../lib/percorso/TestA1.svelte';
	let test = $state<Test | null>(null);
	let failed = $state(false);
	$effect(() => {
		const token = account.session?.access_token;
		if (!hasCourse('ru') || !token) return;
		void loadTest('ru-it', token).then((t) => {
			test = t;
			failed = !t;
		});
	});
</script>

<svelte:head><title>Paroloop · Russo · Test finale A1</title></svelte:head>

<p class="crumb"><a href="/it-ru/percorso">Percorso A1</a> › Test finale</p>
<h1>🏁 Test finale A1 · russo</h1>

<LoginGate what="il test finale A1" paid>
	{#if test}
		<TestA1 {test} pair="ru-it" base="/it-ru/percorso" />
	{:else if failed}
		<p>Non riesco a caricare il test. Riprova tra poco.</p>
	{:else}
		<p>Carico il test…</p>
	{/if}
</LoginGate>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0; }
</style>
