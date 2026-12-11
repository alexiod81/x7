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
	{:else if name === 'bottiglia'}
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
	{:else if name === 'retino'}
		<circle cx="32" cy="32" r="31" fill="#fff4d6" />
		<path d="M8 14l16 14" stroke="#8a5a2b" stroke-width="4.5" stroke-linecap="round" />
		<path d="M24 22q8 30 20 32q10-6 10-30z" fill="#ffffff" fill-opacity="0.85" stroke="#d99a00" stroke-width="1.5" />
		<path d="M28 30q8 6 24 0M30 39q7 5 21 0M34 47q5 3 14 0M34 23q2 18 9 30M44 24q1 18 0 29" stroke="#f1c75b" stroke-width="1.2" fill="none" />
		<ellipse cx="39" cy="23" rx="15" ry="5" fill="none" stroke="#c2410c" stroke-width="3.5" />
		<text x="40" y="44" font-size="17" font-weight="800" text-anchor="middle" fill="#c2410c" font-family="system-ui, sans-serif">{letter}</text>
		<path d="M12 40l1.4 3.2 3.2 1.4-3.2 1.4L12 49.2l-1.4-3.2-3.2-1.4 3.2-1.4z" fill="#e07b24" />
	{:else if name === 'penna'}
		<circle cx="32" cy="32" r="31" fill="#fde8ec" />
		<path d="M8 50q10-6 18 0t18 0" stroke="#d6336c" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-dasharray="1 0" />
		<g transform="rotate(40 32 32)">
			<rect x="27" y="6" width="10" height="34" rx="2" fill="#f5b700" />
			<rect x="27" y="6" width="10" height="6" rx="2" fill="#f08ca0" />
			<rect x="27" y="11" width="10" height="3" fill="#9ca3af" />
			<path d="M27 40h10l-5 10z" fill="#f3d9a4" />
			<path d="M30.5 47h3l-1.5 3z" fill="#374151" />
		</g>
		<path d="M48 8l-6 11h5l-4 10 10-13h-5l4-8z" fill="#1F6FB2" />
	{:else if name === 'orecchio'}
		<circle cx="32" cy="32" r="31" fill="#e6f4f1" />
		<rect x="30" y="30" width="16" height="22" rx="3" fill="#fff" stroke="#9ca3af" stroke-width="1.5" transform="rotate(12 38 41)" />
		<rect x="36" y="28" width="16" height="22" rx="3" fill="#fff" stroke="#2f8f7f" stroke-width="2" transform="rotate(22 44 39)" />
		<path d="M43 36l3 3 6-7" stroke="#2f8f7f" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(22 44 39)" />
		<path d="M14 30c0-9 6-15 13-15s12 5 12 12c0 6-5 8-7 11s-1 8-6 9c-4 1-6-2-6-4" fill="#f6c9a8" stroke="#a0522d" stroke-width="2.5" stroke-linecap="round" />
		<path d="M21 29c0-4 3-7 6-7s6 3 5 6c-1 2-3 3-4 5" fill="none" stroke="#a0522d" stroke-width="2" stroke-linecap="round" />
		<path d="M44 12q5 5 0 10M49 8q9 9 0 18" stroke="#2f8f7f" stroke-width="2.5" fill="none" stroke-linecap="round" />
	{/if}
</svg>
