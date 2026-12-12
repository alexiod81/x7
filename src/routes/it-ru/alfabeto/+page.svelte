<script lang="ts">
	import { applySpeed } from '#lib/settings.svelte';
	const playAt = (u: string) => { const a = new Audio(u); applySpeed(a); void a.play(); };
	import Speed from '../../../lib/Speed.svelte';
	import { letters, GROUPS, letterAudio } from '#lib/alphabet';
	import { SITE } from '#lib/site';
	import GamePanel from '../../../lib/GamePanel.svelte';
	const title = 'Alfabeto russo per italiani: le 33 lettere con pronuncia, audio ed esempi';
	const desc = 'L’alfabeto cirillico russo spiegato a chi parla italiano: ogni lettera con nome, pronuncia, simbolo IPA, lettere latine, parole d’esempio illustrate e audio.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-ru/alfabeto`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/it-ru/alfabeto`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<h1>Alfabeto russo</h1>
<p class="speedrow"><Speed /></p>
<p class="hint">Il russo si scrive in cirillico: 33 lettere. Alcune sono uguali alle nostre, alcune sono «falsi amici» che sembrano lettere latine ma suonano diverse, altre sono nuove. Tocca una lettera per sentirla, vedere come si pronuncia e scoprire parole che la contengono.</p>
<div class="next">
	<GamePanel href="/it-ru/alfabeto/gioco" icon="retino" letter="Ж" title="Acchiappa-lettere" desc="Gioco: compare e si sente una lettera, trovala tra sei e toccala prima che scada il tempo. 20 lettere, 3 vite." go="Gioca" />
	<GamePanel href="/it-ru/alfabeto/leggi" icon="penna" letter="Б" title="Leggere e scrivere" desc="Passo passo: unisci le lettere in sillabe, costruisci le parole, ricalca le lettere col dito." go="Comincia" />
</div>

{#each Object.entries(GROUPS) as [k, g] (k)}
	<h2 style={`color:${g.color}`}>{g.label}</h2>
	<div class="grid">
		{#each letters.filter((l) => l.group === k) as l (l.upper)}
			<a class="letter" style={`--c:${g.color}`} href={`/it-ru/alfabeto/${l.slug}`}>
				<span class="ul" lang="ru">{l.upper}{l.lower}</span>
				<span class="lat">{l.ours}</span>
			</a>
		{/each}
	</div>
{/each}

<h2>Tutte le lettere</h2>
<table>
	<thead><tr><th>Lettera</th><th>Nome</th><th>Pronuncia</th><th>IPA</th><th>Latino</th><th></th></tr></thead>
	<tbody>
		{#each letters as l (l.upper)}
			<tr>
				<td><a href={`/it-ru/alfabeto/${l.slug}`} lang="ru">{l.upper} {l.lower}</a></td>
				<td>{l.name}</td>
				<td>{l.sound_it}</td>
				<td>[{l.ipa}]</td>
				<td>{l.latin_icao}</td>
				<td><button onclick={() => playAt(letterAudio(l))} aria-label={`Ascolta ${l.upper}`}>🔊</button></td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	h2 { font-size: 1.05rem; margin: 1.2rem 0 0.5rem; }
	.hint { color: #4b5563; font-size: 0.95rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(4.6rem, 1fr)); gap: 0.5rem; }
	.letter { display: flex; flex-direction: column; align-items: center; border-bottom: 5px solid var(--c); background: white; border-radius: 14px; padding: 0.5rem 0; text-decoration: none; color: inherit; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.ul { font-size: 1.6rem; }
	.lat { font-size: 0.75rem; color: #6b7280; text-align: center; padding: 0 0.2rem; }
	table { width: 100%; border-collapse: collapse; font-size: 0.85rem; background: white; border-radius: 12px; overflow: hidden; }
	th, td { text-align: left; padding: 0.4rem; border-bottom: 1px solid #f3f4f6; vertical-align: top; }
	td button { border: none; background: none; cursor: pointer; font-size: 1rem; }
	.next { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.8rem; margin: 0.8rem 0 1.2rem; }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
