<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { ask, loadChat, saveChat, clearChat, render, MAX_INPUT, type Msg, type Pair } from '#lib/lup';
	let { pair, examples, where = '' }: { pair: Pair; examples: string[]; where?: string } = $props();

	let msgs = $state<Msg[]>([]);
	let text = $state('');
	let busy = $state(false);
	let note = $state('');
	let left = $state<number | null>(null);
	let box: HTMLDivElement | undefined = $state();

	onMount(() => {
		msgs = loadChat(pair);
		void scroll();
	});
	async function scroll() {
		await tick();
		box?.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
	}
	async function send(q = text) {
		q = q.trim().slice(0, MAX_INPUT);
		if (!q || busy) return;
		note = '';
		msgs = [...msgs, { role: 'user', content: q }];
		text = '';
		busy = true;
		void scroll();
		const a = await ask(pair, msgs, where || undefined);
		busy = false;
		if (a.left !== null) left = a.left;
		if (a.ok) msgs = [...msgs, { role: 'assistant', content: a.reply }];
		else {
			note = a.message;
			text = q; // la domanda torna nella casella, così si può riprovare
			msgs = msgs.slice(0, -1);
		}
		saveChat(pair, msgs);
		void scroll();
	}
	function reset() {
		clearChat(pair);
		msgs = [];
		note = '';
	}
	function keydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void send();
		}
	}
</script>

<section class="chat">
	<div class="msgs" bind:this={box} aria-live="polite">
		{#if !msgs.length}
			<div class="msg lup">
				<img src="/img/amici/lup.svg" alt="" width="40" height="29" />
				<div class="bubble">
					<p>Ciao, sono Lup! Chiedimi una parola, una frase da tradurre, un dubbio di grammatica o di pronuncia del corso.</p>
					<p class="ex">Per esempio:</p>
					<div class="chips">
						{#each examples as e (e)}<button type="button" onclick={() => send(e)}>{e}</button>{/each}
					</div>
				</div>
			</div>
		{/if}
		{#each msgs as m, i (i)}
			{#if m.role === 'user'}
				<div class="msg me"><div class="bubble">{m.content}</div></div>
			{:else}
				<div class="msg lup">
					<img src="/img/amici/lup.svg" alt="" width="40" height="29" />
					<div class="bubble">{@html render(m.content)}</div>
				</div>
			{/if}
		{/each}
		{#if busy}
			<div class="msg lup"><img src="/img/amici/lup.svg" alt="" width="40" height="29" /><div class="bubble dots">Lup ci pensa<span>.</span><span>.</span><span>.</span></div></div>
		{/if}
	</div>

	{#if note}<p class="note">{note}</p>{/if}

	<form onsubmit={(e) => { e.preventDefault(); void send(); }}>
		<textarea bind:value={text} onkeydown={keydown} maxlength={MAX_INPUT} rows="2" placeholder="Scrivi la tua domanda…" aria-label="La tua domanda per Lup" disabled={busy}></textarea>
		<button class="primary" type="submit" disabled={busy || !text.trim()}>Invia</button>
	</form>
	<p class="foot">
		{#if left !== null}Domande rimaste oggi: <b>{left}</b>{" · "}{/if}{text.length}/{MAX_INPUT}
		{#if msgs.length} · <button type="button" class="link" onclick={reset}>Nuova chat</button>{/if}
	</p>
	<p class="small">Lup risponde solo sulla lingua del corso e può sbagliare: nel dubbio controlla le carte e le Basi. Le domande non vengono salvate.</p>
</section>

<style>
	.chat { display: flex; flex-direction: column; gap: 0.5rem; }
	.msgs { display: flex; flex-direction: column; gap: 0.7rem; max-height: 60vh; overflow-y: auto; padding: 0.3rem 0.1rem; }
	.msg { display: flex; gap: 0.4rem; align-items: flex-start; }
	.msg.me { justify-content: flex-end; }
	.bubble { border: 2px solid var(--ink); border-radius: 16px; padding: 0.5rem 0.8rem; max-width: 85%; background: #fff; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; }
	.lup .bubble { white-space: normal; border-top-left-radius: 4px; }
	.me .bubble { background: #ffe7bd; border-top-right-radius: 4px; }
	.bubble :global(p) { margin: 0.2rem 0; }
	.bubble :global(ul) { margin: 0.2rem 0; padding-left: 1.2rem; }
	.ex { color: var(--muted); font-size: 0.85rem; }
	.chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.chips button { border: 2px solid var(--ink); border-radius: 999px; background: var(--cream); padding: 0.25rem 0.7rem; font: inherit; font-size: 0.85rem; cursor: pointer; }
	form { display: flex; gap: 0.5rem; align-items: flex-end; }
	textarea { flex: 1; font: inherit; font-size: 1rem; border: 2px solid var(--ink); border-radius: 12px; padding: 0.5rem; resize: vertical; }
	.note { color: var(--accent); margin: 0; }
	.foot { color: var(--muted); font-size: 0.85rem; margin: 0; }
	.small { color: #6b7280; font-size: 0.8rem; margin: 0; }
	.link { border: 0; background: none; color: var(--blue); text-decoration: underline; font: inherit; cursor: pointer; padding: 0; }
	.dots span { animation: blink 1.2s infinite; }
	.dots span:nth-child(2) { animation-delay: 0.2s; }
	.dots span:nth-child(3) { animation-delay: 0.4s; }
	@keyframes blink { 0%, 100% { opacity: 0.2; } 50% { opacity: 1; } }
</style>
