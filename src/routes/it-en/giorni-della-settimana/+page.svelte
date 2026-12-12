<script lang="ts">
	import { onMount } from 'svelte';
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { sayEn, others, type Q } from '#lib/seo/seo';

	const title = 'Giorni della settimana in inglese: pronuncia, audio, abbreviazioni e gioco';
	const desc = 'I 7 giorni della settimana in inglese con la pronuncia scritta all’italiana, l’audio e le abbreviazioni (Mon, Tue…). Perché si scrivono con la maiuscola, «on Monday», da dove vengono i nomi e un gioco per bambini e adulti.';
	const DAYS = [
		{ en: 'Monday', it: 'lunedì', tr: 'mándei', ipa: 'ˈmʌndeɪ', ab: 'Mon', from: 'il giorno della Luna (Moon)', it_from: 'come lunedì, da Luna' },
		{ en: 'Tuesday', it: 'martedì', tr: 'tiúuzdei', ipa: 'ˈtjuːzdeɪ', ab: 'Tue', from: 'il giorno di Tyr (Tiw), dio nordico della guerra', it_from: 'come martedì, da Marte, dio della guerra' },
		{ en: 'Wednesday', it: 'mercoledì', tr: 'uénzdei', ipa: 'ˈwenzdeɪ', ab: 'Wed', from: 'il giorno di Odino (Woden)', it_from: 'mercoledì è di Mercurio' },
		{ en: 'Thursday', it: 'giovedì', tr: 'thöözdei', ipa: 'ˈθɜːzdeɪ', ab: 'Thu', from: 'il giorno di Thor, dio del tuono', it_from: 'come giovedì, da Giove, che lancia i fulmini' },
		{ en: 'Friday', it: 'venerdì', tr: 'fráidei', ipa: 'ˈfraɪdeɪ', ab: 'Fri', from: 'il giorno di Frigg, dea dell’amore', it_from: 'come venerdì, da Venere, dea dell’amore' },
		{ en: 'Saturday', it: 'sabato', tr: 'sètedei', ipa: 'ˈsætədeɪ', ab: 'Sat', from: 'il giorno di Saturno (Saturn)', it_from: 'sabato invece viene dall’ebraico «shabbat»' },
		{ en: 'Sunday', it: 'domenica', tr: 'sándei', ipa: 'ˈsʌndeɪ', ab: 'Sun', from: 'il giorno del Sole (Sun)', it_from: 'domenica è «il giorno del Signore»' }
	];
	const IMG = '/img/parole/C-E634.svg';
	let today = $state(-1);
	onMount(() => (today = (new Date().getDay() + 6) % 7));
	const t = $derived(today >= 0 ? DAYS[today] : null);
	const y = $derived(today >= 0 ? DAYS[(today + 6) % 7] : null);
	const tm = $derived(today >= 0 ? DAYS[(today + 1) % 7] : null);

	const FRASI = [
		{ en: 'What day is it today?', it: 'Che giorno è oggi?', tr: 'uot dei iz it tedéi?' },
		{ en: 'It’s Monday.', it: 'È lunedì.', tr: 'its mándei' },
		{ en: 'See you on Friday!', it: 'Ci vediamo venerdì!', tr: 'sii iu on fráidei!' },
		{ en: 'I go swimming on Tuesdays.', it: 'Il martedì vado a nuotare (ogni martedì).', tr: 'ai gou suíming on tiúuzdeiz' },
		{ en: 'We’re going to the park at the weekend.', it: 'Nel fine settimana andiamo al parco.', tr: 'uíe góuing tu dhe paak èt dhe uiikénd' },
		{ en: 'next Wednesday · last Sunday', it: 'mercoledì prossimo · domenica scorsa', tr: 'nekst uénzdei · laast sándei' }
	];
	const faq = [
		{ q: 'Quali sono i giorni della settimana in inglese?', a: 'Monday (lunedì), Tuesday (martedì), Wednesday (mercoledì), Thursday (giovedì), Friday (venerdì), Saturday (sabato) e Sunday (domenica).' },
		{ q: 'I giorni della settimana in inglese si scrivono con la maiuscola?', a: 'Sì, sempre: Monday, Friday, Sunday. In inglese i giorni e i mesi sono nomi propri, anche in mezzo alla frase.' },
		{ q: 'Come si pronuncia Wednesday?', a: 'Uénzdei: la prima d non si pronuncia e la parola ha solo due sillabe, «wenz-dei».' },
		{ q: 'Si dice in Monday o on Monday?', a: 'On Monday. Con i giorni si usa sempre on: on Monday (lunedì), on Mondays (tutti i lunedì). Senza on con next, last e this: next Monday, last Monday.' },
		{ q: 'Quali sono le abbreviazioni dei giorni in inglese?', a: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun. Sui calendari a volte trovi anche le forme più corte Mo, Tu, We, Th, Fr, Sa, Su.' },
		{ q: 'In inglese la settimana comincia di lunedì o di domenica?', a: 'Nel Regno Unito di lunedì, come in Italia. Negli Stati Uniti i calendari di solito cominciano dalla domenica.' }
	];
	function make(): Q[] {
		const en = DAYS.map((d) => d.en);
		return DAYS.flatMap((d, i) => [
			{ q: d.it, sub: 'Come si dice in inglese?', opts: [d.en, ...others(en, d.en)], ok: d.en, optLang: 'en-GB' },
			{ q: 'Quale giorno senti?', say: () => sayEn(d.en), opts: [d.en, ...others(en, d.en)], ok: d.en, optLang: 'en-GB' },
			{ q: `Che giorno viene dopo ${DAYS[(i + 6) % 7].en}?`, opts: [d.en, ...others(en, d.en)], ok: d.en, optLang: 'en-GB' },
			{ q: `«${d.ab}» è l’abbreviazione di…`, opts: [d.en, ...others(en, d.en)], ok: d.en, optLang: 'en-GB' }
		]);
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-en/giorni-della-settimana" crumb={[{ name: 'Inglese', path: '/it-en' }, 'Giorni della settimana']} {faq} lang="en" img={IMG} />

<h1>I giorni della settimana in inglese</h1>
<p class="lead">In inglese i giorni della settimana finiscono tutti in <b lang="en-GB">-day</b> (giorno) e si scrivono sempre con la <b>maiuscola</b>. Tocca 🔊 per sentirli, guarda come si leggono scritti all’italiana e poi mettiti alla prova con il gioco.</p>
<p class="speedrow"><Speed /></p>

<ol class="days">
	{#each DAYS as d, i (d.en)}
		<li class:today={i === today}>
			<span class="n">{i + 1}</span>
			<span class="w"><b lang="en-GB">{d.en}</b><small>{d.it}</small></span>
			<span class="tr">«{d.tr}»</span>
			<Ascolta text={d.en} lang="en" />
		</li>
	{/each}
</ol>
<p class="note">La pronuncia tra «» è scritta come la leggerebbe un italiano; l’accento indica la sillaba forte. L’ascolto usa la voce inglese del tuo telefono o computer.</p>

{#if t && y && tm}
	<div class="oggi">
		<p lang="en-GB"><b>Today is {t.en}.</b> <Ascolta text={`Today is ${t.en}.`} lang="en" /></p>
		<p class="it">Oggi è {t.it}.</p>
		<p lang="en-GB">Yesterday was {y.en}. Tomorrow is {tm.en}. <Ascolta text={`Yesterday was ${y.en}. Tomorrow is ${tm.en}.`} lang="en" /></p>
		<p class="it">Ieri era {y.it}. Domani è {tm.it}.</p>
	</div>
{/if}

<h2>Tabella: pronuncia e abbreviazioni</h2>
<div class="tw"><table>
	<thead><tr><th>Italiano</th><th>Inglese</th><th>Si legge</th><th>IPA</th><th>Abbreviazione</th></tr></thead>
	<tbody>
		{#each DAYS as d (d.en)}<tr><td>{d.it}</td><td lang="en-GB"><b>{d.en}</b></td><td>{d.tr}</td><td class="ipa">/{d.ipa}/</td><td lang="en-GB">{d.ab}</td></tr>{/each}
	</tbody>
</table></div>

<h2>Le 3 trappole per chi parla italiano</h2>
<ul class="tips">
	<li><b lang="en-GB">Wednesday</b> si dice <b>«uénzdei»</b>: la prima <i>d</i> è muta e le sillabe sono due, non tre.</li>
	<li><b lang="en-GB">Tuesday</b> e <b lang="en-GB">Thursday</b> si confondono. Trucco: <b lang="en-GB">Tues</b>day comincia quasi come <i lang="en-GB">two</i> (2) ed è il secondo giorno; <b lang="en-GB">Thurs</b>day comincia con <i>th</i> come <i lang="en-GB">thunder</i> (tuono): è il giorno di Thor. Per il <i>th</i> la lingua va tra i denti.</li>
	<li>Il <b>-day</b> finale si legge sempre «dei». Il suono «ai» c’è solo all’inizio di <i lang="en-GB">Friday</i>: «fr<b>ái</b>dei».</li>
</ul>

<h2>Da dove vengono i nomi</h2>
<p>Sono parenti stretti dei nostri, ma con gli dèi del Nord al posto di quelli romani. Ai bambini piace scoprirlo:</p>
<ul class="orig">
	{#each DAYS as d (d.en)}<li><b lang="en-GB">{d.en}</b>: {d.from}; {d.it_from}.</li>{/each}
</ul>

<h2>Come si usano: frasi utili</h2>
<p>Con i giorni si usa <b lang="en-GB">on</b>: <i lang="en-GB">on Monday</i> = lunedì (quel lunedì), <i lang="en-GB">on Mondays</i> = il lunedì, tutti i lunedì. Niente <i>on</i> con <i lang="en-GB">next</i> (prossimo), <i lang="en-GB">last</i> (scorso) e <i lang="en-GB">this</i> (questo). Lunedì–venerdì sono i <i lang="en-GB">weekdays</i>, sabato e domenica il <i lang="en-GB">weekend</i> (nel Regno Unito si dice <i lang="en-GB">at the weekend</i>).</p>
<ul class="frasi">
	{#each FRASI as f (f.en)}
		<li><span><b lang="en-GB">{f.en}</b><small>«{f.tr}» · {f.it}</small></span><Ascolta text={f.en} lang="en" /></li>
	{/each}
</ul>

<Quiz {make} title="Gioco: i giorni in inglese" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="en" />
</div>

<style>
	.days { list-style: none; padding: 0; display: grid; gap: 0.45rem; }
	.days li { display: grid; grid-template-columns: 2rem 1fr auto auto; align-items: center; gap: 0.6rem; background: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 16px; padding: 0.5rem 0.8rem; }
	.days li.today { background: #fef3c7; }
	.n { width: 2rem; height: 2rem; border-radius: 50%; background: var(--blue, #2f6fd6); color: #fff; display: grid; place-items: center; font-weight: 800; }
	.w { display: flex; flex-direction: column; }
	.w b { font-size: 1.3rem; font-family: 'Baloo 2', sans-serif; line-height: 1.1; }
	.w small { color: #6b7280; }
	.orig li { margin: 0.35rem 0; }
	.oggi { background: #fef3c7; border: 2px dashed #d97706; border-radius: 16px; padding: 0.6rem 1rem; margin: 1rem 0; }
	.oggi p { margin: 0.2rem 0; display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
	.oggi .it { color: #6b7280; font-size: 0.9rem; }
	@media (max-width: 520px) { .days li { grid-template-columns: 2rem 1fr auto; } .days .tr { grid-column: 2; grid-row: 2; } }
</style>
