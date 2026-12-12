<script lang="ts">
	/** Tre porte sempre in vista (alessio 12/12/2026: «non trovo più parla, i giochi, la chat»): Gioca · Parla · Chiedi a Lup. */
	import type { PairId } from '#lib/pairs';
	import { getPair } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import ExploreIcon from './ExploreIcon.svelte';
	let { t }: { t: PairId } = $props();
	const L = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const b = $derived(`/${t}`);
	const fromIt = $derived(getPair(t)!.from === 'it');
</script>

<nav class="svaghi" aria-label={L('Gioca, parla, chiedi', 'Играть, говорить, спросить', 'Play, speak, ask')}>
	<a href={`${b}/giochi`}><span><ExploreIcon k="giochi" /></span>{L('Gioca', 'Играть', 'Play')}<small>{L('giochi con le parole', 'игры со словами', 'word games')}</small></a>
	{#if fromIt}
		<a href={`${b}/parla`}><span><ExploreIcon k="parla" /></span>{L('Parla', 'Говори', 'Speak')}<small>{L('di’ le frasi, Lup ascolta', 'говорите, Луп слушает', 'say it, Lup listens')}</small></a>
		<a href={`${b}/chiedi`}><span><ExploreIcon k="chiedi" /></span>{L('Chiedi a Lup', 'Спроси Лупа', 'Ask Lup')}<small>{L('una domanda sul corso', 'вопрос о курсе', 'a question about the course')}</small></a>
	{/if}
</nav>

<style>
	.svaghi { display: flex; gap: 0.5rem; margin: 0.8rem 0; }
	a { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 0.1rem; background: white; border: 2px solid var(--ink); border-radius: 16px; box-shadow: 3px 3px 0 var(--ink); padding: 0.5rem 0.3rem; text-decoration: none; color: var(--ink); font-weight: 700; text-align: center; }
	span { line-height: 0; }
	small { font-weight: 600; font-size: 0.75rem; color: #555; line-height: 1.2; }
	a:nth-child(1) { background: #ece6ff; }
	a:nth-child(2) { background: #ffe4ec; }
	a:nth-child(3) { background: #fff3c4; }
</style>
