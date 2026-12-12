<script lang="ts">
	import '@fontsource/marck-script/cyrillic-400.css';
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import { letters } from '#lib/alphabet';
	import { ruPage, nomeRu, others, pickN, type Q } from '#lib/seo/seo';

	const title = 'Corsivo russo: l’alfabeto in corsivo, le lettere che ingannano e prova a scrivere';
	const desc = 'Il corsivo russo spiegato a chi parla italiano: le 33 lettere in stampatello e in corsivo, le lettere che ingannano (т sembra una m, и una u, д una g), scrivi una parola o il tuo nome e guardalo in corsivo, ricalca le lettere e stampa una scheda.';
	/** note sulle lettere che in corsivo cambiano faccia */
	const NOTE: Record<string, string> = {
		б: 'come un 6 con la coda in alto',
		в: 'come una b minuscola con un riccio',
		г: 'tonda, senza l’angolo della г stampata',
		д: 'come una g (o una ∂): attenzione a non leggerla «g»!',
		ж: 'un tratto in mezzo con due archi ai lati, tutto legato',
		з: 'come un 3 con la coda sotto la riga',
		и: 'come una u: и si scrive «u» e si legge «i»',
		й: 'come una u con l’archetto sopra: «ŭ»',
		к: 'piccola, come una k bassa',
		л: 'comincia con un piccolo gancio in basso a sinistra',
		м: 'come la л con una gobba in più: gancio e due archi',
		п: 'come una n: п si scrive «n» e si legge «p»',
		т: 'come una m: т si scrive «m» e si legge «t»',
		ц: 'come una u con una codina sotto la riga',
		ч: 'come un 4 tondo, aperto in alto',
		ш: 'come una w con tre punte: «ɯ», spesso con un trattino sotto',
		щ: 'come la ш con la codina sotto la riga',
		ъ: 'una b con il trattino in alto a sinistra',
		ы: 'una b piccola seguita da una i',
		ь: 'una b piccola, più bassa',
		я: 'come una R rovesciata, con il primo tratto che parte da sotto'
	};
	const L = letters.map((l) => ({ ...l, note: NOTE[l.lower] ?? '' }));
	const tricky = L.filter((l) => ['д', 'и', 'п', 'т', 'г', 'л', 'м', 'ш', 'з', 'б'].includes(l.lower));
	const WORDS = ruPage('corsivo');
	let text = $state('Привет! Я тебя люблю.');
	let name = $state('');
	const nameRu = $derived(name.trim() ? nomeRu(name.trim()) : '');

	/* ---------- ricalco ---------- */
	let canvas = $state<HTMLCanvasElement | null>(null);
	let trace = $state('мама');
	let drawing = false;
	function pos(e: PointerEvent) {
		const r = canvas!.getBoundingClientRect();
		return [((e.clientX - r.left) * canvas!.width) / r.width, ((e.clientY - r.top) * canvas!.height) / r.height];
	}
	function down(e: PointerEvent) {
		if (!canvas) return;
		drawing = true;
		canvas.setPointerCapture(e.pointerId);
		const c = canvas.getContext('2d')!;
		const [x, y] = pos(e);
		c.beginPath();
		c.moveTo(x, y);
	}
	function move(e: PointerEvent) {
		if (!drawing || !canvas) return;
		const c = canvas.getContext('2d')!;
		const [x, y] = pos(e);
		c.lineTo(x, y);
		c.strokeStyle = '#2f6fd6';
		c.lineWidth = 7;
		c.lineCap = c.lineJoin = 'round';
		c.stroke();
	}
	const up = () => (drawing = false);
	function clear() {
		canvas?.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
	}
	$effect(() => { void trace; clear(); });

	function printSheet() {
		window.print();
	}
	const faq = [
		{ q: 'I russi scrivono davvero in corsivo?', a: 'Sì. A scuola in Russia si impara a scrivere a mano solo in corsivo, e quasi tutti gli adulti scrivono così: biglietti, liste della spesa, quaderni, ricette dei medici.' },
		{ q: 'Quali lettere del corsivo russo sono diverse dallo stampatello?', a: 'Le più ingannevoli sono т (in corsivo sembra una m), и (sembra una u), п (sembra una n), д (sembra una g) e г (tonda, come una s). Anche л e м cominciano con un piccolo gancio.' },
		{ q: 'Come si scrive ciao in corsivo russo?', a: 'Привет si scrive in corsivo con la п che sembra una n, la и come una u e la т come una m: in pratica «npuвem» tutto legato.' },
		{ q: 'Bisogna imparare il corsivo per leggere il russo?', a: 'No: libri, siti e cartelli sono in stampatello. Il corsivo serve per leggere quello che scrivono a mano i russi, per i compiti dei bambini che vanno a una scuola russa e per scrivere più in fretta.' },
		{ q: 'Come scrivo il mio nome in russo?', a: 'I nomi italiani si trascrivono con regole fisse: gi → дж (Giulia = Джулия), ci → ч (Luciano = Лучано), chi → кь o ки (Chiara = Кьяра), gn → нь, z → ц. Prova lo strumento in questa pagina.' }
	];
	function make(): Q[] {
		const cyr = L.map((l) => l.lower);
		return [
			...pickN(L, 6).map((l) => ({ q: l.lower, sub: 'Che lettera è, in stampatello?', opts: [l.lower, ...others(cyr, l.lower)], ok: l.lower, optLang: 'ru', font: true })),
			...pickN(WORDS, 4).map((w) => ({ q: w.ru.replace(/́/g, ''), sub: 'Che parola è? (scritta in corsivo)', opts: [w.it, ...others(WORDS.map((x) => x.it), w.it)], ok: w.it, font: true }))
		];
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-ru/corsivo" crumb={[{ name: 'Russo', path: '/it-ru' }, 'Corsivo russo']} {faq} lang="ru" />

<h1>Il corsivo russo</h1>
<p class="lead">In Russia si scrive a mano solo in <b>corsivo</b>. Quasi tutte le lettere si riconoscono, ma alcune cambiano faccia e ingannano chi ha appena imparato lo stampatello: la <b>т</b> scritta a mano (<span class="cur" lang="ru">т</span>) sembra una «m», la <b>и</b> una «u», la <b>д</b> una «g». Qui le vedi tutte, scrivi le tue parole e le guardi in corsivo, e provi a ricalcarle.</p>

<p class="hello"><span class="cur" lang="ru">Привет!</span> <span>= <b lang="ru">Привет!</b> «priviét», ciao</span> <Ascolta text="Приве́т!" lang="ru" audio={['C-101']} /></p>

<section class="box">
	<h2>✍️ Scrivi e guarda in corsivo</h2>
	<p class="note">Scrivi in cirillico (se non hai la tastiera russa usa la nostra <a href="/it-ru/tastiera">tastiera russa online</a>) oppure tocca una parola:</p>
	<p class="chips">{#each WORDS as w (w.c)}<button type="button" onclick={() => (text = w.ru.replace(/́/g, ''))} lang="ru">{w.ru.replace(/́/g, '')}</button>{/each}</p>
	<textarea bind:value={text} rows="2" lang="ru" aria-label="Testo da vedere in corsivo"></textarea>
	<p class="cur out" lang="ru">{text}</p>
</section>

<section class="box">
	<h2>🪪 Il tuo nome in russo (e in corsivo)</h2>
	<p class="row"><input type="text" bind:value={name} placeholder="Es. Giulia" maxlength="30" aria-label="Il tuo nome" /></p>
	{#if nameRu}
		<p class="big-out" lang="ru">{nameRu} <Ascolta text={nameRu} lang="ru" /></p>
		<p class="cur out" lang="ru">{nameRu}</p>
		<p class="note">Trascrizione con le regole più usate per i nomi italiani (gi → дж, ci → ч, chi → кь, gn → нь, z → ц). Per un documento ufficiale fa fede la traduzione giurata.</p>
	{/if}
</section>

<h2>Le 10 lettere che ingannano</h2>
<ul class="tricky">
	{#each tricky as l (l.lower)}
		<li><span class="pr" lang="ru">{l.upper}{l.lower}</span><span class="cur big" lang="ru">{l.upper}{l.lower}</span><span class="nt">{l.note}</span></li>
	{/each}
</ul>

<h2>L’alfabeto russo in corsivo: tutte le 33 lettere</h2>
<div class="tw"><table>
	<thead><tr><th>Stampatello</th><th>Corsivo</th><th>Si legge</th><th>Come si scrive a mano</th></tr></thead>
	<tbody>
		{#each L as l (l.lower)}
			<tr><td lang="ru"><a href={`/it-ru/alfabeto/${l.slug}`}><b>{l.upper} {l.lower}</b></a></td><td class="cur td" lang="ru">{l.upper}{l.lower}</td><td>{l.ours || '—'}</td><td class="nt">{l.note}</td></tr>
		{/each}
	</tbody>
</table></div>
<p class="note">Il carattere corsivo di questa pagina è stampato: a mano le lettere si legano tutte tra loro e ogni persona ha la sua grafia. Tocca una lettera stampata per sentirla e vedere parole d’esempio.</p>

<section class="box">
	<h2>🖍️ Ricalca col dito</h2>
	<p class="row"><input type="text" bind:value={trace} maxlength="8" lang="ru" aria-label="Parola da ricalcare" />
		<button type="button" class="btn2" onclick={clear}>Cancella</button>
		<button type="button" class="btn2" onclick={printSheet}>🖨️ Stampa una scheda</button></p>
	<div class="pad">
		<span class="cur ghost" lang="ru">{trace}</span>
		<canvas bind:this={canvas} width="900" height="300" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up}></canvas>
	</div>
	<p class="note">Segui le lettere grigie con il dito o con la penna del tablet. La scheda stampata ha la parola da ricalcare su più righe.</p>
</section>

<div class="sheet" aria-hidden="true">
	<p class="sh-title">Paroloop · corsivo russo · <span lang="ru">{trace}</span></p>
	{#each Array(7) as _, k (k)}<p class="cur line" lang="ru">{trace} {trace} {trace}</p>{/each}
</div>

<h2>Tre consigli per imparare il corsivo</h2>
<ul class="tips">
	<li>Impara prima a <b>leggere</b> lo stampatello: l’<a href="/it-ru/alfabeto">alfabeto russo con l’audio</a> è il primo passo.</li>
	<li>Comincia dalle lettere che ingannano (т, и, п, д, г) e scrivi parole vere: <span lang="ru">мама, папа, кот, привет</span>.</li>
	<li>Le lettere <b>л, м, я</b> partono con un gancio da sotto: se lo dimentichi, la parola si legge male.</li>
</ul>

<Quiz {make} title="Gioco: leggi il corsivo" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="ru" />
</div>

<style>
	.cur { font-family: 'Marck Script', cursive; }
	.lead .cur { font-size: 1.4rem; }
	.hello { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
	.hello .cur { font-size: 2.6rem; color: var(--blue, #2f6fd6); }
	.out { font-size: 2.4rem; line-height: 1.3; margin: 0.4rem 0 0; color: #1e3a8a; word-break: break-word; }
	textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 1.1rem; border: 2px solid var(--ink, #2a2438); border-radius: 12px; padding: 0.4rem 0.6rem; }
	.chips { display: flex; flex-wrap: wrap; gap: 0.35rem; }
	.chips button, .btn2 { border: 2px solid var(--ink, #2a2438); background: #fff; border-radius: 999px; padding: 0.2rem 0.7rem; font: inherit; cursor: pointer; }
	.tricky { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.5rem; }
	.tricky li { display: grid; grid-template-columns: 3.2rem 4.5rem 1fr; align-items: center; gap: 0.5rem; background: #fff; border-radius: 14px; padding: 0.5rem 0.7rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.pr { font-size: 1.5rem; font-weight: 800; }
	.cur.big { font-size: 2.3rem; color: #1e3a8a; }
	.nt { font-size: 0.88rem; color: #374151; }
	td.td { font-size: 1.9rem; color: #1e3a8a; }
	.pad { position: relative; background: repeating-linear-gradient(#fff 0 74px, #c7d2fe 74px 76px); border: 2px solid var(--ink, #2a2438); border-radius: 14px; overflow: hidden; aspect-ratio: 3 / 1; }
	.ghost { position: absolute; inset: 0; display: grid; place-items: center; font-size: clamp(3rem, 15vw, 7rem); color: #d1d5db; pointer-events: none; user-select: none; }
	canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: crosshair; }
	.sheet { display: none; }
	@media print {
		:global(body *) { visibility: hidden; }
		.sheet, .sheet * { visibility: visible; }
		.sheet { display: block; position: absolute; left: 0; top: 0; width: 100%; }
		.sh-title { font-family: sans-serif; font-size: 12pt; }
		.line { font-size: 46pt; color: #cbd5e1; border-bottom: 1px solid #94a3b8; margin: 0 0 8pt; line-height: 1.5; }
	}
</style>
