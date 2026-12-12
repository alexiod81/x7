<script lang="ts">
	import { sounds, SOUND_GROUPS } from '#lib/suoni';
	import { SITE } from '#lib/site';
	const title = 'I suoni dell’inglese spiegati agli italiani: pronuncia britannica, simboli IPA ed esempi';
	const desc = `Tutti i ${sounds.length} suoni dell’inglese britannico, uno per pagina: come si pronunciano partendo dall’italiano, come si scrivono, parole d’esempio con immagini e le coppie che gli italiani confondono (ship/sheep, cat/cut, think/sink).`;
	const groups = Object.entries(SOUND_GROUPS).map(([id, g]) => ({ id, ...g, list: sounds.filter((s) => s.group === id) }));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-en/suoni`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/it-en/suoni`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<h1>I suoni dell’inglese</h1>
<p class="lead">L’inglese si scrive in un modo e si legge in un altro: per questo conviene imparare i <b>suoni</b> prima delle lettere. Qui trovi i {sounds.length} suoni dell’inglese britannico, spiegati partendo dall’italiano, con la pronuncia scritta «all’italiana» che usiamo nei nostri libri.</p>

{#each groups as g (g.id)}
	<h2>{g.label}</h2>
	<ul class="grid" style={`--c:${g.color}`}>
		{#each g.list as s (s.slug)}
			<li>
				<a href={`/it-en/suoni/${s.slug}`}>
					<span class="ipa">/{s.ipa}/</span>
					<span class="ex">{s.ex[0]?.en}</span>
					<span class="ours">«{s.ours}»</span>
				</a>
			</li>
		{/each}
	</ul>
{/each}

<p class="cta">Gli esempi vengono dai libri illustrati con cui bambini e adulti imparano l’inglese partendo dall’italiano. <a href="/it-en">I libri in inglese</a> escono a febbraio 2027.</p>

<style>
	h1 { font-size: 1.6rem; margin: 0.5rem 0; }
	h2 { font-size: 1.1rem; margin: 1.3rem 0 0.5rem; }
	.lead { color: #4b5563; }
	.grid { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 0.5rem; }
	.grid a { display: flex; flex-direction: column; align-items: center; background: white; border-bottom: 5px solid var(--c); border-radius: 14px; padding: 0.5rem; text-decoration: none; color: inherit; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.ipa { font-size: 1.5rem; font-weight: 700; color: var(--c); }
	.ex { font-weight: 700; }
	.ours { color: #92400e; font-size: 0.85rem; font-style: italic; }
	.cta { color: #4b5563; font-size: 0.9rem; margin: 1.5rem 0 2rem; }
</style>
