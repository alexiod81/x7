<script lang="ts">
	import { applySpeed } from '#lib/settings.svelte';
	import Speed from '../../../../lib/Speed.svelte';
	import { GROUPS, letterAudio, mark } from '#lib/alphabet';
	import { wordAudioUrl, character } from '#lib/content';
	import { SITE } from '#lib/site';
	import Pronuncia from '../../../../lib/Pronuncia.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const g = $derived(GROUPS[l.group]);
	let pick = $state(0);
	const pw = $derived(data.ex[Math.min(pick, data.ex.length - 1)]);
	const title = $derived(`Lettera ${l.upper} ${l.lower} dell’alfabeto russo: pronuncia, traslitterazione ed esempi con audio`);
	const desc = $derived(
		`Come si pronuncia la lettera russa ${l.upper} (${l.lower}), «${l.name}»: ${l.sound_it}. In caratteri latini ${l.latin_icao}, IPA [${l.ipa}]. Parole d’esempio con immagini e audio.`
	);
	function play(src: string) {
		const a = new Audio(src);
		applySpeed(a);
		void a.play();
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-ru/alfabeto/${l.slug}`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/it-ru/alfabeto/${l.slug}`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<p class="crumb"><a href="/it-ru/alfabeto">Alfabeto russo</a> › {l.upper}</p>

<article style={`--c:${g.color}`}>
	<h1>La lettera <span lang="ru">{l.upper} {l.lower}</span> dell’alfabeto russo</h1>
<p class="speedrow"><Speed /></p>
	<button class="big" onclick={() => play(letterAudio(l))} aria-label={`Ascolta la lettera ${l.upper}`}>
		<span lang="ru">{l.upper}{l.lower}</span>
		<small>🔊 ascolta</small>
	</button>

	<table>
		<tbody>
			<tr><th>Nome</th><td>«{l.name}»</td></tr>
			<tr><th>Come si pronuncia</th><td>{l.sound_it}</td></tr>
			<tr><th>La scriviamo così</th><td><b>{l.ours}</b> <span class="note">(la pronuncia all’italiana dei nostri libri)</span></td></tr>
			<tr><th>Simbolo fonetico (IPA)</th><td>[{l.ipa}]</td></tr>
			<tr><th>Lettere latine</th><td><b>{l.latin_icao}</b> nei passaporti · <b>{l.latin_sci}</b> nella traslitterazione scientifica</td></tr>
			<tr><th>Gruppo</th><td>{g.label}</td></tr>
		</tbody>
	</table>

	{#if data.ex.length}
		<h2>Parole con la lettera {l.upper}</h2>
		<ul class="ex">
			{#each data.ex as w (w.concept)}
				{@const [a, b, c] = mark(w.ru, l.lower)}
				<li>
					<button onclick={() => { const u = wordAudioUrl(w.concept); if (u) play(u); }} disabled={!wordAudioUrl(w.concept)}>
						{#if w.img}<img src={w.img} alt={w.it} loading="lazy" width="64" height="64" />{/if}
						<span class="ru" lang="ru">{a}<strong>{b}</strong>{c}</span>
						{#if w.tr}<span class="tr">{w.tr}</span>{/if}
						<span class="it">{w.it}</span>
						{#if wordAudioUrl(w.concept)}<span class="voice" style={`color:${character(w.presenter).color}`}>🔊 {character(w.presenter).name}</span>{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}

	{#if pw && l.ipa}
		<h2>Allenati: di’ la parola</h2>
		<p class="note">Il suono si allena dentro una parola: scegli quale dire e guarda il voto della lettera <span lang="ru">{l.upper}</span>.</p>
		<p class="pick">
			{#each data.ex as w, k (w.concept)}<button type="button" class:on={k === pick} onclick={() => (pick = k)} lang="ru">{w.ru}</button>{/each}
		</p>
		<Pronuncia text={pw.ru} pair="ru-it" item={pw.concept} focus={{ letter: l.lower, name: l.upper }} onplay={wordAudioUrl(pw.concept) ? () => play(wordAudioUrl(pw.concept)!) : undefined} />
	{/if}

	<p class="cta">Queste parole vengono dai libri illustrati per bambini con cui si impara il russo partendo dall’italiano. Nel portale trovi tutte le <a href="/it-ru/parole">carte parola</a> con immagine e voce.</p>

	<nav class="pn">
		{#if data.prev}<a href={`/it-ru/alfabeto/${data.prev.slug}`}>← <span lang="ru">{data.prev.upper}</span></a>{:else}<span></span>{/if}
		<a href="/it-ru/alfabeto">Tutte le 33 lettere</a>
		{#if data.next}<a href={`/it-ru/alfabeto/${data.next.slug}`}><span lang="ru">{data.next.upper}</span> →</a>{:else}<span></span>{/if}
	</nav>
</article>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	.pick { display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.pick button { border: 2px solid #e5e7eb; background: white; border-radius: 999px; padding: 0.3rem 0.8rem; font: inherit; cursor: pointer; }
	.pick button.on { border-color: var(--c); font-weight: 700; }
	h1 { font-size: 1.35rem; margin: 0.4rem 0 0.8rem; }
	h2 { font-size: 1.1rem; margin: 1.4rem 0 0.6rem; }
	.big { display: flex; flex-direction: column; align-items: center; margin: 0 auto 1rem; border: none; border-bottom: 8px solid var(--c); background: white; border-radius: 22px; padding: 0.8rem 2.5rem; font-size: 4rem; cursor: pointer; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); }
	.big small { font-size: 0.9rem; color: #6b7280; }
	table { width: 100%; border-collapse: collapse; background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	th, td { text-align: left; padding: 0.55rem 0.7rem; border-bottom: 1px solid #f3f4f6; vertical-align: top; font-size: 0.95rem; }
	th { width: 38%; color: #6b7280; font-weight: 600; }
	.note { color: #6b7280; font-size: 0.8rem; }
	.ex { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 0.6rem; }
	.ex button { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 0.2rem; border: none; background: white; border-radius: 16px; padding: 0.7rem; font: inherit; color: inherit; cursor: pointer; box-shadow: 0 2px 6px rgb(0 0 0 / 0.08); }
	.ex img { width: 64px; height: 64px; object-fit: contain; }
	.ru { font-size: 1.25rem; }
	.ru strong { color: var(--c); }
	.tr { color: #92400e; font-style: italic; font-size: 0.9rem; }
	.it { font-size: 0.9rem; }
	.voice { font-size: 0.75rem; }
	.cta { color: #4b5563; font-size: 0.9rem; margin-top: 1.2rem; }
	.pn { display: flex; justify-content: space-between; margin: 1.2rem 0 2rem; }
	.pn a { background: white; border-radius: 999px; padding: 0.4rem 0.9rem; text-decoration: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
