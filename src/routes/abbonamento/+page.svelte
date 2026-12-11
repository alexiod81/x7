<script lang="ts">
	import { onMount } from 'svelte';
	import { account, loadAccount, hasCourse, COURSES, type Course } from '#lib/account.svelte';
	import { PLANS, shopReady, checkoutUrl, subFrom } from '#lib/abbonamento';
	import LoginGate from '../../lib/LoginGate.svelte';
	let waiting = $state<Course | null>(null);
	// ritorno dal pagamento (?ok=1&c=en): il webhook arriva in pochi secondi, ricarichiamo lo stato
	onMount(() => {
		const q = new URLSearchParams(location.search);
		if (!q.has('ok')) return;
		const c: Course = q.get('c') === 'en' ? 'en' : (location.hash === '#en' ? 'en' : 'ru');
		waiting = c;
		let n = 0;
		const t = setInterval(async () => {
			await loadAccount();
			if (hasCourse(c) || ++n > 15) {
				waiting = null;
				clearInterval(t);
			}
		}, 2000);
		return () => clearInterval(t);
	});
	const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString('it-IT') : '');
	const subOf = (c: Course) => account.subs.find((s) => s.course === c && account.courses.includes(c));
	const WHAT: Record<Course, string> = {
		ru: 'tutte le carte del russo A0→A1, il Percorso A1 in 7 unità, il ripasso, i giochi e l’audio di ogni parola',
		en: 'tutte le carte dell’inglese A0→A1, il Percorso A1 in 7 unità, il ripasso e i giochi'
	};
</script>

<svelte:head><title>Paroloop · Abbonamento</title></svelte:head>

<h1>Abbonamenti</h1>
<p class="small">Un abbonamento per ogni lingua, valido per tutti i profili della famiglia. Gratis restano l’ascolto delle pagine dei libri, le carte delle parole scritte nei libri e l’alfabeto.</p>
<LoginGate what="l’abbonamento">
	{#each COURSES as c (c.id)}
		{@const sub = subOf(c.id)}
		<section class="box" class:ok={hasCourse(c.id)} id={c.id}>
			<h2>{c.flag} Corso di {c.name}</h2>
			{#if hasCourse(c.id)}
				<p class="big">✅ Abbonamento attivo</p>
				{#if sub?.status === 'cancelled' && sub.ends_at}
					<p>Disdetto: resta attivo fino al {fmt(sub.ends_at)}.</p>
				{:else if sub?.renews_at}
					<p>Prossimo rinnovo: {fmt(sub.renews_at)}.</p>
				{/if}
				{#if sub?.portal_url}
					<p><a href={sub.portal_url} rel="noopener">Gestisci o disdici l’abbonamento</a></p>
				{/if}
				<p><a class="btn" href={c.home}>Vai al corso di {c.name} →</a></p>
			{:else if waiting === c.id}
				<p>Pagamento ricevuto, sto attivando l’abbonamento…</p>
			{:else}
				<p>Si aprono {WHAT[c.id]}.</p>
				{#if shopReady(c.id)}
					<div class="plans">
						{#each PLANS.filter((p) => p.url && p.course === c.id) as p (p.id)}
							<a class="btn" href={checkoutUrl(p.url, c.id)}>{p.name}{#if p.price} · {p.price}{/if}</a>
						{/each}
					</div>
					<p class="small">Pagamento sicuro tramite Lemon Squeezy. Puoi disdire quando vuoi.</p>
				{:else}
					<p class="when">Online da {subFrom(c.id)}.</p>
				{/if}
			{/if}
		</section>
	{/each}
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.15rem; margin: 0 0 0.4rem; }
	.box { background: white; border-radius: 18px; padding: 1rem 1.2rem; box-shadow: 0 2px 6px rgb(0 0 0 / 0.08); margin-bottom: 1rem; scroll-margin-top: 5rem; }
	.ok { background: #ecfdf5; }
	.big { font-size: 1.1rem; font-weight: 700; }
	.when { font-weight: 800; margin-top: 0.6rem; }
	.small { color: #6b7280; font-size: 0.9rem; }
	.plans { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 1rem 0 0.4rem; }
</style>
