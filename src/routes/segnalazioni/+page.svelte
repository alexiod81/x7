<script lang="ts">
	/** Revisione (Olga): accende il pulsante «Segnala» su questo dispositivo e mostra le segnalazioni della famiglia. */
	import { onMount } from 'svelte';
	import { supabase } from '#lib/supabase';
	import { account } from '#lib/account.svelte';
	type R = { at: string; item: string; result: { sel?: string; note?: string } | null; learner: string };
	let on = $state(false);
	let rows = $state<R[]>([]);
	let local = $state<{ where: string; sel: string; note: string; at: string }[]>([]);
	onMount(() => {
		on = localStorage.getItem('paroloop.revisione') === '1';
		local = JSON.parse(localStorage.getItem('paroloop.segnalazioni') ?? '[]');
	});
	function toggle() {
		on = !on;
		localStorage.setItem('paroloop.revisione', on ? '1' : '0');
		dispatchEvent(new Event('paroloop-revisione'));
	}
	$effect(() => {
		if (!account.session || !supabase) return;
		void supabase.from('event').select('at, item, result, learner').eq('type', 'segnala').order('at', { ascending: false }).limit(300).then(({ data }) => (rows = (data as R[]) ?? []));
	});
	const name = (id: string) => account.learners.find((l) => l.id === id)?.nickname ?? '';
	const when = (s: string) => new Date(s).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
	function copy() {
		const txt = rows.map((r) => `${when(r.at)} · ${r.item}\n  «${r.result?.sel ?? ''}» → ${r.result?.note ?? ''}`).join('\n');
		void navigator.clipboard.writeText(txt);
	}
</script>

<svelte:head><title>Paroloop · Segnalazioni</title></svelte:head>

<h1>Revisione e segnalazioni</h1>
<p class="lead">Per chi controlla i testi: accendi il pulsante «Segnala» su questo telefono, poi usa il portale normalmente. Quando trovi un errore, seleziona la parola o la frase, tocca «Segnala» e scrivi come dovrebbe essere.</p>
<p><button type="button" class="primary" onclick={toggle}>{on ? 'Spegni il pulsante «Segnala»' : 'Accendi il pulsante «Segnala»'}</button></p>

<h2>Segnalazioni della famiglia ({rows.length})</h2>
{#if !account.session}
	<p class="lead">Accedi per vedere le segnalazioni salvate. <a href="/profili">Accedi</a></p>
{:else if rows.length}
	<p><button type="button" class="ghost" onclick={copy}>Copia tutto</button></p>
	<ul class="list">
		{#each rows as r (r.at + r.item)}
			<li><small>{when(r.at)} · {name(r.learner)} · <a href={r.item}>{r.item}</a></small>{#if r.result?.sel}<p class="sel">«{r.result.sel}»</p>{/if}<p>{r.result?.note}</p></li>
		{/each}
	</ul>
{:else}
	<p class="lead">Ancora nessuna segnalazione.</p>
{/if}
{#if local.length && !rows.length}
	<h2>Su questo telefono ({local.length})</h2>
	<ul class="list">{#each local as r (r.at)}<li><small>{r.where}</small>{#if r.sel}<p class="sel">«{r.sel}»</p>{/if}<p>{r.note}</p></li>{/each}</ul>
{/if}

<style>
	h1 { font-size: 1.5rem; }
	.lead { color: #4b5563; }
	.list { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.list li { background: white; border: 2px solid var(--ink); border-radius: 12px; padding: 0.5rem 0.8rem; }
	.list p { margin: 0.2rem 0; }
	.sel { font-weight: 700; }
	small { color: var(--muted); word-break: break-all; }
	.ghost { background: none; border: 2px solid var(--ink); border-radius: 999px; padding: 0.3rem 0.9rem; font: inherit; cursor: pointer; }
</style>
