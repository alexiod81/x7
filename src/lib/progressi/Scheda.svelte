<script lang="ts">
	/** I progressi di un profilo: attività, che cosa fare adesso, parole, mappa, esercizi, basi, test A1. */
	import { tr3 } from '#lib/i18n.svelte';
	import { getPair, flagOf } from '#lib/pairs';
	import { character } from '#lib/content';
	import { TAPPE, tappaName, LANE_LABEL, stepLabel } from '#lib/mappa.svelte';
	import { advice, ago, pct, type LearnerStats } from '#lib/progressi';
	let { s }: { s: LearnerStats } = $props();
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	let ti = $state(0);
	const tk = $derived(s.tracks[Math.min(ti, s.tracks.length - 1)]);
	const tips = $derived(advice({ ...s, tracks: tk ? [tk, ...s.tracks.filter((x) => x !== tk)] : [] }));
	const WD = $derived([L('do', 'вс', 'Su'), L('lu', 'пн', 'Mo'), L('ma', 'вт', 'Tu'), L('me', 'ср', 'We'), L('gi', 'чт', 'Th'), L('ve', 'пт', 'Fr'), L('sa', 'сб', 'Sa')]);
	const PART: Record<string, [string, string, string, string]> = {
		lessico: ['🧩', 'Parole e grammatica', 'Слова и грамматика', 'Words and grammar'],
		lettura: ['📖', 'Lettura', 'Чтение', 'Reading'],
		ascolto: ['🎧', 'Ascolto', 'Аудирование', 'Listening'],
		scrittura: ['✍️', 'Scrittura', 'Письмо', 'Writing'],
		parlato: ['🎤', 'Parlato', 'Говорение', 'Speaking']
	};
	const pairName = (t: string) => { const p = getPair(t)!; return `${flagOf(p.from)} → ${flagOf(p.to)}`; };
	const level = (n: number) => (n === 0 ? 0 : n < 5 ? 1 : n < 20 ? 2 : 3);
</script>

<article class="scheda">
	<header>
		<span class="dot" style={`background:${character(s.l.avatar ?? '').color}`}></span>
		<div>
			<h2>{s.l.nickname}</h2>
			<small>{LANE_LABEL[s.lane] ? tr3(LANE_LABEL[s.lane]) : ''} · {L('ultima volta', 'последний раз', 'last active')}: {ago(s.last)}</small>
		</div>
	</header>

	<section class="week" aria-label={L('Ultimi 7 giorni', 'Последние 7 дней', 'Last 7 days')}>
		{#each s.week as d (d.day)}
			<span class={`d l${level(d.n)}`} title={`${d.day}: ${d.n}`}><b>{WD[new Date(d.day + 'T12:00').getDay()]}</b></span>
		{/each}
		<p>
			{#if s.streak > 1}🔥 {s.streak} {L('giorni di fila', 'дней подряд', 'days in a row')} · {/if}
			{#if s.minutes7}⏱ {s.minutes7} {L('minuti questa settimana', 'мин. за неделю', 'minutes this week')} · {/if}{s.days30} {L('giorni attivi nell’ultimo mese', 'активных дней за месяц', 'active days this month')} · {s.actions7} {L('attività in 7 giorni', 'действий за 7 дней', 'actions in 7 days')}
		</p>
	</section>

	{#if s.tracks.length > 1}
		<p class="tabs">
			{#each s.tracks as x, i (x.t)}<button type="button" class:on={i === ti} onclick={() => (ti = i)}>{pairName(x.t)}</button>{/each}
		</p>
	{/if}

	{#if !tk}
		<p class="empty">{L('Ancora niente: apri un libro o la mappa e i progressi compariranno qui.', 'Пока ничего нет: открой книгу или карту, и прогресс появится здесь.', 'Nothing yet: open a book or the map and progress will show up here.')}</p>
	{:else}
		{#if tips.length}
			<section class="tips">
				<h3>{L('Che cosa fare adesso', 'Что делать дальше', 'What to do next')}</h3>
				<ol>{#each tips as a (a.href + a.text)}<li><a href={a.href}>{a.text} ▸</a></li>{/each}</ol>
			</section>
		{/if}

		<section>
			<h3>{L('Parole', 'Слова', 'Words')} <small>{pairName(tk.t)}</small></h3>
			<div class="nums">
				<div><strong>{tk.seen}</strong><small>{L('incontrate', 'встречено', 'met')}</small></div>
				<div><strong>{tk.learning}</strong><small>{L('in ripasso', 'учатся', 'being learnt')}</small></div>
				<div class="good"><strong>{tk.known}</strong><small>{L('sapute', 'выучено', 'known')}</small></div>
				<div class:warn={tk.due > 0}><strong>{tk.due}</strong><small>{L('da ripassare oggi', 'повторить сегодня', 'due today')}</small></div>
			</div>
			<span class="bar" title={`${tk.known} / ${tk.total}`}><i style={`width:${Math.min(100, (tk.known / Math.max(1, tk.total)) * 100)}%`}></i><i class="seen" style={`width:${Math.min(100, (Math.max(0, tk.seen - tk.known) / Math.max(1, tk.total)) * 100)}%`}></i></span>
			<small class="muted">{tk.known} {L('sapute su', 'из', 'known of')} {tk.total} {L('parole dell’A1 (verde); in giallo quelle incontrate', 'слов A1 (зелёные); жёлтые — встреченные', 'A1 words (green); yellow = met so far')}</small>
			{#if tk.hard.length}
				<h4>{L('Parole difficili', 'Трудные слова', 'Tricky words')}</h4>
				<ul class="chips">
					{#each tk.hard as h (h.key)}<li><b>{h.t}</b> {h.tr}<small>{h.wrong}/{h.n} ✗</small></li>{/each}
				</ul>
			{/if}
		</section>

		<section>
			<h3>{L('La mappa', 'Карта', 'The map')}</h3>
			<ul class="tappe">
				{#each tk.tappe as tp (tp.u)}
					<li class:full={tp.total && tp.done >= tp.total}>
						<a href={`/${tk.t}/mappa/${tp.u}`}>{tp.u}. {tappaName(tp.u)}</a>
						<span class="bar sm"><i style={`width:${tp.total ? (tp.done / tp.total) * 100 : 0}%`}></i></span>
						<small>{tp.done}/{tp.total}</small>
					</li>
				{/each}
			</ul>
		</section>

		{#if tk.ex.n || tk.units.length}
			<section>
				<h3>{L('Esercizi e giochi', 'Упражнения и игры', 'Exercises and games')}</h3>
				<p><strong>{tk.ex.n}</strong> {L('risposte', 'ответов', 'answers')}, <strong>{pct(tk.ex)}%</strong> {L('giuste', 'верно', 'right')}{#if tk.ex7.n}{' · '}{L('questa settimana', 'на этой неделе', 'this week')} {tk.ex7.n}, {pct(tk.ex7)}%{/if}</p>
				{#if tk.units.length}
					<ul class="chips">
						{#each tk.units as u (u.u)}<li class={pct(u) >= 80 ? 'ok' : pct(u) < 60 ? 'ko' : ''}><a href={`/${tk.t}/percorso/${u.u}#esercizi`}>{L('Unità', 'Раздел', 'Unit')} {u.u}</a><small>{pct(u)}% · {u.n}</small></li>{/each}
					</ul>
				{/if}
			</section>
		{/if}

		{#if tk.practice.length}
			<section>
				<h3>{L('Pratica delle tappe', 'Практика этапов', 'Practice')}</h3>
				<ul class="chips">
					{#each [...tk.practice].sort((a, b) => a.u - b.u) as x (`${x.u}:${x.step}`)}<li class={pct(x) >= 80 ? 'ok' : pct(x) < 60 ? 'ko' : ''}><a href={`/${tk.t}/percorso/${x.u}#${x.step}`}>{x.u} · {stepLabel(x.step, tk.t)}</a><small>{pct(x)}% · {x.n}</small></li>{/each}
				</ul>
			</section>
		{/if}

		{#if tk.basiTotal && tk.basi.length}
			<section>
				<h3>{L('Le basi di Lup', 'Основы от Лупа', 'Lup’s basics')} <small>{tk.basi.length} {L('su', 'из', 'of')} {tk.basiTotal}</small></h3>
				<ul class="chips">
					{#each tk.basi as b (b.slug)}<li class={pct(b) >= 80 ? 'ok' : pct(b) < 60 ? 'ko' : ''}><a href={`/${tk.t}/basi/${b.slug}`}>{b.icon} {b.title}</a><small>{pct(b)}%</small></li>{/each}
				</ul>
			</section>
		{/if}

		{#if tk.cando.length}
			<section>
				<h3>{L('So fare', 'Я умею', 'I can')}</h3>
				<ul class="chips">{#each tk.cando as c (c.u)}<li class={c.done >= c.total ? 'ok' : ''}>{L('Unità', 'Раздел', 'Unit')} {c.u}<small>{c.done}/{c.total}</small></li>{/each}</ul>
			</section>
		{/if}

		{#if tk.test.length}
			<section>
				<h3>{L('Test A1', 'Тест A1', 'A1 test')}</h3>
				<ul class="chips">
					{#each tk.test as p (p.part)}
						{@const P = PART[p.part]}
						<li class={p.n && p.ok / p.n >= 0.66 ? 'ok' : 'ko'}>{P?.[0]} {P ? tr3({ it: P[1], ru: P[2], en: P[3] }) : p.part}<small>{p.ok}/{p.n} {p.n && p.ok / p.n >= 0.66 ? '✓' : ''}</small></li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if s.pron}
			<section>
				<h3>{L('Pronuncia', 'Произношение', 'Pronunciation')}</h3>
				<p>{L('Media delle ultime', 'Средняя оценка за последние', 'Average of the last')} {s.pron.n} {L('prove', 'попыток', 'tries')}: <strong>{s.pron.avg}/100</strong></p>
			</section>
		{/if}
	{/if}
</article>

<style>
	.scheda { background: white; border: 3px solid var(--ink); border-radius: 18px; padding: 0.8rem 1rem; margin: 0.6rem 0 1.2rem; }
	header { display: flex; gap: 0.6rem; align-items: center; }
	header h2 { margin: 0; font-size: 1.4rem; }
	header small, .muted, h3 small { color: var(--muted); font-weight: 600; }
	.dot { width: 2.2rem; height: 2.2rem; border-radius: 50%; border: 2px solid var(--ink); flex: none; }
	h3 { font-size: 1.1rem; margin: 1rem 0 0.4rem; }
	h4 { font-size: 0.95rem; margin: 0.7rem 0 0.3rem; }
	.week { display: flex; flex-wrap: wrap; gap: 0.3rem; align-items: center; margin-top: 0.6rem; }
	.week p { flex-basis: 100%; margin: 0.3rem 0 0; color: var(--muted); font-weight: 600; }
	.d { width: 2.1rem; height: 2.1rem; border: 2px solid var(--ink); border-radius: 8px; display: grid; place-items: center; font-size: 0.75rem; background: #f2ede4; }
	.d.l1 { background: #cdeed7; } .d.l2 { background: #8fdca6; } .d.l3 { background: #4fbf74; color: white; }
	.tabs button { font: inherit; border: 2px solid var(--ink); border-radius: 999px; background: white; padding: 0.15rem 0.7rem; cursor: pointer; margin: 0.5rem 0.3rem 0 0; }
	.tabs button.on { background: var(--cta); font-weight: 800; }
	.tips { background: #fff3c4; border: 2px solid var(--ink); border-radius: 14px; padding: 0.2rem 0.8rem 0.5rem; margin-top: 0.8rem; }
	.tips ol { margin: 0; padding-left: 1.2rem; }
	.tips li { margin: 0.25rem 0; }
	.tips a { color: var(--ink); font-weight: 700; }
	.nums { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.4rem; }
	.nums div { border: 2px solid var(--ink); border-radius: 12px; padding: 0.3rem; text-align: center; background: #faf7f1; }
	.nums strong { display: block; font-family: var(--head); font-size: 1.5rem; line-height: 1.1; }
	.nums small { font-size: 0.75rem; color: var(--muted); }
	.nums .good { background: #e3f6e9; } .nums .warn { background: #ffe2ad; }
	.bar { display: flex; height: 12px; border: 2px solid var(--ink); border-radius: 999px; background: #f2ede4; overflow: hidden; margin: 0.5rem 0 0.15rem; }
	.bar i { display: block; height: 100%; background: #4fbf74; }
	.bar i.seen { background: #ffd36e; }
	.bar.sm { height: 9px; margin: 0; flex: 1; }
	.tappe { list-style: none; padding: 0; margin: 0; }
	.tappe li { display: flex; align-items: center; gap: 0.5rem; margin: 0.2rem 0; }
	.tappe a { width: 9.5rem; color: var(--ink); font-weight: 700; text-decoration: none; }
	.tappe li.full a::after { content: ' ✓'; color: #2e9a52; }
	.chips { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.2rem 0; }
	.chips li { border: 2px solid var(--ink); border-radius: 10px; padding: 0.2rem 0.55rem; background: #faf7f1; }
	.chips li.ok { background: #e3f6e9; } .chips li.ko { background: #ffe0dc; }
	.chips a { color: var(--ink); font-weight: 700; }
	.chips small { margin-left: 0.35rem; color: var(--muted); }
	.empty { color: var(--muted); margin-top: 0.8rem; }
	@media (max-width: 480px) { .nums { grid-template-columns: repeat(2, 1fr); } .tappe a { width: 7.5rem; font-size: 0.9rem; } }
</style>
