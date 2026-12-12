<script lang="ts">
	// Arrivo dal link dell'email di accesso (supabase/templates): l'email porta qui con un token_hash
	// invece del lungo indirizzo di supabase.co. Il token si usa solo qui, via JavaScript, così i
	// programmi antivirus delle email che «aprono» i link in anticipo non lo consumano.
	import { onMount } from 'svelte';
	import { supabase } from '#lib/supabase';
	import { tr3 } from '#lib/i18n.svelte';
	import type { EmailOtpType } from '@supabase/supabase-js';

	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const TYPES: EmailOtpType[] = ['email', 'signup', 'magiclink', 'invite', 'recovery', 'email_change'];
	let state = $state<'wait' | 'error'>('wait');

	onMount(async () => {
		const q = new URLSearchParams(location.search);
		const token_hash = q.get('token_hash');
		const type = q.get('type') as EmailOtpType | null;
		if (!supabase || !token_hash || !type || !TYPES.includes(type)) {
			state = 'error';
			return;
		}
		const { error } = await supabase.auth.verifyOtp({ token_hash, type });
		if (error) {
			// link già usato o scaduto: se la sessione c'è già (es. secondo clic) va bene lo stesso
			const { data } = await supabase.auth.getSession();
			if (!data.session) {
				state = 'error';
				return;
			}
		}
		location.replace('/profili');
	});
</script>

<svelte:head>
	<title>Paroloop</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="box">
	<img src="/img/amici/lup.svg" alt="" width="84" height="60" />
	{#if state === 'wait'}
		<h1>{x('Ti stiamo facendo entrare…', 'Входим в Paroloop…', 'Signing you in…')}</h1>
	{:else}
		<h1>{x('Questo link non vale più', 'Ссылка больше не действует', 'This link no longer works')}</h1>
		<p>
			{x(
				'Il link dell’email vale 1 ora e si usa una volta sola. Chiedine uno nuovo: arriva in pochi secondi.',
				'Ссылка из письма действует 1 час и только один раз. Запросите новую — она придёт через несколько секунд.',
				'The email link works once, for 1 hour. Ask for a new one: it arrives in a few seconds.'
			)}
		</p>
		<a class="btn" href="/profili">{x('Chiedi un nuovo link', 'Получить новую ссылку', 'Get a new link')}</a>
	{/if}
</main>

<style>
	.box { max-width: 460px; margin: 12vh auto; padding: 0 20px; text-align: center; }
	h1 { font-size: 1.6rem; margin: 14px 0 10px; }
	.btn { display: inline-block; margin-top: 10px; padding: 12px 26px; border: 3px solid currentColor; border-radius: 999px; background: #ffb547; font-weight: 800; text-decoration: none; color: inherit; }
</style>
