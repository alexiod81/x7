<script lang="ts">
	import { character } from '#lib/content';
	import { settings, saveSettings } from '#lib/settings.svelte';
	import { account, logEvent } from '#lib/account.svelte';
	import audioIndex from '../../../../../../content/ru-it/audio.json';
	import Speed from '../../../../../lib/Speed.svelte';
	import Invito from '../../../../../lib/Invito.svelte';
	import { applySpeed } from '#lib/settings.svelte';
	let { data } = $props();
	const s = $derived(data.spread);
	// audio della doppia pagina (letta tutta in russo, una voce per personaggio)
	const key = $derived(`v${data.vol.volume}/${s.slug}`);
	const src = $derived((audioIndex.ru as string[]).includes(key) ? `/audio/ru/${key}.mp3` : null);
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
			if (account.activeId) void logEvent('page_listen', key);
		}
	}
	// registra la pagina vista quando c'è un profilo attivo
	$effect(() => {
		const item = `v${data.vol.volume}/${s.slug}`;
		if (account.activeId) void logEvent('page_view', item);
	});
</script>

<svelte:head><title>Paroloop · {data.vol.volume} · pp. {s.pages.join('–')}</title></svelte:head>

<p class="where"><a href={`/it-ru/r/${data.vol.volume}`}>Volume {data.vol.volume} · {data.vol.title}</a> · pagine {s.pages.join('–')}</p>

<a class="spread" href={`/img/doppie/${data.vol.volume}/${s.slug}.webp`} target="_blank" rel="noopener">
	<img src={`/img/doppie/${data.vol.volume}/${s.slug}.webp`} alt={`Pagine ${s.pages.join('–')} del libro`} width="720" height="360" />
</a>

<section class="refrain">
	<p class="ru" lang="ru">{s.refrain.ru}</p>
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
		<button type="button" class="play" disabled title="Audio in preparazione">▶ Ascolta la pagina</button>
	{/if}
</div>

<ol class="lines">
	{#each s.lines as l (l.n)}
		{@const c = character(l.speaker)}
		<li style={`--c:${c.color}`}>
			<span class="who">{c.name}</span>
			<p class="ru" lang="ru">{l.ru}</p>
			{#if settings.showTr && l.tr}<p class="tr">{l.tr}</p>{/if}
			{#if settings.showIt}<p class="it">{l.it}</p>{/if}
		</li>
	{/each}
</ol>

<Invito volume={data.vol.volume} />

<nav class="more">
	<a href={`/it-ru/carte/${data.vol.volume}`}>🃏 Carte parola</a>
	<a href="/it-ru/ripasso">🔁 Ripasso</a>
	<a href="/it-ru/giochi">🎲 Giochi</a>
</nav>

<nav class="pager">
	{#if data.prev}<a class="nb" href={`/it-ru/r/${data.vol.volume}/${data.prev}`}><img src={`/img/doppie/${data.vol.volume}/${data.prev}.webp`} alt="" loading="lazy" />← Indietro</a>{:else}<span></span>{/if}
	<span></span>
	{#if data.next}<a class="nb" href={`/it-ru/r/${data.vol.volume}/${data.next}`}><img src={`/img/doppie/${data.vol.volume}/${data.next}.webp`} alt="" loading="lazy" />Avanti →</a>{:else}<span></span>{/if}
</nav>

<style>
	.where {
		color: #6b7280;
		font-size: 0.85rem;
		margin: 0 0 0.5rem;
	}
	.spread img { display: block; width: 100%; height: auto; border-radius: 12px; box-shadow: 0 2px 8px rgb(0 0 0 / 0.12); margin-bottom: 0.8rem; }
	.nb { display: inline-flex; flex-direction: column; align-items: center; gap: 0.2rem; }
	.nb img { width: 120px; height: auto; border-radius: 6px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.15); }
	.refrain {
		background: #fff3c4;
		border-radius: 18px;
		padding: 1rem 1.1rem;
		text-align: center;
	}
	.refrain .ru {
		font-size: 2rem;
		font-weight: 700;
		margin: 0;
	}
	.tr {
		color: #92400e;
		font-style: italic;
		margin: 0.2rem 0 0;
	}
	.it {
		color: #4b5563;
		margin: 0.2rem 0 0;
	}
	.toggles {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem 1.2rem;
		align-items: center;
		margin: 0.9rem 0;
		font-size: 0.95rem;
	}
	.play {
		margin-left: auto;
		border: 3px solid var(--ink);
		border-radius: 999px;
		padding: 0.55rem 1.1rem;
		background: var(--cta);
		color: var(--ink);
		font: inherit;
		font-weight: 800;
		font-size: 1rem;
		box-shadow: 0 4px 0 var(--ink);
		cursor: pointer;
	}
	.pulse {
		animation: pulse 1.2s ease-in-out infinite;
	}
	@keyframes pulse {
		50% {
			transform: scale(1.08);
		}
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		justify-content: center;
		margin-top: 1.2rem;
	}
	.more a {
		background: white;
		border-radius: 999px;
		padding: 0.5rem 0.9rem;
		text-decoration: none;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.08);
	}
	.play:disabled {
		opacity: 0.45;
	}
	.lines {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.7rem;
	}
	.lines li {
		background: white;
		border-left: 6px solid var(--c);
		border-radius: 14px;
		padding: 0.7rem 0.9rem;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.06);
	}
	.who {
		font-size: 0.8rem;
		font-weight: 700;
		color: var(--c);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.lines .ru {
		font-size: 1.35rem;
		margin: 0.15rem 0 0;
	}
	.pager {
		display: flex;
		justify-content: space-between;
		margin: 1.4rem 0 2rem;
	}
</style>
