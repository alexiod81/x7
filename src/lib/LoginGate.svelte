<script lang="ts">
	import type { Snippet } from 'svelte';
	import { account } from '#lib/account.svelte';
	let { children, what = 'questa parte del portale', paid = false }: { children: Snippet; what?: string; paid?: boolean } = $props();
	function remember() {
		localStorage.setItem('x7.next', location.pathname);
	}
</script>

{#if !account.ready}
	<p>Carico…</p>
{:else if !account.session}
	<section class="gate">
		<p class="big">🔑</p>
		<p>Per usare {what} accedi con la tua email: ricevi un link, niente password.</p>
		<p><a class="btn" href="/profili" onclick={remember}>Accedi</a></p>
		<p class="small">L’ascolto delle pagine del libro resta libero, senza accesso. Le carte parola sono gratuite con l’account.</p>
	</section>
{:else if paid && !account.profile?.subscribed}
	<section class="gate">
		<p class="big">🔒</p>
		<p>Per usare {what} serve l’abbonamento.</p>
		<p><a class="btn" href="/abbonamento">Scopri l’abbonamento</a></p>
		<p class="small">Gratis restano l’ascolto delle pagine del libro e le carte parola.</p>
	</section>
{:else}
	{@render children()}
{/if}

<style>
	.gate { text-align: center; margin-top: 1.5rem; }
	.big { font-size: 2rem; margin: 0.2rem; }
	.btn { display: inline-block; background: #1f6f8b; color: white; padding: 0.65rem 1.4rem; border-radius: 999px; text-decoration: none; }
	.small { color: #6b7280; font-size: 0.85rem; }
</style>
