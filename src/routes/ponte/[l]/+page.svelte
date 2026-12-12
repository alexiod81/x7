<script lang="ts">
	/** «Il ponte» (famiglie miste, alessio 12/12/2026): un genitore e un bambino (o due adulti) giocano insieme.
	 *  Compare un disegno dei libri: chi parla italiano dice la parola in italiano, chi parla russo (o inglese) nella sua lingua.
	 *  Poi si gira la carta: si vedono e si sentono le due parole. Gratis con l'account per le parole dei libri usciti. */
	import { account, hasCourse, logEvent } from '#lib/account.svelte';
	import { words, bookVols, loadExtra, speakIt, type WordIt } from '#lib/italiano';
	import { itState } from '#lib/itstate.svelte';
	import { getWord, playWord, wordAudioUrl } from '#lib/content';
	import { getWordEn, speakEn } from '#lib/en';
	import { shuffle } from '#lib/review.svelte';
	import { t, tr3, ui } from '#lib/i18n.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import Flag from '../../../lib/Flag.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const other = $derived(l === 'ru' ? { flag: 'ru', name: t('lang.ru') } : { flag: 'en', name: t('lang.en') });

	$effect(() => {
		const token = account.session?.access_token;
		if (token && hasCourse(l) && !itState[l]) void loadExtra(l, token);
	});
	const pool = $derived.by(() => {
		void itState[l];
		return words(l).filter((w) => w.origin === 'book' && w.book_vol != null && bookVols(l).includes(w.book_vol) && w.it && w.nat && w.img);
	});
	const N = 10;
	let round = $state<WordIt[]>([]);
	let i = $state(0);
	let shown = $state(false);
	let both = $state(0);
	const cur = $derived(round[i]);
	function start() {
		round = shuffle(pool).slice(0, N);
		i = 0;
		both = 0;
		shown = false;
	}
	$effect(() => {
		if (pool.length && !round.length) start();
	});
	/** la parola nell'altra lingua: lettura in alfabeto latino per chi parla italiano */
	const otherTr = (w: WordIt) => (l === 'ru' ? getWord(w.concept)?.tr : getWordEn(w.concept)?.tr) ?? '';
	const sayOther = (w: WordIt) => (l === 'ru' ? (wordAudioUrl(w.concept) ? void playWord(w.concept) : undefined) : speakEn(w.nat));
	const canSayOther = (w: WordIt) => l === 'en' || !!wordAudioUrl(w.concept);
	function next(ok: boolean) {
		if (ok) both++;
		void logEvent('ponte', `${l}:${cur.concept}`, { ok });
		shown = false;
		i++;
	}
</script>

<svelte:head><title>Paroloop · {t('nav.bridge')}</title></svelte:head>

<h1>🌉 {t('nav.bridge')} · <Flag c="it" /> ↔ <Flag c={other.flag} /></h1>
<p class="lead">
	{x(
		`Un gioco per due: chi parla italiano e chi parla ${l === 'ru' ? 'russo' : 'inglese'}. Guardate il disegno: ognuno dice la parola nella sua lingua, poi provate a dirla nella lingua dell’altro. Girate la carta per controllare e ascoltare.`,
		`Игра для двоих: для того, кто говорит по-итальянски, и для того, кто говорит по-${l === 'ru' ? 'русски' : 'английски'}. Посмотрите на картинку: каждый называет слово на своём языке, потом пробует сказать его на языке другого. Переверните карточку, чтобы проверить и послушать.`,
		`A game for two: one person who speaks Italian and one who speaks ${l === 'ru' ? 'Russian' : 'English'}. Look at the picture: each of you says the word in your own language, then try saying it in the other's language. Flip the card to check and listen.`
	)}
</p>
<p><Speed /></p>

<LoginGate what={t('what.bridge')}>
	{#if !pool.length}
		<section class="gate">
			<p>🔒 {x('Le parole di questi libri sono nell’abbonamento finché i libri non escono.', 'Слова этих книг доступны по подписке, пока книги не вышли.', 'The words of these books are in the subscription until the books come out.')}</p>
			<p><a class="btn" href={`/abbonamento#${l}`}>{t('gate.discover')}</a></p>
		</section>
	{:else if !cur}
		<section class="end">
			<p class="big">🌉 {both} / {round.length}</p>
			<p>{x('Parole che avete detto in tutte e due le lingue.', 'Слов, которые вы сказали на обоих языках.', 'Words you both said in both languages.')}</p>
			<button class="primary" onclick={start}>{t('g.again')}</button>
		</section>
	{:else}
		<p class="bar"><span>{i + 1} / {round.length}</span><span>🌉 {both}</span></p>
		<div class="card">
			<img src={cur.img} alt="" width="160" height="160" />
			{#if !shown}
				<p class="ask">{x('Come si dice? Ognuno nella sua lingua, poi nell’altra!', 'Как это называется? Каждый на своём языке, потом на чужом!', 'What is it? Each in your own language, then in the other!')}</p>
				<button class="primary" onclick={() => (shown = true)}>{x('Gira la carta', 'Перевернуть карточку', 'Flip the card')}</button>
			{:else}
				<div class="two">
					<button type="button" class="side it" onclick={() => speakIt(cur.it)}>
						<span class="flag"><Flag c="it" /></span>
						<b lang="it">{cur.it}</b>
						{#if ui.lang !== 'it'}<i>{cur.tr}</i>{/if}
						<small>🔊</small>
					</button>
					<button type="button" class="side nat" disabled={!canSayOther(cur)} onclick={() => sayOther(cur)}>
						<span class="flag"><Flag c={other.flag} /></span>
						<b lang={l}>{cur.nat}</b>
						{#if ui.lang === 'it' && otherTr(cur)}<i>{otherTr(cur)}</i>{/if}
						{#if canSayOther(cur)}<small>🔊</small>{/if}
					</button>
				</div>
				<p class="ask">{x('Ce l’avete fatta tutti e due?', 'Получилось у обоих?', 'Did you both get it?')}</p>
				<div class="grade">
					<button class="no" onclick={() => next(false)}>{t('r.no')}</button>
					<button class="yes" onclick={() => next(true)}>🌉 {x('Sì, tutti e due!', 'Да, у обоих!', 'Yes, both of us!')}</button>
				</div>
			{/if}
		</div>
	{/if}
</LoginGate>

<style>
	h1 { font-size: 1.45rem; margin: 0.4rem 0; }
	.lead { color: #4b5563; }
	.bar { display: flex; justify-content: space-between; color: #6b7280; }
	.card { background: white; border-radius: 22px; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); padding: 1.2rem; text-align: center; }
	.card img { width: 160px; height: 160px; object-fit: contain; }
	.ask { font-weight: 700; margin: 0.6rem 0; }
	.two { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; margin-top: 0.5rem; }
	.side { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; border: 3px solid var(--ink); border-radius: 16px; padding: 0.7rem 0.4rem; background: #f8fafc; font: inherit; cursor: pointer; color: inherit; }
	.side.it { border-color: #3e8e6e; }
	.side.nat { border-color: #1f6fb2; }
	.side b { font-size: 1.35rem; }
	.side i { color: #92400e; font-size: 0.9rem; }
	.flag { font-size: 1.6rem; }
	.grade { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; margin-top: 0.6rem; }
	.grade button { border: none; border-radius: 999px; padding: 0.8rem; font-size: 1rem; color: white; cursor: pointer; font: inherit; font-weight: 700; }
	.no { background: #e07b24; }
	.yes { background: #3e8e6e; }
	.end { text-align: center; margin-top: 1.5rem; }
	.big { font-size: 2rem; }
	.gate { text-align: center; background: white; border-radius: 18px; padding: 1rem; }
</style>
