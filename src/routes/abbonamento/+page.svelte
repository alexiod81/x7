<script lang="ts">
	import { onMount } from 'svelte';
	import { account, loadAccount } from '#lib/account.svelte';
	import { PLANS, shopReady, checkoutUrl } from '#lib/abbonamento';
	import LoginGate from '../../lib/LoginGate.svelte';
	let waiting = $state(false);
	// ritorno dal pagamento (?ok=1): il webhook arriva in pochi secondi, ricarichiamo lo stato
	onMount(() => {
		if (!new URLSearchParams(location.search).has('ok')) return;
		waiting = true;
		let n = 0;
		const t = setInterval(async () => {
			await loadAccount();
			if (account.profile?.subscribed || ++n > 15) {
				waiting = false;
				clearInterval(t);
			}
		}, 2000);
		return () => clearInterval(t);
	});
	const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString('it-IT') : '');
</script>

<svelte:head><title>X7 · Abbonamento</title></svelte:head>

<h1>Abbonamento</h1>
<LoginGate what="l’abbonamento">
	{#if account.profile?.subscribed}
		<section class="box ok">
			<p class="big">✅ Abbonamento attivo</p>
			{#if account.profile.sub_status === 'cancelled' && account.profile.sub_ends_at}
				<p>Disdetto: resta attivo fino al {fmt(account.profile.sub_ends_at)}.</p>
			{:else if account.profile.sub_renews_at}
				<p>Prossimo rinnovo: {fmt(account.profile.sub_renews_at)}.</p>
			{/if}
			{#if account.profile.sub_portal_url}
				<p><a href={account.profile.sub_portal_url} rel="noopener">Gestisci o disdici l’abbonamento</a></p>
			{/if}
		</section>
	{:else if waiting}
		<section class="box"><p>Pagamento ricevuto, sto attivando l’abbonamento…</p></section>
	{:else}
		<section class="box">
			<p>Con l’abbonamento si aprono tutte le 786 carte del percorso A0→A1, il ripasso, i giochi e l’alfabeto, per tutti i profili della famiglia.</p>
			<p class="small">Gratis restano l’ascolto delle pagine del libro e le carte delle parole scritte nei libri.</p>
			{#if shopReady()}
				<div class="plans">
					{#each PLANS.filter((p) => p.url) as p (p.id)}
						<a class="btn" href={checkoutUrl(p.url)}>{p.name}{#if p.price} · {p.price}{/if}</a>
					{/each}
				</div>
				<p class="small">Pagamento sicuro tramite Lemon Squeezy. Puoi disdire quando vuoi.</p>
			{:else}
				<p class="small">Il pagamento online arriva a breve.</p>
			{/if}
		</section>
	{/if}
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.box { background: white; border-radius: 18px; padding: 1rem 1.2rem; box-shadow: 0 2px 6px rgb(0 0 0 / 0.08); }
	.ok { background: #ecfdf5; }
	.big { font-size: 1.2rem; font-weight: 700; }
	.small { color: #6b7280; font-size: 0.9rem; }
	.plans { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 1rem 0 0.4rem; }
	.btn { background: #1f6f8b; color: white; border-radius: 999px; padding: 0.7rem 1.2rem; text-decoration: none; font-weight: 700; }
</style>
