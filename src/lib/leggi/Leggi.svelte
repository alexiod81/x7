<script lang="ts">
	/** «Leggi e scrivi»: tre passi su una sola pagina (#scivolo, #parole, #scrivi), spiegazione richiudibile. */
	import { onMount } from 'svelte';
	import type { Kit } from '#lib/leggi';
	import { hasVoice } from '#lib/leggi';
	import Speed from '../Speed.svelte';
	import Scivolo from './Scivolo.svelte';
	import Costruisci from './Costruisci.svelte';
	import Traccia from './Traccia.svelte';
	let { kit, uiLang }: { kit: Kit; uiLang: string } = $props();
	const IDS = ['scivolo', 'parole', 'scrivi'];
	let step = $state(0);
	let voiceOk = $state(true);
	function fromHash() {
		const i = IDS.indexOf(location.hash.slice(1));
		step = i < 0 ? 0 : i;
	}
	function go(i: number) {
		step = i;
		history.replaceState(null, '', `#${IDS[i]}`);
		window.scrollTo({ top: 0 });
	}
	onMount(() => {
		fromHash();
		const check = () => (voiceOk = hasVoice(kit.lang));
		setTimeout(check, 800);
		if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener('voiceschanged', check);
		addEventListener('hashchange', fromHash);
		return () => removeEventListener('hashchange', fromHash);
	});
</script>

<details class="how">
	<summary>{kit.ui.how}</summary>
	{#each kit.ui.howBody as p, i (i)}<p>{p}</p>{/each}
</details>

<nav class="steps" aria-label={kit.ui.how}>
	{#each kit.ui.steps as s, i (i)}
		<button type="button" class:on={i === step} aria-current={i === step ? 'step' : undefined} onclick={() => go(i)}><b>{i + 1}</b> {s}</button>
	{/each}
</nav>

<p class="hint">{kit.ui.stepsHint[step]} <Speed /></p>
{#if !voiceOk && step === 0}<p class="novoice">{kit.ui.noVoice}</p>{/if}

<div lang={kit.lang.slice(0, 2)}>
	{#if step === 0}<Scivolo {kit} />
	{:else if step === 1}<Costruisci {kit} />
	{:else}<Traccia {kit} />{/if}
</div>

<p class="nav" lang={uiLang}>
	{#if step > 0}<button type="button" class="btn" onclick={() => go(step - 1)}>← {kit.ui.back}</button>{/if}
	{#if step < 2}<button type="button" class="btn p" onclick={() => go(step + 1)}>{kit.ui.next}: {kit.ui.steps[step + 1]} →</button>{/if}
</p>

<style>
	.how { background: white; border-radius: 14px; padding: 0.5rem 0.9rem; margin: 0.6rem 0; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.how summary { font-weight: 800; cursor: pointer; min-height: 32px; display: flex; align-items: center; }
	.how p { color: #4b5563; font-size: 0.95rem; margin: 0.5rem 0; }
	.steps { display: flex; gap: 0.4rem; overflow-x: auto; margin: 0.8rem 0 0.4rem; }
	.steps button { flex: none; font: inherit; font-weight: 800; border: 2px solid var(--ink, #2a2438); background: white; color: var(--ink, #2a2438); border-radius: 999px; padding: 0.4rem 0.9rem; min-height: 44px; cursor: pointer; }
	.steps button b { display: inline-block; width: 1.4em; height: 1.4em; line-height: 1.4em; border-radius: 50%; background: #f3eee6; text-align: center; margin-right: 0.2rem; }
	.steps button.on { background: var(--ink, #2a2438); color: white; }
	.steps button.on b { background: var(--cta, #ffb547); color: #2a2438; }
	.hint { color: #4b5563; display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
	.novoice { background: #fff4e0; border-radius: 10px; padding: 0.5rem 0.8rem; font-size: 0.9rem; }
	.nav { display: flex; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; margin: 1.6rem 0 2rem; }
	.btn { font: inherit; font-weight: 800; min-height: 44px; padding: 0.4rem 1.1rem; border-radius: 999px; border: 2px solid var(--ink, #2a2438); background: white; color: var(--ink, #2a2438); cursor: pointer; }
	.btn.p { background: var(--ink, #2a2438); color: white; margin-left: auto; }
</style>
