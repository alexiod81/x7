<script lang="ts">
	import { account, hasCourse } from '#lib/account.svelte';
	import { loadPercorso, type Unit } from '#lib/percorso';
	import LoginGate from '../../../../lib/LoginGate.svelte';
	import UnitView from '../../../../lib/percorso/UnitView.svelte';
	import { pr } from '#lib/pron';
	let { data } = $props();
	let unit = $state<Unit | null>(null);
	let failed = $state(false);
	$effect(() => {
		const token = account.session?.access_token;
		const n = data.idx.unit; // letto qui (non nel .then) così il passaggio a un'altra unità ricarica la pagina
		if (!hasCourse('ru') || !token) return;
		void loadPercorso('ru-it', token).then((list) => {
			unit = list?.find((x) => x.unit === n) ?? null;
			failed = !unit;
		});
	});
</script>

<svelte:head><title>Paroloop · Russo · Unità {data.idx.unit}</title></svelte:head>

<p class="crumb"><a href="/it-ru/percorso">Percorso A1</a> › Unità {data.idx.unit}</p>
<h1>Unità {data.idx.unit} · {pr(data.idx.title)}</h1>
<p class="sub">Tema: {data.idx.theme} · Libro {data.idx.book} · <a href={`/it-ru/r/${data.idx.book}`}>leggi il libro</a> · <a href={`/it-ru/carte/${data.idx.book}`}>carte</a></p>

<LoginGate what="il percorso A1" paid>
	{#if unit}
		{#key unit.unit}<UnitView u={unit} pair="ru-it" lang="ru" />{/key}
	{:else if failed}
		<p>Non riesco a caricare l’unità. Riprova tra poco.</p>
	{:else}
		<p>Carico l’unità…</p>
	{/if}
</LoginGate>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0; }
	.sub { color: #6b7280; font-size: 0.9rem; }
</style>
