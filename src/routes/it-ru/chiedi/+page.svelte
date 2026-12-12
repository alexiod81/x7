<script lang="ts">
	import LoginGate from '../../../lib/LoginGate.svelte';
	import LupChat from '../../../lib/LupChat.svelte';
	const examples = ['Come si dice «buongiorno»?', 'Perché a volte «кошка» e a volte «кошку»?', 'Come si legge la lettera ы?', 'Correggi: Я живу в Рим.'];
</script>

<svelte:head><title>Paroloop · Chiedi a Lup</title></svelte:head>

<h1>Chiedi a Lup <small>russo</small></h1>
<LoginGate what="«Chiedi a Lup»" paid course="ru">
	<LupChat pair="ru-it" {examples} />
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	h1 small { font-size: 0.9rem; color: #6b7280; font-weight: 400; }
</style>
