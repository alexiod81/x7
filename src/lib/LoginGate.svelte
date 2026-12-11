<script lang="ts">
	import type { Snippet } from 'svelte';
	import { account, hasCourse, courseOf, COURSES, type Course } from '#lib/account.svelte';
	import { subFrom, shopReady } from '#lib/abbonamento';
	import { page } from '$app/state';
	let { children, what = 'questa parte del portale', paid = false, course }: { children: Snippet; what?: string; paid?: boolean; course?: Course } = $props();
	const c = $derived(course ?? courseOf(page.url.pathname));
	const cname = $derived(COURSES.find((x) => x.id === c)!.name.toLowerCase());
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
{:else if paid && !hasCourse(c)}
	<section class="gate">
		<p class="big">🔒</p>
		<p>Per usare {what} serve l’abbonamento al corso di {cname}.{#if !shopReady(c)} L’abbonamento online sarà disponibile da {subFrom(c)}.{/if}</p>
		<p><a class="btn" href={`/abbonamento#${c}`}>Scopri l’abbonamento</a></p>
		<p class="small">Gratis restano l’ascolto delle pagine del libro e le carte parola.</p>
	</section>
{:else}
	{@render children()}
{/if}

<style>
	.gate { text-align: center; margin-top: 1.5rem; }
	.big { font-size: 2rem; margin: 0.2rem; }
	.small { color: #6b7280; font-size: 0.85rem; }
</style>
