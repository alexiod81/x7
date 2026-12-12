<script lang="ts">
	import BasiList from '../../../lib/basi/BasiList.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
</script>

<svelte:head><title>Paroloop · English · Le basi di Lup</title></svelte:head>

<h1>🐌 Le basi di Lup · inglese</h1>
<p class="lead">Le cose che il Percorso A1 dà per scontate, spiegate da zero: una scheda per argomento, 5 minuti, con esempi da ascoltare e qualche domanda. Ogni unità del percorso ti dice quali basi ti servono.</p>

<LoginGate what="le basi di Lup" paid>
	<BasiList pair="en-it" />
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.lead { color: #4b5563; }
</style>
