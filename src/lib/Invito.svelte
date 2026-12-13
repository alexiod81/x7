<script lang="ts">
	// Invito per chi arriva dal QR senza essere registrato (KDP non dà le email dei lettori).
	// Account gratuito riaperto (alessio 13/12/2026): carte del volume, ripasso e progressi con un account gratis.
	import { onMount } from 'svelte';
	import { account } from '#lib/account.svelte';
	let { volume }: { volume: number } = $props();
	const KEY = 'x7.invito.chiuso';
	let closed = $state(true);
	onMount(() => (closed = localStorage.getItem(KEY) === '1'));
	function close() {
		closed = true;
		localStorage.setItem(KEY, '1');
	}
</script>

{#if account.ready && !account.session && !closed}
	<aside class="invito">
		<img src="/img/amici/lup.svg" alt="" width="54" height="39" />
		<div>
			<p class="t">Ti piace leggere con Lup?</p>
			<p>Con un <strong>account gratuito</strong> hai le carte parola del volume {volume} con i disegni, il ripasso del giorno e i progressi di ogni bambino. Basta l’email, niente password.</p>
			<p class="row"><a class="btn" href="/profili" onclick={() => localStorage.setItem('x7.next', location.pathname)}>Crea l’account gratis</a> <button type="button" onclick={close}>Più tardi</button></p>
		</div>
	</aside>
{/if}

<style>
	.invito { display: flex; gap: 0.7rem; align-items: flex-start; background: #fff3c4; border: 3px solid var(--ink, #1f2937); border-radius: 18px; padding: 0.7rem 0.9rem; margin: 1rem 0; }
	.invito img { flex: 0 0 auto; margin-top: 0.2rem; }
	.invito p { margin: 0 0 0.4rem; font-size: 0.95rem; }
	.t { font-family: var(--head, inherit); font-weight: 800; font-size: 1.1rem !important; }
	.row { display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap; margin: 0.3rem 0 0 !important; }
	.btn { background: var(--cta, #f59e0b); border: 2px solid var(--ink, #1f2937); border-radius: 12px; padding: 0.4rem 0.8rem; font-weight: 800; color: var(--ink, #1f2937); text-decoration: none; }
	button { background: none; border: none; text-decoration: underline; color: #6b7280; font: inherit; cursor: pointer; }
</style>
