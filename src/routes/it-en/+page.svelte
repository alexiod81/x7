<script lang="ts">
	import { volumesEn, BASE, LAUNCH_EN } from '#lib/en';
	import { SITE } from '#lib/site';
	import Flag from '../../lib/Flag.svelte';
	const title = 'Imparare l’inglese partendo dall’italiano: libri, suoni e percorso A1 · Paroloop';
	const desc = `Inglese britannico dal livello zero all’A1 per bambini e adulti italiani: i suoni dell’inglese con la pronuncia scritta all’italiana, un percorso A1 in sette unità e sette libri illustrati (su Amazon da ${LAUNCH_EN}).`;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-en`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/it-en`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<p class="where"><Flag c="it" /> → <Flag c="en" /> Italiano → Inglese · libri e abbonamento da {LAUNCH_EN}</p>
<h1>Imparare l’inglese partendo dall’italiano</h1>
<p class="lead">Dal livello zero (A0) all’A1, in inglese britannico, con la pronuncia scritta all’italiana: niente simboli fonetici da studiare.</p>

<div class="now">
	<a href={`${BASE}/suoni`}><strong>I suoni dell’inglese</strong><small>Gratis: ogni suono spiegato a chi parla italiano, con esempi.</small></a>
	<a href={`${BASE}/percorso`}><strong>Percorso A1 in 7 unità</strong><small>La grammatica spiegata da Lup, dialoghi, esercizi e test.</small></a>
	<a href={`${BASE}/ripasso`}><strong>Ripasso di 5 minuti</strong><small>Le carte che servono oggi, prima quelle dei libri.</small></a>
	<a href={`${BASE}/giochi`}><strong>Giochi</strong><small>Significato, lettera mancante, frase del libro, scrivi la parola.</small></a>
</div>

<h2>I sette libri · <span lang="en-GB">The Secret of Paroloop Island</span></h2>
<p class="lead">Ogni pagina si legge qui con la pronuncia e la traduzione; i volumi 1–2 hanno già l’audio. Su Amazon da {LAUNCH_EN}.</p>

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
	.now { display: grid; gap: 0.6rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin: 1rem 0; }
	.now a { display: block; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.8rem 1rem; text-decoration: none; color: inherit; }
	.now small { display: block; color: #6b7280; }
	h2 { font-size: 1.2rem; margin: 1.2rem 0 0.2rem; }
	.vols { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.vols li { display: flex; gap: 0.8rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 0.9rem; }
	.num { font-family: var(--head); font-size: 1.6rem; font-weight: 800; width: 2rem; text-align: center; }
	small { color: #6b7280; }
	.links { display: flex; gap: 0.9rem; margin-top: 0.2rem; }
</style>
