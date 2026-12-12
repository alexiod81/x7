<script lang="ts">
	/** L'isola disegnata: sette tappe sul sentiero e il faro (test A1). Ogni tappa è un link. */
	import type { PairId } from '#lib/pairs';
	import { tr3 } from '#lib/i18n.svelte';
	import { TAPPE, tappaName, tappeOf, tappaScore, currentTappa, faroHref } from '#lib/mappa.svelte';
	let { t }: { t: PairId } = $props();
	const P = [[95, 285], [215, 290], [300, 215], [410, 250], [330, 140], [200, 160], [120, 215]];
	const list = $derived(tappeOf(t));
	const cur = $derived(currentTappa(t));
	const faro = $derived(faroHref(t));
	function fill(u: number) {
		if (!list.includes(u)) return '#f2ede4';
		const s = tappaScore(t, u);
		if (s.total && s.done === s.total) return '#c9f0d4';
		return u === cur ? '#ffb547' : '#fff';
	}
</script>

<svg class="map" viewBox="0 0 520 400" role="img" aria-label={tr3({ it: 'Mappa dell’isola con le sette tappe', ru: 'Карта острова: семь этапов', en: 'Island map with seven stops' })}>
	<rect width="520" height="400" rx="24" fill="#8ec9f0" stroke="#2a2438" stroke-width="4" />
	<path d="M70 300 C40 220 90 120 190 90 C280 60 380 70 440 130 C500 190 480 300 410 340 C330 385 160 395 70 300Z" fill="#c9a35a" opacity=".5" transform="translate(6 10)" />
	<path d="M70 300 C40 220 90 120 190 90 C280 60 380 70 440 130 C500 190 480 300 410 340 C330 385 160 395 70 300Z" fill="#f2d48f" stroke="#2a2438" stroke-width="4" />
	<path d="M120 240 C150 170 230 150 300 160 C360 168 400 200 420 250" fill="none" stroke="#8fc97a" stroke-width="40" stroke-linecap="round" opacity=".55" />
	<path d="M95 285 C130 330 190 330 215 290 S250 200 300 215 S380 300 410 250 S380 150 330 140 S240 120 200 160 S110 180 120 215 S150 110 150 110" fill="none" stroke="#2a2438" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" />
	{#each P as [x, y], i (i)}
		{@const u = i + 1}
		<a href={list.includes(u) ? `/${t}/mappa/${u}` : undefined} aria-label={`${u} · ${tr3(TAPPE[i])}`}>
			<circle cx={x} cy={y} r={u === cur ? 24 : 20} fill={fill(u)} stroke="#2a2438" stroke-width="3" stroke-dasharray={list.includes(u) ? undefined : '4 4'} />
			<text x={x} y={y + 6} text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="18" fill="#2a2438">{u}</text>
			<text x={x} y={y + (u === 5 || u === 6 ? -30 : 40)} text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#2a2438">{tr3(TAPPE[i])}</text>
		</a>
	{/each}
	{#if list.includes(0)}
		<!-- tappa 0: il pontile da cui si parte, con le basi -->
		<a href={`/${t}/mappa/0`} aria-label={`0 · ${tappaName(0)}`}>
			<path d="M20 352 H78 M30 352 V372 M48 352 V372 M66 352 V372" stroke="#2a2438" stroke-width="4" stroke-linecap="round" />
			<path d="M78 345 C88 320 92 305 95 285" fill="none" stroke="#2a2438" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" />
			<circle cx="48" cy="330" r={cur === 0 ? 24 : 20} fill={fill(0)} stroke="#2a2438" stroke-width="3" />
			<text x="48" y="336" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="18" fill="#2a2438">0</text>
			<text x="48" y="392" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#2a2438">{tappaName(0)}</text>
		</a>
	{/if}
	<a href={faro ?? undefined} aria-label={tr3({ it: 'Il faro: test A1', ru: 'Маяк: тест A1', en: 'The lighthouse: A1 test' })}>
		<rect x="438" y="44" width="26" height="56" fill="#fff" stroke="#2a2438" stroke-width="3" />
		<rect x="438" y="60" width="26" height="10" fill="#c2510f" />
		<path d="M432 46 L451 26 L470 46Z" fill="#c2510f" stroke="#2a2438" stroke-width="3" />
		<text x="451" y="122" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14" fill="#2a2438">Test A1</text>
	</a>
</svg>

<style>
	.map { width: 100%; height: auto; display: block; }
	a { cursor: pointer; }
</style>
