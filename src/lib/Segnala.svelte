<script lang="ts">
	/** Pannello «Segnala un errore» (uno solo, nel layout). Si apre dai link SegnalaLink in ogni pagina e,
	 *  per chi rivede i testi (Olga), anche dal pulsante tondo «Segnala» acceso da /segnalazioni.
	 *  Invia a /api/segnala: si salva in Supabase e arriva per email ad alessio (worker/segnala.js). */
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { account } from '#lib/account.svelte';
	import { ui } from '#lib/i18n.svelte';
	import { pairOfPath } from '#lib/pairs';
	import { segnalaState as S, openSegnala } from '#lib/segnala.svelte';
	const KEY = 'paroloop.revisione';
	const T = {
		title: { it: 'Segnala un errore', ru: 'Сообщить об ошибке', en: 'Report a mistake' },
		where: { it: 'Dove', ru: 'Где', en: 'Where' },
		hint: { it: 'Puoi anche selezionare prima la parola o la frase sbagliata.', ru: 'Можно сначала выделить неправильное слово или фразу.', en: 'You can select the wrong word or sentence first.' },
		ask: { it: 'Che errore hai trovato? Come dovrebbe essere?', ru: 'Какую ошибку вы нашли? Как должно быть?', en: 'What mistake did you find? How should it be?' },
		mail: { it: 'La tua email, se vuoi una risposta (facoltativa)', ru: 'Ваш email, если хотите получить ответ (необязательно)', en: 'Your email, if you would like a reply (optional)' },
		cancel: { it: 'Annulla', ru: 'Отмена', en: 'Cancel' },
		send: { it: 'Invia', ru: 'Отправить', en: 'Send' },
		sending: { it: 'Invio…', ru: 'Отправляем…', en: 'Sending…' },
		thanks: { it: 'Grazie per la segnalazione!', ru: 'Спасибо за сообщение!', en: 'Thank you for your report!' },
		thanks2: {
			it: 'La controlliamo presto e ti rispondiamo per dirti se era davvero un errore e se l’abbiamo corretto.',
			ru: 'Мы скоро всё проверим и ответим вам: была ли это ошибка и исправили ли мы её.',
			en: 'We will check it soon and reply to tell you whether it was a mistake and whether we have fixed it.'
		},
		thanksAnon: {
			it: 'La controlliamo presto. Se ci hai lasciato l’email, ti rispondiamo per dirti se era un errore e se l’abbiamo corretto.',
			ru: 'Мы скоро всё проверим. Если вы оставили email, мы ответим, была ли это ошибка и исправили ли мы её.',
			en: 'We will check it soon. If you left your email, we will reply to tell you whether it was a mistake and whether we fixed it.'
		},
		close: { it: 'Chiudi', ru: 'Закрыть', en: 'Close' },
		busy: { it: 'Troppe segnalazioni in poco tempo: riprova tra un po’.', ru: 'Слишком много сообщений подряд: попробуйте чуть позже.', en: 'Too many reports in a short time: please try again later.' },
		err: { it: 'Non siamo riusciti a inviarla. Riprova, oppure scrivi a info@paroloop.com.', ru: 'Не удалось отправить. Попробуйте ещё раз или напишите на info@paroloop.com.', en: 'We could not send it. Please try again, or write to info@paroloop.com.' },
		fab: { it: 'Segnala', ru: 'Ошибка', en: 'Report' }
	};
	const tx = (k: keyof typeof T) => T[k][ui.lang] ?? T[k].it;

	let review = $state(false);
	let msg = $state('');
	let contact = $state('');
	let website = $state(''); // trappola per i robot: le persone non vedono questo campo
	let phase = $state<'form' | 'sending' | 'done' | 'busy' | 'err'>('form');
	let box = $state<HTMLTextAreaElement>();

	onMount(() => {
		review = localStorage.getItem(KEY) === '1';
		const f = () => (review = localStorage.getItem(KEY) === '1');
		addEventListener('paroloop-revisione', f);
		return () => removeEventListener('paroloop-revisione', f);
	});
	// a ogni apertura il modulo riparte vuoto
	let lastAt = 0;
	$effect(() => {
		if (S.open && S.at !== lastAt) {
			lastAt = S.at;
			msg = '';
			website = '';
			phase = 'form';
			queueMicrotask(() => box?.focus());
		}
	});
	const close = () => (S.open = false);

	async function send() {
		if (msg.trim().length < 3 || phase === 'sending') return;
		phase = 'sending';
		const headers: Record<string, string> = { 'Content-Type': 'application/json' };
		if (account.session) headers.Authorization = `Bearer ${account.session.access_token}`;
		try {
			const r = await fetch('/api/segnala', {
				method: 'POST',
				headers,
				body: JSON.stringify({
					url: location.href,
					place: S.place,
					pair: pairOfPath(page.url.pathname)?.id ?? null,
					ui: ui.lang,
					learner: account.activeId,
					sel: S.sel,
					msg: msg.trim(),
					contact: account.session ? '' : contact.trim(),
					website,
					ms: Date.now() - S.at
				})
			});
			phase = r.ok ? 'done' : r.status === 429 ? 'busy' : 'err';
		} catch {
			phase = 'err';
		}
	}
</script>

<svelte:window onkeydown={(e) => { if (S.open && e.key === 'Escape') close(); }} />

{#if review}
	<button type="button" class="fab" onpointerdown={(e) => e.preventDefault()} onclick={() => openSegnala()}>⚑ {tx('fab')}</button>
{/if}

{#if S.open}
	<div class="veil" role="presentation" onclick={close}></div>
	<div class="panel" role="dialog" aria-modal="true" aria-labelledby="segnala-title">
		<h2 id="segnala-title">⚑ {tx('title')}</h2>
		{#if phase === 'done'}
			<p class="ok">{tx('thanks')}</p>
			<p>{account.session ? tx('thanks2') : tx('thanksAnon')}</p>
			<div class="row"><button type="button" class="primary" onclick={close}>{tx('close')}</button></div>
		{:else}
			<p class="where"><b>{tx('where')}:</b> {S.place || page.url.pathname}</p>
			{#if S.sel}<p class="sel">«{S.sel}»</p>{:else}<p class="hint">{tx('hint')}</p>{/if}
			<label for="segnala-nota">{tx('ask')}</label>
			<textarea id="segnala-nota" rows="4" maxlength="2000" bind:this={box} bind:value={msg}></textarea>
			{#if !account.session}
				<label for="segnala-mail">{tx('mail')}</label>
				<input id="segnala-mail" type="email" autocomplete="email" maxlength="200" bind:value={contact} />
			{/if}
			<div class="trap" aria-hidden="true"><label>Website <input tabindex="-1" autocomplete="off" bind:value={website} /></label></div>
			{#if phase === 'busy'}<p class="bad">{tx('busy')}</p>{:else if phase === 'err'}<p class="bad">{tx('err')}</p>{/if}
			<div class="row">
				<button type="button" onclick={close}>{tx('cancel')}</button>
				<button type="button" class="primary" disabled={msg.trim().length < 3 || phase === 'sending'} onclick={send}>{phase === 'sending' ? tx('sending') : tx('send')}</button>
			</div>
		{/if}
	</div>
{/if}

<style>
	.fab { position: fixed; right: 12px; bottom: calc(80px + env(safe-area-inset-bottom, 0px)); z-index: 30; background: #c2510f; color: white; border: 3px solid var(--ink); border-radius: 999px; padding: 0.45rem 1rem; font: inherit; font-weight: 800; box-shadow: 0 3px 0 var(--ink); cursor: pointer; }
	@media (min-width: 721px) { .fab { bottom: 20px; } }
	.veil { position: fixed; inset: 0; z-index: 40; background: rgb(0 0 0 / 0.35); }
	.panel { position: fixed; left: 12px; right: 12px; top: 50%; transform: translateY(-50%); z-index: 41; max-width: 480px; max-height: 90vh; overflow: auto; margin: 0 auto; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.9rem 1rem; box-shadow: 0 4px 0 var(--ink); }
	h2 { margin: 0 0 0.4rem; font-size: 1.2rem; }
	.where { font-size: 0.85rem; color: var(--muted, #6b7280); margin: 0; word-break: break-word; }
	.sel { font-weight: 700; margin: 0.4rem 0; }
	.hint { color: var(--muted, #6b7280); font-size: 0.85rem; margin: 0.4rem 0; }
	label { display: block; font-weight: 700; margin-top: 0.5rem; }
	textarea, input { width: 100%; box-sizing: border-box; font: inherit; font-size: 16px; border: 2px solid var(--ink); border-radius: 10px; padding: 0.4rem; margin-top: 0.2rem; }
	.trap { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
	.row { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.7rem; }
	.row button { border: 2px solid var(--ink); border-radius: 999px; padding: 0.4rem 1rem; font: inherit; cursor: pointer; background: none; }
	.row .primary { background: var(--cta, #fde2d0); font-weight: 800; }
	.row button:disabled { opacity: 0.45; cursor: default; }
	.ok { font-weight: 800; font-size: 1.1rem; color: #2f7a5a; margin: 0.3rem 0; }
	.bad { color: #b42318; font-size: 0.9rem; }
</style>
