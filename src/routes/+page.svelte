<script lang="ts">
	import { publishedVolumes as volumes, volumes as allVolumes, PUBLISHED } from '#lib/content';
	/** Date previste (alessio 10/12/2026): collana russa completa entro gennaio 2027, collana inglese febbraio 2027. */
	const RU_COMPLETE = 'gennaio 2027';
	const upcoming = allVolumes.filter((v) => !PUBLISHED.includes(v.volume));
	import { SITE } from '#lib/site';
	const title = 'Imparare le lingue a ogni età partendo dall’italiano: libri illustrati, audio e carte parola';
	const desc = 'Libri illustrati con QR, audio letti da voci native, carte parola, ripasso e giochi per imparare il russo partendo dall’italiano. Inglese: suoni e percorso A1 già online, libri da febbraio 2027. Presto anche spagnolo, tedesco, olandese e francese.';
	const LANGS = [
		{ flag: '🇷🇺', name: 'Italiano → Russo', state: 'Disponibile', on: true },
		{ flag: '🇬🇧', name: 'Italiano → Inglese', state: 'Libri da febbraio 2027', on: false, href: '/en' },
		{ flag: '🇪🇸', name: 'Italiano → Spagnolo', state: 'Prossimamente', on: false },
		{ flag: '🇩🇪', name: 'Italiano → Tedesco', state: 'Prossimamente', on: false },
		{ flag: '🇳🇱', name: 'Italiano → Olandese', state: 'Prossimamente', on: false },
		{ flag: '🇫🇷', name: 'Italiano → Francese', state: 'Prossimamente', on: false }
	];
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<div class="friends" aria-hidden="true">
	{#each ['dario_esulta', 'kalyna_esulta', 'milo_esulta', 'fleur_esulta', 'tomas_esulta', 'romy_esulta', 'esmee_esulta'] as f (f)}
		<img src={`/img/amici/${f}.svg`} alt="" width="64" height="64" />
	{/each}
</div>

<section class="hero">
	<h1>Imparare le lingue a ogni età, partendo dall’italiano</h1>
	<p class="lead">Storie illustrate da leggere insieme, con un QR su ogni pagina: lo inquadri e senti il testo letto da voci native. Poi carte parola con immagini e audio, ripasso di 5 minuti e giochi, dal livello zero (A0) fino all’A1.</p>
</section>

<section class="who">
	<div><span>👧</span><b>Bambini</b><small>storie, voci dei personaggi, giochi</small></div>
	<div><span>👪</span><b>Famiglie</b><small>un profilo per ogni figlio</small></div>
	<div><span>🏫</span><b>Scuole</b><small>da usare in classe</small></div>
	<div><span>🧑</span><b>Adulti</b><small>percorso completo A0→A1</small></div>
</section>

<h2>Le lingue</h2>
<ul class="langs">
	{#each LANGS as l (l.name)}
		<li class:on={l.on}><span class="flag">{l.flag}</span><span class="ln">{#if l.href}<a href={l.href}>{l.name}</a>{:else}{l.name}{/if}</span><span class="st">{l.state}</span></li>
	{/each}
</ul>
<p class="lead">🇬🇧 Già online, gratis: <a href="/en/suoni">i suoni dell’inglese</a> spiegati a chi parla italiano, e il <a href="/en/percorso">percorso A1 di inglese</a> in sette unità.</p>

<h2>Italiano → Russo: i libri</h2>
<p class="lead">Scegli un volume: ascolta le pagine e gioca con le carte parola. Per iniziare da zero c’è l’<a href="/alfabeto">alfabeto russo</a> con pronuncia e audio, gratis per tutti.</p>
<ul class="vols">
	{#each volumes as v (v.volume)}
		<li>
			<span class="num">{v.volume}</span>
			<div>
				<strong>{v.title_it ?? `Volume ${v.volume}`}</strong>
				<div class="links">
					<a href={`/r/${v.volume}`}>Leggi e ascolta</a>
					<a href={`/carte/${v.volume}`}>Carte parola</a>
				</div>
			</div>
		</li>
	{/each}
	{#each upcoming as v (v.volume)}
		<li class="soon">
			<span class="num">{v.volume}</span>
			<div>
				<strong>{v.title_it ?? `Volume ${v.volume}`}</strong>
				<div class="when">In arrivo entro {RU_COMPLETE}</div>
			</div>
		</li>
	{/each}
</ul>

<style>
	.soon { opacity: 0.6; }
	.when { color: var(--muted); font-size: 0.85rem; }
	.friends { display: flex; justify-content: center; gap: 0.2rem; margin-top: 0.4rem; }
	.friends img { width: 13%; max-width: 72px; height: auto; }
	.hero h1 { font-size: 1.6rem; line-height: 1.25; margin: 0.6rem 0; }
	h2 { font-size: 1.15rem; margin: 1.4rem 0 0.6rem; }
	.who { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
	.who div { background: white; border-radius: 14px; padding: 0.6rem; display: flex; flex-direction: column; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.who span { font-size: 1.5rem; }
	.who small { color: #6b7280; }
	.langs { list-style: none; padding: 0; display: grid; gap: 0.4rem; }
	.langs li { display: flex; align-items: center; gap: 0.6rem; background: white; border-radius: 12px; padding: 0.5rem 0.8rem; opacity: 0.75; }
	.langs li.on { opacity: 1; border: 2px solid #3e8e6e; }
	.flag { font-size: 1.4rem; }
	.ln { flex: 1; font-weight: 600; }
	.st { font-size: 0.8rem; color: #6b7280; }
	.on .st { color: #3e8e6e; font-weight: 700; }
	.lead {
		color: #4b5563;
	}
	.vols {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	.vols li {
		display: flex;
		gap: 0.9rem;
		align-items: center;
		background: white;
		border-radius: 16px;
		padding: 0.9rem 1rem;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.08);
	}
	.num {
		flex: none;
		width: 2.6rem;
		height: 2.6rem;
		border-radius: 50%;
		background: #1F6FB2;
		color: white;
		display: grid;
		place-items: center;
		font-weight: 800;
		font-size: 1.2rem;
	}
	.links {
		display: flex;
		gap: 1rem;
		margin-top: 0.3rem;
		font-size: 0.95rem;
	}
</style>
