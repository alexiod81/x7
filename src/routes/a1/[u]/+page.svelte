<script lang="ts">
	import { a1Units, character } from '#lib/content';
	let { data } = $props();
	let flipped = $state<Record<string, boolean>>({});
	const GENDER: Record<string, string> = { m: 'maschile', f: 'femminile', n: 'neutro', pl: 'solo plurale' };
	const KIND: Record<string, string> = {
		object: 'Cose e persone',
		action: 'Azioni',
		quality: 'Come?',
		function_word: 'Parole utili',
		phrase: 'Frasi'
	};
	const groups = $derived(
		Object.keys(KIND)
			.map((k) => ({ kind: k, words: data.words.filter((w) => w.kind === k) }))
			.filter((g) => g.words.length)
	);
</script>

<svelte:head><title>X7 · Parole A1 · unità {data.unit}</title></svelte:head>

<h1>Verso A1: parole in più</h1>
<nav class="vols">
	{#each a1Units as u (u.unit)}
		<a href={`/a1/${u.unit}`} class:active={u.unit === data.unit}>{u.unit}</a>
	{/each}
</nav>
<p class="hint">
	Unità {data.unit} · {data.title} · {data.words.length} parole nuove, oltre a quelle del libro. Tocca una carta per
	girarla.
</p>

{#each groups as g (g.kind)}
	<h2>{KIND[g.kind]}</h2>
	<div class="grid">
		{#each g.words as w (w.concept)}
			{@const c = character(w.presenter)}
			<button
				type="button"
				class="card"
				class:flipped={flipped[w.concept]}
				style={`--c:${c.color}`}
				onclick={() => (flipped[w.concept] = !flipped[w.concept])}
			>
				{#if flipped[w.concept]}
					<span class="it">{w.it}</span>
					{#if w.gender}<span class="meta">{GENDER[w.gender]}</span>{/if}
					{#if w.forms}<span class="forms" lang="ru">{w.forms}</span>{/if}
				{:else}
					<span class="ru" lang="ru">{w.ru}</span>
					<span class="tr">{w.tr}</span>
					<span class="who">{c.name}</span>
				{/if}
			</button>
		{/each}
	</div>
{/each}

<style>
	h1 {
		font-size: 1.5rem;
		margin: 0.5rem 0;
	}
	h2 {
		font-size: 1.1rem;
		margin: 1.2rem 0 0.5rem;
	}
	.vols {
		display: flex;
		gap: 0.4rem;
		flex-wrap: wrap;
	}
	.vols a {
		width: 2.3rem;
		height: 2.3rem;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: white;
		text-decoration: none;
		font-weight: 700;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);
	}
	.vols a.active {
		background: #1f6f8b;
		color: white;
	}
	.hint {
		color: #6b7280;
		font-size: 0.9rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 0.7rem;
	}
	.card {
		min-height: 120px;
		border: none;
		border-top: 5px solid var(--c);
		border-radius: 18px;
		background: white;
		box-shadow: 0 2px 6px rgb(0 0 0 / 0.08);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.3rem;
		padding: 0.8rem;
		font: inherit;
		cursor: pointer;
	}
	.card.flipped {
		background: #e0f2f7;
	}
	.ru {
		font-size: 1.3rem;
		font-weight: 700;
		text-align: center;
	}
	.tr {
		color: #92400e;
		font-style: italic;
		text-align: center;
	}
	.who {
		font-size: 0.75rem;
		color: var(--c);
		font-weight: 700;
	}
	.it {
		font-size: 1.1rem;
		text-align: center;
	}
	.meta {
		font-size: 0.8rem;
		color: #6b7280;
	}
	.forms {
		font-size: 0.85rem;
		text-align: center;
	}
</style>
