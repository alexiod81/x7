<script lang="ts">
	import { SITE } from '#lib/site';
	import { account, hasCourse, COURSES } from '#lib/account.svelte';
	const title = 'Imparare le lingue a ogni età partendo dall’italiano: libri illustrati, audio e carte parola';
	const desc = 'Libri illustrati con QR, audio letti da voci native, carte parola, ripasso e giochi per imparare il russo partendo dall’italiano. Inglese: suoni e percorso A1 già online, libri da febbraio 2027. Presto anche spagnolo, tedesco, olandese e francese.';
	const LANGS = [
		{ flag: '🇷🇺', name: 'Italiano → Russo', state: 'Disponibile', on: true, href: '/russo' },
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

<h2>Scegli il corso</h2>
<div class="courses">
	{#each COURSES as c (c.id)}
		<a href={c.home} class="course">
			<span class="flag">{c.flag}</span>
			<strong>Corso di {c.name}</strong>
			<small>{c.id === 'ru' ? 'Libri 1–2 con audio, alfabeto, carte, percorso A1' : 'Suoni, percorso A1, carte · libri da febbraio 2027'}</small>
			{#if account.session && hasCourse(c.id)}<span class="sub">✅ il tuo abbonamento</span>{/if}
		</a>
	{/each}
</div>
<p class="lead">Ogni corso è separato: dentro un corso vedi solo le cose di quella lingua. Chi ha più abbonamenti passa da un corso all’altro con il selettore in alto.</p>

<style>
	.courses { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.8rem; }
	.course { display: flex; flex-direction: column; gap: 0.2rem; background: white; border: 3px solid var(--ink); border-radius: 18px; padding: 0.9rem 1rem; text-decoration: none; color: var(--ink); box-shadow: 0 4px 0 var(--ink); }
	.course .flag { font-size: 2rem; }
	.course strong { font-size: 1.2rem; }
	.course small { color: #6b7280; }
	.course .sub { color: #3e8e6e; font-weight: 800; font-size: 0.9rem; }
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
</style>
