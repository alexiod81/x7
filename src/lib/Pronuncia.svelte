<script lang="ts">
	// Microfono + giudizio della pronuncia di una parola (o sillaba/breve frase).
	// Da solo gestisce: accesso, abbonamento al corso, consenso dell'adulto, registrazione, risultato lettera per lettera.
	import { account, hasCourse, logEvent, type Course } from '#lib/account.svelte';
	import { t } from '#lib/i18n.svelte';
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
		label = '',
		focus,
		maxMs = 4000
	}: {
		text: string; pair: Pair; item?: string;
		onplay?: () => void; onresult?: (r: Result) => void;
		/** false = non mostrare la parola prima del tentativo («Что это?») */
		reveal?: boolean; label?: string;
		/** suono da allenare (pagine alfabeto/suoni): lettera russa o simbolo IPA inglese */
		focus?: { letter?: string; ipa?: string; name: string };
		/** durata massima della registrazione (frasi intere del test A1: 8 s) */
		maxMs?: number;
	} = $props();

	const course: Course = $derived(pair === 'en-it' || pair === 'it-en' ? 'en' : 'ru');
	const lang = $derived(pair === 'en-it' ? 'en-GB' : pair === 'ru-it' ? 'ru' : 'it');
	const parts = (s: string) => s.split(/\{\/?a\}/);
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
			rec = await record(maxMs, () => void finish());
			phase = 'rec';
		} catch {
			phase = 'err';
			err = t('pr.mic_err');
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
			err = e instanceof PronunciaError ? e.message : t('pr.heard_err');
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
		<p class="small">{t('gate.loading')}</p>
	{:else if !account.session}
		{@const p = parts(t('pr.login'))}<p class="small">{p[0]}<a href="/profili" onclick={remember}>{p[1]}</a>{p[2]}</p>
	{:else if !hasCourse(course)}
		<p class="small">{t('pr.paid')}{#if !shopReady(course)} {t('gate.from', { when: subFrom(course) })}{/if} <a href={`/abbonamento#${course}`}>{t('gate.discover')}</a></p>
	{:else if !canRecord()}
		<p class="small">{t('pr.nomic')}</p>
	{:else if !consent}
		<div class="consent">
			<p><b>{t('pr.c_title')}</b></p>
			<p class="small">{t('pr.c_text')}</p>
			<label><input type="checkbox" bind:checked={adult} /> {t('pr.c_adult')}</label>
			<p><button type="button" class="primary" disabled={!adult} onclick={agree}>{t('pr.c_on')}</button></p>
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
			{#if focus && focusScore != null}<p class={`focus ${level(focusScore)}`}>{t('pr.focus', { n: focus.name })} <b>{focusScore}/100</b></p>{/if}
			{#if res.heard}<p class="small">{t('pr.heard')} <span {lang}>«{res.heard}»</span></p>{/if}
			{@const lg = t('pr.legend').split(/\{\/?[gyr]\}/)}<p class="small legend">{lg[0]}<span class="l ok">{lg[1]}</span>{lg[2]}<span class="l quasi">{lg[3]}</span>{lg[4]}<span class="l no">{lg[5]}</span>{lg[6]}</p>
		{:else if !reveal && phase !== 'idle'}
			<p class="small">…</p>
		{:else if reveal}
			<p class="say" {lang}>{target(text)}</p>
		{/if}

		<div class="row">
			{#if phase === 'rec'}
				<button type="button" class="mic on" onclick={finish}>{t('pr.rec')}</button>
			{:else if phase === 'wait'}
				<button type="button" class="mic" disabled>{t('pr.wait')}</button>
			{:else}
				<button type="button" class="mic" onclick={start}>{phase === 'done' || phase === 'err' ? t('pr.again') : label || t('pr.try')}</button>
			{/if}
			{#if onplay && (reveal || phase === 'done')}<button type="button" class="model" onclick={onplay}>{t('pr.model')}</button>{/if}
		</div>
		{#if err}<p class="err">{err}</p>{/if}
		<p class="tiny"><button type="button" class="link" onclick={withdraw}>{t('pr.withdraw')}</button></p>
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
