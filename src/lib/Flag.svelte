<script lang="ts">
	/** Bandierina disegnata (le emoji delle bandiere su Windows diventano lettere «IT», «RU»). */
	let { c, size = '1.15em' }: { c: string; size?: string } = $props();
	const k = $derived(c === 'en' ? 'gb' : c);
	const NAMES: Record<string, string> = { it: 'Italia', ru: 'Russia', gb: 'Regno Unito', es: 'Spagna', de: 'Germania', nl: 'Paesi Bassi', fr: 'Francia' };
</script>

<svg class="flag" viewBox="0 0 30 20" style={`height:${size};width:calc(${size} * 1.5)`} role="img" aria-label={NAMES[k] ?? k}>
	{#if k === 'it'}
		<rect width="10" height="20" fill="#009246" /><rect x="10" width="10" height="20" fill="#fff" /><rect x="20" width="10" height="20" fill="#ce2b37" />
	{:else if k === 'fr'}
		<rect width="10" height="20" fill="#002654" /><rect x="10" width="10" height="20" fill="#fff" /><rect x="20" width="10" height="20" fill="#ce1126" />
	{:else if k === 'ru'}
		<rect width="30" height="7" fill="#fff" /><rect y="6.67" width="30" height="6.67" fill="#0039a6" /><rect y="13.33" width="30" height="6.67" fill="#d52b1e" />
	{:else if k === 'de'}
		<rect width="30" height="7" fill="#000" /><rect y="6.67" width="30" height="6.67" fill="#dd0000" /><rect y="13.33" width="30" height="6.67" fill="#ffce00" />
	{:else if k === 'nl'}
		<rect width="30" height="7" fill="#ae1c28" /><rect y="6.67" width="30" height="6.67" fill="#fff" /><rect y="13.33" width="30" height="6.67" fill="#21468b" />
	{:else if k === 'es'}
		<rect width="30" height="20" fill="#aa151b" /><rect y="5" width="30" height="10" fill="#f1bf00" />
	{:else}
		<rect width="30" height="20" fill="#012169" />
		<path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4" />
		<path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6" />
		<path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6" />
		<path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.6" />
	{/if}
</svg>

<style>
	.flag { display: inline-block; vertical-align: -0.15em; border-radius: 2px; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.25); overflow: hidden; }
</style>
