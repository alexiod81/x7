<script lang="ts">
	import LoginGate from '../../../lib/LoginGate.svelte';
	import LupChat from '../../../lib/LupChat.svelte';
	const examples = ['Come si dice «buongiorno»?', 'Perché a volte «кошка» e a volte «кошку»?', 'Come si legge la lettera ы?', 'Correggi: Я живу в Рим.'];
</script>

<svelte:head><title>Paroloop · Chiedi a Lup</title></svelte:head>

<h1>Chiedi a Lup <span class="flag" role="img" aria-label="russo" title="Russo">🇷🇺</span></h1>
<LoginGate what="«Chiedi a Lup»" paid course="ru">
	<LupChat pair="ru-it" {examples} />
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.flag { font-size: 1.3rem; vertical-align: -0.1em; }
</style>
