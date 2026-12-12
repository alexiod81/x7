<script lang="ts">
	/** Lo scivolo: la consonante scivola fino alla vocale e diventa una sillaba (metodo dei sillabari russi). */
	import type { Kit } from '#lib/leggi';
	let { kit }: { kit: Kit } = $props();
	let cur = $state(kit.cons[0]);
	let vow = $state<string | null>(null);
	let syl = $state<string | null>(null);
	let read = $state('');
	let msg = $state('');
	let sliding = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const blocked = (v: string) => (kit.no[cur] ?? []).includes(v);
	function pickCons(c: string) {
		cur = c; vow = null; syl = null; read = ''; msg = ''; sliding = false;
		clearTimeout(timer);
	}
	function pick(v: string) {
		clearTimeout(timer);
		if (blocked(v)) { msg = kit.noMsg[cur]; syl = null; vow = null; return; }
		msg = ''; syl = null; vow = v; sliding = false;
		requestAnimationFrame(() => requestAnimationFrame(() => (sliding = true)));
		timer = setTimeout(() => {
			syl = cur + v;
			read = kit.read(cur, v);
			kit.say(syl);
		}, 850);
	}
</script>

<div class="row cons">
	{#each kit.cons as c (c)}
		<button type="button" class="k" class:on={c === cur} class:wide={c.length > 1} onclick={() => pickCons(c)}>{c}</button>
	{/each}
</div>

<div class="stage">
	<div class="slide"></div>
	{#if !syl}<div class="ball" class:go={sliding && vow}>{cur}</div>{/if}
	{#if vow && !syl}<div class="vow" class:s={kit.soft.includes(vow)}>{vow}</div>{/if}
	{#if syl}<button type="button" class="syl" onclick={() => kit.say(syl!)}>{syl} <small>🔊</small></button>{/if}
</div>
<p class="read">{syl ? read : msg || kit.ui.tap}</p>

<div class="lab h">{kit.ui.hard}</div>
<div class="row">
	{#each kit.hard as v (v)}<button type="button" class="k h" class:no={blocked(v)} onclick={() => pick(v)}>{v}</button>{/each}
</div>
<div class="lab s">{kit.ui.soft}</div>
<div class="row">
	{#each kit.soft as v (v)}<button type="button" class="k s" class:no={blocked(v)} onclick={() => pick(v)}>{v}</button>{/each}
</div>

<style>
	.row { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.4rem 0; }
	.k { font: 800 1.5rem Nunito, system-ui, sans-serif; min-width: 2.75rem; height: 2.75rem; padding: 0 0.5rem; border-radius: 12px; border: 2px solid #e5dccb; background: white; color: #2a2438; cursor: pointer; }
	.k.on { background: #2a2438; color: white; border-color: #2a2438; }
	.k.h { border-color: #1f6fb2; color: #1f6fb2; min-width: 3.4rem; height: 3.4rem; }
	.k.s { border-color: #7a5c9e; color: #7a5c9e; min-width: 3.4rem; height: 3.4rem; }
	.k.no { opacity: 0.4; text-decoration: line-through; }
	.lab { font-weight: 800; font-size: 0.85rem; margin-top: 0.6rem; }
	.lab.h { color: #1f6fb2; } .lab.s { color: #7a5c9e; }
	.stage { position: relative; height: 190px; background: white; border-radius: 20px; margin: 0.8rem 0 0.3rem; overflow: hidden; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.slide { position: absolute; left: 14%; top: 30%; width: 62%; height: 14px; background: #ffb547; border-radius: 7px; transform: rotate(16deg); transform-origin: left center; }
	.ball { position: absolute; left: 5%; top: 8%; width: 68px; height: 68px; border-radius: 50%; background: #c2510f; color: white; font: 800 2rem/68px Nunito, system-ui, sans-serif; text-align: center; transition: left 0.8s cubic-bezier(0.5, 0, 0.8, 0.6), top 0.8s cubic-bezier(0.5, 0, 0.8, 0.6); }
	.ball.go { left: calc(94% - 74px); top: calc(88% - 76px); }
	.vow { position: absolute; right: 6%; bottom: 12%; width: 76px; height: 76px; border-radius: 18px; background: #1f6fb2; color: white; font: 800 2.4rem/76px Nunito, system-ui, sans-serif; text-align: center; }
	.vow.s { background: #7a5c9e; }
	.syl { position: absolute; right: 4%; bottom: 10%; min-width: 140px; padding: 0 0.8rem; height: 90px; border: 0; border-radius: 20px; background: #2a2438; color: white; font: 800 3rem Nunito, system-ui, sans-serif; cursor: pointer; animation: pop 0.35s cubic-bezier(0.3, 1.6, 0.5, 1); }
	.syl small { font-size: 1rem; vertical-align: middle; }
	@keyframes pop { from { transform: scale(0); } }
	.read { font-weight: 700; color: #4b5563; min-height: 1.5em; margin: 0.2rem 0; }
	@media (prefers-reduced-motion: reduce) { .ball { transition: none; } .syl { animation: none; } }
</style>
