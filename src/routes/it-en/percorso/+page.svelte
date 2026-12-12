<script lang="ts">
	import idx from '../../../../content/en-it/percorso_public.json';
	import { volumesEn } from '#lib/en';
	import type { UnitIndex } from '#lib/percorso';
	const units = idx as UnitIndex[];
	import { SITE } from '#lib/site';
	import { LAUNCH_EN } from '#lib/en';
	const desc = 'Corso di inglese livello A1 per italiani in sette unità: verbo to be, have got, there is, can, some/any, presente, passato, going to, inviti. Regole spiegate semplici, dialoghi ed esercizi.';
	const title = (b: number) => volumesEn.find((v) => v.volume === b)?.title_en;
</script>

<svelte:head>
	<title>Percorso A1 di inglese per italiani in 7 unità · Paroloop</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-en/percorso`} />
</svelte:head>

<h1>Percorso A1 · inglese</h1>
<p class="lead">Sette unità, una per libro: la regola spiegata da Lup, dialoghi di tutti i giorni, esercizi e un mini test. Alla fine del percorso, insieme ai libri e alle carte, si arriva al livello A1. Le unità complete sono comprese nell’abbonamento, da {LAUNCH_EN}.</p>

<ol class="units">
	{#each units as u (u.unit)}
		<li>
			<a href={`/it-en/percorso/${u.unit}`}>
				<span class="num">{u.unit}</span>
				<div>
					<strong>{u.title}</strong>
					<small>Libro {u.book} · <span lang="en-GB">{title(u.book)}</span> · {u.grammar}</small>
				</div>
			</a>
		</li>
	{/each}
	{#each [1, 2, 3, 4, 5, 6, 7].filter((n) => !units.some((u) => u.unit === n)) as n (n)}
		<li class="soon"><span class="num">{n}</span><div><strong>In preparazione</strong><small>Libro {n} · <span lang="en-GB">{title(n)}</span></small></div></li>
	{/each}
</ol>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.lead { color: #4b5563; }
	.units { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.units a, .soon { display: flex; gap: 0.8rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 0.9rem; text-decoration: none; color: inherit; }
	.soon { opacity: 0.5; border-style: dashed; }
	.num { font-family: var(--head); font-size: 1.6rem; font-weight: 800; width: 2rem; text-align: center; }
	small { display: block; color: #6b7280; }
</style>
