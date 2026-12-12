<script lang="ts">
	import { onMount } from 'svelte';
	import { initSettings } from '#lib/settings.svelte';
	import { account, activeLearner, initAccount, touchAccess, trackOf, uiOf, hasCourse, learnerPair, pairsInOrder, defaultPair, type Track, type Lang } from '#lib/account.svelte';
	import { getPair, pairOfPath, LANGS } from '#lib/pairs';
	import Flag from '../lib/Flag.svelte';
	import { ui, initUi, setUi, t, tr3 } from '#lib/i18n.svelte';
	import { character } from '#lib/content';
	import { page } from '$app/state';
	import { afterNavigate, goto } from '$app/navigation';
	import { logVisit } from '#lib/visite';
	import { startTempo } from '#lib/tempo';
	import { isPublicPath } from '#lib/site';
	import { markFromPath, syncAccount } from '#lib/mappa.svelte';
	import NavIcon from '../lib/mappa/NavIcon.svelte';
	import Segnala from '../lib/Segnala.svelte';
	import Sospeso from '../lib/Sospeso.svelte';
	import SegnalaLink from '../lib/SegnalaLink.svelte';
	let { children } = $props();
	import '@fontsource/nunito/400.css';
	import '@fontsource/nunito/700.css';
	import '@fontsource/nunito/800.css';
	import '@fontsource/baloo-2/800.css';
	onMount(() => startTempo());
	// stato dell'account (prova / sospeso): ricontrollato ogni 30 minuti mentre la pagina è aperta
	onMount(() => {
		const id = setInterval(() => { if (document.visibilityState === 'visible') void touchAccess(); }, 30 * 60 * 1000);
		return () => clearInterval(id);
	});
	onMount(() => {
		initSettings();
		initUi();
		void initAccount();
	});
	/** Pagine comuni a tutti i corsi: il menu resta quello del corso scelto, la lingua segue il profilo. */
	const NEUTRAL = ['/', '/profili', '/abbonamento', '/numeri', '/prova-voci', '/segnalazioni', '/lista-attesa', '/progressi', '/admin'];
	const isNeutral = (p: string) => NEUTRAL.includes(p) || p.startsWith('/admin/') || p === '/ponte' || p.startsWith('/ponte/') || !pairOfPath(p);
	let saved = $state<string | null>(null);
	let last = $state<Track | null>(null);
	onMount(() => {
		saved = localStorage.getItem('x7.pair');
	});
	// progressi della mappa dall'account (tutti i profili della famiglia), una volta per accesso
	$effect(() => {
		if (account.ready && account.session && account.learners.length) void syncAccount();
	});
	afterNavigate(() => {
		const p = page.url.pathname;
		const pp = pairOfPath(p);
		if (pp) {
			last = pp.id;
			localStorage.setItem('x7.pair', pp.id);
		}
		open = false;
		void logVisit(p);
		markFromPath(p, location.hash);
	});
	onMount(() => {
		const h = () => markFromPath(location.pathname, location.hash);
		addEventListener('hashchange', h);
		addEventListener('popstate', h);
		return () => { removeEventListener('hashchange', h); removeEventListener('popstate', h); };
	});
	const me = $derived(activeLearner());
	const neutral = $derived(isNeutral(page.url.pathname));
	// fuori da un corso: corso del profilo attivo, poi l'ultimo usato, poi la lingua del browser
	const track = $derived<Track>(neutral ? (learnerPair(me) ?? last ?? defaultPair(saved)) : trackOf(page.url.pathname));
	const cur = $derived(getPair(track)!);
	// cambiando profilo si passa al suo corso (solo se si è dentro un altro corso)
	let prevId: string | null = null;
	$effect(() => {
		const id = account.activeId;
		const mine = learnerPair(me);
		if (prevId && id && id !== prevId && mine && !neutral && mine !== track) void goto(getPair(mine)!.home);
		prevId = id;
	});
	// lingua dei menu: dentro un corso è la lingua che si parla; sulle pagine comuni scelta in fondo, poi lingua di casa del profilo
	$effect(() => {
		const l: Lang = neutral ? (ui.pref ?? me?.home_lang ?? 'it') : uiOf(track);
		ui.lang = l;
		document.documentElement.lang = l;
	});
	// nell'HTML generato (prerender) menu e testi sono già nella lingua del corso: /en-it in inglese, /ru-it in russo (per Google)
	if (typeof window === 'undefined') ui.lang = isNeutral(page.url.pathname) ? 'it' : uiOf(trackOf(page.url.pathname));
	let open = $state(false);
	// senza profilo: prima i corsi di chi parla la lingua dei menu
	const ordered = $derived(pairsInOrder().map((o, i) => ({ o, k: (o.group === 'me' ? 0 : o.group === 'family' ? 1 : getPair(o.id)!.from === ui.lang ? 2 : 3) * 10 + i })).sort((a, b) => a.k - b.k).map((z) => z.o));
	const GROUP = {
		me: { it: 'Il tuo corso', ru: 'Твой курс', en: 'Your course' },
		family: { it: 'In famiglia', ru: 'В семье', en: 'In your family' },
		other: { it: 'Altri corsi', ru: 'Другие курсы', en: 'Other courses' }
	};
	const ALL = { it: 'Scegli il corso', ru: 'Выберите курс', en: 'Choose a course' };
	const langName = (l: Lang, inLang: Lang) => LANGS.find((x) => x.id === l)!.name[inLang];
	/** «Parlo italiano · imparo russo» nella lingua dei menu */
	const pairText = (id: Track) => {
		const pr = getPair(id)!;
		const L = ui.lang;
		const speak = { it: 'Parlo', ru: 'Говорю на', en: 'I speak' }[L];
		const learn = { it: 'imparo', ru: 'учу', en: 'learning' }[L];
		const from = L === 'ru' ? langName(pr.from, L).replace(/ий$/, 'ом') : langName(pr.from, L);
		return `${speak} ${from} · ${learn} ${langName(pr.to, L)}`;
	};
	const path = $derived(page.url.pathname);
	type Item = { href: string; key: Parameters<typeof t>[0]; on: (p: string) => boolean; label?: { it: string; ru: string; en: string }; icon?: 'oggi' | 'mappa' | 'libri' | 'esplora' };
	const L = (it: string, ru: string, en: string) => ({ it, ru, en });
	/** Menu di ogni corso (alessio 12/12/2026, opzione A): quattro voci invece di dieci.
	 *  Oggi = casa del corso; Mappa = tappe e percorso; Libri = volumi e pagine dal QR; Esplora = tutto il resto. */
	function navOf(id: Track): Item[] {
		const b = `/${id}`;
		const inMap = (p: string) => p.startsWith(`${b}/mappa`) || p.startsWith(`${b}/percorso`);
		const inBooks = (p: string) => p.startsWith(`${b}/libri`) || p.startsWith(`${b}/r/`);
		return [
			{ href: b, key: 'nav.books', label: L('Oggi', 'Сегодня', 'Today'), icon: 'oggi', on: (p) => p === b },
			{ href: `${b}/mappa`, key: 'nav.books', label: L('Mappa', 'Карта', 'Map'), icon: 'mappa', on: inMap },
			{ href: `${b}/libri`, key: 'nav.books', label: L('Libri', 'Книги', 'Books'), icon: 'libri', on: inBooks },
			{ href: `${b}/esplora`, key: 'nav.books', label: L('Esplora', 'Обзор', 'Explore'), icon: 'esplora', on: (p) => p !== b && !inMap(p) && !inBooks(p) && (p.startsWith(`${b}/`) || p.startsWith('/ponte')) }
		];
	}
	const nav = $derived(navOf(track));
	const footLink = $derived(
		track === 'it-en' ? { href: '/it-en/suoni', text: { it: 'Suoni dell’inglese', ru: 'Звуки английского', en: 'Sounds of English' }[ui.lang] }
		: track === 'it-ru' ? { href: '/it-ru/alfabeto', text: { it: 'Alfabeto russo', ru: 'Русский алфавит', en: 'Russian alphabet' }[ui.lang] }
		: { href: `/${track}/suoni`, text: t('foot.sounds_it') }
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
	<div class="switch">
		<button type="button" class="pairbtn" aria-expanded={open} aria-label={`${t('head.course')}: ${pairText(track)}`} onclick={() => (open = !open)}>
			<Flag c={cur.from} /> → <Flag c={cur.to} /> <span class="caret">▾</span>
		</button>
		{#if open}
			<div class="pairs">
				{#each ordered as o, i (o.id)}
					{#if i === 0 || ordered[i - 1].group !== o.group}<p class="grp">{tr3(o.group === 'other' && i === 0 ? ALL : GROUP[o.group])}</p>{/if}
					<a href={getPair(o.id)!.home} aria-current={track === o.id ? 'true' : undefined}>
						<span class="fl"><Flag c={getPair(o.id)!.from} /> → <Flag c={getPair(o.id)!.to} /></span>
						{pairText(o.id)}{account.session && hasCourse(o.id) ? ' ✅' : ''}
					</a>
				{/each}
			</div>
		{/if}
	</div>
	<nav>
		{#each nav as n (n.href)}
			<a href={n.href} aria-current={n.on(path) ? 'page' : undefined}><NavIcon k={n.icon} />{n.label ? tr3(n.label) : t(n.key)}</a>
		{/each}
	</nav>
</header>

<main lang={ui.lang}>
	{#if account.session && account.access?.suspended}
		<Sospeso />
	{:else}
		{@render children()}
		<SegnalaLink page />
	{/if}
</main>
<Segnala />

<footer>
	<a href="https://paroloop.com">paroloop.com</a> · <a href="/">{t('foot.all')}</a> ·
	<a href={footLink.href}>{footLink.text}</a> · <a href={`/abbonamento#${cur.sub}`}>{t('foot.sub')}</a>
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
	/* alessio 12/12/2026: un a.btn in linea copriva il link della riga sotto (es. lista d'attesa + Abbonamento Famiglia):
	   inline-block così la riga si allarga, e un margine per l'ombra */
	:global(a.btn) { display: inline-block; line-height: 1.25; margin: 0.15rem 0 0.45rem; }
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
	nav a { display: inline-flex; align-items: center; gap: 0.35rem; padding: 2px 0; border-bottom: 3px solid transparent; }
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
	.switch { position: relative; }
	.pairbtn { border: 3px solid var(--ink); border-radius: 999px; background: white; font: inherit; font-weight: 800; font-size: 1.05rem; padding: 0.15rem 0.8rem; cursor: pointer; color: var(--ink); }
	.caret { font-size: 0.8rem; }
	.pairs { position: absolute; left: 0; top: calc(100% + 6px); background: white; border: 3px solid var(--ink); border-radius: 14px; box-shadow: 0 4px 0 var(--ink); padding: 0.4rem; min-width: 280px; z-index: 20; }
	.pairs .grp { margin: 0.4rem 0.5rem 0.15rem; font-size: 0.75rem; text-transform: uppercase; color: var(--muted); font-weight: 800; }
	.pairs a { display: block; padding: 0.4rem 0.6rem; border-radius: 10px; font-weight: 700; white-space: nowrap; }
	.pairs a:hover { background: var(--cream); }
	.pairs a[aria-current] { background: var(--ink); color: white; }
	.pairs .fl { display: inline-block; min-width: 4.2rem; }
	.dot { width: 0.8rem; height: 0.8rem; border-radius: 50%; border: 2px solid var(--ink); }
	/* telefono: le quattro voci diventano una barra in basso, come un'app */
	@media (max-width: 720px) {
		nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 15; display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; background: white; border-top: 3px solid var(--ink); padding-bottom: env(safe-area-inset-bottom, 0px); overflow: visible; }
		nav a { flex-direction: column; justify-content: center; gap: 0.1rem; font-size: 0.8rem; padding: 0.4rem 0 0.5rem; border-bottom: 0; color: var(--muted); min-height: 54px; }
		nav a[aria-current] { color: var(--ink); background: #ffe2ad; }
		:global(body) { padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px)); }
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
