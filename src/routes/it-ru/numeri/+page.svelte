<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { ruWord, numRu, ruForm, playRu, others, pickN, type Q } from '#lib/seo/seo';

	const title = 'Numeri in russo da 0 a 1000 con pronuncia e audio: scrivi un numero e lo leggiamo';
	const desc = 'I numeri in russo con l’accento, la pronuncia scritta all’italiana e l’audio registrato da voci russe: da 0 a 20, le decine, le centinaia, mille. Scrivi un numero e lo leggiamo in russo. Perché si dice 2 года ma 5 лет, i numeri ordinali e un gioco.';
	const code = (n: number) => (n <= 10 ? (n === 0 ? 'C-E624' : n < 10 ? `C-60${n}` : 'C-610') : n <= 20 ? `C-E6${String(n - 10).padStart(2, '0')}` : '');
	const base = Array.from({ length: 21 }, (_, n) => ({ n, ...numRu(n), img: code(n) ? ruWord(code(n))?.img ?? null : null }));
	const tens = [30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 1000].map((n) => ({ n, ...numRu(n) }));
	let val = $state('2026');
	const n = $derived(Math.floor(Number(val.replace(/[.,\s]/g, ''))));
	const ok = $derived(Number.isFinite(n) && n >= 0 && n < 1e6 && val.trim() !== '');
	const r = $derived(ok ? numRu(n) : null);
	let age = $state(5);
	const ageR = $derived(numRu(age));
	const yrs = $derived(ruForm(age, 'год', 'го́да', 'лет'));
	const yrsTr = $derived(ruForm(age, 'got', 'góda', 'liet'));
	const ageText = $derived(`Мне ${ageR.text} ${yrs}.`);
	const ORD = [['C-615', 1], ['C-E626', 2], ['C-E627', 3], ['C-E628', 4], ['C-E629', 5]].map(([c, k]) => ({ k, ...ruWord(c as string), c: c as string }));
	const faq = [
		{ q: 'Come si dicono i numeri in russo da 1 a 10?', a: 'один (adín), два (dva), три (tri), четыре (citýrie), пять (piat), шесть (shest), семь (siem), восемь (vósim), девять (diéviat), десять (diésiat).' },
		{ q: 'Come si dice zero in russo?', a: 'Ноль (nol).' },
		{ q: 'Come si dice mille in russo?', a: 'Тысяча (týsicia). Duemila è две тысячи, cinquemila пять тысяч.' },
		{ q: 'Perché in russo si dice 2 года ma 5 лет?', a: 'Dopo 1 la parola resta com’è (1 год), dopo 2, 3 e 4 prende la forma del genitivo singolare (2 года), da 5 in poi del genitivo plurale (5 лет). Da 11 a 14 si usa sempre la forma del 5: 11 лет. Conta l’ultima cifra: 21 год, 22 года, 25 лет.' },
		{ q: 'Perché uno a volte è один e a volte одна?', a: 'Uno e due cambiano con il genere della parola: один кот (un gatto), одна кошка (una gatta), одно яблоко (una mela); два кота, ma две кошки.' }
	];
	function make(): Q[] {
		const pool = [...Array.from({ length: 21 }, (_, i) => i), 30, 40, 50, 100, 1000, 25, 47, 99];
		const qs: Q[] = [];
		for (const x of pickN(pool, 4)) {
			const near = [...new Set([x + 1, x > 1 ? x - 1 : x + 2, x + 10, x > 10 ? x - 10 : x + 3])].filter((y) => y !== x).slice(0, 3).map(String);
			const rr = numRu(x);
			qs.push({ q: 'Quale numero senti?', say: () => void playRu(rr.audio, rr.text), opts: [String(x), ...near], ok: String(x) });
		}
		for (const x of pickN(pool, 3)) {
			const near = [...new Set([x + 1, x > 1 ? x - 1 : x + 2, x + 10])].filter((y) => y !== x).map(String);
			qs.push({ q: numRu(x).text, sub: 'Che numero è?', opts: [String(x), ...near], ok: String(x) });
		}
		for (const a of pickN([1, 2, 3, 4, 5, 7, 11, 12, 21, 22, 25, 33, 40, 44], 3)) {
			const okW = ruForm(a, 'год', 'го́да', 'лет');
			qs.push({ q: `Мне ${a} …`, sub: 'Ho … anni: quale parola manca?', opts: ['год', 'го́да', 'лет'], ok: okW, optLang: 'ru' });
		}
		return qs;
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-ru/numeri" crumb={[{ name: 'Russo', path: '/it-ru' }, 'Numeri in russo']} {faq} lang="ru" img="/img/parole/C-601.webp" />

<h1>I numeri in russo</h1>
<p class="lead">Con i numeri da <b>0 a 20</b>, le <b>decine</b> e le <b>centinaia</b> si costruiscono tutti gli altri, come in italiano: 25 = <i>venti cinque</i>, <span lang="ru">два́дцать пять</span>. Ogni numero ha l’accento segnato, la pronuncia scritta all’italiana e l’audio registrato da una voce russa.</p>
<p class="speedrow"><Speed /></p>

<section class="box">
	<h2>🔢 Scrivi un numero, lo leggiamo in russo</h2>
	<p class="row"><input type="text" inputmode="numeric" bind:value={val} aria-label="Numero" maxlength="7" /></p>
	{#if r}
		<p class="big-out" lang="ru">{r.text} <Ascolta text={r.text} lang="ru" audio={r.audio} /></p>
		<p class="tr">«{r.tr}»</p>
		<p class="note">Le parole: {#each r.words as wd, k (k)}{k ? ' + ' : ''}<span lang="ru">{wd}</span>{/each}. In russo le migliaia si separano con uno spazio: {n.toLocaleString('ru-RU')}.</p>
	{:else}
		<p class="note">Scrivi un numero intero da 0 a 999 999.</p>
	{/if}
</section>

<h2>Da 0 a 20</h2>
<ul class="cards nums">
	{#each base as x (x.n)}
		<li>
			{#if x.img}<img src={x.img} alt={String(x.n)} width="72" height="72" loading="lazy" />{:else}<span class="digit">{x.n}</span>{/if}
			<b lang="ru">{x.text}</b><span class="tr">«{x.tr}»</span>
			<Ascolta text={x.text} lang="ru" audio={x.audio} />
		</li>
	{/each}
</ul>

<h2>Decine, centinaia e mille</h2>
<ul class="cards nums">
	{#each tens as x (x.n)}
		<li><span class="digit">{x.n}</span><b lang="ru">{x.text}</b><span class="tr">«{x.tr}»</span><Ascolta text={x.text} lang="ru" audio={x.audio} /></li>
	{/each}
</ul>

<h2>2 года ma 5 лет: la regola che nessuno ti spiega</h2>
<p>In russo la parola che segue un numero cambia forma secondo l’<b>ultima cifra</b>. Con gli anni (<span lang="ru">год</span>) si sente ogni giorno:</p>
<div class="tw"><table>
	<thead><tr><th>Ultima cifra</th><th>Forma</th><th>Esempi</th></tr></thead>
	<tbody>
		<tr><td>1 (ma non 11)</td><td lang="ru"><b>год</b> «got»</td><td lang="ru">1 год, 21 год, 31 год</td></tr>
		<tr><td>2, 3, 4 (ma non 12–14)</td><td lang="ru"><b>го́да</b> «góda»</td><td lang="ru">2 го́да, 3 го́да, 24 го́да</td></tr>
		<tr><td>5–9, 0 e da 11 a 14</td><td lang="ru"><b>лет</b> «liet»</td><td lang="ru">5 лет, 11 лет, 12 лет, 40 лет</td></tr>
	</tbody>
</table></div>
<div class="box">
	<h2>🎂 Quanti anni hai? Сколько тебе лет?</h2>
	<p class="row"><label>Anni: <input type="number" min="1" max="120" bind:value={age} aria-label="Età" /></label></p>
	<p class="big-out" lang="ru">{ageText} <Ascolta text={ageText} lang="ru" /></p>
	<p class="tr">«Mnie {ageR.tr} {yrsTr}»</p>
	<p class="note">Letteralmente «a me {age} anni». Per chiederlo a un bambino: <span lang="ru">Ско́лько тебе́ лет?</span> «skólka tibié liet?» <Ascolta text="Ско́лько тебе́ лет?" lang="ru" audio={['C-241']} /></p>
</div>

<h2>Uno, una, due: il numero ha un genere</h2>
<ul class="tips">
	<li><span lang="ru">оди́н</span> con le parole maschili (<span lang="ru">оди́н кот</span>, un gatto), <span lang="ru">одна́</span> con le femminili (<span lang="ru">одна́ ма́ма</span>), <span lang="ru">одно́</span> con le neutre (<span lang="ru">одно́ я́блоко</span>, una mela).</li>
	<li><span lang="ru">два</span> con maschili e neutri, <span lang="ru">две</span> con i femminili: <span lang="ru">две ты́сячи</span> (duemila), perché <span lang="ru">ты́сяча</span> è femminile.</li>
	<li>Le <b>o</b> senza accento si leggono quasi «a»: <span lang="ru">оди́н</span> «adín», <span lang="ru">со́рок</span> «sórak», <span lang="ru">девяно́сто</span> «divinósta».</li>
	<li><b>Al telefono</b> i russi leggono i numeri a gruppi di due o tre cifre: 123-45-67 = <span lang="ru">сто два́дцать три, со́рок пять, шестьдеся́т семь</span>.</li>
</ul>

<h2>I numeri ordinali: primo, secondo, terzo</h2>
<ul class="frasi">
	{#each ORD as o (o.c)}<li><span><b lang="ru">{o.k}. {o.ru}</b><small><span class="tr">«{o.tr}»</span> · {o.it}</small></span><Ascolta text={o.ru} lang="ru" audio={[o.c]} /></li>{/each}
</ul>
<p class="note">Gli ordinali cambiano come aggettivi: <span lang="ru">пе́рвый</span> (maschile), <span lang="ru">пе́рвая</span> (femminile), <span lang="ru">пе́рвое</span> (neutro).</p>

<Quiz {make} title="Gioco: numeri in russo" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="ru" />
</div>

<style>
	.nums { grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); }
	.digit { font-family: 'Baloo 2', sans-serif; font-size: 2.2rem; font-weight: 800; color: var(--blue, #2f6fd6); line-height: 72px; height: 72px; }
	.cards b { font-size: 1.05rem; }
	input[type='number'] { width: 6rem; }
</style>
