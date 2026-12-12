<script lang="ts">
	import { words, categories, base, isFree, type L } from '#lib/italiano';
	import { hasCourse } from '#lib/account.svelte';
	import { tr3 } from '#lib/i18n.svelte';
	let { data } = $props();
	const l = $derived(data.l as L);
	const groups = $derived(categories(l).map((c) => ({ c, ws: words(l).filter((w) => w.cat === c.id) })).filter((g) => g.ws.length));
	const T = {
		h: { it: '', ru: 'Карточки по темам · итальянский', en: 'Cards by topic · Italian' },
		hint: { it: '', ru: 'Слова из вышедших книг бесплатны с аккаунтом, остальные открываются по подписке.', en: 'Words from published books are free with an account, the others open with the subscription.' },
		n: { it: '', ru: 'карточек', en: 'cards' },
		free: { it: '', ru: 'бесплатно', en: 'free' }
	};
	const x = (k: keyof typeof T) => tr3(T[k], l);
</script>

<svelte:head><title>Paroloop · Italiano · {x('h')}</title></svelte:head>

<h1>{x('h')}</h1>
{#if !hasCourse(l === 'ru' ? 'itru' : 'iten')}<p class="hint">{x('hint')}</p>{/if}
<ul class="cats">
	{#each groups as g (g.c.id)}
		<li>
			<a href={`${base(l)}/parole/${g.c.id}`}>
				<span class="e">{g.c.emoji}</span>
				<strong>{g.c.name}</strong>
				<span class="n">{g.ws.length} {x('n')}{#if !hasCourse(l === 'ru' ? 'itru' : 'iten') && g.ws.some((w) => isFree(l, w))} · {g.ws.filter((w) => isFree(l, w)).length} {x('free')}{/if}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.cats { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.6rem; }
	.cats a { display: flex; flex-direction: column; gap: 0.15rem; background: white; border-radius: 16px; padding: 0.7rem 0.9rem; text-decoration: none; color: inherit; box-shadow: 0 1px 4px rgb(0 0 0 / 0.08); }
	.e { font-size: 1.6rem; }
	.n { color: #6b7280; font-size: 0.85rem; }
</style>
