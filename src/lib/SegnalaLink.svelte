<script lang="ts">
	/** Link piccolo «Segnala un errore»: in fondo a ogni pagina e dentro esercizi/domande (detail = il testo di quel punto). */
	import { ui } from '#lib/i18n.svelte';
	import { openSegnala, currentSelection } from '#lib/segnala.svelte';
	let { detail = '', page = false }: { detail?: string; page?: boolean } = $props();
	const L = { it: 'Segnala un errore', ru: 'Сообщить об ошибке', en: 'Report a mistake' };
	let sel = '';
	let el: HTMLButtonElement;
</script>

<button
	bind:this={el}
	type="button"
	class="segnala-link"
	class:page
	onpointerdown={(e) => { sel = currentSelection(); e.preventDefault(); }}
	onclick={() => openSegnala({ detail, el: page ? null : el, sel: sel || currentSelection() })}
>⚑ {L[ui.lang] ?? L.it}</button>

<style>
	.segnala-link { display: inline-block; background: none; border: 0; padding: 0.2rem 0; margin: 0.4rem 0 0; font: inherit; font-size: 0.8rem; color: var(--muted, #6b7280); text-decoration: underline; text-decoration-color: #d1d5db; text-underline-offset: 3px; cursor: pointer; }
	.segnala-link:hover { color: #c2510f; text-decoration-color: currentColor; }
	.page { display: block; margin: 1.5rem auto 0; text-align: center; }
</style>
