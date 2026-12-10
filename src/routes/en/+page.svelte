<script lang="ts">
	import { volumesEn, BASE, LAUNCH_EN } from '#lib/en';
</script>

<svelte:head><title>Paroloop · Italiano → Inglese</title></svelte:head>

<p class="where">🇬🇧 Italiano → Inglese · in preparazione, libri e abbonamento da {LAUNCH_EN}</p>
<h1>Il segreto dell’isola · inglese</h1>
<p class="lead">Sette libri illustrati dal livello zero (A0) all’A1, in inglese britannico. Ogni pagina si legge qui con la pronuncia scritta per italiani e la traduzione. L’audio arriverà più avanti.</p>

<ul class="vols">
	{#each volumesEn as v (v.volume)}
		<li>
			<span class="num">{v.volume}</span>
			<div>
				<strong lang="en-GB">{v.title_en}</strong> <small>{v.title_it}</small>
				<div class="links">
					<a href={`${BASE}/r/${v.volume}`}>Leggi</a>
					<a href={`${BASE}/carte/${v.volume}`}>Carte parola</a>
				</div>
			</div>
		</li>
	{/each}
</ul>
<p><a href={`${BASE}/parole`}>Tutte le carte per gruppo</a></p>

<style>
	.where { color: #6b7280; font-size: 0.85rem; margin: 0.4rem 0 0; }
	h1 { font-size: 1.6rem; margin: 0.2rem 0; }
	.lead { color: #4b5563; }
	.vols { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.vols li { display: flex; gap: 0.8rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 0.9rem; }
	.num { font-family: var(--head); font-size: 1.6rem; font-weight: 800; width: 2rem; text-align: center; }
	small { color: #6b7280; }
	.links { display: flex; gap: 0.9rem; margin-top: 0.2rem; }
</style>
