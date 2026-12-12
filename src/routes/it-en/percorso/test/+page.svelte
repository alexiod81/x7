<script lang="ts">
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import TestA1 from '../../../../lib/percorso/TestA1.svelte';
</script>

<svelte:head><title>Paroloop · English · Test finale A1</title></svelte:head>

<p class="crumb"><a href="/it-en/percorso">Percorso A1</a> › Test finale</p>
<h1>🏁 Test finale A1 · inglese</h1>

<LoginGate what="il test finale A1" paid>
	<TestA1 pair="en-it" base="/it-en/percorso" />
</LoginGate>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0; }
</style>
