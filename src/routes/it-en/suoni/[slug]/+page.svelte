<script lang="ts">
	import { SOUND_GROUPS, sounds } from '#lib/suoni';
	import { SITE } from '#lib/site';
	import Pronuncia from '../../../../lib/Pronuncia.svelte';
	let { data } = $props();
	const s = $derived(data.s);
	const g = $derived(SOUND_GROUPS[s.group]);
	let pick = $state(0);
	const pw = $derived(s.ex[Math.min(pick, s.ex.length - 1)]);
	const words = $derived(s.ex.map((e) => e.en).join(', '));
	const title = $derived(`Il suono /${s.ipa}/ dell’inglese: come si pronuncia (${words})`);
	const desc = $derived(
		`Come si pronuncia il suono inglese /${s.ipa}/: ${s.how}. Si scrive ${s.spell}. Esempi: ${words}.${s.pairs.length ? ` Attenzione a: ${s.pairs.map((p) => p.join('/')).join(', ')}.` : ''}`
	);
	const pairSlug = (w: string) => sounds.find((x) => x.slug !== s.slug && x.pairs.some((p) => p[0] === w))?.slug;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/it-en/suoni/${s.slug}`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={`${SITE}/it-en/suoni/${s.slug}`} />
	<meta property="og:locale" content="it_IT" />
</svelte:head>

<p class="crumb"><a href="/it-en/suoni">I suoni dell’inglese</a> › /{s.ipa}/</p>

<article style={`--c:${g.color}`}>
	<h1>Il suono <span class="ipa">/{s.ipa}/</span> dell’inglese</h1>
	<div class="big">
		<span class="ipa">/{s.ipa}/</span>
		<small>🔊 audio in arrivo</small>
	</div>

	<table>
		<tbody>
			<tr><th>Come si pronuncia</th><td>{s.how}</td></tr>
			<tr><th>Lo scriviamo così</th><td><b>{s.ours}</b> <span class="note">(la pronuncia all’italiana dei nostri libri)</span></td></tr>
			<tr><th>Come si scrive in inglese</th><td>{s.spell}</td></tr>
			<tr><th>Simbolo fonetico (IPA)</th><td>/{s.ipa}/</td></tr>
			<tr><th>Gruppo</th><td>{g.label}</td></tr>
		</tbody>
	</table>

	<h2>Parole con il suono /{s.ipa}/</h2>
	<ul class="ex">
		{#each s.ex as e (e.en)}
			<li>
				{#if e.img}<img src={e.img} alt={e.it} loading="lazy" width="64" height="64" />{:else}<span class="letter">{e.en.charAt(0).toUpperCase()}</span>{/if}
				<span class="en" lang="en-GB">{e.en}</span>
				<span class="tr">{e.tr}</span>
				<span class="it">{e.it}</span>
			</li>
		{/each}
	</ul>

	{#if pw}
		<h2>Allenati: di’ la parola</h2>
		<p class="note">Il suono si allena dentro una parola: scegli quale dire e guarda il voto del suono /{s.ipa}/.</p>
		<p class="pick">
			{#each s.ex as e, k (e.en)}<button type="button" class:on={k === pick} onclick={() => (pick = k)} lang="en-GB">{e.en}</button>{/each}
		</p>
		<Pronuncia text={pw.en} pair="en-it" focus={{ ipa: s.ipa, name: `/${s.ipa}/` }} />
	{/if}

	{#if s.pairs.length}
		<h2>Non confonderlo: coppie di parole</h2>
		<p class="note">Cambia un solo suono e cambia il significato. Gli italiani spesso le dicono uguali.</p>
		<ul class="pairs">
			{#each s.pairs as p (p.join())}
				<li><b lang="en-GB">{p[0]}</b> ≠ {#if pairSlug(p[1])}<a href={`/it-en/suoni/${pairSlug(p[1])}`} lang="en-GB">{p[1]}</a>{:else}<span lang="en-GB">{p[1]}</span>{/if}</li>
			{/each}
		</ul>
	{/if}

	<p class="cta">Questi esempi vengono dai libri illustrati per imparare l’inglese partendo dall’italiano, per bambini e adulti. <a href="/it-en">I libri in inglese</a> escono a febbraio 2027; intanto puoi provare <a href="/it-ru/alfabeto">l’alfabeto russo</a>.</p>

	<nav class="pn">
		{#if data.prev}<a href={`/it-en/suoni/${data.prev.slug}`}>← /{data.prev.ipa}/</a>{:else}<span></span>{/if}
		<a href="/it-en/suoni">Tutti i suoni</a>
		{#if data.next}<a href={`/it-en/suoni/${data.next.slug}`}>/{data.next.ipa}/ →</a>{:else}<span></span>{/if}
	</nav>
</article>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	.pick { display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.pick button { border: 2px solid #e5e7eb; background: white; border-radius: 999px; padding: 0.3rem 0.8rem; font: inherit; cursor: pointer; }
	.pick button.on { border-color: var(--c); font-weight: 700; }
	h1 { font-size: 1.35rem; margin: 0.4rem 0 0.8rem; }
	h2 { font-size: 1.1rem; margin: 1.4rem 0 0.6rem; }
	.big { display: flex; flex-direction: column; align-items: center; width: fit-content; margin: 0 auto 1rem; border-bottom: 8px solid var(--c); background: white; border-radius: 22px; padding: 0.6rem 2.5rem; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); }
	.big .ipa { font-size: 3.5rem; }
	.big small { font-size: 0.85rem; color: #6b7280; }
	table { width: 100%; border-collapse: collapse; background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	th, td { text-align: left; padding: 0.55rem 0.7rem; border-bottom: 1px solid #f3f4f6; vertical-align: top; font-size: 0.95rem; }
	th { width: 38%; color: #6b7280; font-weight: 600; }
	.note { color: #6b7280; font-size: 0.85rem; }
	.ex { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 0.6rem; }
	.ex li { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; background: white; border-radius: 16px; padding: 0.7rem; box-shadow: 0 2px 6px rgb(0 0 0 / 0.08); }
	.ex img { width: 64px; height: 64px; object-fit: contain; }
	.letter { width: 56px; height: 56px; border-radius: 50%; background: var(--c); color: white; display: grid; place-items: center; font-size: 1.8rem; font-weight: 700; margin: 4px; }
	.en { font-size: 1.2rem; font-weight: 700; }
	.tr { color: #92400e; font-style: italic; font-size: 0.9rem; }
	.it { font-size: 0.9rem; }
	.pairs { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.pairs li { background: white; border-radius: 999px; padding: 0.4rem 0.9rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.cta { color: #4b5563; font-size: 0.9rem; margin-top: 1.2rem; }
	.pn { display: flex; justify-content: space-between; margin: 1.2rem 0 2rem; }
	.pn a { background: white; border-radius: 999px; padding: 0.4rem 0.9rem; text-decoration: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
</style>
