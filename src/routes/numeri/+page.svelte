<script lang="ts">
	// Pagina dei numeri, solo per gli admin (tabella app_admin in Supabase): QR, visite, account, abbonati.
	import { supabase } from '#lib/supabase';
	import { account } from '#lib/account.svelte';
	import LoginGate from '../../lib/LoginGate.svelte';
	type Row = Record<string, string | number>;
	type Stats = {
		days: number; visits: number; visitors: number; qr_scans: number; qr_visitors: number;
		accounts: number; accounts_new: number; learners: number; subscribers: number; subs_ru?: number; subs_en?: number;
		by_day: Row[]; top_pages: Row[]; qr_pages: Row[]; events: Row[];
	};
	let days = $state(30);
	let stats = $state<Stats | null>(null);
	let err = $state('');
	$effect(() => {
		const d = days;
		if (!supabase || !account.session) return;
		err = '';
		void supabase.rpc('admin_stats', { days: d }).then(({ data, error }) => {
			if (error) err = error.message.includes('autorizzato') ? 'Questa pagina è solo per gli amministratori.' : 'Non riesco a leggere i numeri: ' + error.message;
			else stats = data as Stats;
		});
	});
	const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) + '%' : '–');
</script>

<svelte:head><title>Paroloop · Numeri</title></svelte:head>

<h1>I numeri di Paroloop</h1>
<LoginGate what="questa pagina">
	<p class="per">Periodo:
		{#each [7, 30, 90, 365] as d (d)}<button type="button" class:on={days === d} onclick={() => (days = d)}>{d} giorni</button>{/each}
	</p>
	{#if err}
		<p>{err}</p>
	{:else if !stats}
		<p>Carico…</p>
	{:else}
		<h2>Il percorso del cliente</h2>
		<div class="funnel">
			<div><b>{stats.qr_visitors}</b><span>lettori arrivati dal QR</span><small>{stats.qr_scans} scansioni</small></div>
			<div><b>{stats.visitors}</b><span>visitatori in tutto</span><small>{stats.visits} pagine viste</small></div>
			<div><b>{stats.accounts_new}</b><span>account nuovi</span><small>{stats.accounts} in tutto · {stats.learners} profili</small></div>
			<div><b>{stats.subscribers}</b><span>abbonati</span><small>{pct(stats.subscribers, stats.accounts)} degli account · 🇷🇺 {stats.subs_ru ?? 0} · 🇬🇧 {stats.subs_en ?? 0}</small></div>
		</div>

		<h2>Giorno per giorno</h2>
		<table>
			<thead><tr><th>giorno</th><th>visite</th><th>dal QR</th><th>visitatori</th></tr></thead>
			<tbody>{#each stats.by_day.slice().reverse() as r (r.day)}<tr><td>{r.day}</td><td>{r.visits}</td><td>{r.qr}</td><td>{r.visitors}</td></tr>{/each}</tbody>
		</table>

		<div class="two">
			<section><h2>Pagine aperte dal QR</h2>
				<table><tbody>{#each stats.qr_pages as r (r.path)}<tr><td>{r.path}</td><td>{r.n}</td></tr>{:else}<tr><td>Ancora nessuna</td></tr>{/each}</tbody></table>
			</section>
			<section><h2>Pagine più viste</h2>
				<table><tbody>{#each stats.top_pages as r (r.path)}<tr><td>{r.path}</td><td>{r.n}</td></tr>{/each}</tbody></table>
			</section>
		</div>

		<h2>Cosa fanno i profili</h2>
		<table><tbody>{#each stats.events as r (r.type)}<tr><td>{r.type}</td><td>{r.n}</td></tr>{:else}<tr><td>Ancora nessuna attività</td></tr>{/each}</tbody></table>
		<p class="note">Le visite sono anonime: si conta un codice casuale del dispositivo, senza dati personali. «Dal QR» = prima pagina della visita è una pagina del libro aperta senza provenienza.</p>
	{/if}
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.1rem; margin: 1.2rem 0 0.4rem; }
	.per button { border: 2px solid var(--ink, #1f2937); background: white; border-radius: 999px; padding: 0.2rem 0.6rem; margin: 0 0.2rem 0.3rem 0; font: inherit; cursor: pointer; }
	.per button.on { background: var(--ink, #1f2937); color: white; }
	.funnel { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.5rem; }
	.funnel div { background: white; border: 3px solid var(--ink, #1f2937); border-radius: 16px; padding: 0.6rem 0.8rem; display: flex; flex-direction: column; }
	.funnel b { font-family: var(--head, inherit); font-size: 1.8rem; line-height: 1.1; }
	.funnel small, .note { color: #6b7280; font-size: 0.85rem; }
	table { border-collapse: collapse; width: 100%; background: white; border-radius: 12px; overflow: hidden; font-size: 0.9rem; }
	th, td { padding: 0.35rem 0.6rem; border-bottom: 1px solid #f3f4f6; text-align: left; }
	td:last-child, th:last-child { text-align: right; }
	.two { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.8rem; }
</style>
