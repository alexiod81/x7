<script lang="ts">
	import { onMount } from 'svelte';
	import { initSettings } from '#lib/settings.svelte';
	import { account, activeLearner, initAccount, COURSES, courseOf, hasCourse, type Course } from '#lib/account.svelte';
	import { character } from '#lib/content';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { logVisit } from '#lib/visite';
	import { isPublicPath } from '#lib/site';
	let { children } = $props();
	import '@fontsource/nunito/400.css';
	import '@fontsource/nunito/700.css';
	import '@fontsource/nunito/800.css';
	import '@fontsource/baloo-2/800.css';
	onMount(() => {
		initSettings();
		void initAccount();
	});
	/** Pagine comuni a tutti i corsi: il menu resta quello dell’ultimo corso aperto. */
	const NEUTRAL = ['/', '/profili', '/abbonamento', '/numeri', '/prova-voci'];
	let last = $state<Course>('ru');
	onMount(() => {
		if (localStorage.getItem('x7.course') === 'en') last = 'en';
	});
	afterNavigate(() => {
		const p = page.url.pathname;
		if (!NEUTRAL.includes(p)) {
			last = courseOf(p);
			localStorage.setItem('x7.course', last);
		}
		void logVisit(p);
	});
	const me = $derived(activeLearner());
	// un corso per lingua (alessio 11/12/2026): dentro un corso si vedono solo le cose di quella lingua
	const course = $derived<Course>(NEUTRAL.includes(page.url.pathname) ? last : courseOf(page.url.pathname));
	const en = $derived(course === 'en');
</script>

<svelte:head>
	{#if !isPublicPath(page.url.pathname)}<meta name="robots" content="noindex, nofollow" />{/if}
</svelte:head>

<header>
	<a href="/" class="logo" aria-label="Paroloop, home">
		<img src="/img/amici/lup.svg" alt="" width="46" height="33" />
		<span>Paroloop</span>
	</a>
	<a href="/profili" class="me">
		{#if me}
			<span class="dot" style={`background:${character(me.avatar ?? '').color}`}></span>{me.nickname}
		{:else if account.session}
			Profili
		{:else}
			Accedi
		{/if}
	</a>
	<div class="switch" role="group" aria-label="Corso">
		{#each COURSES as c (c.id)}
			<a href={c.home} aria-current={course === c.id ? 'true' : undefined} title={`Corso di ${c.name}${account.session && hasCourse(c.id) ? ' (abbonato)' : ''}`}>{c.flag} {c.name}</a>
		{/each}
	</div>
	{#if en}
	<nav>
		<a href="/en" aria-current={page.url.pathname === '/en' || page.url.pathname.startsWith('/en/r') ? 'page' : undefined}>Libri</a>
		<a href="/en/parole" aria-current={page.url.pathname.startsWith('/en/parol') || page.url.pathname.startsWith('/en/carte') ? 'page' : undefined}>Carte</a>
		<a href="/en/ripasso" aria-current={page.url.pathname.startsWith('/en/ripasso') ? 'page' : undefined}>Ripasso</a>
		<a href="/en/giochi" aria-current={page.url.pathname.startsWith('/en/giochi') ? 'page' : undefined}>Giochi</a>
		<a href="/en/percorso" aria-current={page.url.pathname.startsWith('/en/percorso') ? 'page' : undefined}>Percorso A1</a>
		<a href="/en/basi" aria-current={page.url.pathname.startsWith('/en/basi') ? 'page' : undefined}>Basi</a>
		<a href="/en/suoni" aria-current={page.url.pathname.startsWith('/en/suoni') ? 'page' : undefined}>Suoni</a>
		<a href="/en/parla" aria-current={page.url.pathname.startsWith('/en/parla') ? 'page' : undefined}>Parla</a>
		<a href="/en/chiedi" aria-current={page.url.pathname.startsWith('/en/chiedi') ? 'page' : undefined}>Chiedi a Lup</a>
	</nav>
	{:else}
	<nav>
		<a href="/russo" aria-current={page.url.pathname === '/russo' || page.url.pathname.startsWith('/r/') ? 'page' : undefined}>Libri</a>
		<a href="/parole" aria-current={page.url.pathname.startsWith('/parol') || page.url.pathname.startsWith('/carte') ? 'page' : undefined}>Carte</a>
		<a href="/ripasso" aria-current={page.url.pathname.startsWith('/ripasso') ? 'page' : undefined}>Ripasso</a>
		<a href="/giochi" aria-current={page.url.pathname.startsWith('/giochi') ? 'page' : undefined}>Giochi</a>
		<a href="/parla" aria-current={page.url.pathname.startsWith('/parla') ? 'page' : undefined}>Parla</a>
		<a href="/percorso" aria-current={page.url.pathname.startsWith('/percorso') ? 'page' : undefined}>Percorso A1</a>
		<a href="/basi" aria-current={page.url.pathname.startsWith('/basi') ? 'page' : undefined}>Basi</a>
		<a href="/alfabeto" aria-current={page.url.pathname.startsWith('/alfabeto') ? 'page' : undefined}>Alfabeto</a>
		<a href="/chiedi" aria-current={page.url.pathname.startsWith('/chiedi') ? 'page' : undefined}>Chiedi a Lup</a>
	</nav>
	{/if}
</header>

<main>
	{@render children()}
</main>

<footer>
	<a href="https://paroloop.com">paroloop.com</a> · <a href="/">Tutti i corsi</a> ·
	{#if en}<a href="/en/suoni">Suoni dell’inglese</a>{:else}<a href="/alfabeto">Alfabeto russo</a>{/if} · <a href={`/abbonamento#${course}`}>Abbonamento</a>
</footer>

<style>
	:global(:root) {
		--ink: #2a2438; --muted: #5a5368; --cream: #fff8ee; --cta: #ffb547; --blue: #1f6fb2; --accent: #c2510f;
		--head: 'Baloo 2', Nunito, system-ui, sans-serif; --body: Nunito, system-ui, sans-serif;
	}
	:global(*) { box-sizing: border-box; }
	:global(body) {
		margin: 0;
		font-family: var(--body);
		background: var(--cream);
		color: var(--ink);
		-webkit-text-size-adjust: 100%;
		-webkit-font-smoothing: antialiased;
	}
	:global(h1), :global(h2), :global(h3) { font-family: var(--head); font-weight: 800; letter-spacing: -0.3px; line-height: 1.15; }
	:global(a) { color: var(--blue); }
	:global(button.primary), :global(a.btn) {
		border: 3px solid var(--ink);
		border-radius: 999px;
		padding: 0.6rem 1.2rem;
		background: var(--cta);
		color: var(--ink);
		font: inherit;
		font-weight: 800;
		font-size: 1rem;
		cursor: pointer;
		box-shadow: 0 4px 0 var(--ink);
		text-decoration: none;
	}
	:global(button.primary:disabled) { opacity: 0.5; }
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.3rem 1rem;
		padding: 0.5rem 1rem;
		background: var(--cream);
		border-bottom: 4px solid var(--ink);
		position: sticky;
		top: 0;
		z-index: 10;
	}
	header a { color: var(--ink); text-decoration: none; font-weight: 800; }
	.logo { display: flex; align-items: center; gap: 0.5rem; font-family: var(--head); font-size: 1.6rem; }
	nav { display: flex; gap: 1.1rem; align-items: center; overflow-x: auto; white-space: nowrap; }
	nav a { padding: 2px 0; border-bottom: 3px solid transparent; }
	nav a[aria-current] { border-color: var(--cta); }
	.me {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		background: var(--cta);
		border: 3px solid var(--ink);
		padding: 0.2rem 0.8rem;
		border-radius: 999px;
		box-shadow: 0 3px 0 var(--ink);
	}
	.switch { display: flex; border: 3px solid var(--ink); border-radius: 999px; overflow: hidden; background: white; }
	.switch a { padding: 0.15rem 0.7rem; font-size: 0.95rem; white-space: nowrap; }
	.switch a + a { border-left: 3px solid var(--ink); }
	.switch a[aria-current] { background: var(--ink); color: white; }
	.dot { width: 0.8rem; height: 0.8rem; border-radius: 50%; border: 2px solid var(--ink); }
	@media (max-width: 720px) {
		nav { order: 3; flex-basis: 100%; }
	}
	@media (min-width: 721px) {
		.me { order: 3; }
		nav { flex: 1; justify-content: center; }
	}
	main { max-width: 720px; margin: 0 auto; padding: 1rem; }
	footer { text-align: center; color: var(--muted); font-size: 0.85rem; padding: 1.5rem 1rem 2rem; border-top: 2px dashed #e5dccb; margin-top: 2rem; }
</style>
