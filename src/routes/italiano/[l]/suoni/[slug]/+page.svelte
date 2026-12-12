<script lang="ts">
	import { groupsIt } from '#lib/suoniIt';
	import { speakIt } from '#lib/italiano';
	import { SITE } from '#lib/site';
	import { tr3 } from '#lib/i18n.svelte';
	import Pronuncia from '../../../../../lib/Pronuncia.svelte';
	import Speed from '../../../../../lib/Speed.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const s = $derived(data.s);
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en }, l);
	const g = $derived(groupsIt(l)[s.group]);
	let pick = $state(0);
	const pw = $derived(s.ex[Math.min(pick, s.ex.length - 1)]);
	const words = $derived(s.ex.map((e) => e.it).join(', '));
	const title = $derived(x('', `Как читается ${s.letters} в итальянском: произношение и примеры (${words})`, `How to pronounce ${s.letters} in Italian: rules and examples (${words})`));
	const desc = $derived(`${s.how} ${x('', 'Примеры', 'Examples')}: ${words}.`);
	const url = $derived(`${SITE}/italiano/${l}/suoni/${s.slug}`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={url} />
	<link rel="alternate" hreflang="ru" href={`${SITE}/italiano/ru/suoni/${s.slug}`} />
	<link rel="alternate" hreflang="en" href={`${SITE}/italiano/en/suoni/${s.slug}`} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={url} />
	<meta property="og:locale" content={l === 'ru' ? 'ru_RU' : 'en_GB'} />
</svelte:head>

<p class="crumb"><a href={`/italiano/${l}/suoni`}>{x('', 'Звуки итальянского', 'The sounds of Italian')}</a> › {s.letters}</p>

<article style={`--c:${g.color}`}>
	<h1>{x('', 'Как читается', 'How to say')} <span lang="it">{s.letters}</span></h1>
	<p class="how">{s.how}</p>
	{#if s.trap}<p class="trap">⚠️ {s.trap}</p>{/if}

	<h2>{x('', 'Слова с этим звуком', 'Words with this sound')}</h2>
	<p class="row"><Speed /></p>
	<ul class="ex">
		{#each s.ex as e (e.it)}
			<li>
				<button type="button" onclick={() => speakIt(e.it)}>
					{#if e.img}<img src={e.img} alt={e.nat} loading="lazy" width="64" height="64" />{:else}<span class="letter">🔊</span>{/if}
					<span class="it" lang="it">{e.it}</span>
					<span class="tr">{e.tr}</span>
					<span class="nat">{e.nat}</span>
				</button>
			</li>
		{/each}
	</ul>
	<p class="note">{x('', '🔊 Нажмите на слово, чтобы услышать его (голос устройства).', '🔊 Tap a word to hear it (your device’s voice).')}</p>

	{#if s.pairs.length}
		<h2>{x('', 'Не перепутайте', 'Don’t mix them up')}</h2>
		<ul class="pairs">
			{#each s.pairs as p (p.join())}
				<li><button type="button" lang="it" onclick={() => speakIt(p[0])}>{p[0]}</button> ≠ <button type="button" lang="it" onclick={() => speakIt(p[1])}>{p[1]}</button></li>
			{/each}
		</ul>
	{/if}

	{#if pw}
		<h2>{x('', 'Потренируйтесь: скажите слово', 'Practise: say the word')}</h2>
		<p class="pick">
			{#each s.ex as e, k (e.it)}<button type="button" class:on={k === pick} onclick={() => (pick = k)} lang="it">{e.it}</button>{/each}
		</p>
		<Pronuncia text={pw.it} pair={l === 'ru' ? 'it-ru' : 'it-en'} onplay={() => speakIt(pw.it)} />
	{/if}

	<p class="cta">
		{x('', 'Это часть курса итальянского для русскоязычных семей: книжки на двух языках, карточки, игры и курс A1, все объяснения по-русски.', 'This is part of the Italian course for English-speaking families: bilingual picture books, word cards, games and an A1 course, all explained in English.')}
		<a href={`/italiano/${l}`}>{x('', 'Посмотреть курс', 'See the course')} →</a>
	</p>

	<nav class="pn">
		{#if data.prev}<a href={`/italiano/${l}/suoni/${data.prev.slug}`} lang="it">← {data.prev.letters}</a>{:else}<span></span>{/if}
		<a href={`/italiano/${l}/suoni`}>{x('', 'Все звуки', 'All the sounds')}</a>
		{#if data.next}<a href={`/italiano/${l}/suoni/${data.next.slug}`} lang="it">{data.next.letters} →</a>{:else}<span></span>{/if}
	</nav>
</article>

<style>
	.crumb { font-size: 0.9rem; margin: 0.3rem 0; }
	h1 { font-size: 1.45rem; margin: 0.4rem 0 0.6rem; }
	h1 span { color: var(--c); }
	h2 { font-size: 1.1rem; margin: 1.4rem 0 0.6rem; }
	.how { background: white; border-left: 6px solid var(--c); border-radius: 12px; padding: 0.8rem 1rem; font-size: 1.05rem; line-height: 1.5; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.trap { background: #fff7e6; border-radius: 12px; padding: 0.6rem 0.9rem; }
	.row { margin: 0.2rem 0 0.5rem; }
	.note { color: #6b7280; font-size: 0.85rem; }
	.ex { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 0.6rem; }
	.ex button { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 0.2rem; background: white; border: none; border-radius: 16px; padding: 0.7rem; box-shadow: 0 2px 6px rgb(0 0 0 / 0.08); font: inherit; cursor: pointer; }
	.ex img { width: 64px; height: 64px; object-fit: contain; }
	.letter { width: 56px; height: 56px; border-radius: 50%; background: var(--c); color: white; display: grid; place-items: center; font-size: 1.5rem; margin: 4px; }
	.it { font-size: 1.2rem; font-weight: 700; }
	.tr { color: #92400e; font-style: italic; font-size: 0.9rem; }
	.nat { font-size: 0.9rem; }
	.pairs { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.pairs li { background: white; border-radius: 999px; padding: 0.3rem 0.8rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.pairs button, .pick button { border: none; background: none; font: inherit; font-weight: 700; cursor: pointer; color: var(--blue); }
	.pick { display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.pick button { border: 2px solid #e5e7eb; background: white; border-radius: 999px; padding: 0.3rem 0.8rem; color: inherit; font-weight: 400; }
	.pick button.on { border-color: var(--c); font-weight: 700; }
	.cta { color: #4b5563; font-size: 0.9rem; margin-top: 1.2rem; }
	.pn { display: flex; justify-content: space-between; margin: 1.2rem 0 2rem; }
	.pn a { background: white; border-radius: 999px; padding: 0.4rem 0.9rem; text-decoration: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
</style>
