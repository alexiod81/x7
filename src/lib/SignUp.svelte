<script lang="ts">
	// Account gratuito (alessio 13/12/2026, riapertura): email → link d'accesso, senza password.
	// Gratis con l'account: carte parola dei libri pubblicati, ripasso del giorno, progressi salvati, profili di famiglia.
	// Il resto (percorso, basi, giochi, test, Parla, Chiedi a Lup) resta in abbonamento: per ora prenotazione early-bird.
	import { sendMagicLink } from '#lib/account.svelte';
	import { tr3 } from '#lib/i18n.svelte';
	let { compact = false, next = '' }: { compact?: boolean; next?: string } = $props();
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	let email = $state('');
	let busy = $state(false);
	let sent = $state(false);
	let closed = $state(false);
	let err = $state('');
	async function send(e: Event) {
		e.preventDefault();
		busy = true;
		err = '';
		try {
			if (next) localStorage.setItem('x7.next', next);
			await sendMagicLink(email.trim(), true);
			sent = true;
		} catch (e) {
			const m = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? '');
			if (/signups? not allowed|signup.*disabled/i.test(m)) closed = true;
			else if (/rate|too many|seconds/i.test(m)) err = x('Hai appena chiesto un link: aspetta un minuto e riprova.', 'Вы только что запросили ссылку: подождите минуту и попробуйте снова.', 'You just asked for a link: wait a minute and try again.');
			else err = x('Controlla l’indirizzo email e riprova.', 'Проверьте адрес и попробуйте снова.', 'Check the email address and try again.');
		} finally {
			busy = false;
		}
	}
</script>

<section class="signup" class:compact>
	{#if sent}
		<p class="ok">📬 {x('Ti abbiamo mandato un link a', 'Мы отправили ссылку на', 'We’ve sent a link to')} <strong>{email}</strong>. {x('Aprilo da questo dispositivo e sei dentro: niente password.', 'Откройте её на этом устройстве — и вы внутри, без пароля.', 'Open it on this device and you’re in: no password.')}</p>
		<p class="small">{x('Non lo trovi? Guarda anche in Spam o Promozioni.', 'Не видите письмо? Проверьте папки «Спам» и «Промоакции».', 'Can’t find it? Check Spam or Promotions too.')}</p>
	{:else if closed}
		<p>{x('Le iscrizioni riaprono a minuti. Intanto lascia l’email nella lista d’attesa e ti avvisiamo.', 'Регистрация откроется через несколько минут. Пока оставьте почту в списке ожидания — мы сообщим.', 'Sign-ups reopen in a few minutes. Meanwhile leave your email on the waiting list and we’ll let you know.')}</p>
		<p><a class="btn" href="/lista-attesa">{x('Lista d’attesa', 'Список ожидания', 'Waiting list')}</a></p>
	{:else}
		{#if !compact}<p class="t">{x('Crea il tuo account gratuito', 'Создайте бесплатный аккаунт', 'Create your free account')}</p>{/if}
		<form onsubmit={send}>
			<input type="email" required maxlength="200" placeholder={x('la tua email', 'ваша почта', 'your email')} bind:value={email} autocomplete="email" />
			<button class="primary" disabled={busy}>{x('Entra gratis', 'Войти бесплатно', 'Join free')}</button>
		</form>
		{#if err}<p class="err">{err}</p>{/if}
		<p class="small">{x('Gratis: le carte parola dei libri, il ripasso del giorno, i progressi salvati e un profilo per ogni persona della famiglia. Ti mandiamo un link via email, senza password né carta di credito.', 'Бесплатно: карточки слов из книг, повторение дня, сохранённый прогресс и профиль для каждого члена семьи. Мы пришлём ссылку на почту — без пароля и без карты.', 'Free: word cards from the books, daily review, saved progress and a profile for everyone in the family. We email you a link: no password, no credit card.')} <a href="https://paroloop.com/privacy" target="_blank" rel="noopener">{x('Privacy', 'Конфиденциальность', 'Privacy')}</a></p>
	{/if}
</section>

<style>
	.signup { background: #fff3c4; border: 3px solid var(--ink, #1f2937); border-radius: 18px; padding: 0.9rem 1rem; margin: 1rem 0; }
	.signup.compact { background: transparent; border: none; padding: 0; }
	.t { font-weight: 800; font-size: 1.1rem; margin: 0 0 0.5rem; }
	form { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	input { flex: 1 1 200px; font: inherit; padding: 0.6rem 0.8rem; border: 2px solid var(--ink, #1f2937); border-radius: 12px; }
	.small { font-size: 0.82rem; color: #6b7280; margin: 0.5rem 0 0; }
	.err { color: #b91c1c; margin: 0.4rem 0 0; }
	.ok { margin: 0; }
</style>
