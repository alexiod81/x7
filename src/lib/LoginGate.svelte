<script lang="ts">
	import type { Snippet } from 'svelte';
	import { account, hasCourse, trackOf, pairOf, type Course, type Track } from '#lib/account.svelte';
	import { subFrom, shopReady } from '#lib/abbonamento';
	import { t } from '#lib/i18n.svelte';
	import { page } from '$app/state';
	import SignUp from './SignUp.svelte';
	/** what: testo libero (vecchie pagine italiane) */
	let { children, what = 'questa parte del portale', paid = false, course }: { children: Snippet; what?: string; paid?: boolean; course?: Course | Track } = $props();
	const c = $derived(pairOf((course ?? trackOf(page.url.pathname)) as Track));
	function remember() {
		localStorage.setItem('x7.next', location.pathname);
	}
</script>

{#if !account.ready}
	<p>{t('gate.loading')}</p>
{:else if !account.session}
	<section class="gate">
		<p class="big">🔐</p>
		<p>{t('gate.login', { what })}</p>
		<SignUp next={page.url.pathname} />
		<p class="small">{t('gate.login_note')}</p>
	</section>
{:else if paid && !hasCourse(c)}
	<section class="gate">
		<p class="big">🔒</p>
		<p>{t('gate.paid', { what, pair: t(c === 'en' ? 'pair.en' : 'pair.ru') })}{#if !shopReady(c)} {t('gate.from', { when: subFrom(c) })}{/if}</p>
		<p><a class="btn" href={`/lista-attesa?scelta=sconto&pair=${trackOf(page.url.pathname) ?? ''}`}>{t('gate.earlybird')}</a> <a href={`/abbonamento#${c}`}>{t('gate.discover')}</a></p>
		<p class="small">{t('gate.free_note')}</p>
	</section>
{:else}
	{@render children()}
{/if}

<style>
	.gate { text-align: center; margin-top: 1.5rem; }
	.big { font-size: 2rem; margin: 0.2rem; }
	.small { color: #6b7280; font-size: 0.85rem; }
</style>
