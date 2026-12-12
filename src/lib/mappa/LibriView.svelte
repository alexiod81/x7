<script lang="ts">
	/** «Libri»: i sette volumi dell'isola. La porta dal QR resta /r/N/PP (indirizzi stampati, mai cambiati). */
	import type { PairId } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { TAPPE, tappaName, type Libro } from '#lib/mappa.svelte';
	let { t, books, lead }: { t: PairId; books: Libro[]; lead?: string } = $props();
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const b = $derived(`/${t}`);
</script>

<h1>{L('I libri', 'Книги', 'The books')} · {L('Il segreto dell’isola di Paroloop', 'Тайна острова Паролуп', 'The Secret of Paroloop Island')}</h1>
<p class="lead">{lead ?? L('Scansiona il QR di una pagina o scegli qui: ogni pagina si legge e si ascolta, poi sotto trovi le parole e il passo dopo.', 'Отсканируй QR-код страницы или выбери здесь: каждую страницу можно читать и слушать, а внизу — слова и следующий шаг.', 'Scan a page’s QR code or pick one here: read and listen to every page, then find the words and the next step below it.')}</p>
<ul class="vols">
	{#each books as x (x.v)}
		<li class:soon={!x.readable}>
			<span class="num">{x.v}</span>
			<div>
				<strong lang={x.lang}>{x.title}</strong>{#if x.sub} <small>{x.sub}</small>{/if}
				<div class="links">
					{#if x.readable}
						<a href={`${b}/r/${x.v}`}>{L('Leggi e ascolta', 'Читать и слушать', 'Read and listen')}</a>
						<a href={`${b}/carte/${x.v}`}>{L('Carte parola', 'Карточки', 'Word cards')}</a>
						<a href={`${b}/mappa/${x.v}`}>{L('Tappa', 'Этап', 'Stop')} {x.v} · {tappaName(x.v)}</a>
					{:else}
						<span class="when">{L('In arrivo', 'Скоро', 'Coming soon')}</span>
					{/if}
				</div>
			</div>
		</li>
	{/each}
</ul>

<style>
	h1 { font-size: 1.5rem; margin: 0.4rem 0; }
	.lead { color: #4b5563; }
	.vols { list-style: none; padding: 0; display: grid; gap: 0.6rem; }
	.vols li { display: flex; gap: 0.9rem; align-items: center; background: white; border: 3px solid var(--ink); border-radius: 16px; padding: 0.7rem 0.9rem; }
	.num { flex: none; width: 2.6rem; height: 2.6rem; border-radius: 50%; background: var(--cta); border: 3px solid var(--ink); display: grid; place-items: center; font-weight: 800; }
	.links { display: flex; flex-wrap: wrap; gap: 0.3rem 1rem; margin-top: 0.2rem; }
	small { color: var(--muted); }
	.soon { opacity: 0.6; }
	.when { color: var(--muted); font-size: 0.9rem; }
</style>
