<script lang="ts">
	import type { PairId } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { TAPPE, tappaName, stepsOf, tappeOf, unitTitle, laneOf, setCurrentTappa, candoOf, hasUnit } from '#lib/mappa.svelte';
	import LaneSwitch from './LaneSwitch.svelte';
	import { onMount } from 'svelte';
	let { t, u }: { t: PairId; u: number } = $props();
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const steps = $derived(stepsOf(t, u, laneOf()));
	const list = $derived(tappeOf(t));
	const prev = $derived(list.filter((x) => x < u).at(-1));
	const next = $derived(list.find((x) => x > u));
	const sugg = $derived(steps.find((s) => s.href && !s.done)?.id);
	onMount(() => setCurrentTappa(t, u));
	const cd = $derived(candoOf(t, u));
	import Svaghi from './Svaghi.svelte';
</script>

<p class="where"><a href={`/${t}/mappa`}>← {L('La mappa', 'Карта', 'The map')}</a></p>
<h1>{L('Tappa', 'Этап', 'Stop')} {u} · {tappaName(u)}</h1>
{#if u === 0}<p class="lead">{L('Prima di partire: le regole che ti servono già dalla tappa 1, spiegate da zero da Lup. Una scheda per passo, pochi minuti ciascuna.', 'Перед стартом: правила, которые нужны уже на этапе 1, Луп объясняет с нуля. Одна карточка — один шаг, по несколько минут.', 'Before you set off: the rules you need from stop 1, explained from scratch by Lup. One card per step, a few minutes each.')}</p>
{:else if unitTitle(t, u)}<p class="lead">{unitTitle(t, u)}</p>{/if}
<p><LaneSwitch /></p>
{#if hasUnit(t, u) && cd.total && laneOf() === 'grown'}
	<a class="cando" href={`/${t}/percorso/${u}#obiettivi`}><strong>{L('So fare', 'Я умею', 'I can')}: {cd.done} {L('di', 'из', 'of')} {cd.total}</strong><small>{L('spunta gli obiettivi quando li sai fare', 'отмечай цели, когда умеешь', 'tick the goals when you can do them')}</small></a>
{/if}

<ol class="steps">
	{#each steps as s, i (s.id)}
		<li class:done={s.done} class:next={s.id === sugg} class:off={!s.href}>
			{#if s.href}
				<a href={s.href}>
					<span class="n">{s.done ? '✓' : i + 1}</span>
					<span class="tx"><strong>{s.label}</strong>{#if s.hint}<small>{s.hint}</small>{/if}</span>
					{#if s.id === sugg}<span class="go">{L('Prossimo', 'Дальше', 'Next')} ▸</span>{/if}
				</a>
			{:else}
				<span class="n">{i + 1}</span>
				<span class="tx"><strong>{s.label}</strong><small>{L('In arrivo', 'Скоро', 'Coming soon')}</small></span>
			{/if}
		</li>
	{/each}
</ol>
<p class="hint">{L('I passi si segnano da soli quando li apri, anche se arrivi dal libro o da Esplora.', 'Шаги отмечаются сами, когда ты их открываешь — даже из книги или раздела «Обзор».', 'Steps tick themselves when you open them, even from the book or from Explore.')}</p>

<Svaghi {t} />

<nav class="pn">
	{#if prev}<a href={`/${t}/mappa/${prev}`}>← {prev} · {tappaName(prev)}</a>{:else}<span></span>{/if}
	{#if next}<a href={`/${t}/mappa/${next}`}>{next} · {tappaName(next)} →</a>{/if}
</nav>

<style>
	.where { margin: 0.4rem 0 0; font-weight: 700; }
	h1 { font-size: 1.6rem; margin: 0.3rem 0; }
	.lead { color: #4b5563; margin: 0.2rem 0; }
	.steps { list-style: none; padding: 0; display: grid; gap: 0.45rem; }
	.steps li > a, .steps li.off { display: flex; align-items: center; gap: 0.7rem; background: white; border: 2px solid var(--ink); border-radius: 14px; padding: 0.5rem 0.8rem; text-decoration: none; color: inherit; min-height: 52px; }
	.steps li.next > a { background: #ffe2ad; border-width: 3px; }
	.steps li.off { opacity: 0.55; border-style: dashed; }
	.n { flex: none; width: 2rem; height: 2rem; border-radius: 50%; border: 2px solid var(--ink); display: grid; place-items: center; font-weight: 800; background: #f2ede4; }
	.done .n { background: #c9f0d4; }
	.next .n { background: var(--cta); }
	.tx { flex: 1; min-width: 0; }
	.tx small { display: block; color: var(--muted); }
	.go { font-weight: 800; background: var(--ink); color: white; border-radius: 999px; padding: 0.15rem 0.7rem; white-space: nowrap; }
	.hint { color: var(--muted); font-size: 0.9rem; }
	.cando { display: block; background: #c9f0d4; border: 2px solid var(--ink); border-radius: 14px; padding: 0.45rem 0.8rem; margin-bottom: 0.6rem; text-decoration: none; color: var(--ink); }
	.cando small { display: block; color: var(--muted); }
	.pn { display: flex; justify-content: space-between; gap: 1rem; margin-top: 1rem; font-weight: 700; }
</style>
