<script lang="ts">
	import { words, base, PUBLISHED, type L } from '#lib/italiano';
	import { hasCourse } from '#lib/account.svelte';
	import { tr3 } from '#lib/i18n.svelte';
	import WordCardIt from '../../../../../lib/WordCardIt.svelte';
	import LoginGate from '../../../../../lib/LoginGate.svelte';
	import Speed from '../../../../../lib/Speed.svelte';
	let { data } = $props();
	const l = $derived(data.l as L);
	const v = $derived(data.volume);
	const all = $derived(words(l));
	const book = $derived(all.filter((w) => w.book_vol === v));
	const more = $derived(all.filter((w) => w.volume === v && w.book_vol !== v));
	const T = {
		h: { it: '', ru: 'Карточки · итальянский', en: 'Word cards · Italian' },
		what: { it: '', ru: 'карточки слов', en: 'the word cards' },
		hint: { it: '', ru: 'Нажмите на карточку, чтобы перевернуть; 🔊 — послушать. Синяя полоска — мужской род, красная — женский.', en: 'Tap a card to flip it; 🔊 to listen. Blue stripe = masculine, red = feminine.' },
		free: { it: '', ru: 'Слова из вышедших книг бесплатны с аккаунтом, остальные — по подписке.', en: 'Words from published books are free with an account, the others come with the subscription.' },
		book: { it: '', ru: '📖 В книге', en: '📖 In the book' },
		more: { it: '', ru: '➕ Ещё слова на эту тему', en: '➕ More words on this topic' },
		all: { it: '', ru: 'Все карточки по темам', en: 'All the cards by topic' },
		back: { it: '', ru: 'Вернуться к книге', en: 'Back to the book' }
	};
	const x = (k: keyof typeof T) => tr3(T[k], l);
</script>

<svelte:head><title>Paroloop · Italiano · {v}</title></svelte:head>

<h1>{x('h')}</h1>
<LoginGate what={x('what')}>
	<nav class="vols">
		{#each [1, 2, 3, 4, 5, 6, 7] as n (n)}<a href={`${base(l)}/carte/${n}`} class:active={n === v}>{n}</a>{/each}
	</nav>
	<p class="hint">{x('hint')} {#if !hasCourse(l === 'ru' ? 'itru' : 'iten')}{x('free')}{/if}</p>
	<p><Speed /></p>
	<h2>{x('book')} ({book.length})</h2>
	<div class="grid">{#each book as w (w.concept)}<WordCardIt {w} {l} />{/each}</div>
	{#if more.length}
		<h2>{x('more')} ({more.length})</h2>
		<div class="grid">{#each more as w (w.concept)}<WordCardIt {w} {l} />{/each}</div>
	{/if}
	<p class="hint"><a href={`${base(l)}/parole`}>{x('all')}</a> · <a href={`${base(l)}/r/${v}`}>{x('back')}</a></p>
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.05rem; margin: 1.2rem 0 0.5rem; }
	.vols { display: flex; gap: 0.4rem; flex-wrap: wrap; }
	.vols a { width: 2.3rem; height: 2.3rem; border-radius: 50%; display: grid; place-items: center; background: white; text-decoration: none; font-weight: 700; box-shadow: 0 1px 3px rgb(0 0 0 / 0.1); }
	.vols a.active { background: #1f6fb2; color: white; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.7rem; }
</style>
