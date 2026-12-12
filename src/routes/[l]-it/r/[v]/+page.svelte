<script lang="ts">
	import { base } from '#lib/italiano';
	import { t } from '#lib/i18n.svelte';
	let { data } = $props();
	const B = $derived(base(data.l));
	const v = $derived(data.vol.volume);
	const thumb = (slug: string) => (data.l === 'ru' ? `/img/doppie/${v}/${slug}.webp` : `/img/doppie/en/${v}/${slug}.webp`);
	import GamePanel from '../../../../lib/GamePanel.svelte';
</script>

<svelte:head><title>Paroloop · Italiano · {v}</title></svelte:head>

<p class="where"><a href={B}>{t('lang.it')}</a> · {t('nav.books')}</p>
<h1><span class="num">{v}</span> <span lang="it">{data.vol.title_it}</span></h1>
{#if data.vol.title_nat}<p class="nat">{data.vol.title_nat}</p>{/if}
<ul class="spreads">
	{#each data.vol.spreads as s (s.slug)}
		<li>
			<a href={`${B}/r/${v}/${s.slug}`}>
				<img src={thumb(s.slug)} alt="" loading="lazy" width="240" height="120" />
				<span>{t('p.pages')} {s.pages.join('–')}</span>
				{#if s.refrain}<small lang="it">{s.refrain.it}</small>{/if}
			</a>
		</li>
	{/each}
</ul>
<div class="panels"><GamePanel href={`${B}/carte/${v}`} explore="carte" title={t('nav.cards')} desc={t('gp.cards')} go={t('gp.open')} /></div>

<style>
	.panels { margin: 0.8rem 0; max-width: 560px; }
	.where { color: #6b7280; font-size: 0.85rem; margin: 0.3rem 0; }
	h1 { font-size: 1.5rem; margin: 0.2rem 0; display: flex; gap: 0.6rem; align-items: center; }
	.num { font-family: var(--head); background: var(--cta); border: 3px solid var(--ink); border-radius: 50%; width: 2.4rem; height: 2.4rem; display: grid; place-items: center; }
	.nat { color: #4b5563; margin: 0 0 0.8rem; }
	.spreads { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.7rem; }
	.spreads a { display: flex; flex-direction: column; gap: 0.2rem; background: white; border-radius: 14px; padding: 0.5rem; text-decoration: none; color: inherit; box-shadow: 0 1px 4px rgb(0 0 0 / 0.08); }
	.spreads img { width: 100%; height: auto; border-radius: 8px; }
	small { color: #6b7280; }
</style>
