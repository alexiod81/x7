<script lang="ts">
	import Speed from '../../../lib/Speed.svelte';
	import LoginGate from '../../../lib/LoginGate.svelte';
	import Chtoeto, { type Item } from '../../../lib/Chtoeto.svelte';
	import { account, hasCourse } from '#lib/account.svelte';
	import { courseWords, playWord, wordAudioUrl } from '#lib/content';
	import { isThing, sayRu } from '#lib/frasi';
	const ETO = 'C-105'; // «э́то»: il modello è «Это» + la parola

	// prima le parole dei libri pubblicati, poi quelle del percorso A0→A1 (solo con disegno e audio modello)
	const items = $derived.by<Item[]>(() => {
		void account.profile;
		if (!account.ready || !hasCourse('ru')) return [];
		return courseWords()
			.filter((w) => w.img && wordAudioUrl(w.concept) && isThing(w, w.ru))
			.slice(0, 60)
			.map((w) => ({ concept: w.concept, word: w.ru, tr: w.tr, it: w.it, img: w.img!, ...sayRu(w.ru, w.tr) }));
	});
</script>

<svelte:head><title>Paroloop · Что это?</title></svelte:head>

<h1 lang="ru">Что это? <small>Che cos’è?</small></h1>
<p class="speedrow"><Speed /></p>
<LoginGate what="«Что это?»" paid course="ru">
	<p class="hint">Guarda il disegno e rispondi con la frase intera: <b lang="ru">Это …</b> (<i>éta</i>, «questo è…»). Ti dico come l’hai pronunciata, lettera per lettera; poi ascolti il modello e puoi riprovare.</p>
	<Chtoeto {items} pair="ru-it" ask="Что это?" hint="Это …?" play={async (c) => { await playWord(ETO); await playWord(c); }} />
</LoginGate>

<style>
	h1 { font-size: 1.4rem; margin: 0.4rem 0; }
	h1 small { font-size: 0.9rem; color: #6b7280; font-weight: 400; }
	.hint { color: #6b7280; font-size: 0.9rem; }
	.speedrow { margin: 0.2rem 0 0.6rem; }
</style>
