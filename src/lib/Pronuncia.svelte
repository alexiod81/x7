<script lang="ts">
	// Microfono + giudizio della pronuncia di una parola (o sillaba/breve frase).
	// Da solo gestisce: accesso, abbonamento al corso, consenso dell'adulto, registrazione, risultato lettera per lettera.
	import { account, hasCourse, logEvent, type Course } from '#lib/account.svelte';
	import { subFrom, shopReady } from '#lib/abbonamento';
	import {
		assess, record, canRecord, hasConsent, giveConsent, revokeConsent, verdict, level, target,
		PronunciaError, type Pair, type Recording, type Result
	} from '#lib/pronuncia';

	let {
		text,
		pair,
		item = '',
		onplay,
		onresult,
		reveal = true,
		label = '🎤 Prova a dirla',
		focus
	}: {
		text: string; pair: Pair; item?: string;
		onplay?: () => void; onresult?: (r: Result) => void;
		/** false = non mostrare la parola prima del tentativo («Что это?») */
		reveal?: boolean; label?: string;
		/** suono da allenare (pagine alfabeto/suoni): lettera russa o simbolo IPA inglese */
		focus?: { letter?: string; ipa?: string; name: string };
	} = $props();

	const course: Course = $derived(pair === 'en-it' ? 'en' : 'ru');
	const lang = $derived(pair === 'en-it' ? 'en-GB' : 'ru');
	let consent = $state(hasConsent());
	let adult = $state(false);
	let phase = $state<'idle' | 'rec' | 'wait' | 'done' | 'err'>('idle');
	let rec: Recording | null = null;
	let res = $state<Result | null>(null);
	let err = $state('');

	// cambia parola → si riparte da capo
	$effect(() => {
		void text;
		phase = 'idle';
		res = null;
		err = '';
	});

	async function start() {
		err = '';
		res = null;
		try {
			rec = await record(4000, () => void finish());
			phase = 'rec';
		} catch {
			phase = 'err';
			err = 'Non riesco a usare il microfono. Controlla di aver dato il permesso al browser.';
		}
	}
	async function finish() {
		if (!rec || phase !== 'rec') return;
		const r = rec;
		rec = null;
		phase = 'wait';
		try {
			const wav = await r.stop();
			res = await assess(text, pair, wav);
			phase = 'done';
			onresult?.(res);
			if (item) void logEvent('pron', item, { score: res.score, provider: res.provider });
		} catch (e) {
			phase = 'err';
			err = e instanceof PronunciaError ? e.message : 'Non sono riuscito a sentire bene, riprova.';
		}
	}
	const v = $derived(res ? verdict(res) : null);
	const focusScore = $derived.by(() => {
		if (!res || !focus) return null;
		const hits = res.words.flatMap((w) => w.sounds).filter((x) =>
			x.score != null && ((focus.letter && x.letters.toLowerCase().includes(focus.letter.toLowerCase())) || (focus.ipa && x.ipa?.includes(focus.ipa)))
		);
		return hits.length ? Math.round(hits.reduce((a, x) => a + (x.score ?? 0), 0) / hits.length) : null;
	});
	function agree() {
		giveConsent();
		consent = true;
	}
	function withdraw() {
		revokeConsent();
		consent = false;
		adult = false;
	}
	function remember() {
		localStorage.setItem('x7.next', location.pathname);
	}
</script>

<section class="pron">
	{#if !account.ready}
		<p class="small">Carico…</p>
	{:else if !account.session}
		<p class="small">🎤 Per controllare la pronuncia <a href="/profili" onclick={remember}>accedi</a> (serve l’abbonamento).</p>
	{:else if !hasCourse(course)}
		<p class="small">🔒 Il controllo della pronuncia è compreso nell’abbonamento{#if !shopReady(course)}, online da {subFrom(course)}{/if}. <a href={`/abbonamento#${course}`}>Scopri</a></p>
	{:else if !canRecord()}
		<p class="small">🎤 Questo browser non permette di usare il microfono. Prova con Chrome o Safari aggiornati.</p>
	{:else if !consent}
		<div class="consent">
			<p><b>🎤 Controllo della pronuncia</b></p>
			<p class="small">
				Quando premi il microfono registriamo pochi secondi di voce e li mandiamo a Microsoft Azure solo per dare il voto alla
				pronuncia. La voce <b>non viene salvata</b>, né da noi né per addestrare programmi: teniamo solo il voto, nei progressi del profilo.
			</p>
			<label><input type="checkbox" bind:checked={adult} /> Sono un adulto (il genitore o l’insegnante, se parla un bambino) e do il consenso.</label>
			<p><button type="button" class="primary" disabled={!adult} onclick={agree}>Attiva il microfono</button></p>
		</div>
	{:else}
		{#if phase === 'done' && res}
			<div class={`verdict ${level(res.score)}`}>
				<span class="emoji">{v?.emoji}</span>
				<span>{v?.text}</span>
				{#if res.heard}<span class="score">{res.score}/100</span>{/if}
			</div>
			{#each res.words as w, i (i)}
				<p class="letters" {lang}>
					{#if w.sounds.length}
						{#each w.sounds as s, k (k)}<span class={`l ${level(s.score)}`} title={s.score == null ? '' : `${s.score}/100${s.ipa ? ` /${s.ipa}/` : ''}`}>{s.letters}</span>{/each}
					{:else}<span class={`l ${level(w.score)}`}>{w.text}</span>{/if}
				</p>
			{/each}
			{#if focus && focusScore != null}<p class={`focus ${level(focusScore)}`}>Il suono {focus.name}: <b>{focusScore}/100</b></p>{/if}
			{#if res.heard}<p class="small">Ho sentito: <span {lang}>«{res.heard}»</span></p>{/if}
			<p class="small legend"><span class="l ok">verde</span> bene · <span class="l quasi">giallo</span> quasi · <span class="l no">rosso</span> da rifare</p>
		{:else if !reveal && phase !== 'idle'}
			<p class="small">…</p>
		{:else if reveal}
			<p class="say" {lang}>{target(text)}</p>
		{/if}

		<div class="row">
			{#if phase === 'rec'}
				<button type="button" class="mic on" onclick={finish}>⏺ Ti ascolto… tocca quando hai finito</button>
			{:else if phase === 'wait'}
				<button type="button" class="mic" disabled>⏳ Controllo…</button>
			{:else}
				<button type="button" class="mic" onclick={start}>{phase === 'done' || phase === 'err' ? '🎤 Riprova' : label}</button>
			{/if}
			{#if onplay && (reveal || phase === 'done')}<button type="button" class="model" onclick={onplay}>🔊 Ascolta come si dice</button>{/if}
		</div>
		{#if err}<p class="err">{err}</p>{/if}
		<p class="tiny"><button type="button" class="link" onclick={withdraw}>Ritira il consenso al microfono</button></p>
	{/if}
</section>

<style>
	.pron { background: white; border-radius: 18px; padding: 0.8rem 1rem; margin-top: 1rem; box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); text-align: center; }
	.small { color: #4b5563; font-size: 0.88rem; margin: 0.3rem 0; }
	.tiny { margin: 0.4rem 0 0; }
	.link { background: none; border: none; color: #9ca3af; font-size: 0.75rem; text-decoration: underline; cursor: pointer; }
	.consent { text-align: left; }
	.consent label { display: flex; gap: 0.5rem; align-items: flex-start; font-size: 0.9rem; }
	.say { font-size: 1.6rem; font-weight: 700; margin: 0.2rem 0; }
	.row { display: flex; gap: 0.6rem; justify-content: center; flex-wrap: wrap; margin-top: 0.5rem; }
	.mic, .model { border: 2px solid var(--ink, #1f2937); border-radius: 999px; padding: 0.6rem 1.1rem; font: inherit; font-weight: 700; cursor: pointer; background: white; }
	.mic { background: var(--cta, #e07b24); color: white; }
	.mic.on { background: #dc2626; animation: pulse 1s infinite; }
	.mic:disabled { opacity: 0.7; }
	@keyframes pulse { 50% { transform: scale(1.04); } }
	.verdict { display: flex; gap: 0.5rem; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem; }
	.verdict .emoji { font-size: 1.8rem; }
	.verdict .score { color: #6b7280; font-size: 0.9rem; font-weight: 400; }
	.letters { font-size: 2rem; font-weight: 800; margin: 0.3rem 0; letter-spacing: 0.04em; }
	.l { border-radius: 6px; padding: 0 2px; }
	.l.ok { color: #15803d; }
	.l.quasi { color: #b45309; background: #fef3c7; }
	.l.no { color: #b91c1c; background: #fee2e2; text-decoration: underline wavy; }
	.legend .l { font-weight: 700; }
	.focus { font-size: 0.95rem; margin: 0.2rem 0; }
	.focus.ok b { color: #15803d; }
	.focus.quasi b { color: #b45309; }
	.focus.no b { color: #b91c1c; }
	.err { color: #b91c1c; font-size: 0.9rem; }
</style>
