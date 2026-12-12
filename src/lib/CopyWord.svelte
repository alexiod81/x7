<script lang="ts" module>
	export type CopyItem = { concept: string; item: string; t: string; tr?: string | null; it: string; img?: string };
</script>

<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	/** «La penna lampo»: compare la parola (disegno, traduzione, lettura): ricopiala prima che scada il tempo.
	 *  Tempo in base alla lunghezza, 10 parole, 3 vite. Tasti grandi con le lettere della parola e qualche lettera in più. */
	import { onDestroy, onMount } from 'svelte';
	import { logEvent } from '#lib/account.svelte';
	import { shuffle } from '#lib/review.svelte';
	import GameIcon from './GameIcon.svelte';

	let { words, abc, lang, play, onexit, recordKey }: {
		words: () => CopyItem[]; abc: string; lang: string; play: (c: string) => void; onexit?: () => void; recordKey: string;
	} = $props();
	const N = 10;
	/** la parola da scrivere: minuscola, senza accento grafico */
	const clean = (s: string) => s.normalize('NFD').replace(/́/g, '').normalize('NFC').toLowerCase();
	const auto = (ch: string) => !abc.includes(ch); // trattino, apostrofo, spazio: si scrivono da soli

	let list = $state<CopyItem[]>([]);
	let i = $state(0);
	let lives = $state(3);
	let score = $state(0);
	let typed = $state(0); // quante lettere giuste
	let keys = $state<string[]>([]);
	let left = $state(1);
	let phase = $state<'play' | 'ok' | 'ko' | 'end'>('play');
	let bad = $state<string | null>(null);
	let record = $state(0);
	let timer: ReturnType<typeof setInterval> | undefined;
	let started = 0;
	let limit = 8000;
	const w = $derived(list[i]);
	const target = $derived(w ? clean(w.t) : '');

	function skipAuto() {
		while (typed < target.length && auto(target[typed])) typed++;
	}
	function newWord() {
		const tg = clean(list[i].t);
		typed = 0;
		skipAuto();
		const own = [...new Set([...tg].filter((c) => !auto(c)))];
		const extra = shuffle([...abc].filter((c) => !own.includes(c))).slice(0, Math.max(3, 10 - own.length));
		keys = shuffle([...own, ...extra]);
		limit = 4000 + 1300 * tg.replace(/[^\p{L}]/gu, '').length;
		started = performance.now();
		left = 1;
		phase = 'play';
		clearInterval(timer);
		timer = setInterval(() => {
			left = Math.max(0, 1 - (performance.now() - started) / limit);
			if (left <= 0) lose();
		}, 50);
	}
	function after(ok: boolean) {
		clearInterval(timer);
		play(w.concept);
		void logEvent('game_answer', w.item, { level: 'penna', ok });
		setTimeout(() => {
			if (dead) return;
			i++;
			if (lives <= 0 || i >= list.length) finish();
			else newWord();
		}, ok ? 900 : 1600);
	}
	function lose() {
		if (phase !== 'play') return;
		phase = 'ko';
		lives--;
		after(false);
	}
	function press(k: string) {
		if (phase !== 'play') return;
		if (k === target[typed]) {
			typed++;
			skipAuto();
			if (typed >= target.length) {
				phase = 'ok';
				score += 5 * target.length + Math.round(left * 30);
				after(true);
			}
		} else {
			bad = k;
			setTimeout(() => (bad = null), 250);
		}
	}
	function onkey(e: KeyboardEvent) {
		if (e.key.length === 1 && phase === 'play') press(e.key.toLowerCase());
	}
	function finish() {
		phase = 'end';
		record = Number(localStorage.getItem(recordKey) ?? 0);
		if (score > record) localStorage.setItem(recordKey, String(score));
	}
	function start() {
		list = shuffle(words()).slice(0, N);
		i = 0;
		lives = 3;
		score = 0;
		if (list.length) newWord();
		else phase = 'end';
	}
	onMount(start);
	let dead = false;
	onDestroy(() => {
		dead = true;
		clearInterval(timer);
	});
</script>

<svelte:window onkeydown={onkey} />

{#if phase === 'end' || !w}
	<section class="end">
		<GameIcon name="penna" size={80} />
		<p class="big">⭐ {score}</p>
		{#if score > record}<p class="rec">{t('g.record_new')}</p>{:else}<p class="muted">{t('g.record', { n: record })}</p>{/if}
		<button class="primary" onclick={start}>{t('g.again')}</button>
		{#if onexit}<p><button class="link" onclick={onexit}>{t('g.other')}</button></p>{/if}
	</section>
{:else}
	<p class="bar">
		<span class="lives">{'❤️'.repeat(lives)}{'🤍'.repeat(3 - lives)}</span>
		<span>{i + 1} / {list.length} · ⭐ {score}</span>
	</p>
	<div class="time"><div class="fill" class:low={left < 0.3} style={`width:${left * 100}%`}></div></div>
	<section class="card">
		{#if w.img}<img src={w.img} alt="" />{/if}
		<div>
			<p class="word" {lang}>{w.t}</p>
			{#if w.tr}<p class="tr">{w.tr}</p>{/if}
			<p class="it">{w.it}</p>
			<button type="button" class="hear" onclick={() => play(w.concept)}>🔊</button>
		</div>
	</section>
	<p class="slots" {lang}>
		{#each [...target] as ch, k (k)}
			<span class:done={k < typed} class:ko={phase === 'ko' && k >= typed} class:space={ch === ' '}>{k < typed || phase === 'ko' ? ch : ''}</span>
		{/each}
	</p>
	<div class="keys">
		{#each keys as k (k)}
			<button type="button" {lang} class:bad={bad === k} onclick={() => press(k)}>{k}</button>
		{/each}
	</div>
{/if}

<style>
	.bar { display: flex; justify-content: space-between; color: #6b7280; margin: 0.3rem 0; }
	.time { height: 10px; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
	.fill { height: 100%; background: #3e8e6e; transition: width 50ms linear; }
	.fill.low { background: #e07b24; }
	.card { display: flex; gap: 0.9rem; align-items: center; background: white; border-radius: 20px; padding: 0.8rem 1rem; margin: 0.8rem 0; box-shadow: 0 2px 8px rgb(0 0 0 / 0.07); }
	.card img { width: 88px; height: 88px; object-fit: contain; flex: none; }
	.word { font-size: 1.8rem; font-weight: 800; margin: 0; }
	.tr { color: #b45309; font-style: italic; margin: 0; }
	.it { color: #6b7280; margin: 0.1rem 0 0; }
	.hear { border: none; background: #e3effa; border-radius: 999px; padding: 0.2rem 0.7rem; margin-top: 0.3rem; cursor: pointer; font-size: 1rem; }
	.slots { display: flex; flex-wrap: wrap; gap: 0.3rem; justify-content: center; margin: 0.6rem 0 1rem; }
	.slots span { width: 2.1rem; height: 2.6rem; border-bottom: 3px solid #9ca3af; font-size: 1.7rem; font-weight: 700; text-align: center; }
	.slots .done { border-color: #3e8e6e; color: #3e8e6e; }
	.slots .ko { border-color: #e07b24; color: #e07b24; }
	.slots .space { border: none; width: 0.8rem; }
	.keys { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem; }
	.keys button { aspect-ratio: 1.1; font-size: 1.6rem; font-weight: 700; border: 2px solid #e5e7eb; background: white; border-radius: 14px; cursor: pointer; }
	.keys .bad { border-color: #e07b24; background: #fdeee2; }
	.end { text-align: center; margin-top: 1rem; }
	.big { font-size: 2rem; margin: 0.3rem; }
	.rec { font-weight: 700; color: #b8860b; }
	.muted { color: #6b7280; }
	.link { background: none; border: none; color: #1F6FB2; font: inherit; cursor: pointer; padding: 0; }
</style>
