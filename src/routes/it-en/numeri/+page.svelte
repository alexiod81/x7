<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { sayEn, enWord, numEn, trEn, ordEn, trOrdEn, ordSuffix, others, type Q } from '#lib/seo/seo';

	const title = 'Numeri in inglese da 1 a 100 (e oltre): pronuncia, audio, ordinali e gioco';
	const desc = 'I numeri in inglese da 0 a 100 e oltre, con la pronuncia scritta all’italiana e l’audio. Scrivi un numero e lo leggiamo in inglese. Thirteen o thirty? Come si dicono centinaia, migliaia, ordinali (first, second, third) e numeri di telefono.';
	const IMG: Record<number, string> = {};
	for (let n = 1; n <= 10; n++) IMG[n] = enWord(n < 10 ? `C-60${n}` : 'C-610').img ?? '';
	for (let n = 11; n <= 20; n++) IMG[n] = enWord(`C-E6${String(n - 10).padStart(2, '0')}`).img ?? '';
	IMG[0] = enWord('C-E624').img ?? '';
	const base = Array.from({ length: 21 }, (_, n) => n);
	const tens = [30, 40, 50, 60, 70, 80, 90, 100];
	let val = $state('2026');
	const n = $derived(Math.floor(Number(val.replace(/[.,\s]/g, ''))));
	const ok = $derived(Number.isFinite(n) && n >= 0 && n < 1e9 && val.trim() !== '');
	const words = $derived(ok ? numEn(n) : '');
	const pairs = [[13, 30], [14, 40], [15, 50], [16, 60], [17, 70], [18, 80], [19, 90]];
	const ords = Array.from({ length: 31 }, (_, i) => i + 1);
	const faq = [
		{ q: 'Come si scrivono i numeri in inglese da 1 a 10?', a: 'One, two, three, four, five, six, seven, eight, nine, ten.' },
		{ q: 'Come si scrivono i numeri da 21 a 99 in inglese?', a: 'Decina e unità unite dal trattino: twenty-one (21), thirty-five (35), ninety-nine (99).' },
		{ q: 'Si scrive forty o fourty?', a: 'Forty, senza u, anche se four ce l’ha: four, fourteen, ma forty.' },
		{ q: 'Come si distingue thirteen da thirty?', a: 'Dall’accento: thirTEEN (13) ha l’accento sulla fine e una «n» finale, THIRty (30) sull’inizio. Lo stesso vale per 14/40, 15/50… 19/90.' },
		{ q: 'Si dice one hundred and five o one hundred five?', a: 'Nell’inglese britannico one hundred and five (con and), in quello americano spesso one hundred five.' },
		{ q: 'Come si dice 1000 in inglese?', a: 'A thousand o one thousand. Duemila è two thousand: thousand e hundred non prendono la s al plurale.' },
		{ q: 'Come si scrivono le migliaia e i decimali in inglese?', a: 'Al contrario dell’italiano: la virgola separa le migliaia (1,000) e il punto i decimali (2.5 = two point five).' }
	];
	function make(): Q[] {
		const qs: Q[] = [];
		const pool = [...Array.from({ length: 20 }, (_, i) => i + 1), 30, 40, 50, 60, 70, 80, 90, 100, 21, 35, 47, 58, 99, 115];
		for (const x of pool) {
			const near = [x + 1, x > 1 ? x - 1 : x + 2, x + 10, x > 10 ? x - 10 : x + 3];
			const d = [...new Set(near)].filter((y) => y !== x).slice(0, 3).map(String);
			qs.push({ q: 'Quale numero senti?', say: () => sayEn(numEn(x)), opts: [String(x), ...d], ok: String(x) });
			qs.push({ q: numEn(x), sub: 'Che numero è?', opts: [String(x), ...d], ok: String(x) });
		}
		for (const [a, b] of pairs) {
			qs.push({ q: 'Thirteen o thirty? Ascolta bene', say: () => sayEn(numEn(a)), opts: [String(a), String(b)], ok: String(a) });
			qs.push({ q: 'Thirteen o thirty? Ascolta bene', say: () => sayEn(numEn(b)), opts: [String(a), String(b)], ok: String(b) });
		}
		const o = [1, 2, 3, 5, 8, 9, 12, 20, 21, 22, 23, 31];
		for (const x of o) qs.push({ q: ordSuffix(x), sub: 'Come si legge?', opts: [ordEn(x), ...others(o.map(ordEn), ordEn(x))], ok: ordEn(x), optLang: 'en-GB' });
		return qs;
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-en/numeri" crumb={[{ name: 'Inglese', path: '/it-en' }, 'Numeri in inglese']} {faq} lang="en" img="/img/parole/C-601.webp" />

<h1>I numeri in inglese</h1>
<p class="lead">Con i numeri da <b>0 a 20</b> e le <b>decine</b> si possono dire tutti gli altri. Tocca un numero per sentirlo, poi prova lo strumento qui sotto: scrivi un numero qualsiasi e te lo leggiamo in inglese, con la pronuncia scritta all’italiana.</p>
<p class="speedrow"><Speed /></p>

<section class="box">
	<h2>🔢 Scrivi un numero, lo leggiamo in inglese</h2>
	<p class="row"><input type="text" inputmode="numeric" bind:value={val} aria-label="Numero" maxlength="11" /></p>
	{#if ok}
		<p class="big-out" lang="en-GB">{words} <Ascolta text={words} lang="en" /></p>
		<p class="tr">«{trEn(words)}»</p>
		<p class="note">In inglese si scrive {n.toLocaleString('en-GB')}{n >= 1000 ? ' (la virgola separa le migliaia)' : ''}.{n > 0 && n < 1000 ? ` Come ordinale: ${ordSuffix(n)} = ${ordEn(n)}.` : ''}</p>
	{:else}
		<p class="note">Scrivi un numero intero da 0 a 999 999 999.</p>
	{/if}
</section>

<h2>Da 0 a 20</h2>
<ul class="cards nums">
	{#each base as x (x)}
		<li>
			{#if IMG[x]}<img src={IMG[x]} alt={String(x)} width="72" height="72" loading="lazy" />{:else}<span class="digit">{x}</span>{/if}
			<b lang="en-GB">{numEn(x)}</b><span class="tr">«{trEn(numEn(x))}»</span>
			<Ascolta text={numEn(x)} lang="en" />
		</li>
	{/each}
</ul>

<h2>Le decine e il cento</h2>
<ul class="cards nums">
	{#each tens as x (x)}
		<li><span class="digit">{x}</span><b lang="en-GB">{x === 100 ? 'a hundred' : numEn(x)}</b><span class="tr">«{x === 100 ? 'e hándred' : trEn(numEn(x))}»</span><Ascolta text={x === 100 ? 'a hundred' : numEn(x)} lang="en" /></li>
	{/each}
</ul>

<h2>Thirteen o thirty? La trappola più comune</h2>
<p>I numeri da 13 a 19 finiscono in <b>-teen</b> con l’accento alla fine; le decine finiscono in <b>-ty</b> con l’accento all’inizio. Al telefono o in un negozio la differenza conta: ascoltali a coppie.</p>
<ul class="frasi">
	{#each pairs as [a, b] (a)}
		<li><span><b lang="en-GB">{a} {numEn(a)} · {b} {numEn(b)}</b><small>«{trEn(numEn(a))}» · «{trEn(numEn(b))}»</small></span><Ascolta text={`${numEn(a)}, ${numEn(b)}`} lang="en" /></li>
	{/each}
</ul>

<h2>Le regole per comporre i numeri</h2>
<ul class="tips">
	<li><b>21–99</b>: decina + trattino + unità: <i lang="en-GB">twenty-one, forty-two, ninety-nine</i>.</li>
	<li><b>Le centinaia</b>: <i lang="en-GB">a hundred / one hundred</i> (100), <i lang="en-GB">two hundred</i> (200). In britannico si mette <b>and</b> prima delle unità: <i lang="en-GB">a hundred and five</i> (105), <i lang="en-GB">three hundred and sixty-five</i> (365).</li>
	<li><b>Hundred, thousand, million</b> non prendono la <i>s</i>: <i lang="en-GB">two thousand</i>, <i lang="en-GB">five million</i>.</li>
	<li><b>Gli anni</b> si leggono a coppie: 1990 = <i lang="en-GB">nineteen ninety</i>; 2026 = <i lang="en-GB">twenty twenty-six</i> (o <i lang="en-GB">two thousand and twenty-six</i>).</li>
	<li><b>Virgola e punto</b> sono al contrario: 1,500 = millecinquecento; 1.5 = <i lang="en-GB">one point five</i> (uno virgola cinque).</li>
	<li><b>Forty</b> si scrive senza <i>u</i>, anche se <i lang="en-GB">four</i> e <i lang="en-GB">fourteen</i> ce l’hanno.</li>
	<li><b>Al telefono</b> si dice una cifra alla volta; lo zero spesso è <i lang="en-GB">oh</i> («ou») e due cifre uguali si dicono con <i lang="en-GB">double</i>: 0733 = <i lang="en-GB">oh seven double three</i>.</li>
</ul>

<h2 id="ordinali">I numeri ordinali: first, second, third…</h2>
<p>Servono per le date (<i lang="en-GB">the 5th of May</i>), i piani e le classifiche. Quasi tutti aggiungono <b>-th</b>: <i lang="en-GB">fourth, sixth</i>. Le eccezioni sono <b lang="en-GB">first, second, third</b> (e i composti: <i lang="en-GB">twenty-first</i>), <i lang="en-GB">fifth, eighth, ninth, twelfth</i>; le decine cambiano <i>-ty</i> in <i>-tieth</i>: <i lang="en-GB">twentieth</i>. In cifre: 1st, 2nd, 3rd, 4th… 21st, 22nd, 23rd.</p>
<div class="tw"><table class="ord">
	<thead><tr><th>Cifra</th><th>Inglese</th><th>Si legge</th><th></th></tr></thead>
	<tbody>
		{#each ords as x (x)}<tr><td>{ordSuffix(x)}</td><td lang="en-GB"><b>{ordEn(x)}</b></td><td class="tr">{trOrdEn(ordEn(x))}</td><td><Ascolta text={ordEn(x)} lang="en" /></td></tr>{/each}
	</tbody>
</table></div>

<Quiz {make} title="Gioco: ascolta e riconosci i numeri" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="en" />
</div>

<style>
	.nums { grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); }
	.digit { font-family: 'Baloo 2', sans-serif; font-size: 2.4rem; font-weight: 800; color: var(--blue, #2f6fd6); line-height: 72px; height: 72px; }
	.ord td { padding: 0.25rem 0.6rem; }
</style>
