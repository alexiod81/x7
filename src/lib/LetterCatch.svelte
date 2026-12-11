<script lang="ts">
	/** «Acchiappa-lettere»: compare una lettera (e si sente), trovala tra 6 prima che scada il tempo.
	 *  20 lettere, 3 vite, il tempo si accorcia; più sei veloce, più punti. */
	import { onDestroy, onMount } from 'svelte';
	import { letters, letterAudio } from '#lib/alphabet';
	import { applySpeed } from '#lib/settings.svelte';
	import { logEvent } from '#lib/account.svelte';
	import { shuffle } from '#lib/review.svelte';
	import GameIcon from './GameIcon.svelte';

	let { onexit }: { onexit?: () => void } = $props();
	const N = 20;
	const KEY = 'x7.record.lettere';
	/** lettere che si confondono: almeno due finiscono tra le scelte */
	const SIMILI: Record<string, string> = {
		ш: 'щцж', щ: 'шц', ц: 'щш', и: 'йнп', й: 'иь', е: 'ёэ', ё: 'еэ', э: 'зеё', з: 'эе', ь: 'ъыб', ъ: 'ьы', ы: 'ьъ',
		б: 'вьд', в: 'бь', п: 'лнг', л: 'пд', н: 'ипп', г: 'пт', т: 'гш', д: 'лб', р: 'ру', у: 'чр', ч: 'уь', ж: 'хш', х: 'жк', к: 'хж',
		я: 'юр', ю: 'яо', о: 'юс', с: 'оэ', а: 'ья', м: 'нл', ф: 'вб'
	};
	const lower = letters.map((l) => l.lower);

	let round = $state(0);
	let lives = $state(3);
	let score = $state(0);
	let target = $state('');
	let opts = $state<string[]>([]);
	let left = $state(1); // frazione di tempo rimasta
	let phase = $state<'play' | 'ok' | 'ko' | 'end'>('play');
	let tapped = $state<string | null>(null);
	let record = $state(0);
	let timer: ReturnType<typeof setInterval> | undefined;
	let started = 0;
	let limit = 4000;

	function sound(l: string) {
		const L = letters.find((x) => x.lower === l);
		if (!L) return;
		const a = new Audio(letterAudio(L));
		applySpeed(a);
		void a.play().catch(() => {});
	}
	function newRound() {
		tapped = null;
		target = lower[Math.floor(Math.random() * lower.length)];
		const sim = shuffle([...(SIMILI[target] ?? '')].filter((x) => x !== target && lower.includes(x))).slice(0, 2);
		const rest = shuffle(lower.filter((x) => x !== target && !sim.includes(x))).slice(0, 5 - sim.length);
		opts = shuffle([target, ...sim, ...rest]);
		limit = Math.max(1800, 4500 - round * 130);
		started = performance.now();
		left = 1;
		phase = 'play';
		sound(target);
		clearInterval(timer);
		timer = setInterval(() => {
			left = Math.max(0, 1 - (performance.now() - started) / limit);
			if (left <= 0) miss(null);
		}, 40);
	}
	function after(ok: boolean) {
		clearInterval(timer);
		void logEvent('game_answer', `lettera:${target}`, { level: 'lettere', ok });
		setTimeout(() => {
			if (dead) return;
			round++;
			if (lives <= 0 || round >= N) finish();
			else newRound();
		}, ok ? 350 : 900);
	}
	function miss(l: string | null) {
		if (phase !== 'play') return;
		tapped = l;
		phase = 'ko';
		lives--;
		after(false);
	}
	function tap(l: string) {
		if (phase !== 'play') return;
		if (l !== target) return miss(l);
		tapped = l;
		phase = 'ok';
		score += 10 + Math.round(left * 20);
		after(true);
	}
	function finish() {
		phase = 'end';
		record = Number(localStorage.getItem(KEY) ?? 0);
		if (score > record) localStorage.setItem(KEY, String(score));
	}
	function start() {
		round = 0;
		lives = 3;
		score = 0;
		newRound();
	}
	onMount(start);
	let dead = false;
	onDestroy(() => {
		dead = true;
		clearInterval(timer);
	});
</script>

{#if phase === 'end'}
	<section class="end">
		<GameIcon name="retino" letter="Ж" size={80} />
		<p class="big">⭐ {score}</p>
		<p>{lives > 0 ? `Hai acchiappato tutte le ${N} lettere!` : `Lettere acchiappate: ${round - (3 - lives)} su ${round}`}</p>
		{#if score > record}<p class="rec">🏆 Nuovo record!</p>{:else}<p class="muted">Il tuo record: {record}</p>{/if}
		<button class="primary" onclick={start}>Gioca ancora</button>
		{#if onexit}<p><button class="link" onclick={onexit}>Scegli un altro gioco</button></p>{/if}
	</section>
{:else}
	<p class="bar">
		<span class="lives">{'❤️'.repeat(lives)}{'🤍'.repeat(3 - lives)}</span>
		<span>{Math.min(round + 1, N)} / {N} · ⭐ {score}</span>
	</p>
	<div class="time"><div class="fill" class:low={left < 0.3} style={`width:${left * 100}%`}></div></div>
	<section class="target">
		<p class="muted">Acchiappa la lettera</p>
		<button type="button" class="big-letter" lang="ru" onclick={() => sound(target)} aria-label="Ascolta la lettera">{target.toUpperCase()}{target}</button>
		<p class="muted">🔊 tocca per riascoltare</p>
	</section>
	<div class="field">
		{#each opts as o (o)}
			<button
				type="button"
				lang="ru"
				class="pick"
				class:right={phase !== 'play' && o === target}
				class:wrong={tapped === o && o !== target}
				onclick={() => tap(o)}>{o}</button
			>
		{/each}
	</div>
{/if}

<style>
	.bar { display: flex; justify-content: space-between; color: #6b7280; margin: 0.3rem 0; }
	.lives { letter-spacing: 2px; }
	.time { height: 10px; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
	.fill { height: 100%; background: #3e8e6e; transition: width 40ms linear; }
	.fill.low { background: #e07b24; }
	.target { text-align: center; margin: 0.8rem 0; }
	.big-letter { font-size: 3.4rem; font-weight: 800; border: none; background: white; border-radius: 20px; padding: 0.3rem 1.4rem; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); cursor: pointer; color: #1F6FB2; }
	.muted { color: #6b7280; margin: 0.3rem 0; font-size: 0.9rem; }
	.field { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.7rem; }
	.pick { aspect-ratio: 1; font-size: 2.4rem; font-weight: 700; border: 3px solid #e5e7eb; background: white; border-radius: 18px; cursor: pointer; }
	.right { border-color: #3e8e6e; background: #e7f6ef; }
	.wrong { border-color: #e07b24; background: #fdeee2; }
	.end { text-align: center; margin-top: 1rem; }
	.big { font-size: 2rem; margin: 0.3rem; }
	.rec { font-weight: 700; color: #b8860b; }
	.link { background: none; border: none; color: #1F6FB2; font: inherit; cursor: pointer; padding: 0; }
</style>
