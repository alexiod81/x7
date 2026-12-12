<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import ItList from '../../../lib/seo/ItList.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { IT, sayIt, others, pickN, type Q } from '#lib/seo/seo';

	const P = IT.phrases;
	const title = 'Common Italian Phrases: Thank You, Please, I Love You and Happy Birthday in Italian';
	const desc = 'How to say thank you in Italian (grazie), please, sorry, I love you (ti amo or ti voglio bene?), happy birthday (buon compleanno, tanti auguri) and the phrases you need every day, with easy pronunciation, audio and a family quiz.';
	const S = [
		{ id: 'thank-you', h: 'Thank you, please and sorry in Italian', intro: 'Grazie is the word you will use most. Prego is its partner: «you’re welcome», but also «please, go ahead» when you hold a door or invite someone in.', list: P.thanks },
		{ id: 'i-love-you', h: 'I love you in Italian: ti amo or ti voglio bene?', intro: 'English has one «I love you»; Italian has two. Ti amo is romantic, for a partner. Ti voglio bene (lit. I want good for you) is what parents, children, grandparents and friends say to each other, every day.', list: P.love },
		{ id: 'happy-birthday', h: 'Happy birthday in Italian', intro: 'Buon compleanno and tanti auguri both mean happy birthday; auguri on its own works for every celebration.', list: P.birthday },
		{ id: 'celebrations', h: 'Christmas, New Year and other wishes', intro: 'The wishes you hear at Italian family tables, and the famous good-luck phrase with its strange reply.', list: P.occasions },
		{ id: 'travel', h: 'Useful phrases for travel and the first days in Italy', intro: 'Survival Italian: enough to ask, understand and be polite. Use the formal form with people you don’t know.', list: P.survival },
		{ id: 'at-home', h: 'Phrases for home with children', intro: 'Short phrases that come back every day: perfect to start speaking Italian at home.', list: P.home }
	];
	let name = $state('Giulia');
	const nm = $derived(name.trim().replace(/[<>]/g, '').slice(0, 30) || 'Giulia');
	const song = $derived([`Tanti auguri a te,`, `tanti auguri a te,`, `tanti auguri a ${nm},`, `tanti auguri a te!`]);
	const faq = [
		{ q: 'How do you say thank you in Italian?', a: 'Grazie (GRAH-tsyeh). Thanks a lot: grazie mille (a thousand thanks) or grazie tante. The answer is prego (you’re welcome) or di niente (don’t mention it).' },
		{ q: 'How do you say please in Italian?', a: 'Per favore (pehr fah-VOH-reh) or per piacere. Prego is not «please» when asking: it means «you’re welcome» or «go ahead».' },
		{ q: 'What is the difference between ti amo and ti voglio bene?', a: 'Ti amo is romantic love, for a partner. Ti voglio bene is love for family and friends: parents say it to children, grandchildren to grandparents, friends to each other.' },
		{ q: 'How do you say happy birthday in Italian?', a: 'Buon compleanno! (bwohn kohm-pleh-AHN-noh) or tanti auguri! (TAHN-tee ahw-GOO-ree). The birthday song is sung to the usual tune with the words «tanti auguri a te».' },
		{ q: 'How do you say I miss you in Italian?', a: 'Mi manchi (mee MAHN-kee): word for word «you are missing to me». To a group or formally: mi mancate / mi manca.' },
		{ q: 'What do you answer to «in bocca al lupo»?', a: 'Crepi! (KREH-pee), «may it (the wolf) die». Saying grazie is believed to bring bad luck.' },
		{ q: 'How do you say sorry in Italian?', a: 'Scusa (informal) or mi scusi (formal) to apologise or get attention; mi dispiace when you are truly sorry about something.' }
	];
	const all = S.flatMap((s) => s.list).filter((p) => !p.it.includes('/') && !p.it.includes('…'));
	const SIT: { q: string; ok: string; bad: string[] }[] = [
		{ q: 'The waiter brings your pizza.', ok: 'Grazie!', bad: ['Prego!', 'Crepi!', 'Mi manchi.'] },
		{ q: 'Someone says «grazie» to you.', ok: 'Prego!', bad: ['Grazie!', 'Salute!', 'Basta!'] },
		{ q: 'Your daughter is going to bed. You tell her you love her.', ok: 'Ti voglio bene.', bad: ['Ti amo.', 'Il conto, per favore.', 'Cin cin!'] },
		{ q: 'Your friend has an exam and says «in bocca al lupo!» to you.', ok: 'Crepi!', bad: ['Grazie!', 'Prego!', 'Auguri!'] },
		{ q: 'It’s your grandad’s birthday.', ok: 'Buon compleanno!', bad: ['Buon appetito!', 'Buon viaggio!', 'Mi dispiace.'] },
		{ q: 'Someone sneezes.', ok: 'Salute!', bad: ['Prego!', 'Brava!', 'Andiamo!'] },
		{ q: 'You didn’t understand what the shop assistant said.', ok: 'Può ripetere, per favore?', bad: ['Ti voglio bene.', 'Buon Natale!', 'Che bello!'] },
		{ q: 'Dinner is ready and the family sits down.', ok: 'Buon appetito!', bad: ['Buon viaggio!', 'Crepi!', 'Permesso?'] }
	];
	function make(): Q[] {
		return [
			...pickN(all, 4).map((p) => ({ q: 'What does it mean?', sub: 'Listen', say: () => sayIt(p.it), opts: [p.en, ...others(all.map((x) => x.en), p.en)], ok: p.en })),
			...pickN(all, 2).map((p) => ({ q: p.en.replace(/\s*\(.*\)/, ''), sub: 'How do you say it in Italian?', opts: [p.it, ...others(all.map((x) => x.it), p.it)], ok: p.it, optLang: 'it' })),
			...pickN(SIT, 4).map((s) => ({ q: s.q, sub: 'What do you say?', opts: [s.ok, ...s.bad], ok: s.ok, optLang: 'it' }))
		];
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/en-it/phrases" crumb={[{ name: 'Italian', path: '/en-it' }, 'Common Italian phrases']} {faq} lang="it" img="/img/parole/C-205.webp" />

<h1>Common Italian phrases: thank you, I love you, happy birthday</h1>
<p class="lead">The phrases families and travellers use most, each with an <b>easy pronunciation guide</b> (the stressed syllable is in CAPITALS), the meaning and when to use it. Tap 🔊 to hear them in Italian.</p>
<p class="speedrow"><Speed /></p>
<nav class="toc">{#each S as s (s.id)}<a href={`#${s.id}`}>{s.h.split(':')[0].replace(/ in Italian$/, '').replace(/^Useful phrases for /, '')}</a>{/each}</nav>

{#each S as s (s.id)}
	<h2 id={s.id}>{s.h}</h2>
	<p>{s.intro}</p>
	<ItList list={s.list} />
	{#if s.id === 'happy-birthday'}
		<section class="box">
			<h3>🎂 Sing «Happy Birthday» in Italian</h3>
			<p>Same tune as in English. Type the name of the birthday girl or boy:</p>
			<p class="row"><input type="text" bind:value={name} maxlength="30" aria-label="Name" /></p>
			<p class="song" lang="it">{#each song as l, k (k)}<span>{l}</span>{/each}</p>
			<p class="row"><Ascolta text={song.join(' ')} lang="it" label="Listen" big /></p>
			<p class="note">Then everyone shouts <i lang="it">«Evviva!»</i> (hooray!) and the birthday child blows out the <i lang="it">candeline</i>.</p>
		</section>
	{/if}
{/each}

<h2>Why ti voglio bene matters in bilingual families</h2>
<p>If you grew up with English, «I love you» feels natural with your children. In Italian, the words for that are <b lang="it">ti voglio bene</b>; <i lang="it">ti amo</i> to a child sounds odd to Italian ears. Grandparents will say <i lang="it">«ti voglio tanto bene»</i>, and a child can answer <i lang="it">«anch’io!»</i>, me too. It’s one of the first phrases worth teaching at home.</p>

<Quiz {make} title="Game: what do you say?" en />

<h2>Frequently asked questions</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="it" />
</div>

<style>
	.toc { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.6rem 0; }
	.toc a { background: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 999px; padding: 0.2rem 0.7rem; text-decoration: none; color: inherit; font-weight: 700; font-size: 0.9rem; }
	h2[id] { scroll-margin-top: 1rem; }
	h3 { margin: 0.2rem 0 0.4rem; font-size: 1.1rem; }
	.song { display: flex; flex-direction: column; font-family: 'Baloo 2', sans-serif; font-size: 1.3rem; font-weight: 700; line-height: 1.3; margin: 0.6rem 0; }
</style>
