<script lang="ts">
	import LoginGate from '../../../lib/LoginGate.svelte';
	import LupChat from '../../../lib/LupChat.svelte';
	const examples = ['Come si dice «buongiorno»?', 'Quando si usa «a» e quando «an»?', 'Come si pronuncia «three»?', 'Correggi: She have a cat.'];
</script>

<svelte:head><title>Paroloop · Ask Lup</title></svelte:head>

<h1>Chiedi a Lup <span class="flag" role="img" aria-label="inglese" title="Inglese">🇬🇧</span></h1>
<LoginGate what="«Chiedi a Lup»" paid course="en">
	<LupChat pair="en-it" {examples} />
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.flag { font-size: 1.3rem; vertical-align: -0.1em; }
</style>
