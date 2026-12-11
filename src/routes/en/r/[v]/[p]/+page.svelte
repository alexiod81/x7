<script lang="ts">
	import { character } from '#lib/content';
	import { BASE } from '#lib/en';
	import { settings, saveSettings } from '#lib/settings.svelte';
	import { account, logEvent } from '#lib/account.svelte';
	import { applySpeed } from '#lib/settings.svelte';
	import audioIndex from '../../../../../../content/en-it/audio.json';
	import Speed from '../../../../../lib/Speed.svelte';
	let { data } = $props();
	const s = $derived(data.spread);
	const v = $derived(data.vol.volume);
	const thumb = (slug: string) => `/img/doppie/en/${v}/${slug}.webp`;
	// audio della doppia pagina (letta tutta in inglese, una voce per personaggio, con la regia)
	const key = $derived(`v${data.vol.volume}/${data.spread.slug}`);
	const src = $derived((audioIndex.en as string[]).includes(key) ? `/audio/en/${key}.mp3` : null);
	let player: HTMLAudioElement | undefined = $state();
	let playing = $state(false);
	let blocked = $state(false);
	// dal QR si arriva qui: proviamo a far partire subito la lettura (il browser può chiedere un tocco)
	$effect(() => {
		void key;
		playing = false;
		blocked = false;
		const p = player;
		if (p) applySpeed(p);
		if (p && src) p.play().catch(() => (blocked = true));
	});
	function toggle() {
		if (!player) return;
		if (playing) player.pause();
		else {
			void player.play();
			if (account.activeId) void logEvent('page_listen', `en:${key}`);
		}
	}
	// registra la pagina vista quando c'è un profilo attivo
	$effect(() => {
		const item = `en:v${v}/${s.slug}`;
		if (account.activeId) void logEvent('page_view', item);
	});
</script>

<svelte:head><title>Paroloop · English {v} · pp. {s.pages.join('–')}</title></svelte:head>

<p class="where"><a href={`${BASE}/r/${v}`}>Inglese · Volume {v} · {data.vol.title}</a> · pagine {s.pages.join('–')}</p>

<a class="spread" href={thumb(s.slug)} target="_blank" rel="noopener">
	<img src={thumb(s.slug)} alt={`Pagine ${s.pages.join('–')} del libro`} width="720" height="360" />
</a>

<section class="refrain">
	<p class="en" lang="en-GB">{s.refrain.en}</p>
	{#if settings.showTr && s.refrain.tr}<p class="tr">{s.refrain.tr}</p>{/if}
	{#if settings.showIt && s.refrain.it}<p class="it">{s.refrain.it}</p>{/if}
</section>

<div class="toggles">
	<label><input type="checkbox" bind:checked={settings.showTr} onchange={saveSettings} /> Pronuncia</label>
	<label><input type="checkbox" bind:checked={settings.showIt} onchange={saveSettings} /> Italiano</label>
	{#if src}
		<Speed onchange={() => player && applySpeed(player)} />
		<audio bind:this={player} {src} preload="none" onplay={() => (playing = true)} onpause={() => (playing = false)} onended={() => (playing = false)}></audio>
		<button type="button" class="play" class:pulse={blocked && !playing} onclick={toggle}>{playing ? '❚❚ Pausa' : '▶ Ascolta la pagina'}</button>
	{:else}
		<button type="button" class="play" disabled title="L’audio in inglese è in preparazione">▶ Audio in arrivo</button>
	{/if}
</div>

<ol class="lines">
	{#each s.lines as l (l.n)}
		{@const c = character(l.speaker)}
		<li style={`--c:${c.color}`}>
			<span class="who">{c.name === l.speaker ? l.speaker_label : c.name}</span>
			<p class="en" lang="en-GB">{l.en}</p>
			{#if settings.showTr && l.tr}<p class="tr">{l.tr}</p>{/if}
			{#if settings.showIt}<p class="it">{l.it}</p>{/if}
		</li>
	{/each}
</ol>

<nav class="more">
	<a href={`${BASE}/carte/${v}`}>🃏 Carte parola</a>
	<a href={`${BASE}/parole`}>🗂️ Tutte le carte</a>
</nav>

<nav class="pager">
	{#if data.prev}<a class="nb" href={`${BASE}/r/${v}/${data.prev}`}><img src={thumb(data.prev)} alt="" loading="lazy" />← Indietro</a>{:else}<span></span>{/if}
	<span></span>
	{#if data.next}<a class="nb" href={`${BASE}/r/${v}/${data.next}`}><img src={thumb(data.next)} alt="" loading="lazy" />Avanti →</a>{:else}<span></span>{/if}
</nav>

<style>
	.where { color: #6b7280; font-size: 0.85rem; margin: 0 0 0.5rem; }
	.spread img { display: block; width: 100%; height: auto; border-radius: 12px; box-shadow: 0 2px 8px rgb(0 0 0 / 0.12); margin-bottom: 0.8rem; }
	.nb { display: inline-flex; flex-direction: column; align-items: center; gap: 0.2rem; }
	.nb img { width: 120px; height: auto; border-radius: 6px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.15); }
	.refrain { background: #fff3c4; border-radius: 18px; padding: 1rem 1.1rem; text-align: center; }
	.refrain .en { font-size: 1.9rem; font-weight: 700; margin: 0; }
	.tr { color: #92400e; font-style: italic; margin: 0.2rem 0 0; }
	.it { color: #4b5563; margin: 0.2rem 0 0; }
	.toggles { display: flex; flex-wrap: wrap; gap: 0.8rem 1.2rem; align-items: center; margin: 0.9rem 0; font-size: 0.95rem; }
	.play {
		margin-left: auto; border: 3px solid var(--ink); border-radius: 999px; padding: 0.55rem 1.1rem;
		background: var(--cta); color: var(--ink); font: inherit; font-weight: 800; font-size: 1rem;
		box-shadow: 0 4px 0 var(--ink);
	}
	.play:disabled { opacity: 0.45; }
	.play:not(:disabled) { cursor: pointer; }
	.pulse { animation: pulse 1.2s ease-in-out infinite; }
	@keyframes pulse { 50% { transform: scale(1.08); } }
	.more { display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: center; margin-top: 1.2rem; }
	.more a { background: white; border-radius: 999px; padding: 0.5rem 0.9rem; text-decoration: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.lines { list-style: none; padding: 0; display: grid; gap: 0.7rem; }
	.lines li { background: white; border-left: 6px solid var(--c); border-radius: 14px; padding: 0.7rem 0.9rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.who { font-size: 0.8rem; font-weight: 700; color: var(--c); text-transform: uppercase; letter-spacing: 0.04em; }
	.lines .en { font-size: 1.3rem; margin: 0.15rem 0 0; }
	.pager { display: flex; justify-content: space-between; margin: 1.4rem 0 2rem; }
</style>
