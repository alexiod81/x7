<script lang="ts">
	import { onMount } from 'svelte';
	import Flag from '../../lib/Flag.svelte';
	import { account, loadAccount, hasCourse, COURSES, TRACKS, type Course } from '#lib/account.svelte';
	import { PLANS, shopReady, checkoutUrl } from '#lib/abbonamento';
	import { ui, tr3 } from '#lib/i18n.svelte';
	import LoginGate from '../../lib/LoginGate.svelte';
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });
	let waiting = $state<Course | null>(null);
	// ritorno dal pagamento (?ok=1&c=en): il webhook arriva in pochi secondi, ricarichiamo lo stato
	onMount(() => {
		const q = new URLSearchParams(location.search);
		if (!q.has('ok')) return;
		const c: Course = q.get('c') === 'en' ? 'en' : (location.hash === '#en' ? 'en' : 'ru');
		waiting = c;
		let n = 0;
		const t = setInterval(async () => {
			await loadAccount();
			if (hasCourse(c) || ++n > 15) {
				waiting = null;
				clearInterval(t);
			}
		}, 2000);
		return () => clearInterval(t);
	});
	const locale = $derived(ui.lang === 'ru' ? 'ru-RU' : ui.lang === 'en' ? 'en-GB' : 'it-IT');
	const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString(locale) : '');
	const subOf = (c: Course) => account.subs.find((s) => s.course === c && account.courses.includes(c));
	const pairName = (c: Course) => (c === 'ru' ? x('italiano–russo', 'итальянский–русский', 'Italian–Russian') : x('italiano–inglese', 'итальянский–английский', 'Italian–English'));
	const planName = (id: string) => (id.endsWith('mese') ? x('Mensile', 'Помесячно', 'Monthly') : x('Annuale', 'На год', 'Yearly'));
	const INCL = $derived([
		x('fino a 6 profili (bambini e adulti), ognuno con la sua lingua di casa', 'до 6 профилей (дети и взрослые), у каждого свой родной язык', 'up to 6 profiles (children and adults), each with their own home language'),
		x('2 adulti con il proprio accesso (l’altro genitore si invita da «Profili»)', '2 взрослых со своим входом (второго родителя приглашают в «Профилях»)', '2 adults with their own sign-in (invite the other parent from «Profiles»)'),
		x('le due direzioni: chi parla italiano impara l’altra lingua, chi parla l’altra lingua impara l’italiano', 'оба направления: кто говорит по-итальянски, учит другой язык, а кто говорит на другом языке — итальянский', 'both directions: Italian speakers learn the other language, and the other language’s speakers learn Italian'),
		x('tutte le carte parola A0→A1, Percorso A1, le basi, ripasso, giochi e «Il ponte»', 'все карточки A0→A1, курс A1, основы, повторение, игры и «Мостик»', 'all A0→A1 word cards, the A1 course, the basics, review, games and «The bridge»'),
		x('controllo della pronuncia con il microfono', 'проверка произношения через микрофон', 'pronunciation check with the microphone')
	]);
</script>

<svelte:head><title>Paroloop · {x('Abbonamento Famiglia', 'Семейная подписка', 'Family subscription')}</title></svelte:head>

<h1>👪 {x('Abbonamento Famiglia', 'Семейная подписка', 'Family subscription')}</h1>
<p class="lead">{x('Un abbonamento per tutta la famiglia, per ogni coppia di lingue. Vale nei due sensi: ognuno impara la lingua dell’altro, con i menu e le spiegazioni nella sua lingua.', 'Одна подписка на всю семью для каждой пары языков. Она работает в обе стороны: каждый учит язык другого, а меню и объяснения — на его родном языке.', 'One subscription for the whole family, for each language pair. It works both ways: everyone learns the other’s language, with menus and explanations in their own.')}</p>

<div class="price">
	<p><b>{x('Prezzi in definizione', 'Цены уточняются', 'Prices to be announced')}</b></p>
	<p class="small">{x('L’abbonamento Famiglia non è ancora in vendita: prezzi e data di partenza saranno annunciati qui. Intanto tutto ciò che è gratuito resta gratuito.', 'Семейная подписка пока не продаётся: цены и дату старта мы объявим здесь. Всё бесплатное остаётся бесплатным.', 'The Family subscription isn’t on sale yet: prices and the start date will be announced here. Everything free stays free.')}</p>
</div>

<h2>{x('Che cosa comprende', 'Что входит', 'What’s included')}</h2>
<ul class="incl">{#each INCL as i (i)}<li>✓ {i}</li>{/each}</ul>
<p class="small">{x('Gratis per sempre: l’ascolto delle pagine dei libri (QR), le carte delle parole scritte nei libri, l’alfabeto russo e i suoni dell’inglese e dell’italiano.', 'Бесплатно всегда: чтение и прослушивание страниц книг (QR), карточки слов из книг, русский алфавит и звуки английского и итальянского.', 'Always free: listening to the book pages (QR), the word cards from the books, the Russian alphabet and the sounds of English and Italian.')}</p>

<LoginGate what={x('l’abbonamento', 'подписку', 'the subscription')}>
	{#each COURSES as c (c.id)}
		{@const sub = subOf(c.id)}
		<section class="box" class:ok={hasCourse(c.id)} id={c.id}>
			<h2><Flag c="it" /> <Flag c={c.id} /> {x('Famiglia', 'Семья', 'Family')} {pairName(c.id)}</h2>
			<p class="tracks">
				{#each c.tracks as tk (tk)}
					{@const tr = TRACKS.find((z) => z.id === tk)!}
					<a href={tr.home}><Flag c={tr.id.split('-')[0]} /> → <Flag c={tr.id.split('-')[1]} /> {tr.name[ui.lang]}</a>
				{/each}
			</p>
			{#if hasCourse(c.id)}
				<p class="big">✅ {x('Abbonamento attivo', 'Подписка активна', 'Subscription active')}</p>
				{#if sub?.status === 'cancelled' && sub.ends_at}
					<p>{x('Disdetto: resta attivo fino al', 'Отменена: действует до', 'Cancelled: active until')} {fmt(sub.ends_at)}.</p>
				{:else if sub?.renews_at}
					<p>{x('Prossimo rinnovo', 'Следующее продление', 'Next renewal')}: {fmt(sub.renews_at)}.</p>
				{/if}
				{#if sub?.portal_url}
					<p><a href={sub.portal_url} rel="noopener">{x('Gestisci o disdici l’abbonamento', 'Управлять или отменить подписку', 'Manage or cancel the subscription')}</a></p>
				{/if}
			{:else if waiting === c.id}
				<p>{x('Pagamento ricevuto, sto attivando l’abbonamento…', 'Оплата получена, включаю подписку…', 'Payment received, activating the subscription…')}</p>
			{:else if shopReady(c.id)}
				<div class="plans">
					{#each PLANS.filter((p) => p.url && p.course === c.id) as p (p.id)}
						<a class="btn" href={checkoutUrl(p.url, c.id)}>{planName(p.id)} · {p.price}</a>
					{/each}
				</div>
				<p class="small">{x('Pagamento sicuro tramite Lemon Squeezy. Puoi disdire quando vuoi.', 'Безопасная оплата через Lemon Squeezy. Отменить можно в любой момент.', 'Secure payment via Lemon Squeezy. Cancel any time.')}</p>
			{:else}
				<p class="when">{x('Non ancora in vendita.', 'Пока не продаётся.', 'Not on sale yet.')}</p>
			{/if}
		</section>
	{/each}
</LoginGate>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	h2 { font-size: 1.15rem; margin: 0 0 0.4rem; }
	.box { background: white; border-radius: 18px; padding: 1rem 1.2rem; box-shadow: 0 2px 6px rgb(0 0 0 / 0.08); margin-bottom: 1rem; scroll-margin-top: 5rem; }
	.ok { background: #ecfdf5; }
	.big { font-size: 1.1rem; font-weight: 700; }
	.when { font-weight: 800; margin-top: 0.6rem; }
	.small { color: #6b7280; font-size: 0.9rem; }
	.plans { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 1rem 0 0.4rem; }
	.lead { color: #4b5563; }
	.price { background: white; border: 3px solid var(--ink); border-radius: 18px; padding: 0.6rem 1rem; box-shadow: 0 4px 0 var(--ink); margin: 0.8rem 0; }
	.price p { margin: 0.3rem 0; }
	.price b { font-size: 1.2rem; }
	.founder { color: #92400e; }
	.incl { list-style: none; padding: 0; display: grid; gap: 0.3rem; }
	.tracks { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; font-weight: 700; }
	.tracks a { text-decoration: none; }
	h2 { margin-top: 1rem; }
</style>
