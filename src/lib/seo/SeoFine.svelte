<script lang="ts">
	// Fondo delle pagine SEO: chi siamo in due righe, lista d'attesa, libri, le altre pagine gratuite.
	import ListaAttesa from '../ListaAttesa.svelte';
	import { SEO_PAGES } from './pagine';
	import { page } from '$app/state';
	import type { SeoLang } from './pagine';
	let { lang }: { lang: SeoLang } = $props();
	const others = $derived(SEO_PAGES.filter((p) => p.lang === lang && p.path !== page.url.pathname));
	const more = $derived(lang === 'it'
		? [{ path: '/en-it/suoni', label: 'The sounds of Italian: how to read Italian', emoji: '👂' }, { path: '/en-it', label: 'The Italian course for families', emoji: '🗺️' }]
		: lang === 'en'
		? [{ path: '/it-en/suoni', label: 'I suoni dell’inglese', emoji: '👂' }, { path: '/it-en/percorso', label: 'Il percorso A1 di inglese', emoji: '🗺️' }]
		: [{ path: '/it-ru/alfabeto', label: 'Alfabeto russo con audio', emoji: '🔤' }, { path: '/it-ru/alfabeto/leggi', label: 'Imparare a leggere il russo', emoji: '📖' }]);
	const other = $derived(SEO_PAGES.filter((p) => p.lang !== lang && p.lang !== 'it' && lang !== 'it').slice(0, 3));
</script>

{#if lang === 'it'}
<section class="altre">
	<h2>More free pages</h2>
	<ul>
		{#each [...others, ...more] as p (p.path)}<li><a href={p.path}><span>{p.emoji}</span>{p.label}</a></li>{/each}
	</ul>
</section>

<section class="chi">
	<h2>Who made this page</h2>
	<p><b>Paroloop</b> makes illustrated bilingual books and an online course for families with two languages: <b>two languages, one family</b>. Children and grown-ups learn Italian and English together, from zero to A1: every page of the books has both languages and a QR code that reads the page aloud. It’s made for English-speaking families with Italian roots, Italian–English couples and anyone who wants Italian at home.</p>
	<p><a class="btn" href="https://paroloop.com/en">Discover Paroloop in English →</a></p>
	<h3>The full course opens soon</h3>
	<p class="small">Word cards with pictures, games, spaced review, grammar explained in plain English and a pronunciation check. Leave your email: choose a free trial or 50% off your first subscription.</p>
	<ListaAttesa source={`seo${page.url.pathname.replace(/\//g, '-')}`} />
</section>
{:else}
<section class="altre">
	<h2>Altre pagine gratuite</h2>
	<ul>
		{#each [...others, ...more] as p (p.path)}<li><a href={p.path}><span>{p.emoji}</span>{p.label}</a></li>{/each}
	</ul>
	<p class="small">{lang === 'en' ? 'Impari anche il russo?' : 'Impari anche l’inglese?'}
		{#each other as p, k (p.path)}{k ? ' · ' : ' '}<a href={p.path}>{p.label}</a>{/each}</p>
</section>

<section class="chi">
	<h2>Chi ha fatto questa pagina</h2>
	<p><b>Paroloop</b> fa libri illustrati e un percorso online per imparare {lang === 'en' ? 'l’inglese' : 'il russo'} partendo dall’italiano, dal livello zero all’A1: <b>due lingue, una famiglia</b>. I bambini leggono le storie dei sette amici dell’isola, i genitori e gli adulti imparano con loro. Ogni pagina dei libri ha un QR che porta alla lettura ad alta voce.</p>
	<p><a class="btn" href={`https://paroloop.com/${lang === 'en' ? 'inglese' : 'russo'}`}>Scopri i libri {lang === 'en' ? 'in inglese' : 'in russo'} →</a></p>
	<h3>Il portale completo apre presto</h3>
	<p class="small">Flashcard con i disegni, giochi, ripasso, grammatica spiegata in italiano e controllo della pronuncia. Lasciaci la tua email: scegli una prova gratuita o lo sconto del 50% sul primo abbonamento.</p>
	<ListaAttesa source={`seo${page.url.pathname.replace(/\//g, '-')}`} />
</section>

{/if}

<style>
	.altre, .chi { margin: 1.8rem 0; }
	h2 { font-size: 1.2rem; margin: 0 0 0.6rem; }
	h3 { font-size: 1.05rem; margin: 1.2rem 0 0.3rem; }
	ul { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 0.5rem; }
	li a { display: flex; gap: 0.5rem; align-items: center; background: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 14px; padding: 0.5rem 0.7rem; text-decoration: none; color: inherit; font-weight: 700; }
	li a span { font-size: 1.3rem; }
	.small { font-size: 0.9rem; color: #4b5563; }
	.chi { background: var(--cream, #fbf6ec); border-radius: 20px; padding: 1rem; }
	.btn { display: inline-block; background: var(--cta, #ff7a59); color: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 999px; padding: 0.45rem 1.1rem; font-weight: 800; text-decoration: none; box-shadow: 0 3px 0 var(--ink, #2a2438); }
</style>
