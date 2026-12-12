<script module lang="ts">
	export type IconKey = 'libri' | 'carte' | 'basi' | 'percorso' | 'giochi' | 'ripasso' | 'alfabeto' | 'leggi' | 'suoni' | 'parla' | 'chiedi' | 'ponte' | 'test';
</script>

<script lang="ts">
	/** Iconcine illustrate di Esplora (alessio 12/12/2026: una per voce, belle e chiare). Stile del sito: tratto inchiostro, colori pieni. */
	let { k }: { k: IconKey } = $props();
</script>

<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="#2a2438" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
	{#if k === 'libri'}
		<path d="M5 12c7-2 13-1 19 3v26c-6-4-12-5-19-3z" fill="#ffd166" />
		<path d="M43 12c-7-2-13-1-19 3v26c6-4 12-5 19-3z" fill="#ffe8a3" />
		<path d="M10 19c3-.5 6 0 9 1.5M10 25c3-.5 6 0 9 1.5M29 20.5c3-1.5 6-2 9-1.5M29 26.5c3-1.5 6-2 9-1.5" stroke-width="1.6" />
	{:else if k === 'carte'}
		<rect x="6" y="10" width="22" height="30" rx="4" fill="#bde0fe" transform="rotate(-10 17 25)" />
		<rect x="20" y="8" width="22" height="30" rx="4" fill="#fff" transform="rotate(8 31 23)" />
		<circle cx="31" cy="19" r="5" fill="#ff8fab" transform="rotate(8 31 23)" />
		<path d="M25 30h12" transform="rotate(8 31 23)" />
	{:else if k === 'basi'}
		<rect x="7" y="27" width="16" height="13" rx="2" fill="#ff8fab" />
		<rect x="25" y="27" width="16" height="13" rx="2" fill="#80ed99" />
		<rect x="16" y="12" width="16" height="13" rx="2" fill="#bde0fe" />
		<path d="M12 33.5h6M30 33.5h6M21 18.5h6" />
	{:else if k === 'percorso'}
		<path d="M8 40c6-10 18 0 22-10s-12-10-8-18" stroke-dasharray="3 4" />
		<circle cx="8" cy="40" r="3.5" fill="#80ed99" />
		<path d="M22 4v10" />
		<path d="M22 4l12 3-12 4z" fill="#ff6b6b" />
	{:else if k === 'giochi'}
		<path d="M10 17h28c4 0 7 4 7 10s-2 11-6 11c-3 0-5-4-8-4H17c-3 0-5 4-8 4-4 0-6-5-6-11s3-10 7-10z" fill="#c8b6ff" />
		<path d="M14 23v8M10 27h8" />
		<circle cx="33" cy="24" r="2" fill="#ff6b6b" />
		<circle cx="37" cy="29" r="2" fill="#ffd166" />
	{:else if k === 'ripasso'}
		<path d="M38 18A15 15 0 1 0 39 30" fill="none" stroke-width="3" />
		<path d="M39 9v10h-10" stroke-width="3" />
		<circle cx="24" cy="24" r="9" fill="#80ed99" />
		<path d="M24 19v5l3 3" />
	{:else if k === 'alfabeto'}
		<rect x="5" y="9" width="38" height="30" rx="6" fill="#ffd166" />
		<text x="24" y="32" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="16" font-weight="800" fill="#2a2438" stroke="none">АБВ</text>
	{:else if k === 'leggi'}
		<rect x="6" y="8" width="26" height="32" rx="3" fill="#fff" />
		<path d="M11 16h16M11 22h16M11 28h10" stroke-width="1.8" />
		<path d="M41 12l-14 22-4 6 1-7 14-22z" fill="#ffb547" />
		<path d="M37 11l4 3" />
	{:else if k === 'suoni'}
		<path d="M7 19h7l10-8v26l-10-8H7z" fill="#bde0fe" />
		<path d="M30 18c3 3 3 9 0 12M35 13c6 6 6 16 0 22" stroke-width="2.6" />
	{:else if k === 'parla'}
		<rect x="17" y="5" width="14" height="24" rx="7" fill="#ff8fab" />
		<path d="M11 22c0 8 6 13 13 13s13-5 13-13" />
		<path d="M24 35v7M17 42h14" />
	{:else if k === 'chiedi'}
		<path d="M6 10h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H18l-8 7v-7H6a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="#ffe8a3" />
		<path d="M16 18c0-3 2-4.5 4-4.5s4 1.5 4 4-4 3-4 6" />
		<circle cx="20" cy="27" r="0.6" fill="#2a2438" />
		<circle cx="40" cy="14" r="5" fill="#80ed99" />
	{:else if k === 'ponte'}
		<path d="M3 30c7-10 35-10 42 0" fill="none" stroke-width="3" />
		<path d="M3 30h42v4H3z" fill="#ffb547" />
		<path d="M12 25v5M18 23v7M24 22v8M30 23v7M36 25v5" stroke-width="1.8" />
		<path d="M2 40c4-2 6 2 10 0s6-2 10 0 6 2 10 0 6-2 10 0 4 2 4 2" stroke="#1f6fb2" />
	{:else if k === 'test'}
		<path d="M18 42l2-26h8l2 26z" fill="#fff" />
		<path d="M19 30h10M18.6 36h10.8" stroke="#ff6b6b" stroke-width="3" />
		<rect x="18" y="9" width="12" height="7" rx="1" fill="#ffd166" />
		<path d="M24 4v5M14 12h-6M34 12h6M15 6l-4-3M33 6l4-3" stroke="#ffb547" />
	{/if}
</svg>
