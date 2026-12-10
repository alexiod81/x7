<script lang="ts">
	import { onMount } from 'svelte';
	import { type Unit, candoKey } from '#lib/percorso';
	import { character } from '#lib/content';
	import { settings, saveSettings } from '#lib/settings.svelte';
	import { logEvent } from '#lib/account.svelte';
	import Exercise from './Exercise.svelte';
	let { u, pair, lang }: { u: Unit; pair: string; lang: string } = $props();
	let checked = $state<boolean[]>([]);
	onMount(() => {
		checked = JSON.parse(localStorage.getItem(candoKey(pair, u.unit)) ?? '[]');
	});
	function tick(i: number) {
		checked[i] = !checked[i];
		localStorage.setItem(candoKey(pair, u.unit), JSON.stringify(checked));
	}
	let score = $state(0);
	let answered = $state(0);
	function answer(kind: 'ex' | 'test', i: number, ok: boolean) {
		void logEvent('a1_answer', `${pair}:u${u.unit}:${kind}${i + 1}`, { ok });
		if (kind === 'test') {
			answered++;
			if (ok) score++;
		}
	}
	const name = (who: string) => character(who).name;
</script>

<section class="cando">
	<h2>Alla fine dell’unità so…</h2>
	<ul>
		{#each u.cando as c, i (i)}
			<li><label><input type="checkbox" checked={!!checked[i]} onchange={() => tick(i)} /> {c}</label></li>
		{/each}
	</ul>
</section>

<section>
	<h2>🐌 Lup spiega: {u.grammar.title}</h2>
	<p>{u.grammar.intro}</p>
	{#if u.grammar.table}
		<div class="tw">
			<table>
				<thead><tr>{#each u.grammar.table.head as h, i (i)}<th>{h}</th>{/each}</tr></thead>
				<tbody>
					{#each u.grammar.table.rows as r, i (i)}
						<tr>{#each r as c, j (j)}<td {...(j > 0 ? { lang } : {})}>{c}</td>{/each}</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	{#each u.grammar.points as p (p.h)}
		<h3>{p.h}</h3>
		<p>{p.text}</p>
		{#each p.ex as x (x.t)}
			<p class="exl"><span {lang}>{x.t}</span>{#if settings.showTr}<i>{x.tr}</i>{/if}<small>{x.it}</small></p>
		{/each}
	{/each}
</section>

<section>
	<h2>💬 Dialoghi</h2>
	<div class="toggles">
		<label><input type="checkbox" bind:checked={settings.showTr} onchange={saveSettings} /> Pronuncia</label>
		<label><input type="checkbox" bind:checked={settings.showIt} onchange={saveSettings} /> Italiano</label>
	</div>
	{#each u.dialogues as d (d.title)}
		<h3>{d.title}</h3>
		<p class="scene">{d.scene}</p>
		<ol class="lines">
			{#each d.lines as l, i (i)}
				<li style={`--c:${character(l.who).color}`}>
					<span class="who">{name(l.who)}</span>
					<p class="t" {lang}>{l.t}</p>
					{#if settings.showTr}<p class="tr">{l.tr}</p>{/if}
					{#if settings.showIt}<p class="it">{l.it}</p>{/if}
				</li>
			{/each}
		</ol>
	{/each}
</section>

<section>
	<h2>✏️ Esercizi</h2>
	<div class="list">
		{#each u.exercises as e, i (i)}<Exercise {e} {lang} onanswer={(ok) => answer('ex', i, ok)} />{/each}
	</div>
</section>

<section>
	<h2>🏁 Mini test</h2>
	<div class="list">
		{#each u.test as e, i (i)}<Exercise {e} {lang} onanswer={(ok) => answer('test', i, ok)} />{/each}
	</div>
	{#if answered === u.test.length}
		<p class="score">Risultato: {score} su {u.test.length}. {score >= Math.ceil(u.test.length * 0.75) ? 'Bravissimo, unità superata! 🎉' : 'Rileggi «Lup spiega» e riprova.'}</p>
	{/if}
</section>

<style>
	section { margin: 1.2rem 0; }
	h2 { font-size: 1.15rem; margin: 0 0 0.5rem; }
	h3 { font-size: 1rem; margin: 1rem 0 0.3rem; }
	.cando { background: #fff3c4; border-radius: 16px; padding: 0.8rem 1rem; }
	.cando ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.3rem; }
	.tw { overflow-x: auto; }
	table { border-collapse: collapse; background: white; border-radius: 12px; overflow: hidden; width: 100%; font-size: 0.95rem; }
	th, td { padding: 0.4rem 0.6rem; border-bottom: 1px solid #f3f4f6; text-align: left; }
	th { color: #6b7280; font-weight: 600; }
	.exl { background: white; border-radius: 12px; padding: 0.5rem 0.8rem; margin: 0.3rem 0; display: flex; flex-direction: column; }
	.exl span { font-weight: 700; font-size: 1.05rem; }
	.exl i, .tr { color: #92400e; font-style: italic; }
	.exl small, .it { color: #4b5563; }
	.scene { color: #6b7280; font-size: 0.9rem; margin: 0 0 0.4rem; }
	.toggles { display: flex; gap: 1rem; font-size: 0.9rem; }
	.lines { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.lines li { background: white; border-left: 6px solid var(--c); border-radius: 12px; padding: 0.5rem 0.8rem; }
	.who { font-size: 0.75rem; font-weight: 700; color: var(--c); text-transform: uppercase; }
	.t { font-size: 1.15rem; margin: 0.1rem 0 0; }
	.tr, .it { margin: 0.1rem 0 0; }
	.list { display: grid; gap: 0.6rem; }
	.score { font-weight: 800; font-size: 1.1rem; margin-top: 0.8rem; }
</style>
