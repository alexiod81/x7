<script lang="ts">
	/** Schermata per chi ha l'account sospeso (db/008): prova ferma da 7 giorni o sospensione manuale. */
	import { account, signOut } from '#lib/account.svelte';
	import { tr3 } from '#lib/i18n.svelte';
	const auto = $derived(account.access?.reason !== 'manuale');
	const email = $derived(account.session?.user.email ?? '');
</script>

<section class="box">
	<img src="/img/amici/lup.svg" alt="" width="90" height="64" />
	<h1>{tr3({ it: 'Il tuo account è sospeso', ru: 'Ваш аккаунт приостановлен', en: 'Your account is suspended' })}</h1>
	{#if auto}
		<p>{tr3({
			it: 'Era un account di prova e non è stato usato per 7 giorni o più, quindi l’accesso è stato chiuso.',
			ru: 'Это был пробный аккаунт, и им не пользовались 7 дней или больше, поэтому доступ закрыт.',
			en: 'This was a trial account and it hasn’t been used for 7 days or more, so access has been closed.'
		})}</p>
	{:else}
		<p>{tr3({ it: 'L’accesso a questo account è stato sospeso.', ru: 'Доступ к этому аккаунту приостановлен.', en: 'Access to this account has been suspended.' })}</p>
	{/if}
	<p>{tr3({
		it: 'Vuoi continuare? Scrivici e lo riattiviamo:',
		ru: 'Хотите продолжить? Напишите нам, и мы его снова откроем:',
		en: 'Want to carry on? Write to us and we’ll reactivate it:'
	})} <a href={`mailto:info@paroloop.com?subject=${encodeURIComponent('Riattivare account ' + email)}`}>info@paroloop.com</a></p>
	<p class="small">{email}</p>
	<p class="row">
		<button type="button" class="primary" onclick={() => void signOut()}>{tr3({ it: 'Esci', ru: 'Выйти', en: 'Sign out' })}</button>
	</p>
</section>

<style>
	.box { background: white; border: 3px solid var(--ink); border-radius: 18px; box-shadow: 0 4px 0 var(--ink); padding: 1.2rem 1.4rem; text-align: center; margin: 1.5rem 0; }
	h1 { font-size: 1.4rem; margin: 0.5rem 0; }
	.small { color: var(--muted); font-size: 0.85rem; }
	.row { display: flex; gap: 1rem; justify-content: center; align-items: center; flex-wrap: wrap; }
</style>
