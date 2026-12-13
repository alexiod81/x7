<script lang="ts">
	// Modulo della lista d'attesa (alessio 12/12/2026): prova omaggio o sconto 50% early-bird, con consenso esplicito.
	import { onMount } from 'svelte';
	import { ui, tr3 } from '#lib/i18n.svelte';
	import { pairOfPath } from '#lib/pairs';
	import { joinWaitlist, CONSENT, type Interest, type WaitPair, type Who } from '#lib/listaAttesa';
	let { source = 'portale' }: { source?: string } = $props();
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });

	let email = $state('');
	let interest = $state<Interest>('prova');
	let pair = $state<WaitPair>('it-en');
	let who = $state<Who>('famiglia');
	let consent = $state(false);
	let trap = $state(''); // campo nascosto: se un programma lo riempie, non salviamo
	let busy = $state(false);
	let done = $state(false);
	let err = $state('');
	onMount(() => {
		const p = pairOfPath(location.pathname)?.id ?? new URLSearchParams(location.search).get('pair') ?? localStorage.getItem('x7.pair');
		if (p === 'it-en' || p === 'it-ru' || p === 'ru-it' || p === 'en-it') pair = p;
		if (new URLSearchParams(location.search).get('scelta') === 'sconto') interest = 'sconto';
	});
	async function send(e: Event) {
		e.preventDefault();
		if (!consent) return;
		busy = true;
		err = '';
		try {
			if (!trap) await joinWaitlist({ email, interest, pair, who, lang: ui.lang, source: `${source} ${location.pathname}` });
			done = true;
		} catch (e) {
			const m = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: string }).message) : '';
			err = m.includes('email non valida')
				? x('Controlla l’indirizzo email.', 'Проверьте адрес электронной почты.', 'Please check the email address.')
				: x('Non siamo riusciti a salvare l’iscrizione. Riprova tra poco oppure scrivi a info@paroloop.com.', 'Не удалось сохранить заявку. Попробуйте позже или напишите на info@paroloop.com.', 'We couldn’t save your request. Try again shortly or write to info@paroloop.com.');
		} finally {
			busy = false;
		}
	}
</script>

<section class="lista">
	{#if done}
		<p class="big">🎉</p>
		<p class="ok"><strong>{x('Sei nella lista!', 'Вы в списке!', 'You’re on the list!')}</strong> {x('Ti scriviamo a', 'Мы напишем на', 'We’ll write to')} <strong>{email}</strong> {interest === 'prova' ? x('appena c’è un posto per la prova omaggio.', 'как только освободится место для бесплатного пробного доступа.', 'as soon as there’s a place for the free trial.') : x('quando apre l’abbonamento, con il tuo sconto del 50%.', 'когда откроется подписка — с вашей скидкой 50%.', 'when the subscription opens, with your 50% discount.')}</p>
		<p class="small">{x('Nel frattempo le pagine dei libri dal QR, l’alfabeto e i suoni restano liberi.', 'А пока страницы книг по QR-коду, алфавит и звуки открыты для всех.', 'Meanwhile the book pages from the QR code, the alphabet and the sounds stay free.')}</p>
	{:else}
		<form onsubmit={send}>
			<fieldset>
				<legend>{x('Che cosa ti interessa?', 'Что вам интересно?', 'What would you like?')}</legend>
				<label class="opt" class:sel={interest === 'prova'}>
					<input type="radio" name="interest" value="prova" bind:group={interest} />
					<span><strong>{x('Una prova completa omaggio', 'Бесплатный полный пробный доступ', 'A free full trial')}</strong><small>{x('Percorso, basi, giochi e test sbloccati per una prova, appena apriamo i primi posti.', 'Курс, основы, игры и тест открыты на пробу, как только появятся места.', 'Course, basics, games and test unlocked for a trial, as soon as places open.')}</small></span>
				</label>
				<label class="opt" class:sel={interest === 'sconto'}>
					<input type="radio" name="interest" value="sconto" bind:group={interest} />
					<span><strong>{x('Sconto 50% early-bird', 'Скидка 50% early-bird', '50% early-bird discount')}</strong><small>{x('Metà prezzo sul primo abbonamento, quando apre.', 'Половина цены на первую подписку, когда она откроется.', 'Half price on your first subscription, when it opens.')}</small></span>
				</label>
			</fieldset>
			<div class="row">
				<label>{x('Lingua', 'Язык', 'Language')}
					<select bind:value={pair}>
						<option value="it-en">{x('Inglese (per chi parla italiano)', 'Английский (для итальянцев)', 'English (for Italian speakers)')}</option>
						<option value="it-ru">{x('Russo (per chi parla italiano)', 'Русский (для итальянцев)', 'Russian (for Italian speakers)')}</option>
						<option value="ru-it">{x('Italiano (per chi parla russo)', 'Итальянский (для русскоязычных)', 'Italian (for Russian speakers)')}</option>
						<option value="en-it">{x('Italiano (per chi parla inglese)', 'Итальянский (для англоязычных)', 'Italian (for English speakers)')}</option>
						<option value="altro">{x('Un’altra lingua', 'Другой язык', 'Another language')}</option>
					</select>
				</label>
				<label>{x('Per chi', 'Для кого', 'For')}
					<select bind:value={who}>
						<option value="famiglia">{x('La mia famiglia', 'Моя семья', 'My family')}</option>
						<option value="adulto">{x('Solo per me', 'Только для меня', 'Just me')}</option>
						<option value="scuola">{x('Una classe o scuola', 'Класс или школа', 'A class or school')}</option>
					</select>
				</label>
			</div>
			<label>{x('La tua email', 'Ваша почта', 'Your email')}
				<input type="email" required maxlength="200" autocomplete="email" bind:value={email} placeholder="nome@esempio.it" />
			</label>
			<label class="trap" aria-hidden="true">Sito web <input tabindex="-1" autocomplete="off" bind:value={trap} /></label>
			<label class="consent">
				<input type="checkbox" required bind:checked={consent} />
				<span>{CONSENT[ui.lang]} <a href="https://paroloop.com/privacy" target="_blank" rel="noopener">{x('Privacy', 'Конфиденциальность', 'Privacy')}</a></span>
			</label>
			<button class="primary" disabled={busy || !consent}>{x('Iscrivimi alla lista', 'Записаться в список', 'Put me on the list')}</button>
			{#if err}<p class="err">{err}</p>{/if}
		</form>
	{/if}
</section>

<style>
	.lista { max-width: 520px; }
	form { display: grid; gap: 0.8rem; }
	fieldset { border: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
	legend { font-weight: 800; margin-bottom: 0.4rem; }
	label { display: grid; gap: 0.3rem; font-weight: 600; }
	.opt { display: flex; gap: 0.6rem; align-items: flex-start; border: 2px solid #d1d5db; border-radius: 14px; padding: 0.6rem 0.8rem; cursor: pointer; background: #fff; }
	.opt.sel { border-color: var(--ink, #1f2937); background: #fff3c4; }
	.opt span { display: grid; gap: 0.1rem; }
	.opt small { font-weight: 400; color: #4b5563; }
	.row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
	@media (max-width: 480px) { .row { grid-template-columns: 1fr; } }
	input[type='email'], select, .trap input { font: inherit; padding: 0.6rem 0.8rem; border: 1px solid #d1d5db; border-radius: 12px; width: 100%; box-sizing: border-box; }
	.consent { display: flex; gap: 0.5rem; align-items: flex-start; font-weight: 400; font-size: 0.85rem; color: #4b5563; }
	.consent input { margin-top: 0.2rem; flex: 0 0 auto; }
	.trap { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
	.primary { background: var(--cta, #f59e0b); border: 3px solid var(--ink, #1f2937); border-radius: 14px; padding: 0.6rem 1rem; font: inherit; font-weight: 800; color: var(--ink, #1f2937); cursor: pointer; }
	.primary:disabled { opacity: 0.55; cursor: default; }
	.err { color: #b91c1c; }
	.big { font-size: 2rem; margin: 0.2rem 0; }
	.small { color: #6b7280; font-size: 0.9rem; }
</style>
