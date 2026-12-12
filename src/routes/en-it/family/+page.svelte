<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import ItList from '../../../lib/seo/ItList.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { IT, sayIt, others, pickN, type Q } from '#lib/seo/seo';

	const F = IT.family;
	const title = 'Italian Family Words: Grandma, Grandpa, Mum and Dad in Italian (Nonna, Nonno, Mamma, Papà)';
	const desc = 'How to say grandma (nonna), grandpa (nonno), mum, dad, brother, sister, aunt, uncle and cousin in Italian, with pictures, an easy pronunciation guide and audio. Pet names for children, what to call Italian grandparents and how to say «my grandma».';
	const S = [
		{ id: 'parents-children', h: 'Mum, dad, brothers and sisters', intro: 'Mamma and papà are what everyone says, at any age; madre and padre are for forms and formal talk. Note the accent on papà: without it, papa means the Pope!', list: F.core, cards: true },
		{ id: 'grandparents', h: 'Grandma and grandpa in Italian: nonna and nonno', intro: 'Nonna and nonno are among the best-known Italian words in the world. Nipote means both grandchild and nephew or niece: the context tells you which.', list: F.grand, cards: true },
		{ id: 'relatives', h: 'Aunts, uncles, cousins and in-laws', intro: 'The wider family that fills the table at Sunday lunch. Lo zio uses «lo» because it starts with z.', list: F.wider, cards: false },
		{ id: 'what-to-call', h: 'What children call their grandparents', intro: 'In anglo-Italian families grandparents are often Grandma on one side and Nonna on the other: children switch languages without effort. These are the names Italian children use.', list: F.names, cards: false },
		{ id: 'pet-names', h: 'Italian pet names for children', intro: 'What Italian parents and grandparents call their little ones. Many are diminutives: -ino and -ina make anything small and sweet.', list: F.pet, cards: false },
		{ id: 'sentences', h: 'Talking about your family', intro: 'Simple sentences to introduce your family in Italian.', list: F.sentences, cards: false }
	];
	const faq = [
		{ q: 'How do you say grandma in Italian?', a: 'Nonna (NOHN-nah). Grandpa is nonno (NOHN-noh), and grandparents are i nonni. Children often say nonnina and nonnino to be affectionate.' },
		{ q: 'How do you say mum and dad in Italian?', a: 'Mamma (MAHM-mah) and papà (pah-PAH), with the stress on the last syllable. In Tuscany many say babbo for dad. Madre and padre are the formal words.' },
		{ q: 'How do you say aunt and uncle in Italian?', a: 'Zia (TSEE-ah) and zio (TSEE-oh). Cousin is cugino for a boy and cugina for a girl.' },
		{ q: 'What does nipote mean?', a: 'Nipote means grandchild and also nephew or niece. Il nipote is male, la nipote female; Italians understand which one from the context.' },
		{ q: 'Do you say «la mia nonna» or «mia nonna»?', a: 'Mia nonna: with singular family words Italian drops the article (mio padre, mia sorella). You keep it in the plural (i miei nonni), with loro (la loro nonna) and with pet forms (la mia nonnina). With mamma and papà both are heard: mia mamma, la mia mamma.' },
		{ q: 'What is an affectionate Italian word for a child?', a: 'Tesoro (treasure), amore (love), piccolo/piccola (little one), cucciolo (puppy), stellina (little star) and patatino (little potato) are all common.' }
	];
	const pics = [...F.core, ...F.grand, ...F.wider].filter((p) => p.img);
	const words = [...F.core, ...F.grand, ...F.wider];
	const bare = (s: string) => s.replace(/^(il|la|lo|i|le|gli) /, '');
	function make(): Q[] {
		return [
			...pickN(pics, 4).map((p) => ({ q: 'Who is it?', img: p.img!, sub: p.en.split(',')[0].replace(/\s*\(.*\)/, ''), opts: [p.it, ...others(pics.map((x) => x.it), p.it)], ok: p.it, optLang: 'it' })),
			...pickN(words, 3).map((p) => ({ q: 'What does it mean?', sub: 'Listen', say: () => sayIt(p.it), opts: [p.en, ...others(words.map((x) => x.en), p.en)], ok: p.en })),
			...pickN(words, 3).map((p) => ({ q: p.en.replace(/\s*\(.*\)/, ''), sub: 'How do you say it in Italian?', opts: [bare(p.it), ...others(words.map((x) => bare(x.it)), bare(p.it))], ok: bare(p.it), optLang: 'it' }))
		];
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/en-it/family" crumb={[{ name: 'Italian', path: '/en-it' }, 'Italian family words']} {faq} lang="it" img="/img/parole/C-209.webp" />

<h1>Italian family words: nonna, nonno, mamma and papà</h1>
<p class="lead">The words for the people who matter most, with the pictures from our word cards, an <b>easy pronunciation guide</b> (the stressed syllable is in CAPITALS) and audio. Perfect for children with Italian grandparents, and for parents who want Italian to be part of family life.</p>
<p class="speedrow"><Speed /></p>
<nav class="toc">{#each S as s (s.id)}<a href={`#${s.id}`}>{s.h.split(':')[0].replace(/ in Italian$/, '')}</a>{/each}</nav>

{#each S as s (s.id)}
	<h2 id={s.id}>{s.h}</h2>
	<p>{s.intro}</p>
	<ItList list={s.list} cards={s.cards} />
	{#if s.id === 'relatives'}
		<h3>«My grandma»: no article with family words</h3>
		<p>Italian normally puts <i>the</i> before <i>my</i>: <i lang="it">la mia casa</i> (my house). With <b>one family member</b> it drops it: <b lang="it">mia nonna, mio fratello, mia zia</b>. The article comes back in the plural (<i lang="it">i miei nonni</i>), with <i lang="it">loro</i> (<i lang="it">la loro mamma</i>) and with pet forms (<i lang="it">la mia nonnina</i>). Mamma and papà can go either way.</p>
	{/if}
{/each}

<h2>Italian at home in a bilingual family</h2>
<ul class="tips">
	<li><b>One person, one language</b> works well: the Italian-speaking parent or grandparent always speaks Italian to the child, even when the child answers in English.</li>
	<li><b>Use the family words every day.</b> «Andiamo dalla nonna!», «Chiama il nonno!», «Dov’è papà?»: children learn the words they need to reach the people they love.</li>
	<li><b>Read together.</b> A picture book with both languages on the page lets the English-speaking parent read the Italian too, with the pronunciation written underneath.</li>
	<li><b>Video calls with the nonni</b> are perfect practice: prepare two or three phrases together before the call (<i lang="it">«Ciao nonna! Ti voglio bene!»</i>).</li>
</ul>
<p>More phrases for home are on <a href="/en-it/phrases">Common Italian phrases</a> and <a href="/en-it/greetings">Italian greetings</a>.</p>

<Quiz {make} title="Game: who’s who in the family?" en />

<h2>Frequently asked questions</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="it" />
</div>

<style>
	.toc { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.6rem 0; }
	.toc a { background: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 999px; padding: 0.2rem 0.7rem; text-decoration: none; color: inherit; font-weight: 700; font-size: 0.9rem; }
	h2[id] { scroll-margin-top: 1rem; }
	h3 { font-size: 1.05rem; margin: 1rem 0 0.3rem; }
</style>
