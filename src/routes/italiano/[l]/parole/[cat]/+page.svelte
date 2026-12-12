<script lang="ts">
	import { words, base, type L } from '#lib/italiano';
	import { t } from '#lib/i18n.svelte';
	import WordCardIt from '../../../../../lib/WordCardIt.svelte';
	import LoginGate from '../../../../../lib/LoginGate.svelte';
	import Speed from '../../../../../lib/Speed.svelte';
	let { data } = $props();
	const l = $derived(data.l as L);
	const ws = $derived(words(l).filter((w) => w.cat === data.cat.id).sort((a, b) => a.volume - b.volume));
</script>

<svelte:head><title>Paroloop · Italiano · {data.cat.name}</title></svelte:head>

<p class="crumb"><a href={`${base(l)}/parole`}>{t('nav.cards')}</a> › {data.cat.emoji} {data.cat.name}</p>
<h1>{data.cat.emoji} {data.cat.name}</h1>
<LoginGate what={t('what.cards')}>
	<p><Speed /></p>
	<div class="grid">{#each ws as w (w.concept)}<WordCardIt {w} {l} />{/each}</div>
</LoginGate>

<style>
	.crumb { margin: 0.3rem 0; font-size: 0.9rem; }
	h1 { font-size: 1.4rem; margin: 0.3rem 0 0.6rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.7rem; }
</style>
