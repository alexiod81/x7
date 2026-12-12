<script lang="ts">
	/** «Esplora»: tutto il resto, per i curiosi. Niente sparisce; quello che fai qui segna i passi sulla mappa. */
	import type { PairId } from '#lib/pairs';
	import { getPair } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { faroHref } from '#lib/mappa.svelte';
	import ExploreIcon, { type IconKey } from './ExploreIcon.svelte';
	import SeoLinks from '../seo/SeoLinks.svelte';
	let { t }: { t: PairId } = $props();
	type I = { k: IconKey; href: string; t: [string, string, string]; d: [string, string, string] };
	const b = $derived(`/${t}`);
	const fromIt = $derived(getPair(t)!.from === 'it');
	const items = $derived.by(() => {
		const x: I[] = [
			{ k: 'giochi', href: `${b}/giochi`, t: ['Giochi', 'Игры', 'Games'], d: ['tutti i giochi', 'все игры', 'all the games'] },
			{ k: 'libri', href: `${b}/libri`, t: ['I libri', 'Книги', 'The books'], d: ['ogni pagina da leggere e ascoltare', 'каждую страницу можно читать и слушать', 'read and listen to every page'] },
			{ k: 'carte', href: `${b}/parole`, t: ['Carte parola', 'Карточки', 'Word cards'], d: ['per categoria, con parole collegate', 'по темам, со связанными словами', 'by topic, with related words'] },
			{ k: 'basi', href: `${b}/basi`, t: ['Le basi di Lup', 'Основы Лупа', 'Lup’s basics'], d: ['le regole di base, una per scheda', 'основные правила, по одному на карточку', 'the basic rules, one per card'] },
			{ k: 'percorso', href: `${b}/percorso`, t: ['Percorso A1', 'Курс A1', 'A1 course'], d: ['tutte le unità in elenco', 'все уроки списком', 'all the units in a list'] },
			{ k: 'ripasso', href: `${b}/ripasso`, t: ['Ripasso libero', 'Повторение', 'Free review'], d: ['quando vuoi, 5 minuti', 'когда хочешь, 5 минут', 'whenever you like, 5 minutes'] }
		];
		if (fromIt) {
			x.splice(1, 0,
				{ k: 'parla', href: `${b}/parla`, t: ['Parla', '', ''], d: ['dici la parola, Lup ascolta la pronuncia', '', ''] },
				{ k: 'chiedi', href: `${b}/chiedi`, t: ['Chiedi a Lup', '', ''], d: ['la chat: domande sul corso', '', ''] }
			);
		}
		if (t === 'it-ru') {
			x.push({ k: 'alfabeto', href: '/it-ru/alfabeto', t: ['Alfabeto russo', '', ''], d: ['gratis, ogni lettera con l’audio', '', ''] });
			x.push({ k: 'leggi', href: '/it-ru/alfabeto/leggi', t: ['Leggi e scrivi', '', ''], d: ['sillabe, parole, lettere da tracciare', '', ''] });
		} else {
			x.push({ k: 'suoni', href: `${b}/suoni`, t: ['I suoni', 'Звуки', 'The sounds'], d: ['come si legge e si pronuncia', 'как читать и произносить', 'how to read and say it'] });
			if (!fromIt) x.push({ k: 'leggi', href: `${b}/suoni/leggi`, t: ['', 'Читаем и пишем', 'Read and write'], d: ['', 'слоги, слова, буквы', 'syllables, words, letters'] });
		}
		x.push({ k: 'ponte', href: `/ponte/${getPair(t)!.sub}`, t: ['Il ponte', 'Мостик', 'The bridge'], d: ['in due, ognuno nella sua lingua', 'вдвоём, каждый на своём языке', 'for two, each in their language'] });
		const f = faroHref(t);
		if (f) x.push({ k: 'test', href: f, t: ['Test A1', 'Тест A1', 'A1 test'], d: ['il faro, quando vuoi', 'маяк, когда захочешь', 'the lighthouse, whenever you like'] });
		return x;
	});
	const L3 = (a: [string, string, string]) => tr3({ it: a[0], ru: a[1] || a[0], en: a[2] || a[0] });
</script>

<h1>{tr3({ it: 'Esplora', ru: 'Обзор', en: 'Explore' })}</h1>
<p class="lead">{tr3({ it: 'Tutto quello che c’è, per seguire la curiosità. Quello che fai qui segna i passi sulla mappa.', ru: 'Всё, что есть, — по любопытству. Что делаешь здесь, отмечается на карте.', en: 'Everything there is, to follow your curiosity. What you do here ticks the steps on the map.' })}</p>
<div class="grid">
	{#each items as i (i.href)}
		<a href={i.href} class={`c-${i.k}`}><span class="ic"><ExploreIcon k={i.k} /></span><span class="tx"><strong>{L3(i.t)}</strong><small>{L3(i.d)}</small></span></a>
	{/each}
</div>
{#if t === 'it-en' || t === 'it-ru'}<SeoLinks lang={t === 'it-en' ? 'en' : 'ru'} title="Pagine veloci, gratis per tutti" />{:else if t === 'en-it'}<SeoLinks lang="it" title="Quick free pages for everyone" />{/if}

<style>
	h1 { font-size: 1.6rem; margin: 0.4rem 0; }
	.lead { color: #4b5563; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 0.7rem; }
	a { display: flex; align-items: center; gap: 0.7rem; background: white; border: 2px solid var(--ink); border-radius: 18px; padding: 0.55rem 0.8rem 0.55rem 0.55rem; text-decoration: none; color: var(--ink); box-shadow: 3px 3px 0 var(--ink); transition: transform 0.12s, box-shadow 0.12s; }
	a:hover, a:focus-visible { transform: translate(-1px, -2px); box-shadow: 4px 5px 0 var(--ink); }
	a:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--ink); }
	.ic { flex: none; width: 60px; height: 60px; border-radius: 16px; display: grid; place-items: center; background: #fff3c4; border: 2px solid var(--ink); }
	.c-carte .ic, .c-suoni .ic { background: #e0efff; }
	.c-basi .ic, .c-ripasso .ic { background: #dcf7e3; }
	.c-giochi .ic { background: #ece6ff; }
	.c-parla .ic, .c-percorso .ic { background: #ffe4ec; }
	.c-ponte .ic, .c-test .ic { background: #dff1ff; }
	.tx { min-width: 0; }
	strong { display: block; font-family: 'Baloo 2', sans-serif; font-size: 1.12rem; line-height: 1.15; }
	small { display: block; color: var(--muted); line-height: 1.25; }
</style>
