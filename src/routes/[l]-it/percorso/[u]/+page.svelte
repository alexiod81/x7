<script lang="ts">
	import { account, hasCourse } from '#lib/account.svelte';
	import { loadPercorso, type Unit } from '#lib/percorso';
	import { pairId } from '#lib/italiano';
	import { t, tr3 } from '#lib/i18n.svelte';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import UnitView from '../../../../lib/percorso/UnitView.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	let unit = $state<Unit | null>(null);
	let failed = $state(false);
	$effect(() => {
		const token = account.session?.access_token;
		const n = data.idx.unit; // letto qui (non nel .then) così il passaggio a un'altra unità ricarica la pagina
		if (!hasCourse(l) || !token) return;
		void loadPercorso(pairId(l), token).then((list) => {
			unit = list?.find((x) => x.unit === n) ?? null;
			failed = !unit;
		});
	});
	const x = (ru: string, en: string) => tr3({ it: '', ru, en }, l);
</script>

<svelte:head><title>Paroloop · {t('lang.it')} · {t('u.unit')} {data.idx.unit}</title></svelte:head>

<p class="crumb"><a href={`/${l}-it/percorso`}>{t('nav.path')}</a> › {t('u.unit')} {data.idx.unit}</p>
<h1>{t('u.unit')} {data.idx.unit} · {data.idx.title}</h1>
<p class="sub">{x('Тема', 'Theme')}: {data.idx.theme} · {x('Книга', 'Book')} {data.idx.book} · <a href={`/${l}-it/r/${data.idx.book}`}>{x('читать книгу', 'read the book')}</a> · <a href={`/${l}-it/carte/${data.idx.book}`}>{t('nav.cards')}</a></p>

<LoginGate what={t('what.unit')} paid>
	{#if unit}
		{#key unit.unit}<UnitView u={unit} pair={pairId(l)} lang="it" />{/key}
	{:else if failed}
		<p>{x('Не получается загрузить урок. Попробуйте чуть позже.', 'I can’t load the unit. Please try again shortly.')}</p>
	{:else}
		<p>{t('gate.loading')}</p>
	{/if}
</LoginGate>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0; }
	.sub { color: #6b7280; font-size: 0.9rem; }
</style>
