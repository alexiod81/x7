<script lang="ts">
	import { SITE } from '#lib/site';
	import { account, hasCourse, TRACKS, activeLearner, learnerPair, type Lang, type Track } from '#lib/account.svelte';
	import { LANGS as PL, targetsOf, pairFor, getPair } from '#lib/pairs';
	import Flag from '../lib/Flag.svelte';
	import { ui, tr3 } from '#lib/i18n.svelte';
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const title = 'Due lingue, una famiglia · Paroloop: italiano, russo e inglese con libri e audio';
	const desc = 'Per famiglie italo-russe e italo-inglesi: libri illustrati con audio dal QR, carte, ripasso e giochi per imparare russo o inglese dall’italiano, o l’italiano dal russo e dall’inglese.';
	const LANGS = $derived([
		{ fl: ['it', 'ru'], name: x('Italiano → Russo', 'Итальянский → Русский', 'Italian → Russian'), state: x('Disponibile', 'Доступно', 'Available'), on: true, href: '/it-ru' },
		{ fl: ['ru', 'it'], name: x('Russo → Italiano', 'Русский → Итальянский', 'Russian → Italian'), state: x('Nuovo: libri 1–2', 'Новое: книги 1–2', 'New: books 1–2'), on: true, href: '/ru-it' },
		{ fl: ['it', 'en'], name: x('Italiano → Inglese', 'Итальянский → Английский', 'Italian → English'), state: x('Libri da febbraio 2027', 'Книги с февраля 2027', 'Books from February 2027'), on: false, href: '/it-en' },
		{ fl: ['en', 'it'], name: x('Inglese → Italiano', 'Английский → Итальянский', 'English → Italian'), state: x('Suoni e percorso online', 'Звуки и курс онлайн', 'Sounds and course online'), on: false, href: '/en-it' },
		{ fl: ['it', 'es'], name: x('Italiano → Spagnolo', 'Итальянский → Испанский', 'Italian → Spanish'), state: x('Prossimamente', 'Скоро', 'Coming soon'), on: false },
		{ fl: ['it', 'de'], name: x('Italiano → Tedesco', 'Итальянский → Немецкий', 'Italian → German'), state: x('Prossimamente', 'Скоро', 'Coming soon'), on: false },
		{ fl: ['it', 'nl'], name: x('Italiano → Olandese', 'Итальянский → Нидерландский', 'Italian → Dutch'), state: x('Prossimamente', 'Скоро', 'Coming soon'), on: false },
		{ fl: ['it', 'fr'], name: x('Italiano → Francese', 'Итальянский → Французский', 'Italian → French'), state: x('Prossimamente', 'Скоро', 'Coming soon'), on: false }
	]);
	const SUB: Record<string, { it: string; ru: string; en: string }> = {
		'it-ru': { it: 'Libri 1–2 con audio, alfabeto, carte, percorso A1', ru: 'Книги 1–2 с аудио, алфавит, карточки, курс A1', en: 'Books 1–2 with audio, alphabet, cards, A1 course' },
		'it-en': { it: 'Suoni, percorso A1, carte · libri da febbraio 2027', ru: 'Звуки, курс A1, карточки · книги с февраля 2027', en: 'Sounds, A1 course, cards · books from February 2027' },
		'ru-it': { it: 'Per chi parla russo: libri 1–2, carte, suoni, basi, percorso', ru: 'Для говорящих по-русски: книги 1–2, карточки, звуки, основы, курс', en: 'For Russian speakers: books 1–2, cards, sounds, basics, course' },
		'en-it': { it: 'Per chi parla inglese: suoni, basi, percorso, carte', ru: 'Для говорящих по-английски: звуки, основы, курс, карточки', en: 'For English speakers: sounds, basics, course, cards' }
	};
	// prima i corsi nella lingua di chi legge
	const order = $derived<Track[]>(ui.lang === 'it' ? ['it-ru', 'it-en', 'ru-it', 'en-it'] : ui.lang === 'ru' ? ['ru-it', 'it-ru', 'en-it', 'it-en'] : ['en-it', 'it-en', 'ru-it', 'it-ru']);
	// «Parlo… / Voglio imparare…»: si parte dalla lingua di casa del profilo, o da quella dei menu
	let speak = $state<Lang | null>(null);
	const from = $derived<Lang>(speak ?? activeLearner()?.home_lang ?? ui.lang);
	const nameIn = (l: Lang) => PL.find((z) => z.id === l)!.name[ui.lang];
	// i corsi dei profili della famiglia, per entrare con un tocco
	const mine = $derived(account.learners.map((l) => ({ l, pr: learnerPair(l) })).filter((z) => z.pr));
	const tracks = $derived(order.map((id) => TRACKS.find((z) => z.id === id)!));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<div class="friends" aria-hidden="true">
	{#each ['dario_esulta', 'kalyna_esulta', 'milo_esulta', 'fleur_esulta', 'tomas_esulta', 'romy_esulta', 'esmee_esulta'] as f (f)}
		<img src={`/img/amici/${f}.svg`} alt="" width="64" height="64" />
	{/each}
</div>

<section class="hero">
	<h1>{x('Due lingue, una famiglia', 'Два языка — одна семья', 'Two languages, one family')}</h1>
	<p class="lead">{x('Storie illustrate da leggere insieme, con un QR su ogni pagina: lo inquadri e senti il testo letto da voci native. Poi carte parola con immagini e audio, ripasso di 5 minuti e giochi, dal livello zero (A0) fino all’A1, A2 in arrivo. In famiglia o da soli, a ogni età.', 'Иллюстрированные истории, которые читают вместе, с QR-кодом на каждой странице. Потом карточки слов с картинками, повторение за 5 минут и игры — с нуля (A0) до уровня A1, скоро A2. Всей семьёй или самостоятельно, в любом возрасте.', 'Illustrated stories to read together, with a QR code on every page. Then picture word cards, 5-minute reviews and games, from zero (A0) up to A1, with A2 coming soon. As a family or on your own, at any age.')}</p>
</section>

<section class="pick">
	<h2>{x('Scegli il corso', 'Выберите курс', 'Choose a course')}</h2>
	<p class="q">{x('Parlo…', 'Я говорю на…', 'I speak…')}</p>
	<div class="opts">
		{#each PL as l (l.id)}
			<button type="button" class:on={from === l.id} onclick={() => (speak = l.id)}><Flag c={l.id} /> {l.name[ui.lang]}</button>
		{/each}
	</div>
	<p class="q">{x('Voglio imparare…', 'Хочу выучить…', 'I want to learn…')}</p>
	<div class="opts">
		{#each targetsOf(from) as to (to)}
			{@const pr = pairFor(from, to)!}
			<a class="go" href={pr.home}><Flag c={to} /> {nameIn(to)} →</a>
		{/each}
	</div>
	{#if mine.length}
		<p class="q">{x('I corsi della tua famiglia', 'Курсы вашей семьи', 'Your family’s courses')}</p>
		<div class="opts">
			{#each mine as m (m.l.id)}
				{@const pr = getPair(m.pr!)!}
				<a class="go" href={pr.home}>{m.l.nickname}: <Flag c={pr.from} /> → <Flag c={pr.to} /></a>
			{/each}
		</div>
	{/if}
</section>

<section class="family">
	<h2>👪 {x('Famiglie con due lingue', 'Семьи с двумя языками', 'Families with two languages')}</h2>
	<p>{x('In una famiglia mista ognuno impara la lingua dell’altro: i bambini il russo (o l’inglese) di mamma, la mamma l’italiano. Stessi libri, stesse storie, un abbonamento per tutti. Ogni profilo sceglie la sua lingua di casa e vede menu e spiegazioni nella sua lingua.', 'В смешанной семье каждый учит язык другого: дети — русский (или английский) мамы, мама — итальянский. Одни и те же книги и истории, одна подписка на всех. Каждый профиль выбирает свой родной язык и видит меню и объяснения на нём.', 'In a mixed family everyone learns the other’s language: the children learn Mum’s English (or Russian), Mum learns Italian. Same books, same stories, one subscription for everyone. Each profile picks its home language and sees menus and explanations in it.')}</p>
	<p><a class="btn" href="/lista-attesa">{x('Iscriviti alla lista d’attesa', 'Записаться в список ожидания', 'Join the waiting list')}</a> <a href="/abbonamento">{x('Abbonamento Famiglia', 'Семейная подписка', 'Family subscription')} →</a></p>
</section>

<section class="who">
	<div><span>👧</span><b>{x('Bambini', 'Дети', 'Children')}</b><small>{x('storie, voci dei personaggi, giochi', 'истории, голоса героев, игры', 'stories, character voices, games')}</small></div>
	<div><span>👪</span><b>{x('Famiglie', 'Семьи', 'Families')}</b><small>{x('un profilo per ognuno, anche con due lingue', 'профиль для каждого, даже с двумя языками', 'a profile for everyone, even with two languages')}</small></div>
	<div><span>🏫</span><b>{x('Scuole', 'Школы', 'Schools')}</b><small>{x('da usare in classe', 'для работы в классе', 'for the classroom')}</small></div>
	<div><span>🧑</span><b>{x('Adulti', 'Взрослые', 'Adults')}</b><small>{x('percorso completo A0→A1', 'полный курс A0→A1', 'full A0→A1 course')}</small></div>
</section>


<h2>{x('Tutti i corsi', 'Все курсы', 'All courses')}</h2>
<div class="courses">
	{#each tracks as c (c.id)}
		<a href={c.home} class="course">
			<span class="flag"><Flag c={getPair(c.id)!.from} size="1.6rem" /> → <Flag c={getPair(c.id)!.to} size="1.6rem" /></span>
			<strong>{c.name[ui.lang]}</strong>
			<small>{SUB[c.id][ui.lang]}</small>
			{#if account.session && hasCourse(c.id)}<span class="sub">✅ {x('il tuo abbonamento', 'ваша подписка', 'your subscription')}</span>{/if}
		</a>
	{/each}
</div>

<h2>{x('Le lingue', 'Языки', 'Languages')}</h2>
<ul class="langs">
	{#each LANGS as l (l.name)}
		<li class:on={l.on}><span class="flag"><Flag c={l.fl[0]} /> → <Flag c={l.fl[1]} /></span><span class="ln">{#if l.href}<a href={l.href}>{l.name}</a>{:else}{l.name}{/if}</span><span class="st">{l.state}</span></li>
	{/each}
</ul>
<p class="lead">{x('Gratis: ', 'Бесплатно: ', 'Free: ')}<a href="/it-ru/alfabeto">{x('l’alfabeto russo', 'русский алфавит', 'the Russian alphabet')}</a> · <a href="/it-en/suoni">{x('i suoni dell’inglese', 'звуки английского', 'the sounds of English')}</a> · <a href={`/${ui.lang === 'en' ? 'en' : 'ru'}-it/suoni`}>{x('i suoni dell’italiano', 'звуки итальянского', 'the sounds of Italian')}</a></p>

<style>
	.courses { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.8rem; }
	.course { display: flex; flex-direction: column; gap: 0.2rem; background: white; border: 3px solid var(--ink); border-radius: 18px; padding: 0.9rem 1rem; text-decoration: none; color: var(--ink); box-shadow: 0 4px 0 var(--ink); }
	.course .flag { font-size: 1.4rem; }
	.course strong { font-size: 1.2rem; }
	.course small { color: #6b7280; }
	.course .sub { color: #3e8e6e; font-weight: 800; font-size: 0.9rem; }
	.friends { display: flex; justify-content: center; gap: 0.2rem; margin-top: 0.4rem; }
	.friends img { width: 13%; max-width: 72px; height: auto; }
	.hero h1 { font-size: 1.6rem; line-height: 1.25; margin: 0.6rem 0; }
	h2 { font-size: 1.15rem; margin: 1.4rem 0 0.6rem; }
	.who { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
	.who div { background: white; border-radius: 14px; padding: 0.6rem; display: flex; flex-direction: column; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.who span { font-size: 1.5rem; }
	.who small { color: #6b7280; }
	.langs { list-style: none; padding: 0; display: grid; gap: 0.4rem; }
	.langs li { display: flex; align-items: center; gap: 0.6rem; background: white; border-radius: 12px; padding: 0.5rem 0.8rem; opacity: 0.75; }
	.langs li.on { opacity: 1; border: 2px solid #3e8e6e; }
	.flag { white-space: nowrap; }
	.ln { flex: 1; font-weight: 600; }
	.st { font-size: 0.8rem; color: #6b7280; }
	.on .st { color: #3e8e6e; font-weight: 700; }
	.lead {
		color: #4b5563;
	}
	.family { background: white; border: 3px solid var(--ink); border-radius: 18px; padding: 0.2rem 1rem 0.9rem; box-shadow: 0 4px 0 var(--ink); margin: 1rem 0; }
	.family a.btn { margin-right: 0.8rem; }
	.pick { background: white; border: 3px solid var(--ink); border-radius: 18px; padding: 0.2rem 1rem 1rem; box-shadow: 0 4px 0 var(--ink); margin: 1rem 0; }
	.q { font-weight: 800; margin: 0.8rem 0 0.3rem; }
	.opts { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.opts button, .opts .go { border: 3px solid var(--ink); border-radius: 999px; padding: 0.35rem 0.9rem; background: white; font: inherit; font-weight: 800; color: var(--ink); cursor: pointer; text-decoration: none; }
	.opts button.on { background: var(--ink); color: white; }
	.opts .go { background: var(--cta); box-shadow: 0 3px 0 var(--ink); }
</style>
