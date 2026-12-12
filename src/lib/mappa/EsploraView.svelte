<script lang="ts">
	/** «Esplora»: tutto il resto, per i curiosi. Niente sparisce; quello che fai qui segna i passi sulla mappa. */
	import type { PairId } from '#lib/pairs';
	import { getPair } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { faroHref } from '#lib/mappa.svelte';
	let { t }: { t: PairId } = $props();
	type I = { href: string; t: [string, string, string]; d: [string, string, string] };
	const b = $derived(`/${t}`);
	const fromIt = $derived(getPair(t)!.from === 'it');
	const items = $derived.by(() => {
		const x: I[] = [
			{ href: `${b}/libri`, t: ['I libri', 'Книги', 'The books'], d: ['ogni pagina da leggere e ascoltare', 'каждую страницу можно читать и слушать', 'read and listen to every page'] },
			{ href: `${b}/parole`, t: ['Carte parola', 'Карточки', 'Word cards'], d: ['per categoria, con parole collegate', 'по темам, со связанными словами', 'by topic, with related words'] },
			{ href: `${b}/basi`, t: ['Le basi di Lup', 'Основы Лупа', 'Lup’s basics'], d: ['le regole di base, una per scheda', 'основные правила, по одному на карточку', 'the basic rules, one per card'] },
			{ href: `${b}/percorso`, t: ['Percorso A1', 'Курс A1', 'A1 course'], d: ['tutte le unità in elenco', 'все уроки списком', 'all the units in a list'] },
			{ href: `${b}/giochi`, t: ['Giochi', 'Игры', 'Games'], d: ['tutti i giochi', 'все игры', 'all the games'] },
			{ href: `${b}/ripasso`, t: ['Ripasso libero', 'Повторение', 'Free review'], d: ['quando vuoi, 5 minuti', 'когда хочешь, 5 минут', 'whenever you like, 5 minutes'] }
		];
		if (t === 'it-ru') {
			x.push({ href: '/it-ru/alfabeto', t: ['Alfabeto russo', '', ''], d: ['gratis, ogni lettera con l’audio', '', ''] });
			x.push({ href: '/it-ru/alfabeto/leggi', t: ['Leggi e scrivi', '', ''], d: ['sillabe, parole, lettere da tracciare', '', ''] });
		} else {
			x.push({ href: `${b}/suoni`, t: ['I suoni', 'Звуки', 'The sounds'], d: ['come si legge e si pronuncia', 'как читать и произносить', 'how to read and say it'] });
			if (!fromIt) x.push({ href: `${b}/suoni/leggi`, t: ['', 'Читаем и пишем', 'Read and write'], d: ['', 'слоги, слова, буквы', 'syllables, words, letters'] });
		}
		if (fromIt) {
			x.push({ href: `${b}/parla`, t: ['Parla: che cos’è?', '', ''], d: ['dici la parola, Lup ascolta la pronuncia', '', ''] });
			x.push({ href: `${b}/chiedi`, t: ['Chiedi a Lup', '', ''], d: ['domande sul corso, per iscritto', '', ''] });
		}
		x.push({ href: `/ponte/${getPair(t)!.sub}`, t: ['Il ponte', 'Мостик', 'The bridge'], d: ['in due, ognuno nella sua lingua', 'вдвоём, каждый на своём языке', 'for two, each in their language'] });
		const f = faroHref(t);
		if (f) x.push({ href: f, t: ['Test A1', 'Тест A1', 'A1 test'], d: ['il faro, quando vuoi', 'маяк, когда захочешь', 'the lighthouse, whenever you like'] });
		return x;
	});
	const L3 = (a: [string, string, string]) => tr3({ it: a[0], ru: a[1] || a[0], en: a[2] || a[0] });
</script>

<h1>{tr3({ it: 'Esplora', ru: 'Обзор', en: 'Explore' })}</h1>
<p class="lead">{tr3({ it: 'Tutto quello che c’è, per seguire la curiosità. Quello che fai qui segna i passi sulla mappa.', ru: 'Всё, что есть, — по любопытству. Что делаешь здесь, отмечается на карте.', en: 'Everything there is, to follow your curiosity. What you do here ticks the steps on the map.' })}</p>
<div class="grid">
	{#each items as i (i.href)}
		<a href={i.href}><strong>{L3(i.t)}</strong><small>{L3(i.d)}</small></a>
	{/each}
</div>

<style>
	h1 { font-size: 1.6rem; margin: 0.4rem 0; }
	.lead { color: #4b5563; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 0.5rem; }
	a { display: block; background: white; border: 2px solid var(--ink); border-radius: 14px; padding: 0.6rem 0.8rem; text-decoration: none; color: var(--ink); min-height: 60px; }
	small { display: block; color: var(--muted); }
</style>
