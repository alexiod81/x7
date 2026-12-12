<script lang="ts">
	import { configured } from '#lib/supabase';
	import {
		account, addLearner, updateLearner, createProfile, sendMagicLink, setActive, signOut,
		familyInvite, familyJoin, familyLeave, COURSES, TRACKS, hasCourse, learnerPair, type Learner, type Lang, type Track
	} from '#lib/account.svelte';
	import { targetsOf } from '#lib/pairs';
	import Flag from '../../lib/Flag.svelte';
	import ListaAttesa from '../../lib/ListaAttesa.svelte';
	import { character, characters } from '#lib/content';
	import { ui, setUi, tr3 } from '#lib/i18n.svelte';

	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	const avatars = ['dario', 'kalyna', 'milo', 'fleur', 'tomas', 'romy', 'esmee', 'lup'];
	const ages = $derived([
		{ v: '2-3', l: x('2–3 anni', '2–3 года', '2–3 years') },
		{ v: '4-5', l: x('4–5 anni', '4–5 лет', '4–5 years') },
		{ v: '6-8', l: x('6–8 anni', '6–8 лет', '6–8 years') },
		{ v: '9+', l: x('9 anni e più', '9 лет и старше', '9 and over') },
		{ v: 'adult', l: x('Adulto', 'Взрослый', 'Adult') }
	]);
	const LANGS: { id: Lang; flag: string }[] = [{ id: 'it', flag: '🇮🇹' }, { id: 'ru', flag: '🇷🇺' }, { id: 'en', flag: '🇬🇧' }];
	const langName = (l: Lang) => ({ it: x('italiano', 'итальянский', 'Italian'), ru: x('russo', 'русский', 'Russian'), en: x('inglese', 'английский', 'English') })[l];
	const flag = (l: Lang) => LANGS.find((z) => z.id === l)?.flag ?? '';
	/** che cosa può imparare chi ha questa lingua di casa */
	const targets = (home: Lang): Lang[] => targetsOf(home);
	/** il corso (direzione) di un profilo */
	const trackOfLearner = (l: Pick<Learner, 'home_lang' | 'target_lang'>): Track => learnerPair(l as Learner) ?? 'it-ru';
	const homeOf = (tk: Track) => TRACKS.find((z) => z.id === tk)!.home;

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

	// modulo profilo (nuovo o da modificare)
	let editing = $state<string | null>(null); // id del profilo, 'new' per uno nuovo
	let nickname = $state('');
	let age = $state('4-5');
	let avatar = $state('dario');
	let home = $state<Lang>('it');
	let target = $state<Lang>('ru');
	let orally = $state(false);
	$effect(() => {
		if (!targets(home).includes(target)) target = targets(home)[0];
	});
	function openNew() {
		editing = editing === 'new' ? null : 'new';
		nickname = '';
		age = '4-5';
		avatar = 'dario';
		home = ui.lang;
		target = targets(home)[0];
		orally = false;
	}
	function openEdit(l: Learner) {
		editing = l.id;
		nickname = l.nickname;
		age = l.age_band ?? '4-5';
		avatar = l.avatar ?? 'dario';
		home = l.home_lang ?? 'it';
		target = l.target_lang ?? targets(home)[0];
		orally = !!l.knows_orally;
	}

	/** messaggi del database (in italiano) → lingua dei menu */
	function explain(e: unknown): string {
		const m = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: string }).message) : String(e);
		if (m.includes('non valido o scaduto')) return x('Codice non valido o scaduto (vale 14 giorni, una volta sola).', 'Код неверный или устарел (действует 14 дней, один раз).', 'Invalid or expired code (valid for 14 days, once).');
		if (m.includes('il tuo codice')) return x('Questo è il tuo codice: mandalo all’altro adulto.', 'Это ваш собственный код: отправьте его другому взрослому.', 'This is your own code: send it to the other adult.');
		if (/signup|not allowed|not found/i.test(m)) return x('Questa email non ha un accesso di prova. Iscriviti alla lista d’attesa qui sopra.', 'У этой почты нет пробного доступа. Запишитесь в список ожидания выше.', 'This email has no trial account. Join the waiting list above.');
		if (m.includes('massimo 3')) return x('Puoi invitare al massimo 3 adulti.', 'Можно пригласить не больше 3 взрослых.', 'You can invite up to 3 adults.');
		if (m.includes('solo chi ha creato')) return x('Solo chi ha creato la famiglia può invitare.', 'Приглашать может только тот, кто создал семью.', 'Only the person who created the family can invite.');
		if (m.includes('già invitato')) return x('Hai già invitato altri adulti nella tua famiglia: non puoi entrare in un’altra.', 'Вы уже пригласили взрослых в свою семью и не можете войти в другую.', 'You have already invited adults to your family, so you can’t join another one.');
		return m;
	}
	async function run(fn: () => Promise<void>) {
		busy = true;
		err = '';
		try {
			await fn();
		} catch (e) {
			err = explain(e);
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
			const data = {
				nickname: nickname.trim(), age_band: age, mode: (age === 'adult' || age === '9+' ? 'adult' : 'child') as Learner['mode'], avatar,
				home_lang: home, target_lang: target, source_lang: home, knows_orally: orally
			};
			if (editing === 'new') await addLearner(data);
			else if (editing) await updateLearner(editing, data);
			setUi(home);
			editing = null;
		});
	function choose(l: Learner) {
		setActive(l.id);
		setUi(l.home_lang ?? 'it');
	}

	let code = $state('');
	let invite = $state('');
	let copied = $state(false);
	const makeInvite = () => run(async () => { invite = await familyInvite(); copied = false; });
	const join = () => run(async () => { await familyJoin(code); code = ''; });
	const inviteText = $derived(
		x(
			`Entra nella nostra famiglia su Paroloop: apri https://app.paroloop.com/profili, accedi con la tua email e scrivi il codice ${invite}`,
			`Присоединяйся к нашей семье в Paroloop: открой https://app.paroloop.com/profili, войди по своей почте и введи код ${invite}`,
			`Join our family on Paroloop: open https://app.paroloop.com/profili, sign in with your email and enter the code ${invite}`
		)
	);
	async function share() {
		if (navigator.share) {
			try { await navigator.share({ text: inviteText }); } catch { /* annullato */ }
		} else {
			await navigator.clipboard.writeText(inviteText);
			copied = true;
		}
	}
	const kindName = $derived(account.profile?.kind === 'family' ? x('Famiglia', 'Семья', 'Family') : account.profile?.kind === 'school' ? x('Scuola', 'Школа', 'School') : x('Adulto', 'Взрослый', 'Adult'));
</script>

<svelte:head><title>Paroloop · {x('Profili', 'Профили', 'Profiles')}</title></svelte:head>

{#snippet joinForm()}
	<form class="join" onsubmit={(e) => (e.preventDefault(), join())}>
		<label>{x('Hai un codice famiglia? Scrivilo qui', 'Есть семейный код? Введите его здесь', 'Got a family code? Enter it here')}
			<input required maxlength="8" bind:value={code} placeholder="AB12CD34" autocapitalize="characters" autocomplete="off" />
		</label>
		<button class="primary" disabled={busy}>{x('Entra nella famiglia', 'Войти в семью', 'Join the family')}</button>
	</form>
{/snippet}

{#if !configured}
	<p>{x('L’accesso sarà attivo a breve.', 'Вход скоро заработает.', 'Sign-in will be available soon.')}</p>
{:else if !account.ready}
	<p>{x('Caricamento…', 'Загрузка…', 'Loading…')}</p>
{:else if !account.session}
	<h1>{x('Paroloop è in prova privata', 'Paroloop в закрытом тестировании', 'Paroloop is in private testing')}</h1>
	<p class="hint">
		{x('Per ora il portale è aperto solo a chi lo sta provando. Iscriviti alla lista d’attesa: scegli una prova omaggio oppure lo sconto del 50% sul primo abbonamento early-bird.', 'Пока портал открыт только для тех, кто его тестирует. Запишитесь в список ожидания: бесплатный пробный доступ или скидка 50% на первую подписку early-bird.', 'For now the portal is open only to testers. Join the waiting list: a free trial or 50% off your first early-bird subscription.')}
	</p>
	<ListaAttesa source="profili" />
	<details class="riservato" open={sent || !!err}>
		<summary>{x('Hai già un accesso di prova? Entra', 'Уже есть пробный доступ? Войти', 'Already have a trial account? Sign in')}</summary>
		{#if sent}
			<p class="ok">{x('Ti abbiamo mandato un link a', 'Мы отправили ссылку на', 'We’ve sent a link to')} <strong>{email}</strong>. {x('Aprilo da questo telefono.', 'Откройте её на этом телефоне.', 'Open it on this phone.')}</p>
		{:else}
			<form onsubmit={(e) => (e.preventDefault(), sendLink())}>
				<input type="email" required placeholder={x('la tua email', 'ваша почта', 'your email')} bind:value={email} autocomplete="email" />
				<button class="primary" disabled={busy}>{x('Mandami il link', 'Прислать ссылку', 'Send me the link')}</button>
			</form>
		{/if}
	</details>
{:else if !account.profile}
	<h1>{x('Chi usa Paroloop?', 'Кто пользуется Paroloop?', 'Who uses Paroloop?')}</h1>
	<div class="kinds">
		<button onclick={() => run(() => createProfile('family'))} disabled={busy}>
			<strong>{x('Famiglia', 'Семья', 'Family')}</strong><span>{x('Uno o due genitori e i bambini, anche con due lingue in casa', 'Один или два родителя и дети, в том числе если дома два языка', 'One or two parents and the children, also with two languages at home')}</span>
		</button>
		<button onclick={() => run(() => createProfile('adult'))} disabled={busy}>
			<strong>{x('Adulto', 'Взрослый', 'Adult')}</strong><span>{x('Imparo da solo', 'Учусь сам(а)', 'I’m learning on my own')}</span>
		</button>
		<button onclick={() => run(() => createProfile('school'))} disabled={busy}>
			<strong>{x('Scuola', 'Школа', 'School')}</strong><span>{x('Insegnante con una classe', 'Учитель с классом', 'A teacher with a class')}</span>
		</button>
	</div>
	<h2>{x('Ti ha invitato un familiare?', 'Вас пригласил член семьи?', 'Did a family member invite you?')}</h2>
	{@render joinForm()}
{:else}
	<h1>{x('Chi sta imparando?', 'Кто учится?', 'Who is learning?')}</h1>
	<p class="hint">
		{kindName} · {COURSES.filter((c) => hasCourse(c.id)).map((c) => `${x('Famiglia', 'Семья', 'Family')} ${c.id === 'ru' ? x('italiano–russo', 'итальянский–русский', 'Italian–Russian') : x('italiano–inglese', 'итальянский–английский', 'Italian–English')}`).join(' + ') || x('accesso con il libro', 'доступ по книге', 'access with the book')} · <a href="/abbonamento">{x('abbonamenti', 'подписка', 'subscriptions')}</a>
	</p>

	<div class="learners">
		{#each account.learners as l (l.id)}
			{@const c = character(l.avatar ?? '')}
			<div class="learner" class:active={l.id === account.activeId}>
				<button type="button" class="pick" onclick={() => choose(l)}>
					<span class="av" style={`background:${c.color}`}>{c.name[0]}</span>
					<strong>{l.nickname}</strong>
					<small><Flag c={l.home_lang ?? 'it'} /> → <Flag c={l.target_lang ?? 'ru'} /></small>
				</button>
				<button type="button" class="edit" onclick={() => openEdit(l)} aria-label={x('Modifica', 'Изменить', 'Edit')}>✏️</button>
			</div>
		{/each}
		<button class="learner add" onclick={openNew}>＋<small>{x('Aggiungi', 'Добавить', 'Add')}</small></button>
	</div>
	<p class="progr"><a href="/progressi">📊 {x('Progressi', 'Прогресс', 'Progress')}</a>{#if account.learners.length > 1} <a href="/progressi?vista=famiglia">👨‍👩‍👧 {x('Pannello genitore', 'Панель родителя', 'Parent panel')}</a>{/if}</p>

	{#if account.activeId && !editing}
		{@const me = account.learners.find((l) => l.id === account.activeId)}
		{#if me}
			{@const tk = trackOfLearner(me)}
			<p class="go"><a class="btn" href={homeOf(tk)}>{x('Vai al corso', 'Перейти к курсу', 'Go to the course')}: {TRACKS.find((z) => z.id === tk)?.name[ui.lang]} →</a></p>
		{/if}
	{/if}

	{#if editing}
		<form class="new" onsubmit={(e) => (e.preventDefault(), saveLearner())}>
			<label>{x('Soprannome', 'Прозвище', 'Nickname')} <input required maxlength="20" bind:value={nickname} placeholder={x('es. Leo', 'напр. Лёва', 'e.g. Leo')} /></label>
			<label>{x('Età', 'Возраст', 'Age')}
				<select bind:value={age}>
					{#each ages as a (a.v)}<option value={a.v}>{a.l}</option>{/each}
				</select>
			</label>
			<fieldset>
				<legend>{x('Lingua di casa', 'Родной язык (язык дома)', 'Home language')}</legend>
				<p class="small">{x('La lingua che parla meglio: menu e spiegazioni saranno in questa lingua.', 'Язык, на котором человек говорит лучше всего: на нём будут меню и объяснения.', 'The language this person speaks best: menus and explanations will be in it.')}</p>
				<div class="chips">
					{#each LANGS as z (z.id)}<button type="button" class:sel={home === z.id} onclick={() => (home = z.id)}><Flag c={z.id} /> {langName(z.id)}</button>{/each}
				</div>
			</fieldset>
			<fieldset>
				<legend>{x('Lingua da imparare', 'Какой язык учит', 'Language to learn')}</legend>
				<div class="chips">
					{#each targets(home) as z (z)}<button type="button" class:sel={target === z} onclick={() => (target = z)}><Flag c={z} /> {langName(z)}</button>{/each}
				</div>
				<p class="small">{x('Corso', 'Курс', 'Course')}: <b>{TRACKS.find((z) => z.id === trackOfLearner({ home_lang: home, target_lang: target }))?.name[ui.lang]}</b></p>
			</fieldset>
			{#if age !== 'adult'}
				<label class="check"><input type="checkbox" bind:checked={orally} /> {x(`Capisce o parla già un po’ di ${langName(target)} (a casa)`, `Уже немного понимает или говорит по-${target === 'it' ? 'итальянски' : target === 'ru' ? 'русски' : 'английски'} (дома)`, `Already understands or speaks some ${langName(target)} (at home)`)}</label>
			{/if}
			<fieldset>
				<legend>{x('Personaggio preferito', 'Любимый герой', 'Favourite character')}</legend>
				<div class="avs">
					{#each avatars as a (a)}
						<button type="button" class="av big" class:sel={avatar === a} style={`background:${characters[a].color}`} onclick={() => (avatar = a)} title={characters[a].name}>{characters[a].name}</button>
					{/each}
				</div>
			</fieldset>
			<p class="small">{x('Usiamo solo il soprannome e la fascia d’età: niente nomi, foto o date di nascita.', 'Мы храним только прозвище и возраст: никаких имён, фото и дат рождения.', 'We only keep the nickname and age group: no names, photos or dates of birth.')}</p>
			<div class="row">
				<button class="primary" disabled={busy}>{x('Salva', 'Сохранить', 'Save')}</button>
				<button type="button" class="link" onclick={() => (editing = null)}>{x('Annulla', 'Отмена', 'Cancel')}</button>
			</div>
		</form>
	{/if}

	{#if account.profile.kind === 'family'}
		<section class="family">
			<h2>👪 {x('La famiglia', 'Семья', 'The family')}</h2>
			{#if account.family?.role === 'member'}
				<p>{x('Fai parte della famiglia di', 'Вы в семье аккаунта', 'You are part of the family of')} <b>{account.family.owner_email}</b>. {x('Vedi gli stessi profili, progressi e abbonamento.', 'Вы видите те же профили, прогресс и подписку.', 'You see the same profiles, progress and subscription.')}</p>
				<button class="link" disabled={busy} onclick={() => run(() => familyLeave())}>{x('Esci dalla famiglia', 'Выйти из семьи', 'Leave the family')}</button>
			{:else}
				<p class="small">{x('Invita l’altro genitore (o un nonno) con la sua email: vedrà gli stessi profili e userà lo stesso abbonamento. Ognuno con la sua lingua.', 'Пригласите второго родителя (или бабушку, дедушку) с его почтой: он увидит те же профили и будет пользоваться той же подпиской. Каждый на своём языке.', 'Invite the other parent (or a grandparent) with their own email: they’ll see the same profiles and share the subscription. Each in their own language.')}</p>
				{#if account.family?.members.length}
					<ul class="members">
						{#each account.family.members as m (m.id)}
							<li>{m.email} <button class="link" disabled={busy} onclick={() => run(() => familyLeave(m.id))}>{x('togli', 'удалить', 'remove')}</button></li>
						{/each}
					</ul>
				{/if}
				{#if invite}
					<p class="ok">{x('Codice', 'Код', 'Code')}: <b class="code">{invite}</b> · {x('vale 14 giorni, una volta sola.', 'действует 14 дней, один раз.', 'valid for 14 days, once.')}</p>
					<p><button class="primary" onclick={share}>{x('Manda l’invito', 'Отправить приглашение', 'Send the invitation')}</button> {#if copied}<span class="small">{x('Copiato!', 'Скопировано!', 'Copied!')}</span>{/if}</p>
				{:else if (account.family?.members.length ?? 0) < 3}
					<button class="primary" disabled={busy} onclick={makeInvite}>{x('Invita un adulto', 'Пригласить взрослого', 'Invite an adult')}</button>
				{/if}
				{#if !account.family?.members.length}
					<details><summary>{x('Hai ricevuto tu un codice?', 'Это вам прислали код?', 'Did you receive a code?')}</summary>{@render joinForm()}</details>
				{/if}
			{/if}
		</section>
	{/if}

	<p class="out"><button class="link" onclick={signOut}>{x('Esci', 'Выйти', 'Sign out')}</button></p>
{/if}

{#if err}<p class="err">{err}</p>{/if}

<style>
	.riservato { margin-top: 1.6rem; }
	.riservato summary { cursor: pointer; color: #6b7280; font-size: 0.9rem; }
	.riservato form { margin-top: 0.6rem; }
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
		position: relative;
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
	.pick { display: grid; justify-items: center; gap: 0.3rem; background: none; border: none; font: inherit; cursor: pointer; padding: 0; color: inherit; }
	.edit { position: absolute; top: 4px; right: 4px; background: none; border: none; cursor: pointer; font-size: 0.85rem; }
	.chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
	.chips button { border: 2px solid #e5e7eb; background: white; border-radius: 999px; padding: 0.35rem 0.8rem; font: inherit; cursor: pointer; }
	.chips button.sel { border-color: var(--ink); font-weight: 800; }
	.check { display: flex; gap: 0.5rem; align-items: flex-start; font-weight: 400; }
	.check input { width: auto; }
	.row { display: flex; gap: 1rem; align-items: center; }
	.go { margin: 0.5rem 0 1rem; }
	h2 { font-size: 1.15rem; margin: 1.5rem 0 0.5rem; }
	.family { background: white; border-radius: 18px; padding: 0.4rem 1rem 1rem; margin-top: 1.5rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.06); }
	.members { padding-left: 1.2rem; }
	.code { font-size: 1.3rem; letter-spacing: 0.1em; }
	.join { margin-top: 0.5rem; }
	details { margin-top: 1rem; }
	.progr { display: flex; gap: 0.5rem; flex-wrap: wrap; }
	.progr a { border: 2px solid var(--ink); border-radius: 999px; padding: 0.2rem 0.8rem; background: white; color: var(--ink); font-weight: 800; text-decoration: none; }
</style>
