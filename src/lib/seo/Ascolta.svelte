<script lang="ts">
	// Pulsante «ascolta»: inglese con la voce del dispositivo, russo con la registrazione del personaggio se c'è.
	import { sayEn, sayIt, playRu } from './seo';
	let { text, lang, audio = [], label = '', big = false }: { text: string; lang: 'en' | 'ru' | 'it'; audio?: (string | null)[]; label?: string; big?: boolean } = $props();
	function go(e: MouseEvent) {
		e.stopPropagation();
		if (lang === 'en') sayEn(text);
		else if (lang === 'it') sayIt(text);
		else void playRu(audio, text);
	}
</script>

<button type="button" class="say" class:big onclick={go} aria-label={`${lang === 'it' ? 'Listen' : 'Ascolta'}: ${text.replace(/́/g, '')}`} title={lang === 'it' ? 'Listen' : 'Ascolta'}>🔊{#if label}<span>{label}</span>{/if}</button>

<style>
	.say { border: 2px solid var(--ink, #2a2438); background: #fff; border-radius: 999px; padding: 0.1rem 0.45rem; font: inherit; font-size: 0.95rem; cursor: pointer; line-height: 1.4; flex: none; }
	.say span { margin-left: 0.3rem; font-weight: 700; font-size: 0.9rem; }
	.say:hover { background: var(--cream, #fbf6ec); }
	.big { font-size: 1.3rem; padding: 0.3rem 0.9rem; box-shadow: 0 3px 0 var(--ink, #2a2438); }
</style>
