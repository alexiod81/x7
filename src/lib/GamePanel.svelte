<script lang="ts">
	// Pannello grande per un gioco o un'attività (alessio 12/12): icona grande, titolo, una riga che spiega.
	import GameIcon from './GameIcon.svelte';
	import ExploreIcon from './mappa/ExploreIcon.svelte';
	type K = import('svelte').ComponentProps<typeof ExploreIcon>['k'];
	/** icon = disegno di GameIcon; explore = disegno di ExploreIcon (carte, ripasso, giochi…) */
	let { href, icon = '', explore, letter = 'A', title, desc, go, onclick }: { href: string; icon?: string; explore?: K; letter?: string; title: string; desc: string; go: string; onclick?: () => void } = $props();
</script>

<a class="panel" {href} {onclick}>
	<span class="ic">{#if explore}<span class="ex"><ExploreIcon k={explore} /></span>{:else}<GameIcon name={icon} {letter} size={64} />{/if}</span>
	<span class="tx">
		<strong>{title}</strong>
		<span class="d">{desc}</span>
		<span class="go">{go} →</span>
	</span>
</a>

<style>
	.panel { display: flex; gap: 0.9rem; align-items: center; padding: 0.8rem 1rem; border: 3px solid var(--ink, #2a2438); border-radius: 18px; background: #fff; color: inherit; text-decoration: none; box-shadow: 0 4px 0 var(--ink, #2a2438); }
	.panel:hover { transform: translateY(-1px); }
	.ic { flex: none; display: grid; place-items: center; width: 76px; height: 76px; border-radius: 16px; background: var(--cream, #fbf6ec); }
	.ex { line-height: 0; transform: scale(1.5); }
	.tx { display: flex; flex-direction: column; gap: 0.15rem; }
	strong { font-family: 'Baloo 2', sans-serif; font-size: 1.2rem; line-height: 1.15; }
	.d { color: #555; font-size: 0.95rem; line-height: 1.35; }
	.go { color: var(--blue, #2f6fd6); font-weight: 800; font-size: 0.95rem; }
</style>
