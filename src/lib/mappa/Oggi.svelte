<script lang="ts">
	/** «Oggi»: la casa del corso. Una sola cosa grande da fare (il prossimo passo), poi il libro, il ripasso, la mappa.
	 *  Per tutti: famiglie con due lingue e chi impara da solo (alessio 12/12/2026). */
	import type { PairId } from '#lib/pairs';
	import { getPair } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { account } from '#lib/account.svelte';
	import { TAPPE, tappaName, nextStep, currentTappa, tappaScore, lastPage, laneOf, seenOf, familyOf } from '#lib/mappa.svelte';
	import { review, loadStates } from '#lib/review.svelte';
	import { courseSize, reviewKey } from './pagewords';
	import Svaghi from './Svaghi.svelte';
	import { getPair as gp } from '#lib/pairs';
	let { t }: { t: PairId } = $props();
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const b = $derived(`/${t}`);
	const nx = $derived(nextStep(t));
	const cur = $derived(currentTappa(t));
	const sc = $derived(tappaScore(t, cur));
	const last = $derived(lastPage(t));
	const kids = $derived(laneOf() === 'kids');
	// parole: incontrate (libro, carte) e sapute (ripasso, scatola 3 o più); traguardo = tutte le carte del corso
	$effect(() => {
		void account.activeId;
		if (account.ready) void loadStates();
	});
	const seen = $derived(Object.keys(seenOf(t)).length);
	const known = $derived.by(() => {
		const pre = reviewKey(t, '');
		return Object.values(review.states).filter((x) => x.box >= 3 && (pre ? x.item.startsWith(pre) : !x.item.includes(':'))).length;
	});
	const total = $derived(courseSize(t));
	const fam = $derived(account.learners.length > 1 ? familyOf(t) : []);
</script>

<section class="oggi" aria-label={L('Oggi', 'Сегодня', 'Today')}>
	<p class="for">{L('Pensato per le famiglie con due lingue, perfetto anche se impari da solo.', 'Для семей с двумя языками — и для тех, кто учит сам.', 'Made for families with two languages, just as good if you learn on your own.')}</p>
	{#if nx}
		<a class="big" href={nx.step.href}>
			<span class="k">{L('Il tuo prossimo passo', 'Твой следующий шаг', 'Your next step')}</span>
			<strong>{nx.step.label}</strong>
			<small>{L('Tappa', 'Этап', 'Stop')} {nx.u} · {tappaName(nx.u)}{nx.step.hint ? ` · ${nx.step.hint}` : ''}</small>
			<span class="go">{L('Vai', 'Вперёд', 'Go')} ▸</span>
		</a>
	{:else}
		<a class="big" href={`${b}/mappa`}><span class="k">{L('Bravissimo!', 'Молодец!', 'Well done!')}</span><strong>{L('Hai fatto tutti i passi', 'Все шаги пройдены', 'You have done every step')}</strong><span class="go">{L('La mappa', 'Карта', 'The map')} ▸</span></a>
	{/if}
	<Svaghi {t} />
	<div class="grid">
		<a class="tile" href={last ? `${b}/r/${last.v}/${last.slug}` : `${b}/libri`}>
			<strong>{last ? L('Continua il libro', 'Продолжить книгу', 'Carry on reading') : L('Apri un libro', 'Открыть книгу', 'Open a book')}</strong>
			<small>{last ? `${L('Volume', 'Книга', 'Book')} ${last.v} · ${L('pagine', 'страницы', 'pages')} ${+last.slug}–${+last.slug + 1}` : L('ogni pagina con l’audio', 'каждая страница со звуком', 'every page with audio')}</small>
		</a>
		<a class="tile" href={`${b}/ripasso`}>
			<strong>{L('Ripasso del giorno', 'Повторение дня', 'Today’s review')}</strong>
			<small>{L('5 minuti, le carte che servono oggi', '5 минут, карточки на сегодня', '5 minutes, today’s cards')}</small>
		</a>
		<a class="tile" href={`${b}/mappa`}>
			<strong>{L('La mappa', 'Карта', 'The map')} · {L('tappa', 'этап', 'stop')} {cur}</strong>
			<span class="bar"><i style={`width:${sc.total ? Math.round((sc.done / sc.total) * 100) : 0}%`}></i></span>
			<small>{sc.done} {L('di', 'из', 'of')} {sc.total} {L('passi', 'шагов', 'steps')}</small>
		</a>
		<a class="tile" href={`${b}/ripasso`}>
			<strong>{L('Parole che sai', 'Слова, которые ты знаешь', 'Words you know')}: {known}</strong>
			<span class="bar"><i style={`width:${Math.min(100, Math.round((known / total) * 100))}%`}></i></span>
			<small>{L('su', 'из', 'of')} {total} {L('per l’A1', 'для A1', 'for A1')} · {seen} {L('incontrate', 'встречено', 'met so far')}</small>
		</a>
		<a class="tile fam" href={`/ponte/${getPair(t)!.sub}`}>
			<strong>{L('Insieme: Il ponte', 'Вместе: Мостик', 'Together: The bridge')}</strong>
			<small>{kids ? L('gioca con mamma o papà, ognuno nella sua lingua', 'играй с мамой или папой, каждый на своём языке', 'play with a parent, each in your own language') : L('un adulto e un bambino, ognuno nella sua lingua', 'взрослый и ребёнок, каждый на своём языке', 'an adult and a child, each in their language')}</small>
		</a>
	</div>
	{#if account.session && account.learners.length}
		<p class="prog"><a href="/progressi">📊 {L('I tuoi progressi', 'Твой прогресс', 'Your progress')} ▸</a>{#if fam.length}<a href="/progressi?vista=famiglia">👨‍👩‍👧 {L('Pannello genitore', 'Панель родителя', 'Parent panel')} ▸</a>{/if}</p>
	{/if}
	{#if fam.length}
		<h2 class="famh"><a href="/progressi?vista=famiglia">{L('In famiglia', 'В семье', 'In the family')}</a></h2>
		<ul class="family">
			{#each fam as f (f.id)}
				<li class:me={f.id === account.activeId}><strong>{f.name}</strong><small>{gp(f.track)?.from.toUpperCase()} → {gp(f.track)?.to.toUpperCase()} · {L('tappa', 'этап', 'stop')} {f.tappa} · {f.steps} {L('passi', 'шагов', 'steps')}</small></li>
			{/each}
		</ul>
	{/if}
	{#if !account.session}
		<p class="hint">{L('Il portale è in prova privata:', 'Портал в закрытом тестировании:', 'The portal is in private testing:')} <a href="/lista-attesa">{L('iscriviti alla lista d’attesa', 'запишитесь в список ожидания', 'join the waiting list')}</a> {L('per una prova omaggio o lo sconto early-bird.', 'ради бесплатного пробного доступа или скидки early-bird.', 'for a free trial or the early-bird discount.')}</p>
	{/if}
</section>

<style>
	.oggi { margin: 0.8rem 0 1.4rem; }
	.for { font-weight: 700; color: var(--muted); margin: 0 0 0.6rem; }
	.big { display: block; background: var(--cta); border: 3px solid var(--ink); border-radius: 18px; padding: 0.8rem 1rem; text-decoration: none; color: var(--ink); box-shadow: 0 4px 0 var(--ink); }
	.big .k { display: block; font-weight: 800; font-size: 0.9rem; }
	.big strong { display: block; font-family: var(--head); font-size: 1.4rem; line-height: 1.15; }
	.big small { display: block; }
	.go { display: inline-block; margin-top: 0.5rem; background: var(--ink); color: white; border-radius: 999px; padding: 0.2rem 0.9rem; font-weight: 800; }
	.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.5rem; margin-top: 0.8rem; }
	.tile { display: block; background: white; border: 2px solid var(--ink); border-radius: 14px; padding: 0.55rem 0.8rem; text-decoration: none; color: var(--ink); }
	.tile small { display: block; color: var(--muted); }
	.tile.fam { background: #fff3c4; }
	.bar { display: block; height: 10px; border: 2px solid var(--ink); border-radius: 999px; background: #f2ede4; overflow: hidden; margin: 0.3rem 0 0.15rem; }
	.bar i { display: block; height: 100%; background: #6fcf8f; }
	.hint { color: var(--muted); }
	.famh { font-size: 1.05rem; margin: 1rem 0 0.4rem; }
	.famh a { color: var(--ink); }
	.prog { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.7rem 0 0; }
	.prog a { background: white; border: 2px solid var(--ink); border-radius: 999px; padding: 0.2rem 0.8rem; color: var(--ink); font-weight: 800; text-decoration: none; }
	.family { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.family li { background: white; border: 2px solid var(--ink); border-radius: 12px; padding: 0.35rem 0.7rem; }
	.family li.me { background: #ffe2ad; }
	.family small { display: block; color: var(--muted); }
</style>
