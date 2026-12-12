<script lang="ts">
	/** Scrivi la lettera: si ripassa col dito la lettera grigia; il punteggio guarda quanta lettera è coperta e quanto si esce. */
	import { onMount } from 'svelte';
	import type { Kit } from '#lib/leggi';
	let { kit }: { kit: Kit } = $props();
	let upper = $state(true);
	let li = $state(0);
	let res = $state('');
	let cv: HTMLCanvasElement;
	const S = 600, F = '800 400px Nunito, system-ui, sans-serif', Y = 330;
	const list = $derived(upper ? kit.upper : kit.lower);
	const ch = $derived(list[li] ?? list[0]);
	let user: HTMLCanvasElement | null = null;
	let down = false, last: [number, number] | null = null;
	function draw() {
		if (!cv || !user) return;
		const x = cv.getContext('2d')!;
		x.clearRect(0, 0, S, S);
		x.font = F; x.textAlign = 'center'; x.textBaseline = 'middle';
		x.fillStyle = 'rgba(140,130,160,0.25)';
		x.fillText(ch, S / 2, Y);
		x.drawImage(user, 0, 0);
	}
	function clear() {
		user?.getContext('2d')!.clearRect(0, 0, S, S);
		res = '';
		draw();
	}
	function pick(i: number) { li = i; clear(); kit.say(list[i].toLowerCase()); }
	function pt(e: PointerEvent): [number, number] {
		const r = cv.getBoundingClientRect();
		return [((e.clientX - r.left) * S) / r.width, ((e.clientY - r.top) * S) / r.height];
	}
	function line(a: [number, number], b: [number, number]) {
		const u = user!.getContext('2d')!;
		u.strokeStyle = '#1f6fb2'; u.lineWidth = 34; u.lineCap = 'round'; u.lineJoin = 'round';
		u.beginPath(); u.moveTo(...a); u.lineTo(...b); u.stroke();
		draw();
	}
	function check() {
		const m = document.createElement('canvas'); m.width = m.height = S;
		const x = m.getContext('2d', { willReadFrequently: true })!;
		x.font = F; x.textAlign = 'center'; x.textBaseline = 'middle';
		x.fillText(ch, S / 2, Y);
		const G = x.getImageData(0, 0, S, S).data;
		x.lineWidth = 46; x.strokeText(ch, S / 2, Y);
		const W = x.getImageData(0, 0, S, S).data;
		const U = user!.getContext('2d')!.getImageData(0, 0, S, S).data;
		let g = 0, gc = 0, us = 0, out = 0;
		for (let i = 3; i < G.length; i += 16) {
			if (G[i] > 128) { g++; if (U[i] > 0) gc++; }
			if (U[i] > 0) { us++; if (W[i] < 20) out++; }
		}
		const cov = gc / Math.max(g, 1), o = out / Math.max(us, 1);
		const sc = us === 0 ? 0 : cov > 0.8 && o < 0.2 ? 3 : cov > 0.65 && o < 0.3 ? 2 : cov > 0.45 && o < 0.45 ? 1 : 0;
		res = (sc ? '★'.repeat(sc) + ' ' : '') + kit.ui.traceRes[sc];
		if (sc) kit.say(ch.toLowerCase());
	}
	onMount(() => {
		user = document.createElement('canvas'); user.width = user.height = S;
		draw();
		void document.fonts.ready.then(draw);
	});
	$effect(() => { void ch; draw(); });
</script>

<div class="modes">
	<button type="button" class:on={upper} onclick={() => { upper = true; pick(Math.min(li, kit.upper.length - 1)); }}>{kit.ui.upper}</button>
	<button type="button" class:on={!upper} onclick={() => { upper = false; pick(Math.min(li, kit.lower.length - 1)); }}>{kit.ui.lower}</button>
</div>
<div class="row">
	{#each list as l, i (l)}<button type="button" class="k" class:on={i === li} onclick={() => pick(i)}>{l}</button>{/each}
</div>
<canvas bind:this={cv} width={S} height={S}
	onpointerdown={(e) => { down = true; cv.setPointerCapture(e.pointerId); last = pt(e); line(last, last); }}
	onpointermove={(e) => { if (!down || !last) return; const p = pt(e); line(last, p); last = p; }}
	onpointerup={() => (down = false)} onpointercancel={() => (down = false)}></canvas>
<p class="res">{res}</p>
<p class="ctl">
	<button type="button" class="btn" onclick={clear}>{kit.ui.clear}</button>
	<button type="button" class="btn p" onclick={check}>{kit.ui.check}</button>
</p>

<style>
	.modes { display: flex; gap: 0.4rem; justify-content: center; margin: 0.5rem 0; }
	.modes button { font: inherit; font-weight: 800; min-height: 40px; padding: 0.3rem 1rem; border-radius: 999px; border: 2px solid #1f6fb2; background: white; color: #1f6fb2; cursor: pointer; }
	.modes button.on { background: #1f6fb2; color: white; }
	.row { display: flex; gap: 0.35rem; overflow-x: auto; padding: 0.2rem 0 0.5rem; }
	.k { flex: none; font: 800 1.4rem Nunito, system-ui, sans-serif; width: 2.9rem; height: 2.9rem; border-radius: 12px; border: 2px solid #e5dccb; background: white; color: #2a2438; cursor: pointer; }
	.k.on { background: #2a2438; color: white; border-color: #2a2438; }
	canvas { display: block; width: 100%; max-width: 360px; aspect-ratio: 1; margin: 0.4rem auto; background: white; border-radius: 20px; touch-action: none; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.res { text-align: center; font-weight: 800; color: #c2510f; min-height: 1.5em; margin: 0.3rem 0; }
	.ctl { display: flex; gap: 0.5rem; justify-content: center; }
	.btn { font: inherit; font-weight: 800; min-height: 44px; padding: 0.3rem 1.1rem; border-radius: 999px; border: 2px solid #2a2438; background: white; cursor: pointer; }
	.btn.p { background: #2a2438; color: white; }
</style>
