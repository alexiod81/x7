<script lang="ts">
	import LoginGate from '../../../lib/LoginGate.svelte';
	import Chtoeto, { type Item } from '../../../lib/Chtoeto.svelte';
	import { account, hasCourse } from '#lib/account.svelte';
	import { wordsEn, hasTextEn, PUBLISHED_EN } from '#lib/en';
	import { enState } from '#lib/enstate.svelte';
	import { isThing, sayEn } from '#lib/frasi';

	// prima le parole dei libri, poi le altre del percorso; niente costrutti (to be, -ing…): qui si dicono oggetti e azioni
	const items = $derived.by<Item[]>(() => {
		void enState.ready;
		if (!account.ready || !hasCourse('en')) return [];
		const ok = wordsEn.filter((w) => hasTextEn(w) && w.img && isThing(w, w.en));
		const book = ok.filter((w) => w.book_vol && (PUBLISHED_EN.length ? PUBLISHED_EN.includes(w.book_vol) : w.book_vol <= 2));
		return [...book, ...ok.filter((w) => !book.includes(w))]
			.slice(0, 60)
			.map((w) => ({ concept: w.concept, word: w.en, tr: w.tr, it: w.it, img: w.img!, ...sayEn(w.en, w.tr) }));
	});
</script>

<svelte:head><title>Paroloop · What is it?</title></svelte:head>

<h1 lang="en-GB">What is it? <small>Che cos’è?</small></h1>
<LoginGate what="«What is it?»" paid course="en">
	<p class="hint">Guarda il disegno e rispondi con la frase intera, in inglese britannico: <b lang="en-GB">It’s a …</b> (<i>its e</i>, «è un…»). Ti dico come l’hai pronunciata suono per suono; poi puoi riprovare. L’audio modello arriva con le voci inglesi.</p>
	<Chtoeto {items} pair="en-it" ask="What is it?" hint="It’s a …?" />
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	h1 small { font-size: 0.9rem; color: #6b7280; font-weight: 400; }
	.hint { color: #6b7280; font-size: 0.9rem; }
</style>
