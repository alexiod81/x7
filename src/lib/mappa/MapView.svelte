<script lang="ts">
	import type { PairId } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { TAPPE, tappaName, N_TAPPE, tappeOf, tappaScore, currentTappa, faroHref, unitTitle, laneOf } from '#lib/mappa.svelte';
	import Isola from './Isola.svelte';
	import LaneSwitch from './LaneSwitch.svelte';
	let { t }: { t: PairId } = $props();
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const list = $derived(tappeOf(t));
	const cur = $derived(currentTappa(t));
	const lane = $derived(laneOf());
	const faro = $derived(faroHref(t));
</script>

<h1>{L('La mappa dell’isola', 'Карта острова', 'The island map')}</h1>
<p class="lead">{L('Prima la tappa 0 con le basi, poi sette tappe, una per libro. Il sentiero è un consiglio: puoi aprire qualunque tappa e qualunque passo, quando vuoi.', 'Сначала этап 0 с основами, потом семь этапов, по одному на книгу. Тропинка — только подсказка: открывай любой этап и любой шаг, когда хочешь.', 'First stop 0 with the basics, then seven stops, one for each book. The path is a suggestion: open any stop and any step whenever you like.')}</p>
<p class="lanerow"><LaneSwitch /> <small>{lane === 'kids' ? L('libro, carte, giochi e attività insieme', 'книга, карточки, игры и занятия вместе', 'book, cards, games and things to do together') : L('tutto il percorso fino all’A1', 'весь курс до A1', 'the whole course up to A1')}</small></p>

<Isola {t} />

<ol class="tappe">
	{#each [...(list.includes(0) ? [0] : []), ...Array.from({ length: N_TAPPE }, (_, i) => i + 1)] as u (u)}
		{@const s = tappaScore(t, u)}
		{#if list.includes(u)}
			<li class:cur={u === cur} class:done={s.total > 0 && s.done === s.total}>
				<a href={`/${t}/mappa/${u}`}>
					<span class="n">{s.total > 0 && s.done === s.total ? '✓' : u}</span>
					<span class="tx"><strong>{tappaName(u)}</strong><small>{u === 0 ? L('prima di partire: le regole che servono subito', 'перед стартом: правила, нужные сразу', 'before you set off: the rules you need straight away') : unitTitle(t, u)}</small></span>
					<span class="sc">{s.done}/{s.total}</span>
				</a>
			</li>
		{:else}
			<li class="soon"><span class="n">{u}</span><span class="tx"><strong>{tappaName(u)}</strong><small>{L('In arrivo', 'Скоро', 'Coming soon')}</small></span></li>
		{/if}
	{/each}
	<li class="faro">
		{#if faro}
			<a href={faro}><span class="n">★</span><span class="tx"><strong>{L('Il faro: test A1', 'Маяк: тест A1', 'The lighthouse: A1 test')}</strong><small>{L('quando vuoi, anche subito', 'когда захочешь, хоть сейчас', 'whenever you like, even now')}</small></span></a>
		{:else}
			<span class="n">★</span><span class="tx"><strong>{L('Il faro: test A1', 'Маяк: тест A1', 'The lighthouse: A1 test')}</strong><small>{L('In arrivo', 'Скоро', 'Coming soon')}</small></span>
		{/if}
	</li>
</ol>

<style>
	h1 { font-size: 1.6rem; margin: 0.4rem 0; }
	.lead { color: #4b5563; }
	.lanerow { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
	.lanerow small { color: var(--muted); }
	.tappe { list-style: none; padding: 0; display: grid; gap: 0.5rem; margin-top: 1rem; }
	.tappe li > a, .tappe li.soon, .tappe li.faro:not(:has(a)) { display: flex; align-items: center; gap: 0.7rem; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.55rem 0.9rem; text-decoration: none; color: inherit; }
	.tappe li.cur > a { background: #ffe2ad; }
	.tappe li.done .n { background: #c9f0d4; }
	.tappe li.soon { opacity: 0.55; border-style: dashed; }
	.tappe li.faro > a, .tappe li.faro:not(:has(a)) { background: #fde3d3; }
	.n { flex: none; width: 2.2rem; height: 2.2rem; border-radius: 50%; border: 3px solid var(--ink); display: grid; place-items: center; font-family: var(--head); font-weight: 800; background: #f2ede4; }
	.cur .n { background: var(--cta); }
	.tx { flex: 1; min-width: 0; }
	.tx small { display: block; color: var(--muted); }
	.sc { font-weight: 800; color: var(--muted); }
</style>
