<script lang="ts">
	import { soundsIt, groupsIt } from '#lib/suoniIt';
	import { SITE } from '#lib/site';
	import GamePanel from '../../../lib/GamePanel.svelte';
	import { tr3 } from '#lib/i18n.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en }, l);
	const sounds = $derived(soundsIt(l));
	const groups = $derived(Object.entries(groupsIt(l)).map(([id, g]) => ({ id, ...g, list: sounds.filter((s) => s.group === id) })));
	const title = $derived(x('', 'Итальянское произношение: все звуки итальянского языка с примерами', 'Italian pronunciation: all the sounds of Italian, with examples'));
	const desc = $derived(x('', 'Как читать по-итальянски: c и ch, g и gh, gn, gli, sc, двойные согласные и ударение. Объяснения для говорящих по-русски, транскрипция кириллицей, примеры с картинками.', 'How to read Italian: c and ch, g and gh, gn, gli, sc, double consonants and stress. Explained for English speakers, with an easy pronunciation guide and picture examples.'));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={`${SITE}/${l}-it/suoni`} />
	<link rel="alternate" hreflang="ru" href={`${SITE}/ru-it/suoni`} />
	<link rel="alternate" hreflang="en" href={`${SITE}/en-it/suoni`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:locale" content={l === 'ru' ? 'ru_RU' : 'en_GB'} />
</svelte:head>

<h1>{x('', 'Звуки итальянского', 'The sounds of Italian')}</h1>
<p class="lead">
	{x('', 'Хорошая новость: итальянский читается почти так, как пишется. Нужно запомнить всего несколько правил — они все здесь, по одному на страницу, с примерами и транскрипцией кириллицей. Ударный слог отмечен знаком ́.', 'Good news: Italian is read almost exactly as it is written. You only need a few rules, and they are all here, one per page, with examples and an easy pronunciation guide. The stressed syllable is in CAPITALS.')}
</p>

<div class="panels">
	<GamePanel href={`/${l}-it/suoni/leggi`} icon="penna" letter="Ci" title={x('', 'Читать и писать', 'Reading and writing')} desc={x('', 'Шаг за шагом: собираете слоги, строите слова, обводите буквы пальцем.', 'Step by step: join letters into syllables, build words, trace the letters with your finger.')} go={x('', 'Начать', 'Start')} />
</div>

{#each groups as g (g.id)}
	<h2>{g.label}</h2>
	<ul class="grid" style={`--c:${g.color}`}>
		{#each g.list as s (s.slug)}
			<li>
				<a href={`/${l}-it/suoni/${s.slug}`}>
					<span class="let" lang="it">{s.letters}</span>
					<span class="ex" lang="it">{s.ex[0]?.it}</span>
					<span class="tr">{s.ex[0]?.tr}</span>
				</a>
			</li>
		{/each}
	</ul>
{/each}

<p class="cta">
	{x('', 'Примеры взяты из иллюстрированных книжек на двух языках, по которым вся семья учит итальянский и русский.', 'The examples come from our bilingual picture books, which the whole family uses to learn Italian and English together.')}
	<a href={`/${l}-it`}>{x('', 'Курс итальянского', 'The Italian course')} →</a>
</p>

<style>
	h1 { font-size: 1.6rem; margin: 0.5rem 0; }
	h2 { font-size: 1.1rem; margin: 1.3rem 0 0.5rem; }
	.lead { color: #4b5563; }
	.grid { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 0.5rem; }
	.grid a { display: flex; flex-direction: column; align-items: center; text-align: center; background: white; border-bottom: 5px solid var(--c); border-radius: 14px; padding: 0.5rem; text-decoration: none; color: inherit; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); height: 100%; }
	.let { font-size: 1.15rem; font-weight: 800; color: var(--c); }
	.ex { font-weight: 700; }
	.tr { color: #92400e; font-size: 0.85rem; font-style: italic; }
	.cta { color: #4b5563; font-size: 0.9rem; margin: 1.5rem 0 2rem; }
	.panels { margin: 0.8rem 0 1.2rem; max-width: 560px; }
</style>
