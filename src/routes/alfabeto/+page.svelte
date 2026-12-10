<script lang="ts">
	import LoginGate from '../../lib/LoginGate.svelte';
	import alphabet from '../../../content/ru-it/alphabet.json';
	import { playWord, wordAudioUrl } from '#lib/content';
	import { logEvent } from '#lib/account.svelte';

	type Letter = (typeof alphabet)[number];
	const GROUPS: Record<string, { label: string; color: string }> = {
		same: { label: 'Uguali all’italiano', color: '#3e8e6e' },
		false_friend: { label: 'Falsi amici: sembrano lettere nostre, ma suonano diverse', color: '#e07b24' },
		new: { label: 'Lettere nuove', color: '#1f6f8b' },
		sign: { label: 'Segni senza suono', color: '#7a5c9e' }
	};
	let open = $state<Letter | null>(null);
	let filter = $state<string>('all');
	const shown = $derived(filter === 'all' ? alphabet : alphabet.filter((l) => l.group === filter));
	const letterAudio = (l: Letter) => `/audio/lettere/ru/${l.lower}.mp3`;
	let hasLetterAudio = $state<Record<string, boolean>>({});
	function pick(l: Letter) {
		open = l;
		void logEvent('letter_open', `letter:${l.lower}`);
		const a = new Audio(letterAudio(l));
		a.oncanplay = () => (hasLetterAudio[l.lower] = true);
		a.play().catch(() => {});
	}
	// evidenzia la lettera dentro la parola d'esempio
	function mark(word: string, lower: string) {
		const i = word.toLowerCase().indexOf(lower);
		return i < 0 ? [word, '', ''] : [word.slice(0, i), word.slice(i, i + 1), word.slice(i + 1)];
	}
</script>

<svelte:head><title>X7 · Alfabeto</title></svelte:head>

<h1>Alfabeto russo</h1>
<LoginGate what="l’alfabeto" paid>
	<p class="hint">33 lettere. Tocca una lettera per sentirla e vedere una parola dei libri che la contiene.</p>
	<div class="filters">
		<button class:on={filter === 'all'} onclick={() => (filter = 'all')}>Tutte</button>
		{#each Object.entries(GROUPS) as [k, g] (k)}
			<button class:on={filter === k} style={`--c:${g.color}`} onclick={() => (filter = k)}>{g.label.split(':')[0]}</button>
		{/each}
	</div>

	{#if open}
		{@const g = GROUPS[open.group]}
		<section class="detail" style={`--c:${g.color}`}>
			<button class="close" onclick={() => (open = null)} aria-label="Chiudi">✕</button>
			<p class="big" lang="ru">{open.upper} {open.lower}</p>
			<p class="name">si chiama «{open.name}»</p>
			<p class="sound">{open.sound_it}</p>
			<p class="grp">{g.label}</p>
			{#if open.example}
				{@const [a, b, c] = mark(open.example_ru ?? '', open.lower)}
				<button class="ex" onclick={() => playWord(open!.example!)}>
					<span lang="ru">{a}<strong>{b}</strong>{c}</span>
					<small>{open.example_it}{#if wordAudioUrl(open.example)} · 🔊{/if}</small>
				</button>
			{/if}
		</section>
	{/if}

	<div class="grid">
		{#each shown as l (l.upper)}
			<button class="letter" style={`--c:${GROUPS[l.group].color}`} class:sel={open?.upper === l.upper} onclick={() => pick(l)}>
				<span lang="ru">{l.upper}{l.lower}</span>
			</button>
		{/each}
	</div>
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.filters { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.6rem 0; }
	.filters button { border: 2px solid var(--c, #9ca3af); background: white; border-radius: 999px; padding: 0.3rem 0.7rem; font: inherit; font-size: 0.85rem; cursor: pointer; }
	.filters .on { background: var(--c, #9ca3af); color: white; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(4.2rem, 1fr)); gap: 0.5rem; }
	.letter { border: none; border-bottom: 5px solid var(--c); background: white; border-radius: 14px; padding: 0.7rem 0; font-size: 1.6rem; cursor: pointer; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.letter.sel { outline: 3px solid var(--c); }
	.detail { position: relative; background: white; border-top: 6px solid var(--c); border-radius: 18px; padding: 1rem; margin: 0.6rem 0 1rem; text-align: center; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); }
	.close { position: absolute; right: 0.6rem; top: 0.4rem; border: none; background: none; font-size: 1.1rem; cursor: pointer; }
	.big { font-size: 3.2rem; font-weight: 700; margin: 0; color: var(--c); }
	.name { margin: 0.2rem 0; color: #4b5563; }
	.sound { font-size: 1.1rem; margin: 0.3rem 0; }
	.grp { color: var(--c); font-size: 0.85rem; margin: 0.2rem 0 0.6rem; }
	.ex { border: none; background: #fff3c4; border-radius: 14px; padding: 0.6rem 1rem; font: inherit; font-size: 1.5rem; cursor: pointer; display: inline-flex; flex-direction: column; gap: 0.1rem; }
	.ex strong { color: var(--c); }
	.ex small { font-size: 0.85rem; color: #6b7280; }
</style>
