<script lang="ts">
	import { base, bookVols, getVolume, type VolumeIt } from '#lib/italiano';
	import { account, hasCourse } from '#lib/account.svelte';
	import { tr3 } from '#lib/i18n.svelte';
	import { SITE } from '#lib/site';
	import Flag from '../../lib/Flag.svelte';
	let { data } = $props();
	const l = $derived(data.l);
	const B = $derived(base(l));
	let vols = $state<VolumeIt[]>([]);
	$effect(() => {
		void Promise.all(bookVols(l).map((v) => getVolume(l, v))).then((x) => (vols = x.filter(Boolean) as VolumeIt[]));
	});
	const T = {
		title: { it: '', ru: 'Итальянский для русскоязычных: с нуля до A1, вместе с детьми · Paroloop', en: 'Italian for English speakers: from zero to A1, together with your children · Paroloop' },
		desc: { it: '', ru: 'Итальянский язык для русскоговорящих родителей и детей в Италии: книги с картинками на двух языках, произношение русскими буквами, карточки, игры и курс A1 с объяснениями на русском.', en: 'Italian for English-speaking parents and children: bilingual picture books, easy pronunciation, word cards, games and an A1 course explained in English.' },
		where: { it: '', ru: 'Итальянский · объяснения на русском', en: 'Italian · explained in English' },
		h1: { it: '', ru: 'Итальянский для всей семьи', en: 'Italian for the whole family' },
		lead: { it: '', ru: 'Для мам и пап, которые говорят по-русски и живут в Италии (или собираются). Те же книги, что читают ваши дети, — только теперь вы учите итальянский, а они русский. С нуля (A0) до A1, произношение написано русскими буквами с ударением.', en: 'For parents who speak English and want Italian at home. The same books your children read — but now you learn Italian while they learn English. From zero (A0) to A1, with easy pronunciation and the stress marked.' },
		how_h: { it: '', ru: 'Как это работает в семье', en: 'How it works at home' },
		how: { it: '', ru: 'Каждый член семьи — свой профиль. Ребёнок учит русский (курс «Русский»), мама или папа — итальянский (этот курс). Подписка «Семья» одна на всех и работает в обе стороны.', en: 'Each family member has a profile. Children learn English (the “English” course), parents learn Italian (this course). One Family subscription covers everyone, in both directions.' },
		sounds: { it: '', ru: 'Звуки итальянского', en: 'Sounds of Italian' },
		sounds_d: { it: '', ru: 'Бесплатно: как читать ci, gli, gn, sc, ударение, и игра «читаем и пишем».', en: 'Free: how to read ci, gli, gn, sc, the stress, and a read-and-write game.' },
		path: { it: '', ru: 'Курс A1', en: 'A1 course' },
		path_d: { it: '', ru: 'Луп объясняет грамматику по-русски, диалоги и упражнения.', en: 'Lup explains the grammar in English, with dialogues and exercises.' },
		basics: { it: '', ru: 'Основы', en: 'Basics' },
		basics_d: { it: '', ru: 'Артикли, род, множественное число, глаголы — с нуля.', en: 'Articles, gender, plurals, verbs — from scratch.' },
		review: { it: '', ru: 'Повторение 5 минут', en: '5-minute review' },
		review_d: { it: '', ru: 'Карточки на сегодня: сначала слова из книг.', en: 'Today’s cards, words from the books first.' },
		games: { it: '', ru: 'Игры', en: 'Games' },
		games_d: { it: '', ru: 'Значение, пропущенная буква, фраза из книги, напиши слово.', en: 'Meaning, missing letter, sentence from the book, write the word.' },
		bridge: { it: '', ru: 'Мостик: игра для родителя и ребёнка', en: 'The bridge: a game for parent and child' },
		bridge_d: { it: '', ru: 'Картинка — каждый называет её на своём языке.', en: 'A picture — each of you says it in your own language.' },
		books: { it: '', ru: 'Книги серии «Тайна острова Паролуп»', en: 'The books · The Secret of Paroloop Island' },
		books_d: { it: '', ru: 'Каждую страницу можно читать здесь: итальянский текст, произношение и русский перевод.', en: 'Read every page here: the Italian text, pronunciation and the English translation.' },
		read: { it: '', ru: 'Читать', en: 'Read' },
		cards: { it: '', ru: 'Карточки', en: 'Cards' },
		all_cards: { it: '', ru: 'Все карточки по темам', en: 'All the cards by topic' },
		sub_ok: { it: '', ru: '✅ подписка активна', en: '✅ subscription active' },
		sub_no: { it: '', ru: 'без подписки', en: 'no subscription' }
	};
	const x = (k: keyof typeof T) => tr3(T[k], l);
</script>

<svelte:head>
	<title>{x('title')}</title>
	<meta name="description" content={x('desc')} />
	<link rel="canonical" href={`${SITE}${B}`} />
	<meta property="og:title" content={x('title')} />
	<meta property="og:description" content={x('desc')} />
	<meta property="og:locale" content={l === 'ru' ? 'ru_RU' : 'en_GB'} />
	<link rel="alternate" hreflang="ru" href={`${SITE}/ru-it`} />
	<link rel="alternate" hreflang="en" href={`${SITE}/en-it`} />
</svelte:head>

<p class="where"><Flag c={l} /> → <Flag c="it" /> {x('where')}{#if account.session} · {hasCourse(l) ? x('sub_ok') : x('sub_no')}{/if}</p>
<h1>{x('h1')}</h1>
<p class="lead">{x('lead')}</p>

<div class="now">
	<a href={`${B}/suoni`}><strong>{x('sounds')}</strong><small>{x('sounds_d')}</small></a>
	<a href={`${B}/basi`}><strong>{x('basics')}</strong><small>{x('basics_d')}</small></a>
	<a href={`${B}/percorso`}><strong>{x('path')}</strong><small>{x('path_d')}</small></a>
	<a href={`${B}/ripasso`}><strong>{x('review')}</strong><small>{x('review_d')}</small></a>
	<a href={`${B}/giochi`}><strong>{x('games')}</strong><small>{x('games_d')}</small></a>
	<a href={`/ponte/${l}`} class="fam"><strong>🌉 {x('bridge')}</strong><small>{x('bridge_d')}</small></a>
</div>

<h2>{x('how_h')}</h2>
<p class="lead">{x('how')}</p>

<h2>{x('books')}</h2>
<p class="lead">{x('books_d')}</p>
<ul class="vols">
	{#each vols as v (v.volume)}
		<li>
			<span class="num">{v.volume}</span>
			<div>
				<strong lang="it">{v.title_it}</strong>{#if v.title_nat} <small>{v.title_nat}</small>{/if}
				<div class="links">
					<a href={`${B}/r/${v.volume}`}>{x('read')}</a>
					<a href={`${B}/carte/${v.volume}`}>{x('cards')}</a>
				</div>
			</div>
		</li>
	{/each}
</ul>
<p><a href={`${B}/parole`}>{x('all_cards')}</a></p>

<style>
	.where { color: #6b7280; font-size: 0.85rem; margin: 0.4rem 0 0; }
	h1 { font-size: 1.6rem; margin: 0.2rem 0; }
	.lead { color: #4b5563; }
	.now { display: grid; gap: 0.6rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin: 1rem 0; }
	.now a { display: block; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.8rem 1rem; text-decoration: none; color: inherit; }
	.now a.fam { background: #fff3c4; }
	.now small { display: block; color: #6b7280; }
	h2 { font-size: 1.2rem; margin: 1.2rem 0 0.2rem; }
	.vols { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
	.vols li { display: flex; gap: 0.8rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.6rem 0.9rem; }
	.num { font-family: var(--head); font-size: 1.6rem; font-weight: 800; width: 2rem; text-align: center; }
	small { color: #6b7280; }
	.links { display: flex; gap: 0.9rem; margin-top: 0.2rem; }
</style>
