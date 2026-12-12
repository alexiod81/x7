<script lang="ts">
	// Testa delle pagine SEO: titolo, descrizione, canonical, Open Graph e dati strutturati (briciole, FAQ, risorsa didattica).
	import { SITE } from '#lib/site';
	import { ld } from './seo';
	import './seo.css';
	let { title, desc, path, crumb, faq = [], lang, img = '' }: {
		title: string; desc: string; path: string;
		/** briciole: [corso, nome della pagina] */
		crumb: [{ name: string; path: string }, string];
		faq?: { q: string; a: string }[];
		/** lingua insegnata */
		lang: 'en' | 'ru' | 'it';
		img?: string;
	} = $props();
	const url = $derived(SITE + path);
	const data = $derived([
		{
			'@context': 'https://schema.org',
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', position: 1, name: 'Paroloop', item: SITE + '/' },
				{ '@type': 'ListItem', position: 2, name: crumb[0].name, item: SITE + crumb[0].path },
				{ '@type': 'ListItem', position: 3, name: crumb[1], item: url }
			]
		},
		{
			'@context': 'https://schema.org',
			'@type': 'LearningResource',
			name: title,
			description: desc,
			url,
			inLanguage: lang === 'it' ? 'en' : 'it',
			learningResourceType: lang === 'it' ? 'Interactive lesson' : 'Lezione interattiva',
			educationalLevel: 'A1',
			isAccessibleForFree: true,
			teaches: lang === 'it' ? 'Italian language, level A0–A1' : lang === 'en' ? 'Inglese (lingua inglese, livello A0–A1)' : 'Russo (lingua russa, livello A0–A1)',
			audience: { '@type': 'EducationalAudience', educationalRole: 'student', audienceType: lang === 'it' ? 'English-speaking children, families and adults, including bilingual Italian–English families' : 'Bambini, famiglie e adulti di lingua italiana' },
			provider: { '@type': 'Organization', name: 'Paroloop', url: 'https://paroloop.com' }
		},
		...(faq.length
			? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }]
			: [])
	]);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={url} />
	<meta property="og:locale" content={lang === 'it' ? 'en_GB' : 'it_IT'} />
	{#if img}<meta property="og:image" content={SITE + img} />{/if}
	{@html ld(data)}
</svelte:head>

<p class="crumb"><a href={crumb[0].path}>{crumb[0].name}</a> › {crumb[1]}</p>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
</style>
