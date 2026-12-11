<script lang="ts">
	import { configured } from '#lib/supabase';
	import {
		account,
		addLearner,
		createProfile,
		sendMagicLink,
		setActive,
		signOut,
		type Learner,
		COURSES,
		hasCourse
	} from '#lib/account.svelte';
	import { character, characters } from '#lib/content';

	const avatars = ['dario', 'kalyna', 'milo', 'fleur', 'tomas', 'romy', 'esmee', 'lup'];
	const ages = [
		{ v: '2-3', l: '2–3 anni' },
		{ v: '4-5', l: '4–5 anni' },
		{ v: '6-8', l: '6–8 anni' },
		{ v: '9+', l: '9 anni e più' },
		{ v: 'adult', l: 'Adulto' }
	];

	// dopo l'accesso torna alla pagina da cui si era partiti (carte, ripasso, giochi)
	$effect(() => {
		if (account.session && account.learners.length) {
			const next = localStorage.getItem('x7.next');
			if (next) {
				localStorage.removeItem('x7.next');
				location.href = next;
			}
		}
	});

	let email = $state('');
	let sent = $state(false);
	let busy = $state(false);
	let err = $state('');

	let nickname = $state('');
	let age = $state('4-5');
	let avatar = $state('dario');
	let adding = $state(false);

	async function run(fn: () => Promise<void>) {
		busy = true;
		err = '';
		try {
			await fn();
		} catch (e) {
			err = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}

	const sendLink = () =>
		run(async () => {
			await sendMagicLink(email.trim());
			sent = true;
		});

	const saveLearner = () =>
		run(async () => {
			const l: Omit<Learner, 'id'> = {
				nickname: nickname.trim(),
				age_band: age,
				mode: age === 'adult' || age === '9+' ? 'adult' : 'child',
				avatar
			};
			await addLearner(l);
			nickname = '';
			adding = false;
		});
</script>

<svelte:head><title>Paroloop · Profili</title></svelte:head>

{#if !configured}
	<p>L'accesso sarà attivo a breve.</p>
{:else if !account.ready}
	<p>Caricamento…</p>
{:else if !account.session}
	<h1>Accedi</h1>
	<p class="hint">
		Ricevi un link via email: niente password da ricordare. L'account è dell'adulto; i bambini hanno
		un profilo con un soprannome.
	</p>
	{#if sent}
		<p class="ok">Ti abbiamo mandato un link a <strong>{email}</strong>. Aprilo da questo telefono.</p>
	{:else}
		<form onsubmit={(e) => (e.preventDefault(), sendLink())}>
			<input type="email" required placeholder="la tua email" bind:value={email} autocomplete="email" />
			<button class="primary" disabled={busy}>Mandami il link</button>
		</form>
	{/if}
{:else if !account.profile}
	<h1>Chi usa Paroloop?</h1>
	<div class="kinds">
		<button onclick={() => run(() => createProfile('family'))} disabled={busy}>
			<strong>Famiglia</strong><span>Un genitore e uno o più bambini</span>
		</button>
		<button onclick={() => run(() => createProfile('adult'))} disabled={busy}>
			<strong>Adulto</strong><span>Imparo da solo</span>
		</button>
		<button onclick={() => run(() => createProfile('school'))} disabled={busy}>
			<strong>Scuola</strong><span>Insegnante con una classe</span>
		</button>
	</div>
{:else}
	<h1>Chi sta imparando?</h1>
	<p class="hint">
		{account.profile.kind === 'family' ? 'Famiglia' : account.profile.kind === 'school' ? 'Scuola' : 'Adulto'}
		· {COURSES.filter((c) => hasCourse(c.id)).map((c) => `${c.flag} ${c.name}`).join(' + ') || 'accesso con il libro'} · <a href="/abbonamento">abbonamenti</a>
	</p>

	<div class="learners">
		{#each account.learners as l (l.id)}
			{@const c = character(l.avatar ?? '')}
			<button class="learner" class:active={l.id === account.activeId} onclick={() => setActive(l.id)}>
				<span class="av" style={`background:${c.color}`}>{c.name[0]}</span>
				<strong>{l.nickname}</strong>
				<small>{ages.find((a) => a.v === l.age_band)?.l ?? ''}</small>
			</button>
		{/each}
		<button class="learner add" onclick={() => (adding = !adding)}>＋<small>Aggiungi</small></button>
	</div>

	{#if adding}
		<form class="new" onsubmit={(e) => (e.preventDefault(), saveLearner())}>
			<label>Soprannome <input required maxlength="20" bind:value={nickname} placeholder="es. Leo" /></label>
			<label
				>Età
				<select bind:value={age}>
					{#each ages as a (a.v)}<option value={a.v}>{a.l}</option>{/each}
				</select>
			</label>
			<fieldset>
				<legend>Personaggio preferito</legend>
				<div class="avs">
					{#each avatars as a (a)}
						<button
							type="button"
							class="av big"
							class:sel={avatar === a}
							style={`background:${characters[a].color}`}
							onclick={() => (avatar = a)}
							title={characters[a].name}>{characters[a].name}</button
						>
					{/each}
				</div>
			</fieldset>
			<p class="small">Usiamo solo il soprannome e la fascia d'età: niente nomi, foto o date di nascita.</p>
			<button class="primary" disabled={busy}>Salva</button>
		</form>
	{/if}

	<p class="out"><button class="link" onclick={signOut}>Esci</button></p>
{/if}

{#if err}<p class="err">{err}</p>{/if}

<style>
	h1 {
		font-size: 1.5rem;
		margin: 0.5rem 0;
	}
	.hint,
	.small {
		color: #6b7280;
	}
	.small {
		font-size: 0.85rem;
	}
	form {
		display: grid;
		gap: 0.8rem;
		max-width: 420px;
	}
	input,
	select {
		font: inherit;
		padding: 0.6rem 0.8rem;
		border: 1px solid #d1d5db;
		border-radius: 12px;
		width: 100%;
	}
	label {
		display: grid;
		gap: 0.3rem;
		font-weight: 600;
	}
	fieldset {
		border: none;
		padding: 0;
		margin: 0;
	}
	legend {
		font-weight: 600;
		margin-bottom: 0.4rem;
	}
	.kinds {
		display: grid;
		gap: 0.7rem;
	}
	.kinds button {
		text-align: left;
		display: grid;
		gap: 0.2rem;
		background: white;
		border: 2px solid #e5e7eb;
		border-radius: 16px;
		padding: 0.9rem 1rem;
		font: inherit;
		cursor: pointer;
	}
	.kinds span {
		color: #6b7280;
	}
	.learners {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin: 1rem 0;
	}
	.learner {
		width: 110px;
		display: grid;
		justify-items: center;
		gap: 0.3rem;
		background: white;
		border: 3px solid transparent;
		border-radius: 18px;
		padding: 0.8rem 0.5rem;
		font: inherit;
		cursor: pointer;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.08);
	}
	.learner.active {
		border-color: #1F6FB2;
	}
	.learner.add {
		font-size: 1.8rem;
		color: #1F6FB2;
	}
	.learner small {
		color: #6b7280;
		font-size: 0.8rem;
	}
	.av {
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: white;
		font-weight: 800;
		font-size: 1.3rem;
	}
	.avs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.av.big {
		width: auto;
		height: auto;
		border-radius: 999px;
		padding: 0.4rem 0.8rem;
		font-size: 0.9rem;
		border: 3px solid transparent;
		cursor: pointer;
	}
	.av.sel {
		border-color: #1f2937;
	}
	.ok {
		background: #e7f6ec;
		padding: 0.8rem 1rem;
		border-radius: 12px;
	}
	.err {
		color: #b91c1c;
	}
	.link {
		background: none;
		border: none;
		color: #1F6FB2;
		text-decoration: underline;
		font: inherit;
		cursor: pointer;
	}
	.out {
		margin-top: 2rem;
	}
</style>
