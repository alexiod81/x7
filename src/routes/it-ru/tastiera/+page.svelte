<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import { ruPage, sayRu } from '#lib/seo/seo';

	const title = 'Tastiera russa online: scrivi in cirillico con il mouse o con la tastiera italiana';
	const desc = 'Tastiera russa online gratuita: scrivi in cirillico toccando i tasti (layout russo ЙЦУКЕН) o scrivendo in lettere latine con la tastiera fonetica (privet → привет). Accento, copia, ascolto. E come aggiungere il russo a Windows, Mac, Android e iPhone.';
	const ROWS = [
		['ё', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
		['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х', 'ъ'],
		['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
		['я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю', '.', ',']
	];
	/** stessa posizione sulla tastiera italiana/inglese (per chi impara a scrivere «a memoria») */
	const QW: Record<string, string> = { й: 'q', ц: 'w', у: 'e', к: 'r', е: 't', н: 'y', г: 'u', ш: 'i', щ: 'o', з: 'p', ф: 'a', ы: 's', в: 'd', а: 'f', п: 'g', р: 'h', о: 'j', л: 'k', д: 'l', я: 'z', ч: 'x', с: 'c', м: 'v', и: 'b', т: 'n', ь: 'm' };
	// tastiera fonetica: lettera latina → cirillica; poi le coppie (s+h = ш…)
	const PH: Record<string, string> = { a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', e: 'е', z: 'з', i: 'и', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', f: 'ф', h: 'х', x: 'х', c: 'ц', y: 'ы', w: 'в', q: 'я', "'": 'ь', '"': 'ъ' };
	const PAIR: Record<string, string> = { зх: 'ж', цх: 'ч', сх: 'ш', шх: 'щ', кх: 'х', ых: 'э', ыа: 'я', ыу: 'ю', ыо: 'ё', йа: 'я', йу: 'ю', йо: 'ё', ые: 'е' };
	const PH_TABLE = [['ж', 'zh'], ['ч', 'ch'], ['ш', 'sh'], ['щ', 'shh'], ['х', 'h / kh / x'], ['ц', 'c'], ['й', 'j'], ['ы', 'y'], ['я', 'ya / ja / q'], ['ю', 'yu / ju'], ['ё', 'yo / jo'], ['э', 'yh'], ['ь', "'"], ['ъ', '"']];

	let text = $state('');
	let ta = $state<HTMLTextAreaElement | null>(null);
	let shift = $state(false);
	let phon = $state(true);
	let copied = $state(false);
	function insert(s: string, replacePrev = false) {
		if (!ta) { text += s; return; }
		const a = ta.selectionStart ?? text.length, b = ta.selectionEnd ?? a;
		const from = replacePrev ? a - 1 : a;
		text = text.slice(0, from) + s + text.slice(b);
		const p = from + s.length;
		queueMicrotask(() => { ta?.setSelectionRange(p, p); ta?.focus(); });
	}
	function key(k: string) {
		insert(shift ? k.toUpperCase() : k);
		shift = false;
	}
	function back() {
		if (!ta) return;
		const a = ta.selectionStart ?? text.length, b = ta.selectionEnd ?? a;
		const from = a === b ? Math.max(0, a - 1) : a;
		text = text.slice(0, from) + text.slice(b);
		queueMicrotask(() => { ta?.setSelectionRange(from, from); ta?.focus(); });
	}
	function accent() {
		const a = ta?.selectionStart ?? text.length;
		if (/[аеёиоуыэюяАЕЁИОУЫЭЮЯ]/.test(text[a - 1] ?? '')) insert('́');
	}
	function beforeinput(e: InputEvent) {
		if (!phon || e.inputType !== 'insertText' || !e.data || e.data.length !== 1) return;
		const ch = e.data, low = ch.toLowerCase();
		const cyr = PH[low];
		if (!cyr) return;
		e.preventDefault();
		const a = ta!.selectionStart ?? text.length;
		const prev = text[a - 1] ?? '';
		const pair = PAIR[prev.toLowerCase() + cyr];
		if (pair && ta!.selectionStart === ta!.selectionEnd) insert(prev === prev.toUpperCase() && prev !== prev.toLowerCase() ? pair.toUpperCase() : pair, true);
		else insert(ch === low ? cyr : cyr.toUpperCase());
	}
	async function copy() {
		await navigator.clipboard?.writeText(text);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}

	/* gioco: scrivi la parola */
	const WORDS = [...ruPage('saluti'), ...ruPage('corsivo')].filter((w) => !/[ ?!.,…—]/.test(w.ru.replace(/́/g, '')));
	let wi = $state(0);
	let guess = $state('');
	const target = $derived(WORDS[wi]);
	const plain = (s: string) => s.replace(/́/g, '').toLowerCase().replace(/ё/g, 'е').trim();
	const right = $derived(plain(guess) === plain(target.ru));
	function nextWord() {
		wi = (wi + 1 + Math.floor(Math.random() * (WORDS.length - 1))) % WORDS.length;
		guess = '';
	}
	function gbefore(e: InputEvent) {
		if (e.inputType !== 'insertText' || !e.data || e.data.length !== 1) return;
		const t = e.target as HTMLInputElement;
		const low = e.data.toLowerCase(), cyr = PH[low];
		if (!cyr) return;
		e.preventDefault();
		const a = t.selectionStart ?? guess.length;
		const prev = guess[a - 1] ?? '';
		const pair = PAIR[prev.toLowerCase() + cyr];
		guess = pair ? guess.slice(0, a - 1) + pair + guess.slice(a) : guess.slice(0, a) + cyr + guess.slice(a);
		const p = pair ? a : a + 1;
		queueMicrotask(() => t.setSelectionRange(p, p));
	}
	const faq = [
		{ q: 'Come si scrive in russo con una tastiera italiana?', a: 'Con questa pagina: attiva la tastiera fonetica e scrivi in lettere latine (privet diventa привет), oppure tocca i tasti cirillici sullo schermo. Poi copia il testo e incollalo dove vuoi.' },
		{ q: 'Come si aggiunge la tastiera russa su Windows?', a: 'Impostazioni › Data/ora e lingua › Lingua e area geografica › Aggiungi una lingua › Russo. Per passare da una lingua all’altra: Windows + barra spaziatrice.' },
		{ q: 'Come si aggiunge la tastiera russa su iPhone?', a: 'Impostazioni › Generali › Tastiera › Tastiere › Aggiungi nuova tastiera › Russo. Mentre scrivi, tocca il globo 🌐 per cambiare tastiera.' },
		{ q: 'Come si aggiunge la tastiera russa su Android?', a: 'Con Gboard: Impostazioni › Lingue › Aggiungi tastiera › Russo. Per cambiare, tieni premuta la barra spaziatrice o tocca il globo.' },
		{ q: 'Come si mette l’accento sulle parole russe?', a: 'Nei testi normali i russi non lo scrivono: si usa solo nei libri per chi impara. Qui puoi aggiungerlo con il tasto ´ subito dopo la vocale accentata.' },
		{ q: 'Che cos’è il layout ЙЦУКЕН?', a: 'È la disposizione standard delle tastiere russe, chiamata così dalle prime sei lettere della riga in alto, come la nostra QWERTY.' }
	];
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-ru/tastiera" crumb={[{ name: 'Russo', path: '/it-ru' }, 'Tastiera russa online']} {faq} lang="ru" />

<h1>Tastiera russa online</h1>
<p class="lead">Scrivi in <b>cirillico</b> senza installare niente: tocca i tasti qui sotto, oppure attiva la <b>tastiera fonetica</b> e scrivi in lettere latine con la tastiera del computer (<i>privet</i> → <span lang="ru">привет</span>). Poi copia il testo e incollalo dove ti serve.</p>

<section class="kbd-box">
	<textarea bind:this={ta} bind:value={text} rows="3" lang="ru" placeholder={phon ? 'Scrivi qui: privet, spasibo, mama…' : 'Tocca i tasti qui sotto'} onbeforeinput={beforeinput} aria-label="Testo in russo" spellcheck="false"></textarea>
	<p class="tools">
		<label class="sw"><input type="checkbox" bind:checked={phon} /> Tastiera fonetica (latino → cirillico)</label>
		<button type="button" onclick={copy} disabled={!text}>{copied ? '✅ Copiato' : '📋 Copia'}</button>
		<button type="button" onclick={() => sayRu(null, text)} disabled={!text}>🔊 Ascolta</button>
		<button type="button" onclick={() => (text = '')} disabled={!text}>Cancella</button>
	</p>
	<div class="kbd" role="group" aria-label="Tastiera russa">
		{#each ROWS as row, r (r)}
			<div class="kr">
				{#if r === 3}<button type="button" class="wide" class:on={shift} onclick={() => (shift = !shift)}>⇧</button>{/if}
				{#each row as k (k)}
					<button type="button" onclick={() => key(k)} lang="ru"><span>{shift ? k.toUpperCase() : k}</span>{#if QW[k]}<small>{QW[k]}</small>{/if}</button>
				{/each}
				{#if r === 0}<button type="button" class="wide" onclick={back} aria-label="Cancella una lettera">⌫</button>{/if}
			</div>
		{/each}
		<div class="kr">
			<button type="button" onclick={accent} title="Accento sulla vocale prima del cursore">´</button>
			<button type="button" class="space" onclick={() => insert(' ')}>spazio</button>
			<button type="button" onclick={() => insert('?')}>?</button>
			<button type="button" onclick={() => insert('!')}>!</button>
		</div>
	</div>
	<p class="note">Le lettere piccole sui tasti sono quelle della tastiera italiana nella stessa posizione: così, se aggiungi il russo al computer, sai già dove trovarle.</p>
</section>

<h2>La tastiera fonetica: cosa scrivere</h2>
<p>Con la tastiera fonetica attiva, le lettere latine diventano quelle russe con lo stesso suono (a → а, b → б, v → в, k → к…). Per i suoni che in italiano non hanno una lettera sola:</p>
<ul class="ph">
	{#each PH_TABLE as [c, l] (c)}<li><b lang="ru">{c}</b><span>{l}</span></li>{/each}
</ul>
<p class="note">Esempi: <i>zhuk</i> → <span lang="ru">жук</span>, <i>chaj</i> → <span lang="ru">чай</span>, <i>shkola</i> → <span lang="ru">школа</span>, <i>yabloko</i> → <span lang="ru">яблоко</span>, <i>mat'</i> → <span lang="ru">мать</span>. Sul telefono conviene usare i tasti sullo schermo o aggiungere il russo alla tastiera del telefono (vedi sotto).</p>

<section class="box">
	<h2>🎯 Gioco: scrivi la parola in russo</h2>
	{#if target}
		<div class="tg">
			{#if target.img}<img src={target.img} alt="" width="80" height="80" />{/if}
			<div><p class="big-out">{target.it}</p><p class="tr">«{target.tr}»</p></div>
			<Ascolta text={target.ru} lang="ru" audio={[target.c]} />
		</div>
		<p class="row"><input type="text" bind:value={guess} lang="ru" onbeforeinput={gbefore} placeholder="Scrivi in lettere latine o cirilliche" aria-label="La tua risposta" autocomplete="off" spellcheck="false" /></p>
		{#if right}<p class="res">✅ Giusto: <b lang="ru">{target.ru}</b></p>{/if}
		<p class="row"><button type="button" class="btn2" onclick={nextWord}>{right ? 'Avanti →' : 'Cambia parola'}</button>
			{#if !right && guess}<button type="button" class="btn2" onclick={() => (guess = target.ru.replace(/́/g, ''))}>Mostra la soluzione</button>{/if}</p>
	{/if}
</section>

<h2>Come aggiungere la tastiera russa al tuo dispositivo</h2>
<div class="tw"><table>
	<tbody>
		<tr><th>Windows 10 e 11</th><td>Impostazioni › Data/ora e lingua › Lingua e area geografica › <b>Aggiungi una lingua</b> › Russo. Si cambia lingua con <b>Windows + barra spaziatrice</b>.</td></tr>
		<tr><th>Mac</th><td>Impostazioni di Sistema › Tastiera › Sorgenti di input › <b>Modifica</b> › + › Russo (c’è anche «Russo – Fonetico»). Si cambia con <b>Ctrl + spazio</b> o con il tasto 🌐.</td></tr>
		<tr><th>iPhone e iPad</th><td>Impostazioni › Generali › Tastiera › Tastiere › <b>Aggiungi nuova tastiera</b> › Russo. Mentre scrivi tocca il globo 🌐.</td></tr>
		<tr><th>Android (Gboard)</th><td>Impostazioni di Gboard › Lingue › <b>Aggiungi tastiera</b> › Russo. Per cambiare tieni premuta la barra spaziatrice o tocca il globo.</td></tr>
	</tbody>
</table></div>

<p>Per leggere quello che scrivi, impara le 33 lettere con l’<a href="/it-ru/alfabeto">alfabeto russo</a>; per vedere come si scrivono a mano, guarda il <a href="/it-ru/corsivo">corsivo russo</a>.</p>

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="ru" />
</div>

<style>
	.kbd-box { background: #fff; border: 3px solid var(--ink, #2a2438); border-radius: 20px; padding: 0.8rem; box-shadow: 0 4px 0 var(--ink, #2a2438); margin: 1rem 0; }
	textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 1.4rem; border: 2px solid var(--ink, #2a2438); border-radius: 12px; padding: 0.5rem 0.7rem; }
	.tools { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
	.tools button, .btn2 { border: 2px solid var(--ink, #2a2438); background: #fff; border-radius: 999px; padding: 0.25rem 0.8rem; font: inherit; font-weight: 700; cursor: pointer; }
	.tools button:disabled { opacity: 0.45; cursor: default; }
	.sw { display: flex; gap: 0.3rem; align-items: center; font-weight: 700; margin-right: auto; }
	.kbd { display: flex; flex-direction: column; gap: 4px; user-select: none; }
	.kr { display: flex; gap: 4px; justify-content: center; }
	.kr button { flex: 1 1 0; min-width: 0; max-width: 3.2rem; height: 3rem; border: 2px solid var(--ink, #2a2438); border-bottom-width: 4px; background: #fff; border-radius: 9px; font: inherit; font-size: 1.25rem; font-weight: 700; cursor: pointer; position: relative; padding: 0; }
	.kr button:active { transform: translateY(2px); border-bottom-width: 2px; }
	.kr button small { position: absolute; right: 3px; bottom: 1px; font-size: 0.6rem; color: #9ca3af; font-weight: 400; }
	.kr .wide { max-width: 4.5rem; flex-grow: 1.5; }
	.kr .on { background: #fde68a; }
	.kr .space { max-width: 18rem; flex-grow: 6; font-size: 0.9rem; }
	.ph { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.4rem; }
	.ph li { display: flex; gap: 0.6rem; align-items: center; background: #fff; border-radius: 12px; padding: 0.35rem 0.7rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.ph b { font-size: 1.4rem; }
	.tg { display: flex; gap: 0.8rem; align-items: center; }
	.tg img { width: 80px; height: 80px; object-fit: contain; }
	.tg .big-out { margin: 0; }
	.res { font-weight: 800; }
	@media (max-width: 480px) { .kr button { height: 2.6rem; font-size: 1.05rem; } .kr { gap: 3px; } }
</style>
