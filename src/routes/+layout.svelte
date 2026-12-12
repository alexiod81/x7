<script lang="ts">
	import { onMount } from 'svelte';
	import { initSettings } from '#lib/settings.svelte';
	import { account, activeLearner, initAccount, TRACKS, trackOf, uiOf, hasCourse, type Track, type Lang } from '#lib/account.svelte';
	import { ui, initUi, setUi, t, tr3 } from '#lib/i18n.svelte';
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
		initUi();
		void initAccount();
	});
	/** Pagine comuni a tutti i corsi: il menu resta quello dell’ultimo corso aperto, la lingua segue il profilo. */
	const NEUTRAL = ['/', '/profili', '/abbonamento', '/numeri', '/prova-voci'];
	const isNeutral = (p: string) => NEUTRAL.includes(p) || p === '/ponte' || p.startsWith('/ponte/');
	let last = $state<Track>('ru');
	onMount(() => {
		const saved = localStorage.getItem('x7.course');
		if (saved === 'en' || saved === 'itru' || saved === 'iten') last = saved;
	});
	afterNavigate(() => {
		const p = page.url.pathname;
		if (!isNeutral(p)) {
			last = trackOf(p);
			localStorage.setItem('x7.course', last);
		}
		void logVisit(p);
	});
	const me = $derived(activeLearner());
	const neutral = $derived(isNeutral(page.url.pathname));
	// un corso per direzione: dentro un corso si vedono solo le cose di quella lingua
	const track = $derived<Track>(neutral ? last : trackOf(page.url.pathname));
	// lingua dei menu: fissa dentro un corso; sulle pagine comuni scelta fatta in fondo, poi lingua di casa del profilo
	$effect(() => {
		const l: Lang = neutral ? (ui.pref ?? me?.home_lang ?? 'it') : uiOf(track);
		ui.lang = l;
		document.documentElement.lang = l;
	});
	const SWITCH: Record<Lang, Track[]> = { it: ['ru', 'en'], ru: ['itru', 'ru'], en: ['iten', 'en'] };
	const shown = $derived(TRACKS.filter((x) => SWITCH[ui.lang].includes(x.id)).sort((a, b) => SWITCH[ui.lang].indexOf(a.id) - SWITCH[ui.lang].indexOf(b.id)));
	const SHORT: Record<Track, Record<Lang, string>> = {
		ru: { it: 'Russo', ru: 'Русский', en: 'Russian' },
		en: { it: 'Inglese', ru: 'Английский', en: 'English' },
		itru: { it: 'Italiano', ru: 'Итальянский', en: 'Italian' },
		iten: { it: 'Italiano', ru: 'Итальянский', en: 'Italian' }
	};
	const path = $derived(page.url.pathname);
	type Item = { href: string; key: Parameters<typeof t>[0]; on: (p: string) => boolean; label?: { it: string; ru: string; en: string } };
	const NAV: Record<Track, Item[]> = {
		ru: [
			{ href: '/russo', key: 'nav.books', on: (p) => p === '/russo' || p.startsWith('/r/') },
			{ href: '/parole', key: 'nav.cards', on: (p) => p.startsWith('/parol') || p.startsWith('/carte') },
			{ href: '/ripasso', key: 'nav.review', on: (p) => p.startsWith('/ripasso') },
			{ href: '/giochi', key: 'nav.games', on: (p) => p.startsWith('/giochi') },
			{ href: '/parla', key: 'nav.books', label: { it: 'Parla', ru: 'Говорить', en: 'Speak' }, on: (p) => p.startsWith('/parla') },
			{ href: '/percorso', key: 'nav.path', on: (p) => p.startsWith('/percorso') },
			{ href: '/basi', key: 'nav.basics', on: (p) => p.startsWith('/basi') },
			{ href: '/alfabeto', key: 'nav.books', label: { it: 'Alfabeto', ru: 'Алфавит', en: 'Alphabet' }, on: (p) => p.startsWith('/alfabeto') },
			{ href: '/chiedi', key: 'nav.books', label: { it: 'Chiedi a Lup', ru: 'Спроси Лупа', en: 'Ask Lup' }, on: (p) => p.startsWith('/chiedi') },
			{ href: '/ponte/ru', key: 'nav.bridge', on: (p) => p.startsWith('/ponte') }
		],
		en: [
			{ href: '/en', key: 'nav.books', on: (p) => p === '/en' || p.startsWith('/en/r') },
			{ href: '/en/parole', key: 'nav.cards', on: (p) => p.startsWith('/en/parol') || p.startsWith('/en/carte') },
			{ href: '/en/ripasso', key: 'nav.review', on: (p) => p.startsWith('/en/ripasso') },
			{ href: '/en/giochi', key: 'nav.games', on: (p) => p.startsWith('/en/giochi') },
			{ href: '/en/percorso', key: 'nav.path', on: (p) => p.startsWith('/en/percorso') },
			{ href: '/en/basi', key: 'nav.basics', on: (p) => p.startsWith('/en/basi') },
			{ href: '/en/suoni', key: 'nav.sounds', on: (p) => p.startsWith('/en/suoni') },
			{ href: '/en/parla', key: 'nav.books', label: { it: 'Parla', ru: 'Говорить', en: 'Speak' }, on: (p) => p.startsWith('/en/parla') },
			{ href: '/en/chiedi', key: 'nav.books', label: { it: 'Chiedi a Lup', ru: 'Спроси Лупа', en: 'Ask Lup' }, on: (p) => p.startsWith('/en/chiedi') },
			{ href: '/ponte/en', key: 'nav.bridge', on: (p) => p.startsWith('/ponte') }
		],
		itru: [],
		iten: []
	};
	for (const l of ['ru', 'en'] as const) {
		const b = `/italiano/${l}`;
		NAV[l === 'ru' ? 'itru' : 'iten'] = [
			{ href: b, key: 'nav.books', on: (p) => p === b || p.startsWith(`${b}/r/`) },
			{ href: `${b}/parole`, key: 'nav.cards', on: (p) => p.startsWith(`${b}/parol`) || p.startsWith(`${b}/carte`) },
			{ href: `${b}/ripasso`, key: 'nav.review', on: (p) => p.startsWith(`${b}/ripasso`) },
			{ href: `${b}/giochi`, key: 'nav.games', on: (p) => p.startsWith(`${b}/giochi`) },
			{ href: `${b}/percorso`, key: 'nav.path', on: (p) => p.startsWith(`${b}/percorso`) },
			{ href: `${b}/basi`, key: 'nav.basics', on: (p) => p.startsWith(`${b}/basi`) },
			{ href: `${b}/suoni`, key: 'nav.sounds', on: (p) => p.startsWith(`${b}/suoni`) },
			{ href: `/ponte/${l}`, key: 'nav.bridge', on: (p) => p.startsWith('/ponte') }
		];
	}
	const sub = (x: Track) => (x === 'ru' || x === 'itru' ? 'ru' : 'en');
	const footLink = $derived(
		track === 'en' ? { href: '/en/suoni', text: { it: 'Suoni dell’inglese', ru: 'Звуки английского', en: 'Sounds of English' }[ui.lang] }
		: track === 'ru' ? { href: '/alfabeto', text: { it: 'Alfabeto russo', ru: 'Русский алфавит', en: 'Russian alphabet' }[ui.lang] }
		: { href: `/italiano/${track === 'itru' ? 'ru' : 'en'}/suoni`, text: t('foot.sounds_it') }
	);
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
			{t('head.profiles')}
		{:else}
			{t('head.login')}
		{/if}
	</a>
	<div class="switch" role="group" aria-label={t('head.course')}>
		{#each shown as c (c.id)}
			<a href={c.home} aria-current={track === c.id ? 'true' : undefined} title={`${c.name[ui.lang]}${account.session && hasCourse(c.id) ? ' ✅' : ''}`}>{c.flag} {SHORT[c.id][ui.lang]}</a>
		{/each}
	</div>
	<nav>
		{#each NAV[track] as n (n.href)}
			<a href={n.href} aria-current={n.on(path) ? 'page' : undefined}>{n.label ? tr3(n.label) : t(n.key)}</a>
		{/each}
	</nav>
</header>

<main lang={ui.lang}>
	{@render children()}
</main>

<footer>
	<a href="https://paroloop.com">paroloop.com</a> · <a href="/">{t('foot.all')}</a> ·
	<a href={footLink.href}>{footLink.text}</a> · <a href={`/abbonamento#${sub(track)}`}>{t('foot.sub')}</a>
	{#if neutral}
		<p class="langsel">
			{t('foot.lang')}:
			{#each [['it', 'Italiano'], ['ru', 'Русский'], ['en', 'English']] as [l, name] (l)}
				<button type="button" class:on={ui.lang === l} onclick={() => setUi(l as Lang)}>{name}</button>
			{/each}
		</p>
	{/if}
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
	.langsel { margin: 0.6rem 0 0; }
	.langsel button { background: none; border: 2px solid #e5dccb; border-radius: 999px; padding: 0.1rem 0.7rem; margin: 0 0.15rem; font: inherit; cursor: pointer; color: var(--ink); }
	.langsel button.on { border-color: var(--ink); font-weight: 800; }
	footer { text-align: center; color: var(--muted); font-size: 0.85rem; padding: 1.5rem 1rem 2rem; border-top: 2px dashed #e5dccb; margin-top: 2rem; }
</style>
