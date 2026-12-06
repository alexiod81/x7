<script lang="ts">
	import { onMount } from 'svelte';
	import { initSettings } from '#lib/settings.svelte';
	let { children } = $props();
	onMount(initSettings);
</script>

<header>
	<a href="/" class="logo" aria-label="Home">X7</a>
	<nav>
		<a href="/carte/1">Carte</a>
	</nav>
</header>

<main>
	{@render children()}
</main>

<style>
	:global(*) {
		box-sizing: border-box;
	}
	:global(body) {
		margin: 0;
		font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
		background: #fffaf0;
		color: #1f2937;
		-webkit-text-size-adjust: 100%;
	}
	:global(a) {
		color: #1f6f8b;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.6rem 1rem;
		background: #1f6f8b;
		color: white;
		position: sticky;
		top: 0;
		z-index: 10;
	}
	header a {
		color: white;
		text-decoration: none;
		font-weight: 600;
	}
	.logo {
		font-size: 1.4rem;
		font-weight: 800;
		letter-spacing: 0.05em;
	}
	main {
		max-width: 720px;
		margin: 0 auto;
		padding: 1rem;
	}
</style>
