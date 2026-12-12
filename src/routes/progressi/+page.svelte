<script lang="ts">
	/** Progressi (alessio 12/12/2026): «Io» = i progressi del profilo attivo; «Famiglia» = pannello del genitore con tutti i profili.
	 *  Nessuna voce di menu nuova: ci si arriva da Oggi e dalla pagina Profili. Solo con l'accesso. */
	import { onMount } from 'svelte';
	import { account, activeLearner, hasCourse, setActive } from '#lib/account.svelte';
	import { tr3 } from '#lib/i18n.svelte';
	import { getPair, flagOf, type PairId } from '#lib/pairs';
	import { character, loadExtra as loadExtraRu } from '#lib/content';
	import { loadExtraEn } from '#lib/en';
	import { loadExtra as loadExtraIt } from '#lib/italiano';
	import { TAPPE, tappaName } from '#lib/mappa.svelte';
	import { loadFamily, statsOf, advice, ago, pct, type Ev, type St, type LearnerStats } from '#lib/progressi';
	import LoginGate from '../../lib/LoginGate.svelte';
	import Scheda from '../../lib/progressi/Scheda.svelte';

	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	let data = $state<{ events: Ev[]; states: St[] } | null>(null);
	let err = $state('');
	let view = $state<'io' | 'famiglia'>('io');
	let pick = $state<string | null>(null); // profilo aperto dal pannello famiglia
	let words = $state(0); // cambia quando arrivano le parole riservate (per i nomi delle parole difficili)

	onMount(() => {
		const q = new URLSearchParams(location.search);
		if (q.get('vista') === 'famiglia') view = 'famiglia';
		if (q.get('p')) pick = q.get('p');
	});
	let loadedFor = '';
	$effect(() => {
		if (!account.ready || !account.session || !account.learners.length) return;
		const tag = account.learners.map((l) => l.id).join(',');
		if (loadedFor === tag) return;
		loadedFor = tag;
		void loadFamily()
			.then((d) => (data = d))
			.catch((e) => (err = String(e)));
		const tok = account.session.access_token;
		const jobs: Promise<unknown>[] = [];
		if (hasCourse('ru')) jobs.push(loadExtraRu(tok), loadExtraIt('ru', tok));
		if (hasCourse('en')) jobs.push(loadExtraEn(tok), loadExtraIt('en', tok));
		void Promise.allSettled(jobs).then(() => words++);
	});
	const all = $derived.by(() => {
		void words;
		return data ? account.learners.map((l) => statsOf(l, data!)) : [];
	});
	const me = $derived(all.find((s) => s.l.id === account.activeId) ?? all[0]);
	const opened = $derived(pick ? all.find((s) => s.l.id === pick) : null);
	const family = $derived(account.learners.length > 1);
	const pairName = (t: PairId | null) => { const p = t ? getPair(t) : null; return p ? `${flagOf(p.from)} → ${flagOf(p.to)}` : ''; };
	const tappaNow = (s: LearnerStats) => s.tracks[0]?.tappe.find((x) => x.done < x.total)?.u ?? s.tracks[0]?.tappe.at(-1)?.u ?? 1;
	function show(v: 'io' | 'famiglia') {
		view = v;
		pick = null;
		history.replaceState(history.state, '', v === 'famiglia' ? '?vista=famiglia' : location.pathname);
	}
	function open(id: string) {
		pick = id;
		history.replaceState(history.state, '', `?vista=famiglia&p=${id}`);
		scrollTo({ top: 0 });
	}
</script>

<svelte:head><title>Paroloop · {L('Progressi', 'Прогресс', 'Progress')}</title></svelte:head>

<h1>{L('I progressi', 'Прогресс', 'Progress')}</h1>
<LoginGate what={L('i progressi', 'прогресс', 'progress')}>
	{#if !account.learners.length}
		<p>{L('Crea prima un profilo:', 'Сначала создайте профиль:', 'First create a profile:')} <a href="/profili">{L('Profili', 'Профили', 'Profiles')}</a></p>
	{:else}
		{#if family}
			<div class="tabs" role="tablist">
				<button type="button" role="tab" aria-selected={view === 'io'} class:on={view === 'io'} onclick={() => show('io')}>👤 {activeLearner()?.nickname ?? L('Io', 'Я', 'Me')}</button>
				<button type="button" role="tab" aria-selected={view === 'famiglia'} class:on={view === 'famiglia'} onclick={() => show('famiglia')}>👨‍👩‍👧 {L('La famiglia', 'Семья', 'The family')}</button>
			</div>
		{/if}
		{#if err}
			<p>{L('Non riesco a leggere i progressi:', 'Не удалось загрузить прогресс:', 'Could not load progress:')} {err}</p>
		{:else if !data}
			<p>{L('Carico…', 'Загрузка…', 'Loading…')}</p>
		{:else if view === 'io' || !family}
			{#if me}<Scheda s={me} />{/if}
		{:else if opened}
			<p><button type="button" class="back" onclick={() => show('famiglia')}>◂ {L('Tutta la famiglia', 'Вся семья', 'Whole family')}</button>
				{#if opened.l.id !== account.activeId}<button type="button" class="back" onclick={() => setActive(opened.l.id)}>{L('Usa il portale come', 'Перейти в профиль', 'Switch to')} {opened.l.nickname}</button>{/if}</p>
			<Scheda s={opened} />
		{:else}
			<p class="lead">{L('A che punto è ognuno, che cosa ha fatto questa settimana e che cosa conviene ripassare.', 'Кто где сейчас, что сделано за неделю и что стоит повторить.', 'Where everyone is, what they did this week and what to review.')}</p>
			<div class="cards">
				{#each all as s (s.l.id)}
					{@const tk = s.tracks[0]}
					{@const tip = advice(s)[0]}
					<button type="button" class="card" class:me={s.l.id === account.activeId} onclick={() => open(s.l.id)}>
						<span class="top"><span class="dot" style={`background:${character(s.l.avatar ?? '').color}`}></span><strong>{s.l.nickname}</strong><small>{pairName(s.main)}</small></span>
						<span class="week">{#each s.week as d (d.day)}<i class:on={d.n > 0}></i>{/each}<small>{ago(s.last)}{#if s.minutes7} · ⏱ {s.minutes7} min{/if}</small></span>
						{#if tk}
							<span class="row"><b>{tk.known}</b> {L('parole sapute', 'слов выучено', 'words known')} · <b>{tk.seen}</b> {L('incontrate', 'встречено', 'met')}</span>
							<span class="row">{L('Tappa', 'Этап', 'Stop')} {tappaNow(s)} · {tappaName(tappaNow(s))}{#if tk.ex7.n} · {L('esercizi', 'упражнения', 'exercises')} {pct(tk.ex7)}%{/if}</span>
							{#if tk.due}<span class="row warn">{tk.due} {L('carte da ripassare oggi', 'карточек повторить сегодня', 'cards due today')}</span>{/if}
							{#if tip}<span class="tip">👉 {tip.text}</span>{/if}
						{:else}
							<span class="row muted">{L('Non ha ancora iniziato', 'Ещё не начал(а)', 'Not started yet')}</span>
						{/if}
						<span class="go">{L('Dettagli', 'Подробнее', 'Details')} ▸</span>
					</button>
				{/each}
			</div>
			<p class="note">{L('I progressi si salvano sull’account per ogni profilo: li vedi da qualunque dispositivo. Ogni profilo vede i suoi in «Io».', 'Прогресс сохраняется в аккаунте для каждого профиля и виден с любого устройства.', 'Progress is saved on the account for every profile, so you see it from any device.')}</p>
		{/if}
	{/if}
</LoginGate>

<style>
	.tabs { display: flex; gap: 0.4rem; flex-wrap: wrap; margin: 0 0 0.6rem; }
	.tabs button, .back { font: inherit; border: 2px solid var(--ink); border-radius: 999px; background: white; padding: 0.25rem 0.9rem; cursor: pointer; }
	.tabs button.on { background: var(--cta); font-weight: 800; }
	.back { font-size: 0.9rem; margin-right: 0.3rem; }
	.lead, .note, .muted { color: var(--muted); font-weight: 600; }
	.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 0.6rem; }
	.card { font: inherit; text-align: left; display: flex; flex-direction: column; gap: 0.3rem; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.7rem 0.9rem; cursor: pointer; color: var(--ink); box-shadow: 0 3px 0 var(--ink); }
	.card.me { background: #fffaf0; }
	.top { display: flex; align-items: center; gap: 0.45rem; }
	.top strong { font-family: var(--head); font-size: 1.25rem; }
	.top small { margin-left: auto; }
	.dot { width: 1.4rem; height: 1.4rem; border-radius: 50%; border: 2px solid var(--ink); }
	.week { display: flex; gap: 3px; align-items: center; }
	.week i { width: 14px; height: 14px; border: 2px solid var(--ink); border-radius: 4px; background: #f2ede4; }
	.week i.on { background: #4fbf74; }
	.week small { margin-left: 0.4rem; color: var(--muted); }
	.row.warn { background: #ffe2ad; border-radius: 8px; padding: 0 0.3rem; align-self: flex-start; }
	.tip { font-size: 0.9rem; background: #fff3c4; border-radius: 8px; padding: 0.15rem 0.4rem; }
	.go { align-self: flex-end; font-weight: 800; }
</style>
