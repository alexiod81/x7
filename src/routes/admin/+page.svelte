<script lang="ts">
	/** Pannello admin · Account: crea account di prova, vede tutti gli account con stato e utilizzo,
	 *  sospende e riattiva. Dati da Supabase (db/008, funzioni admin_*); l'invito passa dal Worker (chiave segreta). */
	import { supabase } from '#lib/supabase';
	import { account } from '#lib/account.svelte';
	import AdminGate from '../../lib/admin/AdminGate.svelte';

	type U = {
		id: string; email: string; created_at: string; last_sign_in_at: string | null; invited_at: string | null; email_confirmed_at: string | null;
		trial: boolean | null; suspended: boolean; suspended_at: string | null; reason: 'auto' | 'manuale' | null; note: string | null;
		last_seen: string | null; trial_until: string | null; admin: boolean; kind: string | null; full_access: boolean; courses: string[];
		family_of: string | null; family_members: number; learners: number;
		minutes: number; minutes7: number; pages: number; words: number; events: number; last_event: string | null;
	};
	type W = { id: number; email: string; interest: string; pair: string | null; who: string | null; lang: string; created_at: string; note: string | null; has_account: boolean };
	type Filtro = 'tutti' | 'prova' | 'sospesi' | 'abbonati' | 'attivi';

	let users = $state<U[]>([]);
	let wait = $state<W[]>([]);
	let err = $state('');
	let loaded = $state(false);
	let filtro = $state<Filtro>('tutti');
	let cerca = $state('');
	let busy = $state<string | null>(null);
	let email = $state('');
	let nota = $state('');
	let esito = $state<{ ok: boolean; text: string } | null>(null);

	async function load() {
		if (!supabase) return;
		const [u, w] = await Promise.all([supabase.rpc('admin_users'), supabase.rpc('admin_waitlist')]);
		if (u.error) err = u.error.message.includes('admin_users') ? 'Manca la migrazione db/008_account_prova.sql in Supabase.' : 'Non riesco a leggere gli account: ' + u.error.message;
		else { err = ''; users = (u.data as U[]) ?? []; }
		wait = (w.data as W[] | null) ?? [];
		loaded = true;
	}

	const stato = (u: U): Filtro | 'admin' => (u.admin ? 'admin' : u.suspended ? 'sospesi' : u.trial ? 'prova' : u.full_access || u.courses.length ? 'abbonati' : 'attivi');
	const LABEL = { admin: 'admin', sospesi: 'sospeso', prova: 'in prova', abbonati: 'abbonato', attivi: 'attivo', tutti: '' } as const;
	const conta = $derived({
		tutti: users.length,
		prova: users.filter((u) => stato(u) === 'prova').length,
		sospesi: users.filter((u) => u.suspended).length,
		abbonati: users.filter((u) => stato(u) === 'abbonati').length,
		attivi: users.filter((u) => stato(u) === 'attivi').length
	});
	const visti = $derived(
		users.filter((u) => (filtro === 'tutti' || stato(u) === filtro) && (!cerca || u.email.toLowerCase().includes(cerca.toLowerCase())))
	);

	async function azione(u: U, action: 'suspend' | 'reactivate' | 'trial_on' | 'trial_off') {
		if (!supabase) return;
		if (action === 'suspend' && !confirm(`Sospendere ${u.email}? Non potrà più usare il portale finché non lo riattivi.`)) return;
		busy = u.id;
		const { error } = await supabase.rpc('admin_set_access', { p_user: u.id, p_action: action });
		busy = null;
		if (error) alert(error.message);
		await load();
	}

	async function salvaNota(u: U, text: string) {
		if (!supabase || text === (u.note ?? '')) return;
		await supabase.rpc('admin_set_access', { p_user: u.id, p_action: 'note', p_note: text });
		await load();
	}

	async function invita(addr = email, note = nota) {
		if (!account.session) return;
		esito = null;
		busy = 'invito';
		try {
			const r = await fetch('/api/admin/invito', {
				method: 'POST',
				headers: { Authorization: `Bearer ${account.session.access_token}`, 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: addr.trim(), note: note.trim() || null })
			});
			const out = await r.json().catch(() => ({}));
			if (r.ok) {
				esito = { ok: true, text: `Invito mandato a ${addr.trim()}. Ha 7 giorni di prova da quando entra; se non entra per 7 giorni l'account si sospende da solo.` };
				email = '';
				nota = '';
				await load();
			} else esito = { ok: false, text: out.error ?? `Errore ${r.status}` };
		} catch {
			esito = { ok: false, text: 'Il Worker non risponde (in locale l’invito funziona solo sul sito online).' };
		}
		busy = null;
	}

	$effect(() => {
		if (account.session) void load();
	});

	const giorni = (s: string | null) => (s ? Math.floor((Date.now() - Date.parse(s)) / 86400000) : null);
	function fa(s: string | null) {
		const g = giorni(s);
		if (g === null) return 'mai';
		if (g === 0) {
			const h = Math.floor((Date.now() - Date.parse(s!)) / 3600000);
			return h < 1 ? 'meno di un’ora fa' : `${h} ore fa`;
		}
		return g === 1 ? 'ieri' : `${g} giorni fa`;
	}
	const data = (s: string | null) => (s ? new Date(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
	function restano(s: string | null) {
		if (!s) return '';
		const h = Math.ceil((Date.parse(s) - Date.now()) / 3600000);
		return h > 48 ? `si sospende tra ${Math.ceil(h / 24)} giorni senza accesso` : `si sospende tra ${Math.max(h, 0)} ore senza accesso`;
	}
</script>

<svelte:head><title>Paroloop · Admin · Account</title></svelte:head>

<h1>Account</h1>
<AdminGate>
	<section class="box">
		<h2>Crea un account di prova</h2>
		<p class="small">Parte l’email d’invito di Paroloop. L’account ha accesso completo; se non entra per 7 giorni si sospende da solo.</p>
		<form onsubmit={(e) => { e.preventDefault(); void invita(); }}>
			<input type="email" required placeholder="email della persona" bind:value={email} autocomplete="off" />
			<input type="text" placeholder="nota (facoltativa, es. «mamma di Saturday school»)" bind:value={nota} maxlength="500" />
			<button type="submit" class="primary" disabled={busy === 'invito'}>{busy === 'invito' ? 'Invio…' : 'Crea e invita'}</button>
		</form>
		{#if esito}<p class={esito.ok ? 'ok' : 'ko'}>{esito.text}</p>{/if}
	</section>

	{#if err}
		<p class="ko">{err}</p>
	{:else if !loaded}
		<p>Carico gli account…</p>
	{:else}
		<p class="filtri">
			{#each [['tutti', 'Tutti'], ['prova', 'In prova'], ['sospesi', 'Sospesi'], ['abbonati', 'Abbonati'], ['attivi', 'Altri']] as [k, l] (k)}
				<button type="button" class:on={filtro === k} onclick={() => (filtro = k as Filtro)}>{l} <span>{conta[k as Filtro]}</span></button>
			{/each}
			<input type="search" placeholder="cerca email" bind:value={cerca} />
		</p>

		<ul class="users">
			{#each visti as u (u.id)}
				{@const st = stato(u)}
				<li class={st}>
					<div class="top">
						<b class="mail">{u.email}</b>
						<span class="badge {st}">{LABEL[st]}{#if u.suspended && u.reason}{' '}({u.reason === 'auto' ? '7 giorni senza accesso' : 'a mano'}){/if}</span>
						{#if u.courses.length}<span class="badge abbonati">paga: {u.courses.join(', ')}</span>{/if}
						{#if u.full_access && !u.admin}<span class="badge">accesso completo</span>{/if}
					</div>
					<p class="meta">
						Creato {data(u.created_at)}{#if u.invited_at && !u.email_confirmed_at} · <i>invito non ancora accettato</i>{/if}
						· ultimo accesso <b>{fa(u.last_seen)}</b>
						{#if st === 'prova' && u.trial_until} · {restano(u.trial_until)}{/if}
						{#if u.family_of} · nella famiglia di {u.family_of}{/if}
						{#if u.family_members} · {u.family_members} adulti invitati{/if}
					</p>
					<div class="uso">
						<div><b>{u.minutes7}</b><span>min ultimi 7 gg</span></div>
						<div><b>{u.minutes}</b><span>min in tutto</span></div>
						<div><b>{u.pages}</b><span>pagine libro</span></div>
						<div><b>{u.words}</b><span>parole girate</span></div>
						<div><b>{u.events}</b><span>attività</span></div>
						<div><b>{u.learners}</b><span>profili</span></div>
					</div>
					{#if u.last_event}<p class="meta">Ultima attività registrata {fa(u.last_event)}</p>{/if}
					{#if !u.admin}
						<p class="azioni">
							{#if u.suspended}
								<button type="button" class="primary" disabled={busy === u.id} onclick={() => azione(u, 'reactivate')}>Riattiva</button>
							{:else}
								<button type="button" class="ghost" disabled={busy === u.id} onclick={() => azione(u, 'suspend')}>Sospendi</button>
							{/if}
							{#if u.trial}
								<button type="button" class="ghost" disabled={busy === u.id} onclick={() => azione(u, 'trial_off')} title="Non si sospende più da solo">Togli dalla prova</button>
							{:else}
								<button type="button" class="ghost" disabled={busy === u.id} onclick={() => azione(u, 'trial_on')} title="Accesso completo, si sospende dopo 7 giorni senza accesso">Metti in prova</button>
							{/if}
							<input class="nota" type="text" placeholder="nota" value={u.note ?? ''} maxlength="500" onchange={(e) => salvaNota(u, (e.currentTarget as HTMLInputElement).value)} />
						</p>
					{/if}
				</li>
			{:else}
				<li>Nessun account in questo gruppo.</li>
			{/each}
		</ul>

		<h2>Lista d’attesa ({wait.length})</h2>
		{#if wait.length}
			<table>
				<thead><tr><th>email</th><th>vuole</th><th>corso</th><th>chi</th><th>iscritto</th><th></th></tr></thead>
				<tbody>
					{#each wait as w (w.id)}
						<tr>
							<td>{w.email}{#if w.note}<br /><small>{w.note}</small>{/if}</td>
							<td>{w.interest === 'prova' ? 'prova omaggio' : 'sconto 50%'}</td>
							<td>{w.pair ?? '–'}</td>
							<td>{w.who ?? '–'}</td>
							<td>{data(w.created_at)}</td>
							<td>{#if w.has_account}<small>ha già l’account</small>{:else}<button type="button" class="ghost" disabled={busy === 'invito'} onclick={() => invita(w.email, `lista d’attesa: ${w.interest}${w.pair ? ', ' + w.pair : ''}`)}>Crea prova</button>{/if}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<p class="small">Nessuno in lista d’attesa.</p>
		{/if}
		<p class="small">L’utilizzo conta i profili della famiglia di cui l’account è titolare. I minuti sono minuti attivi (pagina aperta e usata). Un account sospeso non vede nessuna pagina del portale finché non lo riattivi; i contenuti a pagamento si chiudono anche lato server entro 5 minuti.</p>
	{/if}
</AdminGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.1rem; margin: 1.2rem 0 0.4rem; }
	.box { background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 1rem 0.8rem; }
	.box h2 { margin-top: 0.3rem; }
	form { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	form input { flex: 1 1 220px; }
	input { font: inherit; padding: 0.4rem 0.7rem; border: 2px solid var(--ink); border-radius: 10px; min-width: 0; }
	.small, .meta { color: var(--muted); font-size: 0.85rem; }
	.meta { margin: 0.2rem 0; }
	.ok { color: #166534; font-weight: 700; }
	.ko { color: #b91c1c; font-weight: 700; }
	.filtri { display: flex; flex-wrap: wrap; gap: 0.35rem; align-items: center; margin-top: 1rem; }
	.filtri button { border: 2px solid var(--ink); background: white; border-radius: 999px; padding: 0.2rem 0.7rem; font: inherit; cursor: pointer; }
	.filtri button.on { background: var(--ink); color: white; }
	.filtri button span { opacity: 0.7; font-size: 0.85em; }
	.filtri input { flex: 1 1 140px; }
	.users { list-style: none; padding: 0; display: grid; gap: 0.6rem; }
	.users li { background: white; border: 3px solid var(--ink); border-radius: 14px; padding: 0.6rem 0.9rem; }
	.users li.sospesi { background: #fef2f2; }
	.top { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
	.mail { word-break: break-all; }
	.badge { font-size: 0.75rem; font-weight: 800; border-radius: 999px; padding: 0.05rem 0.55rem; background: #e5e7eb; }
	.badge.prova { background: #fde68a; }
	.badge.sospesi { background: #fecaca; }
	.badge.abbonati { background: #bbf7d0; }
	.badge.admin { background: var(--ink); color: white; }
	.uso { display: grid; grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); gap: 0.3rem; margin: 0.4rem 0; }
	.uso div { background: var(--cream); border-radius: 10px; padding: 0.25rem 0.5rem; display: flex; flex-direction: column; }
	.uso b { font-size: 1.2rem; font-family: var(--head); }
	.uso span { font-size: 0.75rem; color: var(--muted); }
	.azioni { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; margin: 0.3rem 0 0; }
	.azioni .primary { padding: 0.3rem 0.9rem; font-size: 0.9rem; }
	button.ghost { border: 2px solid var(--ink); background: white; border-radius: 999px; padding: 0.25rem 0.8rem; font: inherit; font-weight: 700; cursor: pointer; }
	.nota { flex: 1 1 160px; font-size: 0.85rem; padding: 0.25rem 0.6rem; }
	table { border-collapse: collapse; width: 100%; background: white; border-radius: 12px; overflow: hidden; font-size: 0.85rem; }
	th, td { padding: 0.35rem 0.5rem; border-bottom: 1px solid #f3f4f6; text-align: left; vertical-align: top; }
</style>
