<script lang="ts">
	import { onMount } from 'svelte';
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { sayEn, enWord, ordEn, ordSuffix, trOrdEn, others, type Q } from '#lib/seo/seo';

	const title = 'Mesi dell’anno in inglese: pronuncia, audio, abbreviazioni, stagioni e date';
	const desc = 'I 12 mesi dell’anno in inglese con la pronuncia scritta all’italiana e l’audio: January, February, March… Abbreviazioni, stagioni, come si scrive e si dice una data (the 12th of December) e uno strumento per dire il tuo compleanno.';
	const M = [
		['January', 'gennaio', 'ˈdʒænjuəri', 'Jan'], ['February', 'febbraio', 'ˈfebruəri', 'Feb'], ['March', 'marzo', 'mɑːtʃ', 'Mar'],
		['April', 'aprile', 'ˈeɪprəl', 'Apr'], ['May', 'maggio', 'meɪ', 'May'], ['June', 'giugno', 'dʒuːn', 'Jun'],
		['July', 'luglio', 'dʒuˈlaɪ', 'Jul'], ['August', 'agosto', 'ˈɔːɡəst', 'Aug'], ['September', 'settembre', 'sepˈtembə', 'Sep'],
		['October', 'ottobre', 'ɒkˈtəʊbə', 'Oct'], ['November', 'novembre', 'nəʊˈvembə', 'Nov'], ['December', 'dicembre', 'dɪˈsembə', 'Dec']
	].map(([en, it, ipa, ab], i) => ({ en, it, ipa, ab, tr: enWord(`C-E${647 + i}`).tr, season: [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][i] }));
	const SEASONS = [
		{ en: 'spring', it: 'primavera', c: 'C-E357', col: '#bbf7d0' },
		{ en: 'summer', it: 'estate', c: 'C-E358', col: '#fde68a' },
		{ en: 'autumn', it: 'autunno', c: 'C-E359', col: '#fed7aa' },
		{ en: 'winter', it: 'inverno', c: 'C-E356', col: '#dbeafe' }
	].map((s) => ({ ...s, tr: enWord(s.c).tr, img: enWord(s.c).img }));

	let day = $state(1);
	let mon = $state(0);
	let now = $state<Date | null>(null);
	onMount(() => {
		now = new Date();
		day = now.getDate();
		mon = now.getMonth();
	});
	const DIM = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
	$effect(() => { if (day > DIM[mon]) day = DIM[mon]; });
	const bSaid = $derived(`My birthday is on the ${ordEn(day)} of ${M[mon].en}.`);
	const todaySaid = $derived(now ? `Today is the ${ordEn(now.getDate())} of ${M[now.getMonth()].en}.` : '');

	const faq = [
		{ q: 'Quali sono i mesi dell’anno in inglese?', a: 'January, February, March, April, May, June, July, August, September, October, November, December.' },
		{ q: 'I mesi in inglese vanno scritti con la maiuscola?', a: 'Sì, sempre: January, July, December. Anche in mezzo alla frase.' },
		{ q: 'Si dice in January o on January?', a: 'Con il mese si usa in: in January. Con una data precisa si usa on: on 5 January, on the 5th of January.' },
		{ q: 'Come si dice una data in inglese?', a: 'In Gran Bretagna si scrive 12 December (o 12th December) e si legge the twelfth of December. Negli Stati Uniti si scrive December 12 e si legge December twelfth. Il giorno si dice sempre con il numero ordinale (first, second, third…).' },
		{ q: 'Quali sono le abbreviazioni dei mesi in inglese?', a: 'Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep (o Sept), Oct, Nov, Dec.' },
		{ q: 'Come si dice autunno in inglese?', a: 'Autumn («óotem») nell’inglese britannico, fall in quello americano.' }
	];
	function make(): Q[] {
		const en = M.map((m) => m.en);
		return M.flatMap((m, i) => [
			{ q: m.it, sub: 'Come si dice in inglese?', opts: [m.en, ...others(en, m.en)], ok: m.en, optLang: 'en-GB' },
			{ q: 'Quale mese senti?', say: () => sayEn(m.en), opts: [m.en, ...others(en, m.en)], ok: m.en, optLang: 'en-GB' },
			{ q: `Che mese viene dopo ${M[(i + 11) % 12].en}?`, opts: [m.en, ...others(en, m.en)], ok: m.en, optLang: 'en-GB' },
			{ q: `${m.en} è in…`, sub: 'Stagione nel Regno Unito', opts: SEASONS.map((s) => s.en), ok: SEASONS[m.season].en, optLang: 'en-GB' }
		]);
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-en/mesi" crumb={[{ name: 'Inglese', path: '/it-en' }, 'Mesi dell’anno']} {faq} lang="en" img="/img/parole/C-E647.svg" />

<h1>I mesi dell’anno in inglese</h1>
<p class="lead">I nomi dei mesi in inglese vengono dal latino, come i nostri: molti si riconoscono subito (<i lang="en-GB">April, November</i>), ma si pronunciano in modo diverso e si scrivono sempre con la <b>maiuscola</b>. Tocca 🔊 per sentirli.</p>
<p class="speedrow"><Speed /></p>

<ol class="cards months">
	{#each M as m, i (m.en)}
		<li style={`background:${SEASONS[m.season].col}`}>
			<span class="num">{i + 1}</span>
			<b lang="en-GB">{m.en}</b>
			<span class="tr">«{m.tr}»</span>
			<small>{m.it}</small>
			<Ascolta text={m.en} lang="en" />
		</li>
	{/each}
</ol>
<p class="note">I colori indicano la stagione nel Regno Unito. La pronuncia tra «» è scritta come la leggerebbe un italiano, l’accento segna la sillaba forte; l’ascolto usa la voce britannica del tuo dispositivo.</p>

{#if now}
	<p class="oggi" lang="en-GB"><b>{todaySaid}</b> <Ascolta text={todaySaid} lang="en" /></p>
{/if}

<section class="box">
	<h2>🎂 Come si dice il tuo compleanno in inglese</h2>
	<p class="row">
		<select bind:value={day} aria-label="Giorno">{#each Array.from({ length: DIM[mon] }, (_, k) => k + 1) as d (d)}<option value={d}>{d}</option>{/each}</select>
		<select bind:value={mon} aria-label="Mese">{#each M as m, i (m.en)}<option value={i}>{m.it}</option>{/each}</select>
	</p>
	<p class="big-out" lang="en-GB">{bSaid} <Ascolta text={bSaid} lang="en" /></p>
	<p class="tr">«mai bööthdei iz on dhe {trOrdEn(ordEn(day))} ov {M[mon].tr}»</p>
	<div class="tw"><table>
		<tbody>
			<tr><th>Si scrive (UK)</th><td lang="en-GB">{day} {M[mon].en} · {ordSuffix(day)} {M[mon].en}</td></tr>
			<tr><th>Si dice (UK)</th><td lang="en-GB">the {ordEn(day)} of {M[mon].en}</td></tr>
			<tr><th>Si scrive (USA)</th><td lang="en-US">{M[mon].en} {day}</td></tr>
			<tr><th>Si dice (USA)</th><td lang="en-US">{M[mon].en} {ordEn(day)}</td></tr>
			<tr><th>Con i numeri</th><td>{String(day).padStart(2, '0')}/{String(mon + 1).padStart(2, '0')} in UK, {String(mon + 1).padStart(2, '0')}/{String(day).padStart(2, '0')} in USA</td></tr>
		</tbody>
	</table></div>
	<p class="note">Per chiederlo: <i lang="en-GB">When’s your birthday?</i> («uenz ioo bööthdei?»), quando è il tuo compleanno?</p>
</section>

<h2>Tabella: pronuncia e abbreviazioni</h2>
<div class="tw"><table>
	<thead><tr><th>Italiano</th><th>Inglese</th><th>Si legge</th><th>IPA</th><th>Abbr.</th></tr></thead>
	<tbody>
		{#each M as m (m.en)}<tr><td>{m.it}</td><td lang="en-GB"><b>{m.en}</b></td><td>{m.tr}</td><td class="ipa">/{m.ipa}/</td><td lang="en-GB">{m.ab}</td></tr>{/each}
	</tbody>
</table></div>

<h2>Le stagioni in inglese</h2>
<ul class="cards">
	{#each SEASONS as s (s.en)}
		<li style={`background:${s.col}`}>
			{#if s.img}<img src={s.img} alt={s.it} width="72" height="72" loading="lazy" />{/if}
			<b lang="en-GB">{s.en}</b><span class="tr">«{s.tr}»</span><small>{s.it}</small>
			<Ascolta text={s.en} lang="en" />
		</li>
	{/each}
</ul>
<p>Si dice <i lang="en-GB">in spring</i>, <i lang="en-GB">in summer</i>… In americano l’autunno è <i lang="en-US">fall</i>.</p>

<h2>Le trappole per chi parla italiano</h2>
<ul class="tips">
	<li><b lang="en-GB">July</b> ha l’accento alla fine: «g’uu<b>lái</b>». <b lang="en-GB">June</b> invece è una sillaba sola: «g’uun».</li>
	<li><b lang="en-GB">January</b> e <b lang="en-GB">February</b> si leggono «g’èniueri» e «fébrueri»: la <i>r</i> di February spesso quasi sparisce.</li>
	<li>Con il mese si usa <b lang="en-GB">in</b> (<i lang="en-GB">in May</i>), con la data <b lang="en-GB">on</b> (<i lang="en-GB">on 3 May</i>).</li>
	<li>Il giorno del mese si dice con l’<b>ordinale</b>: non «three May» ma <i lang="en-GB">the third of May</i>. I numeri ordinali sono spiegati nella pagina <a href="/it-en/numeri#ordinali">Numeri in inglese</a>.</li>
</ul>

<Quiz {make} title="Gioco: i mesi in inglese" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="en" />
</div>

<style>
	.months li { border-color: var(--ink, #2a2438); }
	.num { position: absolute; top: 0.3rem; left: 0.5rem; font-weight: 800; color: #6b7280; font-size: 0.85rem; }
	.oggi { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; background: #fef3c7; border: 2px dashed #d97706; border-radius: 16px; padding: 0.6rem 1rem; }
</style>
