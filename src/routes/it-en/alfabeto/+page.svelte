<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { sayEn, speak, enPage, others, type Q } from '#lib/seo/seo';

	const title = 'Alfabeto inglese: pronuncia delle 26 lettere con audio, spelling e gioco';
	const desc = 'Le 26 lettere dell’alfabeto inglese con la pronuncia scritta all’italiana, l’audio e una parola illustrata per ogni lettera. Le lettere che gli italiani confondono (E e I, G e J, A e R), come fare lo spelling del proprio nome e un gioco.';
	// say = come farla dire alla voce del dispositivo (una lettera da sola a volte viene letta male)
	const L = [
		['A', 'ei', 'eɪ', 'ay'], ['B', 'bii', 'biː', 'bee'], ['C', 'sii', 'siː', 'see'], ['D', 'dii', 'diː', 'dee'], ['E', 'ii', 'iː', 'ee'],
		['F', 'ef', 'ef', 'ef'], ['G', 'g’ii', 'dʒiː', 'gee'], ['H', 'eic’', 'eɪtʃ', 'aitch'], ['I', 'ai', 'aɪ', 'eye'], ['J', 'g’ei', 'dʒeɪ', 'jay'],
		['K', 'kei', 'keɪ', 'kay'], ['L', 'el', 'el', 'el'], ['M', 'em', 'em', 'em'], ['N', 'en', 'en', 'en'], ['O', 'ou', 'əʊ', 'oh'],
		['P', 'pii', 'piː', 'pee'], ['Q', 'kiuu', 'kjuː', 'queue'], ['R', 'aa', 'ɑː', 'are'], ['S', 'es', 'es', 'ess'], ['T', 'tii', 'tiː', 'tee'],
		['U', 'iuu', 'juː', 'you'], ['V', 'vii', 'viː', 'vee'], ['W', 'dábeliu', 'ˈdʌbəljuː', 'double you'], ['X', 'eks', 'eks', 'ex'], ['Y', 'uai', 'waɪ', 'why'], ['Z', 'zed', 'zed', 'zed']
	].map(([l, tr, ipa, say]) => ({ l, tr, ipa, say }));
	const ex = enPage('alfabeto');
	const exOf = (l: string) => ex.find((w) => w.en.toUpperCase().startsWith(l)) ?? ex.find((w) => w.en.toUpperCase().includes(l));
	const sayL = (l: string) => speak(L.find((x) => x.l === l)!.say, 'en-GB');

	let name = $state('');
	type S = { l: string; tr: string; say: string; dbl?: boolean; sp?: boolean };
	const spelled = $derived.by(() => {
		const out: S[] = [];
		const s = name.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
		for (let i = 0; i < s.length; i++) {
			const c = s[i];
			if (c === ' ' || c === '-' || c === '\'') { out.push({ l: c === ' ' ? '␣' : c, tr: c === ' ' ? 'spazio' : c === '-' ? 'dash' : 'apostrophe', say: c === ' ' ? '' : c === '-' ? 'dash' : 'apostrophe', sp: true }); continue; }
			const x = L.find((y) => y.l === c);
			if (!x) continue;
			if (s[i + 1] === c) { out.push({ l: c + c, tr: `dábel ${x.tr}`, say: `double ${x.say}`, dbl: true }); i++; }
			else out.push({ l: c, tr: x.tr, say: x.say });
		}
		return out;
	});
	const sayName = () => speak(spelled.map((x) => x.say).filter(Boolean).join(', '), 'en-GB');

	const CONF = [
		{ a: 'E', b: 'I', why: 'Sono «al contrario»: la E inglese si dice «ii», la I si dice «ai».' },
		{ a: 'A', b: 'R', why: 'La A si dice «ei», la R si dice «aa» (in britannico la r finale non si sente).' },
		{ a: 'G', b: 'J', why: 'G è «g’ii», J è «g’ei»: cambia solo la vocale.' },
		{ a: 'I', b: 'Y', why: 'I è «ai», Y è «uai», come la parola why (perché).' },
		{ a: 'H', b: 'K', why: 'H è «eic’» (non «acca»), K è «kei».' },
		{ a: 'Z', b: 'C', why: 'In Gran Bretagna Z è «zed», negli Stati Uniti «zii». C è «sii».' }
	];
	const faq = [
		{ q: 'Quante lettere ha l’alfabeto inglese?', a: '26 lettere: le 21 dell’alfabeto italiano più J, K, W, X e Y.' },
		{ q: 'Come si pronunciano le lettere dell’alfabeto inglese?', a: 'A ei, B bii, C sii, D dii, E ii, F ef, G g’ii, H eic’, I ai, J g’ei, K kei, L el, M em, N en, O ou, P pii, Q kiuu, R aa, S es, T tii, U iuu, V vii, W dábeliu, X eks, Y uai, Z zed.' },
		{ q: 'Come si fa lo spelling in inglese?', a: 'Si dice il nome di ogni lettera, una alla volta. Due lettere uguali vicine si dicono con double: Anna = A, double N, A. Per chiederlo: How do you spell it? (come si scrive?).' },
		{ q: 'Perché la E inglese si legge «i»?', a: 'Il nome della lettera E è /iː/, cioè «ii». Le vocali inglesi hanno nomi diversi dai nostri: A «ei», E «ii», I «ai», O «ou», U «iuu».' },
		{ q: 'La Z in inglese si dice zed o zii?', a: 'Zed nell’inglese britannico (e in Australia, Irlanda, Canada); zii nell’inglese americano.' }
	];
	function make(): Q[] {
		const all = L.map((x) => x.l);
		const confOf = (l: string) => CONF.flatMap((c) => (c.a === l ? [c.b] : c.b === l ? [c.a] : []));
		const qs: Q[] = L.map((x) => {
			const d = [...new Set([...confOf(x.l), ...others(all, x.l, 3)])].filter((y) => y !== x.l).slice(0, 3);
			return { q: 'Quale lettera senti?', say: () => sayL(x.l), opts: [x.l, ...d], ok: x.l };
		});
		const words = ex.filter((w) => /^[a-z]+$/i.test(w.en) && w.en.length <= 6);
		for (const w of words) {
			const spellIt = () => speak(w.en.toUpperCase().split('').map((c) => L.find((y) => y.l === c)!.say).join(', '), 'en-GB');
			qs.push({ q: 'Ascolta lo spelling: che parola è?', say: spellIt, opts: [w.en, ...others(words.map((y) => y.en), w.en)], ok: w.en, optLang: 'en-GB' });
		}
		return qs;
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-en/alfabeto" crumb={[{ name: 'Inglese', path: '/it-en' }, 'Alfabeto inglese']} {faq} lang="en" img="/img/parole/C-420.webp" />

<h1>L’alfabeto inglese e la pronuncia delle lettere</h1>
<p class="lead">L’alfabeto inglese ha <b>26 lettere</b>: le nostre 21 più <b>J, K, W, X, Y</b>. Le lettere sono quasi le stesse, ma i <b>nomi</b> sono diversi: la E si dice «ii», la I «ai», la H «eic’». Servono soprattutto per fare lo <b>spelling</b>, cioè dire come si scrive una parola o il proprio nome.</p>
<p class="speedrow"><Speed /></p>

<ul class="abc">
	{#each L as x (x.l)}
		{@const w = exOf(x.l)}
		<li>
			<button type="button" onclick={() => sayL(x.l)} aria-label={`Ascolta la lettera ${x.l}`}>
				<span class="L">{x.l}<small>{x.l.toLowerCase()}</small></span>
				<span class="tr">«{x.tr}»</span>
			</button>
			{#if w}
				<button type="button" class="w" onclick={() => sayEn(w.en)}>
					{#if w.img}<img src={w.img} alt={w.it} width="44" height="44" loading="lazy" />{/if}
					<span><b lang="en-GB">{w.en}</b><small>{w.it}</small></span>
				</button>
			{/if}
		</li>
	{/each}
</ul>
<p class="note">Tocca una lettera per sentirne il nome, tocca la parola per sentire la parola. La pronuncia tra «» è scritta come la leggerebbe un italiano; l’ascolto usa la voce britannica del tuo dispositivo.</p>

<section class="box">
	<h2>✍️ Fai lo spelling del tuo nome</h2>
	<p class="note">Scrivi un nome o una parola: ti diciamo come si «spella» in inglese, lettera per lettera. Utile al telefono, in hotel, a scuola.</p>
	<p class="row"><input type="text" bind:value={name} placeholder="Es. Giulia Rossi" maxlength="40" aria-label="Nome da sillabare" />
		{#if spelled.length}<button type="button" class="play" onclick={sayName}>🔊 Ascolta</button>{/if}</p>
	{#if spelled.length}
		<ul class="sp">
			{#each spelled as x, i (i)}<li class:dbl={x.dbl} class:space={x.sp}><b>{x.l}</b><small>{x.tr}</small></li>{/each}
		</ul>
		<p class="note">Per chiederlo: <i lang="en-GB">How do you spell your name?</i> («hau du iu spel ioo neim?»). Per rispondere: <i lang="en-GB">It’s spelt…</i> e le lettere.</p>
	{/if}
</section>

<h2>Le lettere che gli italiani confondono</h2>
<ul class="conf">
	{#each CONF as c (c.a + c.b)}
		<li>
			<span class="pair"><button type="button" onclick={() => sayL(c.a)}>{c.a}</button><button type="button" onclick={() => sayL(c.b)}>{c.b}</button></span>
			<span>{c.why}</span>
		</li>
	{/each}
</ul>

<h2>Tabella completa con l’IPA</h2>
<div class="tw"><table>
	<thead><tr><th>Lettera</th><th>Si legge</th><th>IPA</th><th>Esempio</th></tr></thead>
	<tbody>
		{#each L as x (x.l)}{@const w = exOf(x.l)}<tr><td><b>{x.l} {x.l.toLowerCase()}</b></td><td>{x.tr}</td><td class="ipa">/{x.ipa}/</td><td lang="en-GB">{w?.en ?? ''}</td></tr>{/each}
	</tbody>
</table></div>

<h2>Le vocali: il nome e il suono non coincidono</h2>
<p>In inglese ogni vocale ha un <b>nome</b> (quello dell’alfabeto) e almeno due <b>suoni</b>. La A di <i lang="en-GB">cake</i> «keik» suona come il suo nome, quella di <i lang="en-GB">cat</i> «kèt» no. Per questo prima delle lettere conviene imparare i suoni: li trovi spiegati uno per uno nella pagina <a href="/it-en/suoni">I suoni dell’inglese</a>.</p>

<Quiz {make} title="Gioco: riconosci le lettere" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="en" />
</div>

<style>
	.abc { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.5rem; }
	.abc li { background: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
	.abc button { border: 0; background: none; font: inherit; cursor: pointer; color: inherit; }
	.abc button:first-child { display: flex; justify-content: space-between; align-items: baseline; padding: 0.4rem 0.7rem; }
	.L { font-family: 'Baloo 2', sans-serif; font-size: 2rem; font-weight: 800; color: var(--blue, #2f6fd6); line-height: 1; }
	.L small { font-size: 1.2rem; margin-left: 0.15rem; }
	.abc .tr { font-size: 1.05rem; }
	.w { display: flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.6rem; border-top: 1px dashed #e5e7eb !important; text-align: left; }
	.w img { width: 44px; height: 44px; object-fit: contain; }
	.w span { display: flex; flex-direction: column; line-height: 1.15; }
	.w small { color: #6b7280; font-size: 0.8rem; }
	.play { border: 2px solid var(--ink, #2a2438); background: #fff; border-radius: 999px; padding: 0.35rem 0.9rem; font: inherit; font-weight: 700; cursor: pointer; }
	.sp { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 0.35rem; }
	.sp li { display: flex; flex-direction: column; align-items: center; background: var(--cream, #fbf6ec); border-radius: 12px; padding: 0.3rem 0.55rem; min-width: 2.6rem; }
	.sp li b { font-size: 1.3rem; }
	.sp li small { color: #92400e; font-style: italic; }
	.sp li.dbl { background: #dbeafe; }
	.sp li.space { background: none; }
	.conf { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.conf li { display: flex; gap: 0.8rem; align-items: center; background: #fff; border-radius: 14px; padding: 0.5rem 0.8rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.pair { display: flex; gap: 0.25rem; flex: none; }
	.pair button { width: 2.4rem; height: 2.4rem; border-radius: 10px; border: 2px solid var(--ink, #2a2438); background: #fff; font: inherit; font-size: 1.3rem; font-weight: 800; cursor: pointer; }
</style>
