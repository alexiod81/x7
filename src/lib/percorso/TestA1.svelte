<script lang="ts">
	// Test finale A1: 5 parti, una alla volta, una domanda per pagina (nella scrittura un modulo per pagina).
	// Niente correzione durante la parte (come all'esame): alla fine si vede il punteggio e che cosa ripassare.
	import { onMount } from 'svelte';
	import { account, logEvent } from '#lib/account.svelte';
	import { character } from '#lib/content';
	import Pronuncia from '../Pronuncia.svelte';
	import SegnalaLink from '../SegnalaLink.svelte';
	import {
		type Test, type Part, type PartId, type Block, type Item, type Given, type Results, type PartResult, type Review, type Status,
		testStatus, saveResult, passed, checkWrite, playBlock, stopAudio, hasVoice, SPEAK_OK, VOICES, savedVoice, saveVoice
	} from '#lib/testA1';
	let { pair, base }: { pair: 'ru-it' | 'en-it' | 'it-ru' | 'it-en'; base: string } = $props();
	const ru = $derived(pair === 'ru-it');
	const itCourse = $derived(pair.startsWith('it-'));
	/** lingua dell'interfaccia: italiano per i corsi di russo e inglese; russo o inglese per i corsi di italiano */
	const ui = $derived(pair === 'it-ru' ? 'ru' : pair === 'it-en' ? 'en' : 'it');
	const X = (it: string, r: string, en: string) => (ui === 'ru' ? r : ui === 'en' ? en : it);
	const langName = $derived(ru ? 'russo' : 'inglese');
	const locale = $derived(ui === 'ru' ? 'ru-RU' : ui === 'en' ? 'en-GB' : 'it-IT');

	// stato del test del mese: si chiede al Worker (un test al mese per account, sempre diverso)
	let st = $state<Status | null>(null);
	let busy = $state(false);
	const token = () => account.session?.access_token ?? '';
	async function refresh(start = false, nuovo = false) {
		busy = true;
		st = await testStatus(pair, token(), start, nuovo);
		results = st.attempt?.results ?? {};
		busy = false;
	}
	const test = $derived(st?.test as Test | undefined);
	const lang = $derived(test?.lang ?? (ru ? 'ru' : itCourse ? 'it-IT' : 'en-GB'));
	const admin = typeof location !== 'undefined' && new URLSearchParams(location.search).has('admin');
	let voce = $state('');
	const TITLES: Record<string, string> = $derived({
		lessico: '🧩 ' + X('Parole e grammatica', 'Слова и грамматика', 'Words and grammar'), lettura: '📖 ' + X('Lettura', 'Чтение', 'Reading'),
		ascolto: '🎧 ' + X('Ascolto', 'Аудирование', 'Listening'), scrittura: '✍️ ' + X('Scrittura', 'Письмо', 'Writing'), parlato: '🎤 ' + X('Parlato', 'Говорение', 'Speaking')
	});

	let results = $state<Results>({});
	let view = $state<'home' | PartId>('home');
	let shown = $state<PartId | null>(null); // parte appena finita: si vede il suo risultato
	let pg = $state(0);
	let given = $state<Given[]>([]);
	let plays = $state<Record<string, number>>({});
	let revealed = $state<boolean[]>([]);
	let voiceOk = $state(true);
	let usedDevice = $state(false); // le voci dei personaggi non sono arrivate: ha letto il dispositivo

	onMount(() => {
		voce = savedVoice();
		void refresh().then(() => {
			const h = location.hash.slice(1) as PartId;
			if (test?.parts.some((p) => p.id === h) && !results[h]) open(h, false);
		});
		const back = () => {
			const id = location.hash.slice(1) as PartId;
			stopAudio();
			view = test?.parts.some((p) => p.id === id) && !results[id] ? id : 'home';
		};
		addEventListener('popstate', back);
		const v = () => (voiceOk = hasVoice(lang));
		v();
		if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener('voiceschanged', v);
		return () => {
			removeEventListener('popstate', back);
			stopAudio();
		};
	});

	const part = $derived(test?.parts.find((p) => p.id === view) as Part | undefined);
	type Q = { block: Block; item: Item; i: number };
	/** tutte le domande della parte, numerate */
	const flat = $derived.by(() => {
		const out: Q[] = [];
		for (const block of part?.blocks ?? []) for (const item of block.items) out.push({ block, item, i: out.length });
		return out;
	});
	/** pagine: una domanda per pagina; nella scrittura tutto il blocco (il modulo) in una pagina */
	const pages = $derived.by(() => {
		if (!part) return [] as Q[][];
		if (part.id === 'scrittura') return part.blocks.map((b) => flat.filter((q) => q.block === b));
		return flat.map((q) => [q]);
	});
	const cur = $derived(pages[pg] ?? []);
	const blk = $derived(cur[0]?.block);
	/** si va avanti dopo aver scelto; scrittura e parlato si possono lasciare vuoti (contano come sbagliati) */
	const pageDone = $derived(cur.every((q) => q.item.type !== 'choice' || given[q.i] != null));

	function open(id: PartId, push = true) {
		if (push) history.pushState(null, '', `#${id}`);
		view = id;
		shown = null;
		pg = 0;
		const p = test!.parts.find((x) => x.id === id)!;
		const n = p.blocks.reduce((s, b) => s + b.items.length, 0);
		given = Array(n).fill(null);
		revealed = Array(n).fill(false);
		plays = {};
		window.scrollTo({ top: 0 });
	}
	function home() {
		stopAudio();
		history.pushState(null, '', location.pathname);
		view = 'home';
		window.scrollTo({ top: 0 });
	}
	function go(d: number) {
		stopAudio();
		pg += d;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	const show = (it: Item, g: Given): string =>
		it.type === 'choice' ? (typeof g === 'number' ? it.options[g] : '—') : it.type === 'write' ? (typeof g === 'string' && g.trim() ? g : '—') : typeof g === 'number' ? `${g}/100` : X('non registrata', 'не записано', 'not recorded');
	const right = (it: Item) => (it.type === 'choice' ? it.options[it.answer] : it.type === 'write' ? it.model : it.t);
	const question = (it: Item) => (it.type === 'choice' ? it.q : it.type === 'write' ? (it.it ? `${it.label} (${it.it})` : it.label) : it.label);
	function isOk(it: Item, g: Given) {
		if (it.type === 'choice') return g === it.answer;
		if (it.type === 'write') return typeof g === 'string' && checkWrite(g, it, lang) !== 'no';
		return typeof g === 'number' && g >= SPEAK_OK;
	}
	function finish(skipped = false) {
		if (!part) return;
		stopAudio();
		const review: Review[] = flat.map((q) => ({ unit: q.item.unit, q: question(q.item), given: show(q.item, given[q.i]), right: right(q.item), ok: isOk(q.item, given[q.i]) }));
		const r: PartResult = { ok: skipped ? 0 : review.filter((x) => x.ok).length, n: review.length, at: new Date().toISOString(), review, ...(skipped ? { skipped: true } : {}) };
		results = { ...results, [part.id]: r };
		if (st?.attempt) void saveResult(st.attempt.id, part.id, r);
		void logEvent('a1_test', `${pair}:${part.id}`, { ok: r.ok, n: r.n, skipped });
		shown = part.id;
		history.replaceState(null, '', location.pathname);
		view = 'home';
		window.scrollTo({ top: 0 });
	}

	async function listen(b: Block) {
		const k = b.id ?? '';
		if ((plays[k] ?? 0) >= 2) return;
		plays[k] = (plays[k] ?? 0) + 1;
		usedDevice = (await playBlock(b, lang, { pair, voce, token: token() })) === 'device';
	}

	/* tastiera cirillica sullo schermo (per chi non ha la tastiera russa) */
	const KEYS = ['йцукенгшщзхъ', 'фывапролджэё', 'ячсмитьбю'];
	let focusIdx = $state<number | null>(null);
	let inputs: Record<number, HTMLInputElement> = {};
	function type(ch: string) {
		const i = focusIdx ?? cur.find((q) => q.item.type === 'write')?.i;
		if (i == null) return;
		const el = inputs[i];
		const v = (given[i] as string) ?? '';
		const s = el?.selectionStart ?? v.length, e = el?.selectionEnd ?? v.length;
		let nv: string, pos: number;
		if (ch === '⌫') {
			nv = s === e ? v.slice(0, Math.max(0, s - 1)) + v.slice(e) : v.slice(0, s) + v.slice(e);
			pos = s === e ? Math.max(0, s - 1) : s;
		} else {
			nv = v.slice(0, s) + ch + v.slice(e);
			pos = s + ch.length;
		}
		given[i] = nv;
		requestAnimationFrame(() => {
			el?.focus({ preventScroll: true });
			el?.setSelectionRange(pos, pos);
		});
	}
	let upper = $state(false);

	const parts = $derived(test?.parts ?? []);
	const pass = $derived(test?.pass ?? 0.66);
	const allDone = $derived(!!test && parts.every((p) => results[p.id]));
	const okParts = $derived(parts.filter((p) => passed(results[p.id], pass)));
	const skippedSpeak = $derived(!!results.parlato?.skipped);
	/** unità da ripassare: quelle delle risposte sbagliate nelle parti non superate */
	const toReview = $derived(
		[...new Set(parts.filter((p) => results[p.id] && !results[p.id]!.skipped && !passed(results[p.id], pass)).flatMap((p) => results[p.id]!.review.filter((r) => !r.ok).map((r) => r.unit)))].sort()
	);
	const pct = (r: PartResult) => Math.round((r.ok / r.n) * 100);
	const date = (s: string) => new Date(s).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
	const dateY = (s: string) => new Date(s).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
</script>

{#if !st}
	<p>{X('Carico il test…', 'Загружаю тест…', 'Loading the test…')}</p>
{:else if st.status === 'error'}
	<p>{X('Non riesco a caricare il test. Riprova tra poco.', 'Не получается загрузить тест. Попробуйте чуть позже.', 'The test won’t load right now. Please try again in a moment.')}</p>
{:else if st.status === 'ready'}
	{#if st.last}
		{@const lr = st.last.results}
		<section class="res">
			<h2>{X('Il tuo ultimo test', 'Ваш последний тест', 'Your last test')} ({date(st.last.started_at)})</h2>
			<ul class="last">
				{#each Object.entries(lr) as [id, r] (id)}
					<li>{TITLES[id] ?? id}: {r.skipped ? X('saltata', 'пропущена', 'skipped') : `${r.ok}/${r.n} ${r.ok / r.n >= 0.66 - 1e-9 ? '✓' : '✗'}`}</li>
				{/each}
			</ul>
		</section>
	{/if}
	<section class="intro">
		{#if ui === 'ru'}
			<p>Итоговый тест покажет, достигли ли вы <b>уровня A1</b> в итальянском. В нём пять частей, как на официальном экзамене (CILS, CELI): слова и грамматика, чтение, аудирование, письмо и говорение, всего около 25 минут.</p>
			<p class="hint">Тест можно проходить <b>раз в месяц</b>, и каждый раз вопросы другие. После нажатия «Начать» у вас 30 дней на пять частей, можно в разные дни; каждую часть можно пройти только один раз. Чтобы сдать, нужно 2 правильных ответа из 3 в каждой части.</p>
		{:else if ui === 'en'}
			<p>The final test tells you whether you have reached <b>level A1</b> in Italian. It has five parts, like the official exams (CILS, CELI): words and grammar, reading, listening, writing and speaking, about 25 minutes in all.</p>
			<p class="hint">You can take <b>one test a month</b>, and the questions are different every time. Once you press «Start» you have 30 days for the five parts, even on different days; each part can be done only once. To pass you need 2 right answers out of 3 in every part.</p>
		{:else}
			<p>Il test finale ti dice se hai raggiunto il <b>livello A1</b>. Ha cinque parti, come l’esame ufficiale{ru ? ' di russo (ТЭУ)' : ' di inglese'}: parole e grammatica, lettura, ascolto, scrittura e parlato, per circa 25 minuti in tutto.</p>
			<p class="hint">Si può fare <b>un test al mese</b>, e ogni volta le domande sono diverse. Da quando premi «Inizia» hai 30 giorni per fare le cinque parti, anche in giorni diversi; ogni parte si fa una volta sola. Si supera con 2 risposte giuste su 3 in ogni parte.</p>
		{/if}
		<p><button type="button" class="cta big-btn" disabled={busy} onclick={() => refresh(true)}>🏁 {X('Inizia il test del mese', 'Начать тест этого месяца', 'Start this month’s test')}</button></p>
	</section>
{:else if view === 'home' && test}
	{#if shown && results[shown]}
		{@const r = results[shown]!}
		{@const p = parts.find((x) => x.id === shown)!}
		<section class="res" class:good={passed(r, pass)}>
			{#if r.skipped}
				<h2>{p.icon} {p.title}: {X('saltata', 'пропущена', 'skipped')}</h2>
			{:else}
				<h2>{p.icon} {p.title}: {r.ok} {X('su', 'из', 'out of')} {r.n} ({pct(r)}%)</h2>
				<p>{passed(r, pass) ? X('Parte superata! 🎉', 'Часть сдана! 🎉', 'Part passed! 🎉') : X(`Per superarla servivano ${Math.ceil(r.n * pass)} risposte giuste: ripassa le unità indicate qui sotto, il prossimo test andrà meglio.`, `Чтобы сдать, нужно было ${Math.ceil(r.n * pass)} правильных ответов: повторите уроки, указанные ниже, и следующий тест пройдёт лучше.`, `You needed ${Math.ceil(r.n * pass)} right answers to pass: go over the units listed below and the next test will go better.`)}</p>
				{#if r.review.some((x) => !x.ok)}
					<details open={!passed(r, pass)}>
						<summary>{X('Rivedi le risposte sbagliate', 'Посмотреть ошибки', 'Review your mistakes')}</summary>
						<ul class="rev">
							{#each r.review.filter((x) => !x.ok) as x, i (i)}
								<li>
									<span class="q" lang={itCourse ? ui : lang}>{x.q}</span>
									<span>{X('La tua risposta', 'Ваш ответ', 'Your answer')}: {#if x.given === '—'}<i>{X('nessuna', 'нет', 'none')}</i>{:else}<s {lang}>{x.given}</s>{/if}</span>
									<span>{X('Giusta', 'Правильно', 'Right answer')}: <b {lang}>{x.right}</b></span>
									<a href={`${base}/${x.unit}`}>{X('ripassa l’unità', 'повторить урок', 'go over unit')} {x.unit}</a>
								</li>
							{/each}
						</ul>
					</details>
				{/if}
			{/if}
		</section>
	{/if}

	{#if allDone}
		<section class="final" class:good={okParts.length === parts.length}>
			{#if okParts.length === parts.length}
				<p class="big">🏆</p>
				<h2>{X(`Livello A1 di ${langName} raggiunto!`, 'Уровень A1 по итальянскому достигнут!', 'Italian level A1 reached!')}</h2>
				<p>{X('Hai superato tutte e cinque le parti del test. Bravissimo: adesso sai cavartela nelle situazioni di tutti i giorni.', 'Вы сдали все пять частей теста. Отлично: теперь вы справитесь в обычных ситуациях каждого дня.', 'You passed all five parts of the test. Well done: now you can get by in everyday situations.')}</p>
			{:else if skippedSpeak && okParts.length === parts.length - 1}
				<p class="big">🥈</p>
				<h2>{X('A1 raggiunto nelle quattro parti senza microfono', 'A1 достигнут в четырёх частях без микрофона', 'A1 reached in the four parts without the microphone')}</h2>
				<p>{X('Manca solo il parlato: fallo con il microfono nel prossimo test.', 'Осталось только говорение: пройдите его с микрофоном в следующем тесте.', 'Only speaking is missing: do it with the microphone in the next test.')}</p>
			{:else}
				<p class="big">💪</p>
				<h2>{X(`Ci sei quasi: ${okParts.length} parti su 5 superate`, `Почти получилось: сдано частей — ${okParts.length} из 5`, `Nearly there: ${okParts.length} parts out of 5 passed`)}</h2>
				{#if toReview.length}
					<p>{X('Ripassa queste unità prima del prossimo test:', 'Повторите эти уроки перед следующим тестом:', 'Go over these units before the next test:')}</p>
					<p class="units">{#each toReview as u (u)}<a href={`${base}/${u}`}>{X('Unità', 'Урок', 'Unit')} {u}</a>{/each}</p>
				{/if}
			{/if}
		</section>
	{:else if !shown}
		<section class="intro">
			<p>{X(`Ecco il tuo test del mese: cinque parti, circa ${test.minutes} minuti in tutto. Puoi farle anche in giorni diversi, ma ogni parte si fa una volta sola.`, `Вот ваш тест этого месяца: пять частей, всего около ${test.minutes} минут. Части можно проходить в разные дни, но каждую только один раз.`, `Here is this month’s test: five parts, about ${test.minutes} minutes in all. You can do them on different days, but each part only once.`)}</p>
		</section>
	{/if}

	<ol class="parts">
		{#each parts as p, i (p.id)}
			{@const r = results[p.id]}
			{@const n = p.blocks.reduce((s, b) => s + b.items.length, 0)}
			<li class:ok={passed(r, pass)} class:ko={r && !r.skipped && !passed(r, pass)}>
				<span class="num">{p.icon}</span>
				<div>
					<strong>{i + 1}. {p.title}</strong>
					<small>
						{#if r}{#if r.skipped}{X('saltata', 'пропущена', 'skipped')}{:else}{r.ok}/{r.n} {passed(r, pass) ? X('✓ superata', '✓ сдана', '✓ passed') : X('✗ non superata', '✗ не сдана', '✗ not passed')}{/if} · {date(r.at)}{:else}{n} {X('domande', 'вопросов', 'questions')} · {X('circa', 'около', 'about')} {p.minutes} {X('minuti', 'мин.', 'minutes')}{/if}
					</small>
				</div>
				{#if !r}<button type="button" class="cta" onclick={() => open(p.id)}>{X('Inizia', 'Начать', 'Start')}</button>{:else if r.review.some((x) => !x.ok)}<button type="button" onclick={() => (shown = p.id)}>{X('Errori', 'Ошибки', 'Mistakes')}</button>{/if}
			</li>
		{/each}
	</ol>
	{#if st.attempt}<p class="hint center">{X(`Test n. ${st.attempt.n} · il prossimo test sarà disponibile dal ${dateY(st.attempt.until)}.`, `Тест № ${st.attempt.n} · следующий тест будет доступен с ${dateY(st.attempt.until)}.`, `Test no. ${st.attempt.n} · the next test will be available from ${dateY(st.attempt.until)}.`)}</p>{/if}
	{#if admin}<p class="center"><button type="button" class="link" onclick={() => refresh(true, true)}>Ricomincia con un test nuovo (solo admin)</button></p>{/if}
{:else if part}
	<section class="run">
		<p class="crumb"><button type="button" class="link" onclick={home}>← {X('Tutte le parti', 'Все части', 'All parts')}</button></p>
		<h2>{part.icon} {part.title}</h2>
		<div class="bar"><div style={`width:${((pg + 1) / pages.length) * 100}%`}></div></div>
		<p class="pager">{part.id === 'scrittura' ? X(`Pagina ${pg + 1} di ${pages.length}`, `Страница ${pg + 1} из ${pages.length}`, `Page ${pg + 1} of ${pages.length}`) : X(`Domanda ${pg + 1} di ${pages.length}`, `Вопрос ${pg + 1} из ${pages.length}`, `Question ${pg + 1} of ${pages.length}`)}{#if pg === 0} · {part.intro}{/if}</p>

		{#if blk?.text}
			<div class="text" {lang}>{#if blk.title}<p class="tt">{blk.title}</p>{/if}{blk.text}</div>
		{/if}
		{#if blk?.script}
			{@const k = blk.id ?? ''}
			<div class="listen">
				<label class="voce">{X('Voce', 'Голос', 'Voice')}:
					<select bind:value={voce} onchange={() => saveVoice(voce)}>
						<option value="">🎭 {X('ognuno la sua', 'у каждого свой', 'each their own')}</option>
						{#each VOICES as v (v)}<option value={v}>{character(v).name}</option>{/each}
					</select>
				</label>
				<button type="button" class="play" disabled={(plays[k] ?? 0) >= 2} onclick={() => blk && listen(blk)}>▶ {X('Ascolta', 'Слушать', 'Listen')}</button>
				<span class="hint">{X('Ascolti rimasti', 'Осталось прослушиваний', 'Plays left')}: {2 - (plays[k] ?? 0)}</span>
				{#if !voiceOk && usedDevice}<p class="warn">{X(`Le voci dei personaggi adesso non rispondono e questo dispositivo non ha una voce in ${langName}: riprova tra poco, oppure fai l’ascolto da un altro dispositivo.`, 'Голоса персонажей сейчас не отвечают, а на этом устройстве нет итальянского голоса: попробуйте чуть позже или пройдите аудирование на другом устройстве.', 'The character voices aren’t responding right now and this device has no Italian voice: try again in a moment, or do the listening on another device.')}</p>{/if}
			</div>
		{/if}
		{#if blk?.profile}
			<div class="profile">{#if blk.title}<p class="tt">{blk.title}</p>{/if}{blk.profile}</div>
		{/if}

		{#each cur as q (q.i)}
			{@const it = q.item}
			{#if it.type === 'choice'}
				<div class="ex">
					<p class="q" lang={part.id === 'lessico' ? lang : itCourse ? ui : 'it'}>{it.q}</p>
					<div class="opts">
						{#each it.options as o, j (j)}
							<button type="button" lang={part.id === 'lessico' || itCourse ? lang : 'it'} class:sel={given[q.i] === j} onclick={() => (given[q.i] = j)}>{o}</button>
						{/each}
					</div>
				</div>
			{:else if it.type === 'write'}
				<label class="field">
					<span><b lang={itCourse && !it.it ? ui : lang}>{it.label}</b>{#if it.it}&nbsp;<small>({it.it})</small>{/if}</span>
					<input
						type="text" {lang} autocomplete="off" autocapitalize="off" spellcheck="false"
						bind:this={inputs[q.i]}
						value={(given[q.i] as string) ?? ''}
						oninput={(e) => (given[q.i] = (e.currentTarget as HTMLInputElement).value)}
						onfocus={() => (focusIdx = q.i)}
					/>
				</label>
			{:else}
				<div class="ex">
					<p class="q">{it.label}</p>
					{#if !revealed[q.i]}
						<p class="hint">{X(`Pensa a come lo diresti in ${langName}, poi guarda la frase.`, 'Подумайте, как сказать это по-итальянски, потом посмотрите фразу.', 'Think how you would say it in Italian, then look at the sentence.')}</p>
						<button type="button" class="cta" onclick={() => (revealed[q.i] = true)}>{X('Mostra la frase', 'Показать фразу', 'Show the sentence')}</button>
					{:else}
						<Pronuncia
							text={it.t} {pair} item={`testa1:${pair}:${q.i}`} maxMs={8000} label={'🎤 ' + X('Dilla ad alta voce', 'Скажите вслух', 'Say it out loud')}
							onresult={(r) => (given[q.i] = Math.max(typeof given[q.i] === 'number' ? (given[q.i] as number) : 0, r.score))}
						/>
					{/if}
				</div>
			{/if}
			<div class="rep"><SegnalaLink detail={`${part?.title ?? ''} · domanda ${q.i + 1}: «${it.type === 'choice' ? it.q : it.label}»`} /></div>
		{/each}

		{#if part.id === 'scrittura' && ru}
			<div class="kb" aria-label="Tastiera russa">
				{#each KEYS as row (row)}
					<div>{#each [...row] as c (c)}<button type="button" lang="ru" onmousedown={(e) => e.preventDefault()} onclick={() => type(upper ? c.toUpperCase() : c)}>{upper ? c.toUpperCase() : c}</button>{/each}</div>
				{/each}
				<div>
					<button type="button" class="wide" class:on={upper} onmousedown={(e) => e.preventDefault()} onclick={() => (upper = !upper)}>⇧</button>
					<button type="button" class="space" onmousedown={(e) => e.preventDefault()} onclick={() => type(' ')}>spazio</button>
					<button type="button" class="wide" onmousedown={(e) => e.preventDefault()} onclick={() => type('⌫')}>⌫</button>
				</div>
			</div>
		{/if}

		<div class="nav">
			<button type="button" disabled={pg === 0} onclick={() => go(-1)}>← {X('Indietro', 'Назад', 'Back')}</button>
			{#if pg < pages.length - 1}
				<button type="button" class="cta" disabled={!pageDone} onclick={() => go(1)}>{X('Avanti', 'Дальше', 'Next')} →</button>
			{:else}
				<button type="button" class="cta" disabled={!pageDone} onclick={() => finish()}>{X('Finisci la parte', 'Закончить часть', 'Finish this part')} ✓</button>
			{/if}
		</div>
		{#if part.id === 'parlato'}
			<p class="skip"><button type="button" class="link" onclick={() => finish(true)}>{X('Non posso usare il microfono adesso: salta il parlato', 'Сейчас не могу говорить в микрофон: пропустить говорение', 'I can’t use the microphone now: skip speaking')}</button></p>
		{:else if part.id === 'ascolto'}
			<p class="skip"><button type="button" class="link" onclick={() => finish(true)}>{X('Non posso ascoltare adesso: salta l’ascolto', 'Сейчас не могу слушать: пропустить аудирование', 'I can’t listen now: skip listening')}</button></p>
		{/if}
	</section>
{/if}

<style>
	h2 { font-size: 1.15rem; margin: 0.2rem 0 0.5rem; }
	.intro, .res, .final { background: #fff3c4; border-radius: 16px; padding: 0.8rem 1rem; margin: 0.8rem 0; }
	.res.good, .final.good { background: #d6f0e3; }
	.final { text-align: center; }
	.big { font-size: 2.2rem; margin: 0; }
	.units { display: flex; flex-wrap: wrap; gap: 0.4rem; justify-content: center; }
	.units a { background: white; border: 2px solid var(--ink); border-radius: 999px; padding: 0.25rem 0.8rem; font-weight: 700; text-decoration: none; color: inherit; }
	.hint, .pager { color: #6b7280; font-size: 0.85rem; margin: 0.2rem 0 0.5rem; }
	.parts { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.parts li { display: flex; gap: 0.8rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 0.9rem; }
	.parts li.ok { background: #effaf4; }
	.parts li.ko { background: #fff1ea; }
	.parts li div { flex: 1; }
	.num { font-size: 1.5rem; width: 2rem; text-align: center; }
	small { display: block; color: #6b7280; }
	.rev { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.rev li { background: white; border-radius: 12px; padding: 0.5rem 0.8rem; display: flex; flex-direction: column; gap: 0.1rem; font-size: 0.92rem; }
	.rev .q { font-weight: 700; }
	.rev s { color: #c2510f; }
	.rev a { font-size: 0.85rem; }
	summary { cursor: pointer; font-weight: 700; }
	.bar { height: 0.5rem; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
	.bar div { height: 100%; background: var(--cta, #f59e0b); transition: width 0.3s; }
	.text, .profile { background: white; border: 2px solid var(--ink); border-radius: 16px; padding: 0.8rem 1rem; white-space: pre-line; font-size: 1.08rem; line-height: 1.5; margin: 0.5rem 0; }
	.profile { background: #eef4ff; font-size: 1rem; }
	.tt { font-size: 0.8rem; color: #6b7280; text-transform: uppercase; font-weight: 700; margin: 0 0 0.3rem; }
	.listen { display: flex; flex-wrap: wrap; align-items: center; gap: 0.7rem; margin: 0.6rem 0; }
	.play { border: 3px solid var(--ink); border-radius: 999px; background: var(--cta, #f59e0b); font: inherit; font-weight: 800; font-size: 1.1rem; padding: 0.6rem 1.3rem; cursor: pointer; }
	.play:disabled { opacity: 0.4; cursor: default; }
	.warn { color: #9a3412; font-size: 0.85rem; flex-basis: 100%; margin: 0; }
	.ex { background: white; border-radius: 16px; padding: 0.8rem 0.9rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); margin: 0.6rem 0; }
	.q { font-size: 1.1rem; margin: 0 0 0.5rem; font-weight: 700; }
	.opts { display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.opts button { border: 2px solid var(--ink); border-radius: 999px; background: #fff8ee; padding: 0.4rem 0.9rem; font: inherit; font-size: 1.02rem; cursor: pointer; }
	.opts button.sel { background: var(--ink); color: white; }
	.field { display: grid; gap: 0.2rem; margin: 0.5rem 0; }
	.field small { display: inline; }
	.field input { font: inherit; font-size: 1.1rem; padding: 0.5rem 0.7rem; border: 2px solid var(--ink); border-radius: 12px; background: white; }
	.kb { display: grid; gap: 0.25rem; margin: 0.7rem 0; background: #f3f4f6; border-radius: 12px; padding: 0.4rem; }
	.kb div { display: flex; justify-content: center; gap: 0.2rem; }
	.kb button { flex: 1; max-width: 2.4rem; min-width: 0; padding: 0.45rem 0; border: 1px solid #9ca3af; border-radius: 8px; background: white; font: inherit; font-size: 1rem; cursor: pointer; }
	.kb button.wide { max-width: 3.5rem; }
	.kb button.space { max-width: 12rem; flex: 4; }
	.kb button.on { background: var(--ink); color: white; }
	.nav { display: flex; justify-content: space-between; gap: 0.5rem; margin-top: 1rem; }
	.nav button, .parts button, .ex > button { border: 2px solid var(--ink); background: white; border-radius: 12px; padding: 0.45rem 0.9rem; font: inherit; font-weight: 700; cursor: pointer; }
	.nav button:disabled { opacity: 0.35; cursor: default; }
	button.cta { background: var(--cta, #f59e0b); }
	.link { background: none; border: none; padding: 0; color: #6b7280; text-decoration: underline; font: inherit; font-size: 0.85rem; cursor: pointer; }
	.skip { text-align: center; margin-top: 1rem; }
	.crumb { margin: 0; }
	.center { text-align: center; }
	.big-btn { font-size: 1.1rem; padding: 0.6rem 1.2rem; border: 3px solid var(--ink); border-radius: 999px; font-weight: 800; cursor: pointer; }
	.last { margin: 0; padding-left: 1.2rem; }
	.voce { flex-basis: 100%; font-size: 0.9rem; }
	.voce select { font: inherit; padding: 0.2rem 0.4rem; border-radius: 8px; }
	.rep { text-align: right; margin: -0.3rem 0 0.6rem; }
</style>
