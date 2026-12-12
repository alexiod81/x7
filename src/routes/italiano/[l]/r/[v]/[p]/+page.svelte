<script lang="ts">
	// Pagina del libro nel corso di italiano: il testo italiano in grande, la pronuncia (cirillico o sillabe) e la traduzione.
	import { character } from '#lib/content';
	import { base, speakIt } from '#lib/italiano';
	import { settings, saveSettings } from '#lib/settings.svelte';
	import { account, logEvent } from '#lib/account.svelte';
	import { t } from '#lib/i18n.svelte';
	import Speed from '../../../../../../lib/Speed.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const B = $derived(base(l));
	const s = $derived(data.spread);
	const v = $derived(data.vol.volume);
	// le illustrazioni del libro che la famiglia ha in mano: edizione russa o inglese
	const thumb = (slug: string) => (l === 'ru' ? `/img/doppie/${v}/${slug}.webp` : `/img/doppie/en/${v}/${slug}.webp`);
	let reading = $state<number | null>(null);
	let stop = false;
	async function readAll() {
		if (reading !== null) {
			stop = true;
			speechSynthesis.cancel();
			reading = null;
			return;
		}
		stop = false;
		const all = [...(s.refrain ? [s.refrain] : []), ...s.lines];
		if (account.activeId) void logEvent('page_listen', `it-${l}:v${v}/${s.slug}`);
		for (let i = 0; i < all.length && !stop; i++) {
			reading = i - (s.refrain ? 1 : 0);
			await speakIt(all[i].it);
		}
		reading = null;
	}
	$effect(() => {
		const item = `it-${l}:v${v}/${s.slug}`;
		if (account.activeId) void logEvent('page_view', item);
		return () => {
			stop = true;
			if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
		};
	});
	const HEROES = ['dario', 'kalyna', 'milo', 'fleur', 'tomas', 'romy', 'esmee', 'lup'];
	const who = (sp: string, label: string) => (HEROES.includes(sp) ? character(sp).name : label);
</script>

<svelte:head><title>Paroloop · Italiano {v} · {s.pages.join('–')}</title></svelte:head>

<p class="where"><a href={`${B}/r/${v}`}>{t('lang.it')} · {v} · <span lang="it">{data.vol.title}</span></a> · {t('p.pages')} {s.pages.join('–')}</p>

<a class="spread" href={thumb(s.slug)} target="_blank" rel="noopener">
	<img src={thumb(s.slug)} alt="" width="720" height="360" />
</a>

{#if s.refrain}
	<section class="refrain" class:on={reading === -1}>
		<p class="it" lang="it">{s.refrain.it}</p>
		{#if settings.showTr && s.refrain.tr}<p class="tr">{s.refrain.tr}</p>{/if}
		{#if settings.showIt && s.refrain.nat}<p class="nat">{s.refrain.nat}</p>{/if}
	</section>
{/if}

<div class="toggles">
	<label><input type="checkbox" bind:checked={settings.showTr} onchange={saveSettings} /> {t('u.pron')}</label>
	<label><input type="checkbox" bind:checked={settings.showIt} onchange={saveSettings} /> {t('u.transl')}</label>
	<Speed />
	<button type="button" class="play" onclick={readAll}>{reading !== null ? t('p.stop') : t('p.listen_page')}</button>
</div>
<p class="note">{t('p.voice_note')}</p>

<ol class="lines">
	{#each s.lines as x, i (i)}
		{@const c = character(x.speaker)}
		<li style={`--c:${c.color}`} class:on={reading === i}>
			<span class="who">{who(x.speaker, x.speaker_label)}</span>
			<p class="it" lang="it">{x.it}</p>
			{#if settings.showTr && x.tr}<p class="tr">{x.tr}</p>{/if}
			{#if settings.showIt}<p class="nat">{x.nat}</p>{/if}
		</li>
	{/each}
</ol>

<nav class="more">
	<a href={`${B}/carte/${v}`}>🃏 {t('nav.cards')}</a>
	<a href={`/ponte/${l}`}>🌉 {t('nav.bridge')}</a>
</nav>

<nav class="pager">
	{#if data.prev}<a class="nb" href={`${B}/r/${v}/${data.prev}`}><img src={thumb(data.prev)} alt="" loading="lazy" />{t('p.prev')}</a>{:else}<span></span>{/if}
	{#if data.next}<a class="nb" href={`${B}/r/${v}/${data.next}`}><img src={thumb(data.next)} alt="" loading="lazy" />{t('p.next')}</a>{:else}<span></span>{/if}
</nav>

<style>
	.where { color: #6b7280; font-size: 0.85rem; margin: 0 0 0.5rem; }
	.spread img { display: block; width: 100%; height: auto; border-radius: 12px; box-shadow: 0 2px 8px rgb(0 0 0 / 0.12); margin-bottom: 0.8rem; }
	.nb { display: inline-flex; flex-direction: column; align-items: center; gap: 0.2rem; }
	.nb img { width: 120px; height: auto; border-radius: 6px; box-shadow: 0 1px 3px rgb(0 0 0 / 0.15); }
	.refrain { background: #fff3c4; border-radius: 18px; padding: 1rem 1.1rem; text-align: center; }
	.refrain .it { font-size: 1.9rem; font-weight: 700; margin: 0; }
	.tr { color: #92400e; font-style: italic; margin: 0.2rem 0 0; }
	.nat { color: #4b5563; margin: 0.2rem 0 0; }
	.toggles { display: flex; flex-wrap: wrap; gap: 0.8rem 1.2rem; align-items: center; margin: 0.9rem 0 0.2rem; font-size: 0.95rem; }
	.note { color: #6b7280; font-size: 0.8rem; margin: 0 0 0.8rem; }
	.play { margin-left: auto; border: 3px solid var(--ink); border-radius: 999px; padding: 0.55rem 1.1rem; background: var(--cta); color: var(--ink); font: inherit; font-weight: 800; font-size: 1rem; box-shadow: 0 4px 0 var(--ink); cursor: pointer; }
	.more { display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: center; margin-top: 1.2rem; }
	.more a { background: white; border-radius: 999px; padding: 0.5rem 0.9rem; text-decoration: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.lines { list-style: none; padding: 0; display: grid; gap: 0.7rem; }
	.lines li { background: white; border-left: 6px solid var(--c); border-radius: 14px; padding: 0.7rem 0.9rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.lines li.on, .refrain.on { outline: 3px solid var(--cta); }
	.who { font-size: 0.8rem; font-weight: 700; color: var(--c); text-transform: uppercase; letter-spacing: 0.04em; }
	.lines .it { font-size: 1.3rem; margin: 0.15rem 0 0; }
	.pager { display: flex; justify-content: space-between; margin: 1.4rem 0 2rem; }
</style>
