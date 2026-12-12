<script lang="ts">
	/** Pulsante «Segnala» per la revisione di Olga (alessio 12/12/2026): si accende su un dispositivo da /segnalazioni.
	 *  Salva la pagina, il testo selezionato e la nota come evento «segnala» del profilo attivo (tabella event, nessuna migrazione). */
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { account, logEvent } from '#lib/account.svelte';
	const KEY = 'paroloop.revisione';
	let on = $state(false);
	let open = $state(false);
	let sel = $state('');
	let note = $state('');
	let sent = $state(false);
	onMount(() => {
		on = localStorage.getItem(KEY) === '1';
		const f = () => (on = localStorage.getItem(KEY) === '1');
		addEventListener('paroloop-revisione', f);
		return () => removeEventListener('paroloop-revisione', f);
	});
	function start() {
		sel = (getSelection()?.toString() ?? '').trim().slice(0, 300);
		note = '';
		sent = false;
		open = true;
	}
	async function send() {
		const where = page.url.pathname + location.hash;
		const item = { where, sel, note: note.trim(), at: new Date().toISOString() };
		if (account.activeId) await logEvent('segnala', where, item);
		const local = JSON.parse(localStorage.getItem('paroloop.segnalazioni') ?? '[]');
		local.push(item);
		localStorage.setItem('paroloop.segnalazioni', JSON.stringify(local));
		sent = true;
		setTimeout(() => (open = false), 900);
	}
</script>

{#if on}
	<button type="button" class="fab" onpointerdown={(e) => e.preventDefault()} onclick={start}>Segnala</button>
	{#if open}
		<div class="panel" role="dialog" aria-label="Segnala un errore">
			<p class="where">{page.url.pathname}</p>
			{#if sel}<p class="sel">«{sel}»</p>{:else}<p class="hint">Suggerimento: seleziona prima la parola o la frase sbagliata.</p>{/if}
			<label for="segnala-nota">Cosa non va? Come dovrebbe essere?</label>
			<textarea id="segnala-nota" rows="3" bind:value={note}></textarea>
			<div class="row">
				<button type="button" onclick={() => (open = false)}>Chiudi</button>
				<button type="button" class="primary" disabled={!note.trim() && !sel} onclick={send}>{sent ? 'Grazie!' : 'Invia'}</button>
			</div>
			{#if !account.activeId}<p class="hint">Senza profilo attivo la segnalazione resta solo su questo telefono.</p>{/if}
		</div>
	{/if}
{/if}

<style>
	.fab { position: fixed; right: 12px; bottom: calc(80px + env(safe-area-inset-bottom, 0px)); z-index: 30; background: #c2510f; color: white; border: 3px solid var(--ink); border-radius: 999px; padding: 0.45rem 1rem; font: inherit; font-weight: 800; box-shadow: 0 3px 0 var(--ink); cursor: pointer; }
	@media (min-width: 721px) { .fab { bottom: 20px; } }
	.panel { position: fixed; left: 12px; right: 12px; bottom: calc(130px + env(safe-area-inset-bottom, 0px)); z-index: 31; max-width: 460px; margin: 0 auto; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.8rem; box-shadow: 0 4px 0 var(--ink); }
	.where { font-size: 0.8rem; color: var(--muted); margin: 0; word-break: break-all; }
	.sel { font-weight: 700; margin: 0.3rem 0; }
	.hint { color: var(--muted); font-size: 0.85rem; }
	label { display: block; font-weight: 700; margin-top: 0.3rem; }
	textarea { width: 100%; font: inherit; font-size: 16px; border: 2px solid var(--ink); border-radius: 10px; padding: 0.4rem; }
	.row { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.5rem; }
	.row button:not(.primary) { background: none; border: 2px solid var(--ink); border-radius: 999px; padding: 0.4rem 1rem; font: inherit; cursor: pointer; }
</style>
