<script lang="ts">
	// Link alle pagine gratuite (SEO) di una lingua: home del corso ed Esplora.
	import { SEO_PAGES, type SeoLang } from './pagine';
	let { lang, title = lang === 'it' ? 'Free pages for everyone' : 'Pagine gratuite, per tutti' }: { lang: SeoLang; title?: string } = $props();
	const list = $derived(SEO_PAGES.filter((p) => p.lang === lang));
</script>

<section class="seolinks">
	<h2>{title}</h2>
	<ul>{#each list as p (p.path)}<li><a href={p.path}><span>{p.emoji}</span>{p.label}</a></li>{/each}</ul>
</section>

<style>
	h2 { font-size: 1.2rem; margin: 1.2rem 0 0.4rem; }
	ul { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 0.45rem; }
	a { display: flex; gap: 0.5rem; align-items: center; background: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 14px; padding: 0.45rem 0.7rem; text-decoration: none; color: inherit; font-weight: 700; }
	a span { font-size: 1.25rem; }
</style>
