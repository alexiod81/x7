<script lang="ts">
	import { onMount } from 'svelte';
	import { initSettings } from '#lib/settings.svelte';
	import { account, activeLearner, initAccount } from '#lib/account.svelte';
	import { character } from '#lib/content';
	import { page } from '$app/state';
	import { isPublicPath } from '#lib/site';
	let { children } = $props();
	onMount(() => {
		initSettings();
		void initAccount();
	});
	const me = $derived(activeLearner());
</script>

<svelte:head>
	{#if !isPublicPath(page.url.pathname)}<meta name="robots" content="noindex, nofollow" />{/if}
</svelte:head>

<header>
	<a href="/" class="logo" aria-label="Home">X7</a>
	<nav>
		<a href="/parole">Carte</a>
		<a href="/ripasso">Ripasso</a>
		<a href="/giochi">Giochi</a>
		<a href="/alfabeto">Alfabeto</a>
		<a href="/profili" class="me">
			{#if me}
				<span class="dot" style={`background:${character(me.avatar ?? '').color}`}></span>{me.nickname}
			{:else if account.session}
				Profili
			{:else}
				Accedi
			{/if}
		</a>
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
	:global(button.primary) {
		border: none;
		border-radius: 999px;
		padding: 0.65rem 1.2rem;
		background: #1f6f8b;
		color: white;
		font-size: 1rem;
		cursor: pointer;
	}
	:global(button.primary:disabled) {
		opacity: 0.5;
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
	nav {
		display: flex;
		gap: 0.9rem;
		align-items: center;
		overflow-x: auto;
		white-space: nowrap;
	}
	.me {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		background: rgb(255 255 255 / 0.15);
		padding: 0.25rem 0.7rem;
		border-radius: 999px;
	}
	.dot {
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 50%;
		border: 2px solid white;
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
