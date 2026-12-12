<script lang="ts">
	/** Mostra il contenuto solo agli admin (tabella app_admin, controllata da Supabase), con il menu del pannello. */
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { account, isAdmin } from '#lib/account.svelte';
	import { ADMIN_SEZIONI } from './sezioni';
	let { children }: { children: Snippet } = $props();
	let ok = $state<boolean | null>(null);
	$effect(() => {
		if (!account.ready) return;
		if (!account.session) { ok = false; return; }
		void isAdmin().then((v) => (ok = v));
	});
</script>

<nav class="adm">
	<b>Pannello admin</b>
	{#each ADMIN_SEZIONI as s (s.href)}<a href={s.href} aria-current={page.url.pathname === s.href ? 'page' : undefined}>{s.label}</a>{/each}
</nav>
{#if ok === null}
	<p>Controllo l’accesso…</p>
{:else if !ok}
	<p>Questa pagina è solo per gli amministratori. {#if !account.session}<a href="/profili">Accedi</a>{/if}</p>
{:else}
	{@render children()}
{/if}

<style>
	.adm { display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; margin: 0.2rem 0 0.8rem; }
	.adm b { margin-right: 0.4rem; color: var(--muted); font-size: 0.85rem; text-transform: uppercase; }
	.adm a { border: 2px solid var(--ink); border-radius: 999px; padding: 0.15rem 0.7rem; text-decoration: none; color: var(--ink); font-weight: 700; background: white; }
	.adm a[aria-current] { background: var(--ink); color: white; }
</style>
