<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { IT, sayIt, others, type Q } from '#lib/seo/seo';

	const A = IT.alphabet;
	const native = A.filter((x) => !x.foreign);
	const foreign = A.filter((x) => x.foreign);
	const byL = Object.fromEntries(A.map((x) => [x.l, x]));
	const title = 'The Italian Alphabet: 21 Letters, Pronunciation and the Spelling Alphabet (with Audio)';
	const desc = 'The Italian alphabet has 21 letters plus 5 borrowed ones (J, K, W, X, Y). Hear how each letter is named, learn the Italian spelling alphabet (A come Ancona, B come Bologna) and spell your name in Italian. Easy pronunciation guide and a quiz.';
	let name = $state('Emma');
	const letters = $derived(
		name.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().split('').filter((c) => byL[c]).slice(0, 30)
	);
	const spelled = $derived(letters.map((c) => `${byL[c].name}, come ${byL[c].city}`).join('. '));
	const faq = [
		{ q: 'How many letters are in the Italian alphabet?', a: '21: A B C D E F G H I L M N O P Q R S T U V Z. The letters J, K, W, X and Y are used only in foreign words and names, so with them there are 26.' },
		{ q: 'Which letters are not in the Italian alphabet?', a: 'J (i lunga), K (cappa), W (doppia vu), X (ics) and Y (ipsilon or i greca). You find them in words like jeans, koala, weekend, taxi and yogurt.' },
		{ q: 'Is the letter H pronounced in Italian?', a: 'No. H (acca) is always silent. It only changes how c and g sound: ci = «chee», chi = «kee»; and it appears in four forms of the verb avere: ho, hai, ha, hanno.' },
		{ q: 'How do Italians spell words on the phone?', a: 'With city names: A come Ancona, B come Bologna, C come Como, and so on. «Come» means «as in». The full list is on this page.' },
		{ q: 'How do you say the letters of the alphabet in Italian?', a: 'A (ah), bi (bee), ci (chee), di (dee), e (eh), effe, gi (jee), acca, i (ee), elle, emme, enne, o, pi, cu (koo), erre, esse, ti, u (oo), vu (voo), zeta (DZEH-tah).' },
		{ q: 'What are the accents on Italian letters?', a: 'Italian writes an accent only on a stressed final vowel: città, perché, caffè, papà, più. È (with the accent) means «is», e (without) means «and».' }
	];
	function make(): Q[] {
		const qs: Q[] = [];
		const names = A.map((x) => x.name);
		for (const x of A) {
			qs.push({ q: 'Which letter do you hear?', say: () => sayIt(x.name), opts: [x.l, ...others(A.map((y) => y.l), x.l)], ok: x.l });
			qs.push({ q: x.l, sub: 'What is this letter called in Italian?', opts: [x.name, ...others(names, x.name)], ok: x.name, optLang: 'it' });
			if (!x.foreign) qs.push({ q: `${x.l} come …`, sub: 'Complete the spelling alphabet', opts: [x.city, ...others(native.map((y) => y.city), x.city)], ok: x.city, optLang: 'it' });
		}
		return qs;
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/en-it/alphabet" crumb={[{ name: 'Italian', path: '/en-it' }, 'The Italian alphabet']} {faq} lang="it" img="/img/parole/C-225.webp" />

<h1>The Italian alphabet</h1>
<p class="lead">Italian uses <b>21 letters</b>, plus 5 that appear only in foreign words. Tap a letter to hear its Italian name; under each one you’ll find an easy pronunciation guide (the stressed syllable is in CAPITALS), a word with a picture and the city Italians use to spell it on the phone.</p>
<p class="speedrow"><Speed /></p>

<h2>The 21 letters</h2>
<ul class="cards abc">
	{#each native as x (x.l)}
		<li>
			<span class="big" lang="it">{x.l}<small>{x.l.toLowerCase()}</small></span>
			<b lang="it">{x.name}</b><span class="tr">{x.pron}</span>
			{#if x.ex}<img src={x.ex.img} alt={x.ex.en} width="56" height="56" loading="lazy" /><small><b lang="it">{x.ex.it}</b> · {x.ex.en}</small>{/if}
			<Ascolta text={x.name} lang="it" />
		</li>
	{/each}
</ul>

<h2>The 5 borrowed letters: J, K, W, X, Y</h2>
<p>They are part of the alphabet children learn at school, but they appear only in words taken from other languages: <i>jeans, koala, weekend, taxi, yogurt</i>.</p>
<ul class="cards abc">
	{#each foreign as x (x.l)}
		<li>
			<span class="big" lang="it">{x.l}<small>{x.l.toLowerCase()}</small></span>
			<b lang="it">{x.name}</b><span class="tr">{x.pron}</span>
			{#if x.ex}<img src={x.ex.img} alt={x.ex.en} width="56" height="56" loading="lazy" /><small><b lang="it">{x.ex.it}</b> · {x.ex.en}</small>{/if}
			<Ascolta text={x.name} lang="it" />
		</li>
	{/each}
</ul>

<section class="box">
	<h2>✍️ Spell your name in Italian</h2>
	<p>On the phone or at a hotel desk, Italians spell with city names: <i lang="it">«E come Empoli, M come Milano…»</i>. Type your name:</p>
	<p class="row"><input type="text" bind:value={name} maxlength="30" aria-label="Your name" /> <Ascolta text={spelled} lang="it" label="Listen" big /></p>
	{#if letters.length}
		<ol class="spell">
			{#each letters as c, k (k)}<li><b>{c}</b> <span lang="it">{byL[c].name}</span> <small>come <b lang="it">{byL[c].city}</b></small></li>{/each}
		</ol>
	{:else}
		<p class="note">Type a name with Latin letters.</p>
	{/if}
</section>

<h2>The Italian spelling alphabet</h2>
<p>Unlike the NATO alphabet (alpha, bravo…), Italians use the names of Italian cities. You will hear it at the post office, on the phone and in shops.</p>
<div class="tw"><table>
	<thead><tr><th>Letter</th><th>Name</th><th>Spelling word</th><th>Say it</th><th></th></tr></thead>
	<tbody>
		{#each A as x (x.l)}<tr><td><b>{x.l}</b></td><td lang="it">{x.name}</td><td lang="it"><b>{x.l} come {x.city}</b></td><td class="tr">{x.cityPron}</td><td><Ascolta text={`${x.name}, come ${x.city}`} lang="it" /></td></tr>{/each}
	</tbody>
</table></div>

<h2>From letters to sounds: four things to know</h2>
<ul class="tips">
	<li><b>H is silent.</b> <i lang="it">Ho fame</i> (I’m hungry) sounds like «oh FAH-meh». H only turns ci into chi (kee) and gi into ghi (ghee).</li>
	<li><b>C and G change before e and i.</b> <i lang="it">Cane</i> (dog) has a «k», <i lang="it">cena</i> (dinner) a «ch»; <i lang="it">gatto</i> (cat) a hard «g», <i lang="it">gelato</i> a «j».</li>
	<li><b>Accents</b> are written only on a stressed final vowel: <i lang="it">città, perché, caffè, papà</i>. They matter: <i lang="it">papa</i> is the Pope, <i lang="it">papà</i> is dad.</li>
	<li><b>Z</b> is «ts» or «dz», never the English z: <i lang="it">pizza</i> (PEET-tsah), <i lang="it">zero</i> (DZEH-roh).</li>
</ul>
<p>Every sound of Italian, one page each with examples and a reading game, is on the free page <a href="/en-it/suoni">The sounds of Italian</a>.</p>

<Quiz {make} title="Game: letters and the spelling alphabet" en />

<h2>Frequently asked questions</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="it" />
</div>

<style>
	.abc { grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); }
	.abc img { width: 56px; height: 56px; }
	.big { font-family: 'Baloo 2', sans-serif; font-size: 2.6rem; font-weight: 800; color: var(--blue, #2f6fd6); line-height: 1; }
	.big small { font-size: 1.6rem; margin-left: 0.2rem; color: #6b7280; }
	.spell { columns: 2 200px; padding-left: 1.4rem; }
	.spell li { margin: 0.2rem 0; }
</style>
