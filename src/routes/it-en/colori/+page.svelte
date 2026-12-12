<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { sayEn, enWord, others, type Q } from '#lib/seo/seo';

	const title = 'Colori in inglese: nomi, pronuncia con audio, frasi e gioco per bambini';
	const desc = 'I colori in inglese con la pronuncia scritta all’italiana, l’audio e i disegni: red, blue, yellow, green… Come si dice azzurro, viola e marrone, colour o color, light e dark, le frasi per usarli e un gioco per mescolare i colori.';
	const HEX: Record<string, string> = { 'C-408': '#e53935', 'C-409': '#fb8c00', 'C-410': '#fdd835', 'C-411': '#43a047', 'C-412': '#81d4fa', 'C-413': '#1e40af', 'C-414': '#7b1fa2', 'C-415': '#f48fb1', 'C-416': '#795548', 'C-417': '#ffffff', 'C-418': '#9e9e9e', 'C-419': '#111111' };
	const C = Object.keys(HEX).map((c) => ({ c, hex: HEX[c], ...enWord(c) }));
	const by = (en: string) => C.find((x) => x.en === en)!;
	const MIX: [string, string, string][] = [
		['red', 'yellow', 'orange'], ['blue', 'yellow', 'green'], ['red', 'blue', 'purple'], ['red', 'white', 'pink'],
		['black', 'white', 'grey'], ['blue', 'white', 'light blue'], ['red', 'green', 'brown'], ['orange', 'blue', 'brown']
	];
	const mixable = [...new Set(MIX.flatMap(([a, b]) => [a, b]))];
	let a = $state('red');
	let b = $state('yellow');
	const res = $derived(MIX.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2] ?? null);
	const mixSaid = $derived(res ? `${a[0].toUpperCase() + a.slice(1)} and ${b} make ${res}.` : '');
	const FRASI = [
		{ en: 'What colour is it?', it: 'Di che colore è?', tr: 'uot kále iz it?' },
		{ en: 'It’s red.', it: 'È rosso.', tr: 'its red' },
		{ en: 'My favourite colour is blue.', it: 'Il mio colore preferito è il blu.', tr: 'mai féivrit kále iz bluu' },
		{ en: 'a yellow balloon', it: 'un palloncino giallo', tr: 'e iélou belúun' },
		{ en: 'two green apples', it: 'due mele verdi', tr: 'tuu griin èpelz' },
		{ en: 'light green · dark blue', it: 'verde chiaro · blu scuro', tr: 'lait griin · daak bluu' }
	];
	const IDIOMS = [
		{ en: 'to feel blue', it: 'essere giù, tristi' },
		{ en: 'green with envy', it: 'verde d’invidia (come in italiano!)' },
		{ en: 'out of the blue', it: 'all’improvviso, a ciel sereno' },
		{ en: 'black and white', it: 'bianco e nero (l’ordine è al contrario)' },
		{ en: 'to see red', it: 'arrabbiarsi tanto, vedere rosso' }
	];
	const faq = [
		{ q: 'Quali sono i colori principali in inglese?', a: 'Red (rosso), orange (arancione), yellow (giallo), green (verde), blue (blu), light blue (azzurro), purple (viola), pink (rosa), brown (marrone), white (bianco), grey (grigio), black (nero).' },
		{ q: 'Come si dice azzurro in inglese?', a: 'Light blue o sky blue. L’inglese non ha una parola sola per l’azzurro: per un inglese è una sfumatura di blue.' },
		{ q: 'Si scrive colour o color?', a: 'Colour nell’inglese britannico, color in quello americano. Lo stesso vale per grey (UK) e gray (USA).' },
		{ q: 'Come si dice viola in inglese: purple o violet?', a: 'Nell’uso di tutti i giorni purple. Violet è un viola più chiaro, ed è anche il nome del fiore (la violetta).' },
		{ q: 'In inglese il colore va prima o dopo la parola?', a: 'Prima: a red car (un’auto rossa). E non cambia al plurale: two red cars.' }
	];
	function make(): Q[] {
		const en = C.map((x) => x.en);
		const it = C.map((x) => x.it);
		const qs: Q[] = C.flatMap((x) => [
			{ q: 'Che colore è?', swatch: x.hex, opts: [x.en, ...others(en, x.en)], ok: x.en, optLang: 'en-GB' },
			{ q: 'Quale colore senti?', say: () => sayEn(x.en), opts: [x.it, ...others(it, x.it)], ok: x.it }
		]);
		for (const [p, q, r] of MIX.slice(0, 6)) qs.push({ q: `${p} + ${q} = ?`, sub: 'Mescola i colori', opts: [r, ...others(en, r)], ok: r, optLang: 'en-GB' });
		return qs;
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-en/colori" crumb={[{ name: 'Inglese', path: '/it-en' }, 'Colori in inglese']} {faq} lang="en" img="/img/parole/C-402.webp" />

<h1>I colori in inglese</h1>
<p class="lead">I colori sono tra le prime parole che si imparano in una lingua, a tutte le età. Ecco i <b>12 colori base</b> in inglese con il disegno, la pronuncia scritta all’italiana e l’audio. Poi il gioco per mescolarli e le frasi per usarli.</p>
<p class="speedrow"><Speed /></p>

<ul class="cards">
	{#each C as x (x.c)}
		<li>
			{#if x.img}<img src={x.img} alt={x.it} width="72" height="72" loading="lazy" />{/if}
			<b lang="en-GB">{x.en}</b><span class="tr">«{x.tr}»</span><small>{x.it}</small>
			<Ascolta text={x.en} lang="en" />
		</li>
	{/each}
</ul>
<p class="note">La pronuncia tra «» è scritta come la leggerebbe un italiano; l’ascolto usa la voce britannica del tuo dispositivo.</p>

<section class="box">
	<h2>🎨 Mescola i colori</h2>
	<p class="row">
		<select bind:value={a} aria-label="Primo colore">{#each mixable as m (m)}<option value={m}>{m} · {by(m).it}</option>{/each}</select>
		<b>+</b>
		<select bind:value={b} aria-label="Secondo colore">{#each mixable as m (m)}<option value={m}>{m} · {by(m).it}</option>{/each}</select>
	</p>
	<div class="mix">
		<span class="sw" style={`background:${by(a).hex}`}></span><b>+</b><span class="sw" style={`background:${by(b).hex}`}></span><b>=</b>
		{#if res}<span class="sw" style={`background:${by(res).hex}`}></span>{:else}<span class="sw q">?</span>{/if}
	</div>
	{#if res}
		<p class="big-out" lang="en-GB">{mixSaid} <Ascolta text={mixSaid} lang="en" /></p>
		<p class="note">{by(a).it} e {by(b).it} fanno {by(res).it}. <i lang="en-GB">make</i> = fanno.</p>
	{:else}
		<p class="note">Prova un’altra coppia: per esempio red + yellow, blue + yellow, red + white.</p>
	{/if}
</section>

<h2>Come si usano: frasi utili</h2>
<p>In inglese il colore va <b>prima</b> della cosa e <b>non cambia</b> al femminile o al plurale: <i lang="en-GB">a red apple, two red apples</i>. Per le sfumature si aggiunge <b lang="en-GB">light</b> (chiaro) o <b lang="en-GB">dark</b> (scuro).</p>
<ul class="frasi">
	{#each FRASI as f (f.en)}<li><span><b lang="en-GB">{f.en}</b><small>«{f.tr}» · {f.it}</small></span><Ascolta text={f.en} lang="en" /></li>{/each}
</ul>

<h2>Le trappole per chi parla italiano</h2>
<ul class="tips">
	<li><b>Azzurro</b> non ha una parola sua: si dice <i lang="en-GB">light blue</i> o <i lang="en-GB">sky blue</i>.</li>
	<li><b>Viola</b> è <i lang="en-GB">purple</i> («pöpel»). <i lang="en-GB">Violet</i> esiste ma è più raro.</li>
	<li><b>Marrone</b> è <i lang="en-GB">brown</i> («braun»): <i lang="en-GB">maroon</i> è un rosso scuro, un falso amico.</li>
	<li><b>Orange</b> è sia il colore sia il frutto, e si legge «órin’g’».</li>
	<li><b>Colour</b> e <b>grey</b> sono britannici; in America <i lang="en-US">color</i> e <i lang="en-US">gray</i>.</li>
</ul>

<h2>Modi di dire con i colori</h2>
<ul class="frasi">
	{#each IDIOMS as f (f.en)}<li><span><b lang="en-GB">{f.en}</b><small>{f.it}</small></span><Ascolta text={f.en} lang="en" /></li>{/each}
</ul>

<Quiz {make} title="Gioco: di che colore è?" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="en" />
</div>

<style>
	.sw { display: inline-block; width: 3rem; height: 3rem; border-radius: 50%; border: 2px solid var(--ink, #2a2438); }
	.sw.q { display: inline-grid; place-items: center; font-weight: 800; background: #fff; }
	.mix { display: flex; align-items: center; gap: 0.5rem; margin: 0.6rem 0; font-size: 1.4rem; }
</style>
