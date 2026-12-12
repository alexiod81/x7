<script lang="ts">
	import { publishedVolumes as volumes, volumes as allVolumes, PUBLISHED } from '#lib/content';
	import { account, hasCourse } from '#lib/account.svelte';
	import { SITE } from '#lib/site';
	import Flag from '../../lib/Flag.svelte';
	/** Casa del corso di russo: solo cose di russo (alessio 11/12/2026, niente miscugli tra corsi). */
	const upcoming = allVolumes.filter((v) => !PUBLISHED.includes(v.volume));
	const title = 'Imparare il russo partendo dall’italiano: libri, audio, carte e percorso A1 · Paroloop';
	const desc = 'Russo dal livello zero all’A1 per bambini e adulti italiani: libri illustrati con QR e audio di voci native, alfabeto cirillico, carte parola, ripasso, giochi e un percorso A1 in sette unità.';
	const TOOLS = [
		{ href: '/it-ru/parole', t: 'Carte parola', d: 'Immagine, audio e parole collegate.' },
		{ href: '/it-ru/ripasso', t: 'Ripasso', d: '5 minuti al giorno, le carte che servono.' },
		{ href: '/it-ru/giochi', t: 'Giochi', d: 'Ascolta e scegli, abbina le parole.' },
		{ href: '/it-ru/percorso', t: 'Percorso A1', d: 'Lup spiega, dialoghi, esercizi e test.' },
		{ href: '/it-ru/alfabeto', t: 'Alfabeto, leggere e scrivere', d: 'Gratis: le lettere con audio, poi sillabe e parole da leggere e scrivere.' }
	];
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-ru`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/it-ru`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<p class="where"><Flag c="it" /> → <Flag c="ru" /> Corso Italiano → Russo{#if account.session} · {hasCourse('ru') ? '✅ abbonamento attivo' : 'senza abbonamento'}{/if}</p>
<h1>Imparare il russo partendo dall’italiano</h1>
<p class="lead">Dal livello zero (A0) all’A1, con la pronuncia scritta all’italiana sotto ogni parola russa.</p>

<div class="now">
	{#each TOOLS as x (x.href)}
		<a href={x.href}><strong>{x.t}</strong><small>{x.d}</small></a>
	{/each}
</div>

<h2>I libri · Il segreto dell’isola di Paroloop</h2>
<p class="lead">Scegli un volume: ascolta le pagine e gioca con le carte parola.</p>
<ul class="vols">
	{#each volumes as v (v.volume)}
		<li>
			<span class="num">{v.volume}</span>
			<div>
				<strong>{v.title_it ?? `Volume ${v.volume}`}</strong>
				<div class="links">
					<a href={`/it-ru/r/${v.volume}`}>Leggi e ascolta</a>
					<a href={`/it-ru/carte/${v.volume}`}>Carte parola</a>
				</div>
			</div>
		</li>
	{/each}
	{#each upcoming as v (v.volume)}
		<li class="soon">
			<span class="num">{v.volume}</span>
			<div>
				<strong>{v.title_it ?? `Volume ${v.volume}`}</strong>
				<div class="when">In arrivo</div>
			</div>
		</li>
	{/each}
</ul>
{#if account.session && !hasCourse('ru')}
	<p class="lead"><a href="/abbonamento#ru">Abbonamento al corso di russo</a>: apre tutte le carte A0→A1, il percorso, il ripasso e i giochi.</p>
{/if}

<style>
	.where { color: var(--muted); font-weight: 700; margin: 0.4rem 0 0; }
	h1 { font-size: 1.6rem; margin: 0.4rem 0; }
	h2 { font-size: 1.15rem; margin: 1.4rem 0 0.6rem; }
	.lead { color: #4b5563; }
	.now { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.6rem; }
	.now a { background: white; border-radius: 14px; padding: 0.7rem 0.9rem; text-decoration: none; color: var(--ink); box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); display: flex; flex-direction: column; gap: 0.2rem; }
	.now small { color: #6b7280; }
	.vols { list-style: none; padding: 0; display: grid; gap: 0.75rem; }
	.vols li { display: flex; gap: 0.9rem; align-items: center; background: white; border-radius: 16px; padding: 0.9rem 1rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.num { flex: none; width: 2.6rem; height: 2.6rem; border-radius: 50%; background: var(--cta); border: 3px solid var(--ink); display: grid; place-items: center; font-weight: 800; }
	.links { display: flex; gap: 1rem; margin-top: 0.2rem; }
	.soon { opacity: 0.6; }
	.when { color: var(--muted); font-size: 0.85rem; }
</style>
