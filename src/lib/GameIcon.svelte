<script lang="ts">
	/** Icone dei giochi (disegnate a mano, una diversa per gioco). letter = lettera del corso per «La lettera scappata». */
	let { name, letter = 'A', size = 64 }: { name: string; letter?: string; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
	<defs><clipPath id="gi-tondo"><circle cx="32" cy="32" r="31" /></clipPath></defs>
	{#if name === 'lente'}
		<circle cx="32" cy="32" r="31" fill="#e3effa" />
		<rect x="38" y="40" width="8" height="20" rx="4" fill="#8a5a2b" transform="rotate(-45 42 50)" />
		<circle cx="27" cy="27" r="16" fill="#ffffff" stroke="#1F6FB2" stroke-width="5" />
		<path d="M19 21a10 10 0 0 1 8-5" stroke="#9cc7ec" stroke-width="3" fill="none" stroke-linecap="round" />
		<text x="27" y="33" font-size="15" font-weight="800" text-anchor="middle" fill="#1F6FB2" font-family="system-ui, sans-serif">?</text>
		<path d="M50 9l1.6 3.6 3.6 1.6-3.6 1.6L50 19.4l-1.6-3.6-3.6-1.6 3.6-1.6z" fill="#f5b700" />
		<path d="M9 46l1 2.3 2.3 1-2.3 1L9 52.6l-1-2.3-2.3-1 2.3-1z" fill="#f5b700" />
	{:else if name === 'lettera'}
		<circle cx="32" cy="32" r="31" fill="#fdeee2" />
		<rect x="5" y="20" width="18" height="22" rx="4" fill="none" stroke="#e07b24" stroke-width="2.5" stroke-dasharray="4 3" />
		<path d="M26 26h-6M27 32h-8M26 38h-6" stroke="#f3b47e" stroke-width="2.5" stroke-linecap="round" />
		<rect x="30" y="14" width="24" height="28" rx="7" fill="#e07b24" />
		<text x="42" y="35" font-size="20" font-weight="800" text-anchor="middle" fill="#fff" font-family="system-ui, sans-serif">{letter}</text>
		<path d="M36 42l-4 9h-4M48 42l5 8h4" stroke="#7a3d0c" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
		<path d="M30 24l-5-4M54 26l5-5" stroke="#7a3d0c" stroke-width="3" stroke-linecap="round" />
	{:else if name === 'ponte'}
		<circle cx="32" cy="32" r="31" fill="#e7f6ef" />
		<path d="M0 44q8-4 16 0t16 0 16 0 16 0V64H0z" fill="#4aa3d8" clip-path="url(#gi-tondo)" />
		<path d="M6 50q5-2.5 10 0M26 54q5-2.5 10 0M44 50q5-2.5 10 0" stroke="#c7e6f7" stroke-width="2" fill="none" stroke-linecap="round" />
		<path d="M8 24q24 10 48 0" stroke="#7a4a1f" stroke-width="2.5" fill="none" />
		<path d="M8 22v20M56 22v20" stroke="#7a4a1f" stroke-width="4" stroke-linecap="round" />
		<rect x="9" y="33" width="7" height="6" rx="1" fill="#b07a3e" />
		<rect x="17" y="34" width="7" height="6" rx="1" fill="#b07a3e" />
		<rect x="25" y="34.5" width="6" height="6" rx="1" fill="none" stroke="#3e8e6e" stroke-width="2" stroke-dasharray="2.5 2" />
		<rect x="32" y="34.5" width="7" height="6" rx="1" fill="#b07a3e" />
		<rect x="40" y="34" width="7" height="6" rx="1" fill="#b07a3e" />
		<rect x="48" y="33" width="7" height="6" rx="1" fill="#b07a3e" />
		<rect x="24" y="10" width="9" height="7" rx="1.5" fill="#3e8e6e" transform="rotate(-12 28 13)" />
		<path d="M28 20v8" stroke="#3e8e6e" stroke-width="2.5" stroke-linecap="round" />
		<path d="M24.5 25l3.5 4 3.5-4" stroke="#3e8e6e" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
	{:else}
		<circle cx="32" cy="32" r="31" fill="#f4e8fa" />
		<path d="M0 46q8-4 16 0t16 0 16 0 16 0V64H0z" fill="#4aa3d8" clip-path="url(#gi-tondo)" />
		<g transform="rotate(-35 32 32)">
			<rect x="20" y="22" width="30" height="18" rx="9" fill="#bfe7dd" fill-opacity="0.85" stroke="#2f8f7f" stroke-width="2.5" />
			<rect x="49" y="26.5" width="7" height="9" rx="2" fill="#2f8f7f" />
			<rect x="56" y="27.5" width="4" height="7" rx="1.5" fill="#a0672b" />
			<rect x="25" y="26" width="18" height="10" rx="2" fill="#fff6dc" stroke="#d9a441" stroke-width="1.5" />
			<path d="M28 30h12M28 33h8" stroke="#b04fc9" stroke-width="1.6" stroke-linecap="round" />
		</g>
		<path d="M13 7l1.6 3.6 3.6 1.6-3.6 1.6L13 17.4l-1.6-3.6-3.6-1.6 3.6-1.6z" fill="#f5b700" />
	{/if}
</svg>
