<script lang="ts">
	/** Segnalazioni d'errore (db/008_segnalazioni.sql).
	 *  Staff (alessio): elenco di tutte le segnalazioni, stato, nota interna e risposta per email a chi ha segnalato.
	 *  Chi rivede i testi (Olga): accende anche il pulsante tondo «Segnala» su questo dispositivo. */
	import { onMount } from 'svelte';
	import { supabase } from '#lib/supabase';
	import { account } from '#lib/account.svelte';
	type Status = 'aperta' | 'corretta' | 'non_errore' | 'doppione';
	type R = {
		id: number; created_at: string; user_email: string | null; reply_to: string | null; learner_name: string | null;
		url: string; place: string | null; pair: string | null; ui_lang: string | null; selection: string | null; message: string;
		status: Status; note: string | null; reply: string | null; replied_at: string | null;
	};
	const LABEL: Record<Status, string> = { aperta: 'Aperta', corretta: 'Corretta', non_errore: 'Non è un errore', doppione: 'Doppione' };
	const SUGG: Record<string, Partial<Record<Status, string>>> = {
		it: { corretta: 'Avevi ragione: era un errore e l’abbiamo corretto. Grazie davvero per l’aiuto!', non_errore: 'Abbiamo controllato con attenzione: in questo caso il testo è corretto, perché ' },
		ru: { corretta: 'Вы были правы: это была ошибка, и мы её исправили. Большое спасибо за помощь!', non_errore: 'Мы внимательно проверили: в этом случае текст правильный, потому что ' },
		en: { corretta: 'You were right: it was a mistake and we have fixed it. Thank you so much for your help!', non_errore: 'We checked carefully: in this case the text is correct, because ' }
	};
	let review = $state(false);
	let staff = $state<boolean | null>(null);
	let rows = $state<R[]>([]);
	let filter = $state<Status | ''>('aperta');
	let edit = $state<Record<number, { status: Status; note: string; reply: string; busy?: boolean; msg?: string }>>({});

	onMount(() => (review = localStorage.getItem('paroloop.revisione') === '1'));
	function toggle() {
		review = !review;
		localStorage.setItem('paroloop.revisione', review ? '1' : '0');
		dispatchEvent(new Event('paroloop-revisione'));
	}
	async function load() {
		if (!supabase) return;
		const s = await supabase.rpc('is_staff');
		staff = s.data === true;
		if (!staff) return;
		const { data } = await supabase.rpc('segnalazioni_elenco', { p_status: filter || null });
		rows = (data as R[]) ?? [];
		for (const r of rows) edit[r.id] ??= { status: r.status, note: r.note ?? '', reply: '' };
	}
	$effect(() => {
		void filter;
		if (account.session) void load();
	});
	const when = (s: string) => new Date(s).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
	function suggest(r: R, st: Status) {
		const e = edit[r.id];
		e.status = st;
		const s = SUGG[r.ui_lang ?? 'it']?.[st];
		if (s && !e.reply.trim()) e.reply = s;
	}
	async function save(r: R, send: boolean) {
		const e = edit[r.id];
		e.busy = true;
		e.msg = '';
		try {
			const res = await fetch('/api/segnala/rispondi', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${account.session!.access_token}` },
				body: JSON.stringify({ id: r.id, status: e.status, note: e.note, reply: e.reply, send })
			});
			const j = await res.json().catch(() => ({}));
			if (!res.ok) e.msg = 'Non salvato, riprova.';
			else {
				Object.assign(r, j.row);
				e.msg = send ? (j.mailed ? 'Salvato e risposta inviata.' : 'Salvato, ma l’email non è partita (manca la chiave Brevo o l’indirizzo).') : 'Salvato.';
				if (j.mailed) e.reply = '';
			}
		} catch {
			e.msg = 'Non salvato, riprova.';
		}
		e.busy = false;
	}
	function copy() {
		const txt = rows.map((r) => `#${r.id} ${when(r.created_at)} [${r.status}] ${r.url}\n  ${r.place ?? ''}\n  ${r.selection ? `«${r.selection}» → ` : ''}${r.message}`).join('\n\n');
		void navigator.clipboard.writeText(txt);
	}
</script>

<svelte:head><title>Paroloop · Segnalazioni</title></svelte:head>

<h1>Segnalazioni d’errore</h1>

{#if !account.session}
	<p class="lead">Accedi per vedere le segnalazioni. <a href="/profili">Accedi</a></p>
{:else if staff === false}
	<p class="lead">Le segnalazioni le vede chi gestisce il portale. Puoi comunque segnalare un errore da ogni pagina, con il link «Segnala un errore» in fondo.</p>
{:else if staff}
	<div class="filters">
		{#each [['aperta', 'Aperte'], ['corretta', 'Corrette'], ['non_errore', 'Non errori'], ['doppione', 'Doppioni'], ['', 'Tutte']] as [v, l] (v)}
			<button type="button" class:on={filter === v} onclick={() => (filter = v as Status | '')}>{l}</button>
		{/each}
		{#if rows.length}<button type="button" class="ghost" onclick={copy}>Copia tutto</button>{/if}
	</div>
	{#if !rows.length}<p class="lead">Nessuna segnalazione qui.</p>{/if}
	<ul class="list">
		{#each rows as r (r.id)}
			{@const e = edit[r.id]}
			<li class={r.status}>
				<small>#{r.id} · {when(r.created_at)} · {r.pair ?? '—'} · menu {r.ui_lang ?? '—'} · {r.user_email ?? 'senza account'}{r.learner_name ? ` (${r.learner_name})` : ''}{r.reply_to && r.reply_to !== r.user_email ? ` · risposta a ${r.reply_to}` : ''}</small>
				<p class="place"><a href={r.url}>{r.place || r.url}</a></p>
				{#if r.selection}<p class="sel">«{r.selection}»</p>{/if}
				<p class="msg">{r.message}</p>
				{#if r.reply}<p class="sent">Risposta inviata {r.replied_at ? when(r.replied_at) : ''}: {r.reply}</p>{/if}
				{#if e}
					<div class="st">
						{#each Object.entries(LABEL) as [k, l] (k)}
							<button type="button" class:on={e.status === k} onclick={() => suggest(r, k as Status)}>{l}</button>
						{/each}
					</div>
					<input placeholder="Nota interna (cosa è stato corretto, PR…)" bind:value={e.note} />
					{#if r.reply_to}
						<textarea rows="3" placeholder={`Risposta per ${r.reply_to} (nella sua lingua: ${r.ui_lang ?? 'it'})`} bind:value={e.reply}></textarea>
					{:else}
						<p class="hint">Nessuna email per rispondere (visitatore anonimo).</p>
					{/if}
					<div class="row">
						<button type="button" disabled={e.busy} onclick={() => save(r, false)}>Salva</button>
						{#if r.reply_to}<button type="button" class="primary" disabled={e.busy || !e.reply.trim()} onclick={() => save(r, true)}>Salva e invia risposta</button>{/if}
					</div>
					{#if e.msg}<p class="hint">{e.msg}</p>{/if}
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<h2>Pulsante di revisione</h2>
<p class="lead">Per chi controlla i testi: accendi il pulsante tondo «Segnala» su questo telefono, così è sempre a portata di dito. Seleziona la parola sbagliata, tocca il pulsante e scrivi come dovrebbe essere.</p>
<p><button type="button" class="primary" onclick={toggle}>{review ? 'Spegni il pulsante «Segnala»' : 'Accendi il pulsante «Segnala»'}</button></p>

<style>
	h1 { font-size: 1.5rem; }
	.lead { color: #4b5563; }
	.filters, .st { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.5rem 0; }
	.filters button, .st button, .row button, .ghost { background: none; border: 2px solid var(--ink); border-radius: 999px; padding: 0.3rem 0.8rem; font: inherit; font-size: 0.9rem; cursor: pointer; }
	.filters .on, .st .on { background: var(--ink); color: white; }
	.list { list-style: none; padding: 0; display: grid; gap: 0.7rem; }
	.list li { background: white; border: 2px solid var(--ink); border-left-width: 8px; border-radius: 12px; padding: 0.6rem 0.8rem; }
	.list li.aperta { border-left-color: #c2510f; }
	.list li.corretta { border-left-color: #3e8e6e; }
	.list p { margin: 0.25rem 0; }
	.place { font-weight: 700; word-break: break-word; }
	.sel { font-weight: 700; color: #8a4b12; }
	.msg { white-space: pre-wrap; }
	.sent { color: #2f7a5a; font-size: 0.9rem; }
	small, .hint { color: var(--muted, #6b7280); word-break: break-word; font-size: 0.85rem; }
	input, textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 16px; border: 2px solid var(--ink); border-radius: 10px; padding: 0.35rem; margin-top: 0.3rem; }
	.row { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.4rem; }
	.row .primary { background: var(--cta, #fde2d0); font-weight: 800; }
	.row button:disabled { opacity: 0.45; }
</style>
