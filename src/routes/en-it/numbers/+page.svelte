<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import ItList from '../../../lib/seo/ItList.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { IT, sayIt, numIt, ordIt, others, type Q } from '#lib/seo/seo';

	const N = IT.numbers;
	const title = 'Italian Numbers 1–100 (and Beyond): Pronunciation, Audio and a Number Converter';
	const desc = 'Numbers in Italian from 0 to 100 and beyond, with an easy pronunciation guide and audio. Type any number and hear it in Italian. How to build ventuno, ventotto, trentatré, cento, mille and duemila, ordinals (primo, secondo, terzo), ages, prices and times.';
	const small = N.table.filter((x) => x.n <= 20);
	const twenties = N.table.filter((x) => x.n > 20 && x.n < 30);
	const tens = N.table.filter((x) => x.n >= 30);
	let val = $state('2026');
	const n = $derived(Math.floor(Number(val.replace(/[.,\s]/g, ''))));
	const ok = $derived(Number.isFinite(n) && n >= 0 && n < 1e9 && val.trim() !== '');
	const out = $derived(ok ? numIt(n) : null);
	const faq = [
		{ q: 'How do you count to 10 in Italian?', a: 'Uno, due, tre, quattro, cinque, sei, sette, otto, nove, dieci (OO-noh, dweh, treh, KWAHT-troh, CHEEN-kweh, SEH-ee, SEHT-teh, OHT-toh, NOH-veh, DYEH-chee).' },
		{ q: 'How do you say 21 and 28 in Italian?', a: 'Ventuno and ventotto: when the unit starts with a vowel (uno, otto) the ten drops its last vowel. The same happens with trentuno, quarantotto and so on.' },
		{ q: 'Why does trentatré have an accent?', a: 'Tre on its own has no accent, but at the end of a longer number the stress falls on the last syllable, so it is written tré: ventitré, trentatré, centotré.' },
		{ q: 'How do you say 1,000 and 2,000 in Italian?', a: 'Mille is 1,000, but the plural is mila: duemila (2,000), tremila, diecimila. Cento never changes: duecento, trecento.' },
		{ q: 'Are Italian numbers written as one word?', a: 'Yes, up to the millions: 2026 is duemilaventisei, all together. Only milione/milioni and miliardo are separate words: un milione duecentomila.' },
		{ q: 'How do you say first, second and third in Italian?', a: 'Primo, secondo, terzo, then quarto, quinto, sesto, settimo, ottavo, nono, decimo. From 11 on, add -esimo: undicesimo, ventesimo. They agree like adjectives: la prima volta (the first time).' },
		{ q: 'How do Italians write decimals and thousands?', a: 'The opposite of English: a comma for decimals (3,50 €) and a dot for thousands (1.000). Read prices as «tre euro e cinquanta».' }
	];
	function make(): Q[] {
		const qs: Q[] = [];
		const pool = [...Array.from({ length: 20 }, (_, i) => i + 1), 21, 23, 28, 30, 33, 40, 48, 50, 60, 70, 80, 90, 100, 1000];
		for (const x of pool) {
			const near = [...new Set([x + 1, x > 1 ? x - 1 : x + 2, x + 10, x > 10 ? x - 10 : x + 3])].filter((y) => y !== x).slice(0, 3).map(String);
			const w = numIt(x).text;
			qs.push({ q: 'Which number do you hear?', say: () => sayIt(w), opts: [String(x), ...near], ok: String(x) });
			qs.push({ q: w, sub: 'Which number is it?', opts: [String(x), ...near], ok: String(x), optLang: 'it' });
		}
		const tr = [[6, 7], [16, 17], [60, 70], [13, 30], [12, 20]];
		for (const [a, b] of tr) {
			qs.push({ q: 'Listen carefully: which one?', say: () => sayIt(numIt(a).text), opts: [String(a), String(b)], ok: String(a) });
			qs.push({ q: 'Listen carefully: which one?', say: () => sayIt(numIt(b).text), opts: [String(a), String(b)], ok: String(b) });
		}
		const o = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
		for (const x of o) qs.push({ q: `${x}°`, sub: 'How do you say it?', opts: [ordIt(x), ...others(o.map(ordIt), ordIt(x))], ok: ordIt(x), optLang: 'it' });
		return qs;
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/en-it/numbers" crumb={[{ name: 'Italian', path: '/en-it' }, 'Italian numbers']} {faq} lang="it" img="/img/parole/C-601.webp" />

<h1>Italian numbers from 1 to 100 and beyond</h1>
<p class="lead">Learn <b>0 to 20</b> and the <b>tens</b>, and you can build every other number. Tap a number to hear it, then try the converter: type any number and we’ll write it and say it in Italian, with an easy pronunciation guide (the stressed syllable is in CAPITALS).</p>
<p class="speedrow"><Speed /></p>

<section class="box">
	<h2>🔢 Type a number, hear it in Italian</h2>
	<p class="row"><input type="text" inputmode="numeric" bind:value={val} aria-label="Number" maxlength="11" /></p>
	{#if out}
		<p class="big-out" lang="it">{out.text} <Ascolta text={out.text} lang="it" /></p>
		<p class="parts">{#each out.parts as p, k (k)}<span><b lang="it">{p.w}</b><small class="tr">{p.pron}</small></span>{/each}</p>
		<p class="note">In Italy it is written {String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}{n >= 1000 ? ' (a dot separates thousands)' : ''}.{n > 0 && n <= 100 ? ` As an ordinal: ${n}° = ${ordIt(n)}.` : ''}</p>
	{:else}
		<p class="note">Type a whole number from 0 to 999,999,999.</p>
	{/if}
</section>

<h2>From 0 to 20</h2>
<ul class="cards nums">
	{#each small as x (x.n)}
		<li>
			{#if x.img}<img src={x.img} alt={String(x.n)} width="72" height="72" loading="lazy" />{:else}<span class="digit">{x.n}</span>{/if}
			<b lang="it">{x.it}</b><span class="tr">{x.pron}</span>
			<Ascolta text={x.it} lang="it" />
		</li>
	{/each}
</ul>

<h2>From 21 to 29: watch ventuno and ventotto</h2>
<p>Twenty plus the unit, written as one word: <i lang="it">venti + due = ventidue</i>. Before <b>uno</b> and <b>otto</b>, which start with a vowel, the ten loses its final vowel: <b lang="it">ventuno</b>, <b lang="it">ventotto</b>. And <i lang="it">tre</i> at the end takes an accent: <b lang="it">ventitré</b>.</p>
<ul class="cards nums">
	{#each twenties as x (x.n)}<li><span class="digit">{x.n}</span><b lang="it">{x.it}</b><span class="tr">{x.pron}</span><Ascolta text={x.it} lang="it" /></li>{/each}
</ul>

<h2>The tens and a hundred</h2>
<ul class="cards nums">
	{#each tens as x (x.n)}<li><span class="digit">{x.n}</span><b lang="it">{x.it}</b><span class="tr">{x.pron}</span><Ascolta text={x.it} lang="it" /></li>{/each}
</ul>

<h2>Hundreds, thousands and millions</h2>
<ItList list={N.big} />
<ul class="tips">
	<li><b>Cento</b> never changes: <i lang="it">duecento, trecento, novecento</i>. No «one» in front: 100 is just <i lang="it">cento</i>.</li>
	<li><b>Mille</b> becomes <b>mila</b> in the plural: <i lang="it">mille</i> (1,000), <i lang="it">duemila</i> (2,000), <i lang="it">diecimila</i> (10,000).</li>
	<li>Everything is <b>one word</b> up to the millions: 1,984 = <i lang="it">millenovecentottantaquattro</i>. Long, but easy once you see the pieces in the converter above.</li>
	<li><b>Milione</b> and <b>miliardo</b> are separate words with a plural: <i lang="it">un milione, due milioni</i>.</li>
	<li><b>Years</b> are read as a whole number: 2026 = <i lang="it">duemilaventisei</i>, 1990 = <i lang="it">millenovecentonovanta</i>.</li>
	<li><b>Commas and dots</b> are swapped: 1.000 = one thousand; 3,50 € = <i lang="it">tre euro e cinquanta</i>.</li>
</ul>

<h2 id="ordinals">Ordinal numbers: primo, secondo, terzo</h2>
<p>Used for floors, dates in history, classes at school and the winner of the race. They behave like adjectives: <i lang="it">il primo giorno</i> (the first day), <i lang="it">la prima volta</i> (the first time). After ten, add <b>-esimo</b>: <i lang="it">undicesimo, ventesimo, centesimo</i>. In figures: 1°, 2°, 3° (1ª for feminine).</p>
<ItList list={N.ords} />

<h2>Numbers in everyday life</h2>
<p>Ages use <b>avere</b> (to have): <i lang="it">ho sei anni</i>, «I have six years». Dates use the plain number, except for the first of the month: <i lang="it">il primo maggio</i> but <i lang="it">il due giugno</i>.</p>
<ItList list={N.use} />

<Quiz {make} title="Game: listen and recognise the numbers" en />

<h2>Frequently asked questions</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="it" />
</div>

<style>
	.nums { grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); }
	.digit { font-family: 'Baloo 2', sans-serif; font-size: 2.4rem; font-weight: 800; color: var(--blue, #2f6fd6); line-height: 72px; height: 72px; }
	.parts { display: flex; flex-wrap: wrap; gap: 0.3rem; margin: 0.4rem 0; }
	.parts span { display: flex; flex-direction: column; background: var(--cream, #fbf6ec); border-radius: 10px; padding: 0.2rem 0.5rem; }
	.parts small { font-size: 0.8rem; }
	h2[id] { scroll-margin-top: 1rem; }
</style>
