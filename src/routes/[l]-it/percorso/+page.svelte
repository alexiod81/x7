<script lang="ts">
	import { unitsIt } from '#lib/percorsoIt';
	import { getVolume, type VolumeIt } from '#lib/italiano';
	import { t, tr3 } from '#lib/i18n.svelte';
	import testIdx from '../../../../content/it-ru/test_a1_public.json';
	let { data } = $props();
	const l = $derived(data.l);
	const units = $derived(unitsIt(l));
	const x = (ru: string, en: string) => tr3({ it: '', ru, en }, l);
	let vols = $state<Record<number, VolumeIt | null>>({});
	$effect(() => {
		for (const n of [1, 2, 3, 4, 5, 6, 7]) void getVolume(l, n).then((v) => (vols[n] = v));
	});
</script>

<svelte:head><title>Paroloop · {t('lang.it')} · {t('nav.path')}</title></svelte:head>

<h1>{t('nav.path')} · {t('lang.it')}</h1>
<p class="lead">{x('Семь уроков, по одному на книгу: правило объясняет Луп, потом диалоги на каждый день, упражнения и мини-тест. Все объяснения по-русски, у каждой итальянской фразы есть транскрипция и перевод. В конце — итоговый тест: он покажет, достигли ли вы уровня A1.', 'Seven units, one per book: Lup explains the rule, then everyday dialogues, exercises and a mini test. Everything is explained in English, and every Italian sentence has a pronunciation guide and a translation. At the end, a final test tells you whether you have reached level A1.')}</p>

<ol class="units">
	{#each units as u (u.unit)}
		<li>
			<a href={`/${l}-it/percorso/${u.unit}`}>
				<span class="num">{u.unit}</span>
				<div>
					<strong>{u.title}</strong>
					<small>{x('Книга', 'Book')} {u.book}{#if vols[u.book]?.title_it} · <span lang="it">{vols[u.book]?.title_it}</span>{/if} · {u.grammar}</small>
				</div>
			</a>
		</li>
	{/each}
	{#each [1, 2, 3, 4, 5, 6, 7].filter((n) => !units.some((u) => u.unit === n)) as n (n)}
		<li class="soon"><span class="num">{n}</span><div><strong>{t('b.soon')}</strong><small>{x('Книга', 'Book')} {n}{#if vols[n]?.title_it} · <span lang="it">{vols[n]?.title_it}</span>{/if}</small></div></li>
	{/each}
	<li class="final">
		<a href={`/${l}-it/percorso/test`}>
			<span class="num">🏁</span>
			<div>
				<strong>{x('Итоговый тест A1', 'Final A1 test')}</strong>
				<small>{x(`5 частей, как на официальном экзамене · около ${testIdx.minutes} минут · когда пройдёте все уроки`, `5 parts like the official exam · about ${testIdx.minutes} minutes · once you have finished the units`)}</small>
			</div>
		</a>
	</li>
</ol>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.lead { color: #4b5563; }
	.units { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.units a, .soon { display: flex; gap: 0.8rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 0.9rem; text-decoration: none; color: inherit; }
	.soon { opacity: 0.5; border-style: dashed; }
	.final a { background: #fff3c4; }
	.num { font-family: var(--head); font-size: 1.6rem; font-weight: 800; width: 2rem; text-align: center; }
	small { display: block; color: #6b7280; }
</style>
