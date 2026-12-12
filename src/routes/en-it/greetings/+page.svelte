<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import ItList from '../../../lib/seo/ItList.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { IT, sayIt, others, pickN, type Q } from '#lib/seo/seo';

	const G = IT.greetings;
	const title = 'Italian Greetings: How to Say Hello, Good Morning and Goodnight in Italian (with Audio)';
	const desc = 'How to say hello in Italian (ciao, salve, buongiorno), good morning, good evening, goodnight and how are you, with an easy pronunciation guide and audio. When to use ciao or buongiorno, tu or Lei, plus a quiz for the whole family.';
	const S = [
		{ id: 'hello', h: 'How to say hello in Italian', intro: 'Italian has one word for both hello and goodbye among friends: ciao. With adults you don’t know, use buongiorno (in the morning) or the handy salve, which fits any time of day.', list: G.hello },
		{ id: 'time', h: 'Good morning, good afternoon, good evening, goodnight', intro: 'Italians greet by the time of day. The switch from buongiorno to buonasera happens earlier than in English, around 4 or 5 pm. Buonanotte is only for bedtime.', list: G.time },
		{ id: 'how-are-you', h: 'How are you in Italian', intro: 'Come stai? is for friends, family and children; come sta? is the polite form for adults you call «Lei». Come va? works with everyone.', list: G.howareyou },
		{ id: 'introductions', h: 'Introducing yourself', intro: 'Italians say «I call myself»: mi chiamo. Piacere (pleasure) is what you say when you shake hands.', list: G.meet },
		{ id: 'goodbye', h: 'How to say goodbye in Italian', intro: 'Ciao again for friends, arrivederci for everyone else. A dopo and a domani are as common as «see you later» in English.', list: G.bye },
		{ id: 'at-home', h: 'Greetings at home with children', intro: 'The little phrases Italian families use every day. Say them every morning and every night and your children will pick them up without noticing.', list: G.home }
	];
	const faq = [
		{ q: 'How do you say hello in Italian?', a: 'Ciao (CHOW) with friends, family and children; buongiorno (bwohn-JOHR-noh) with adults until early afternoon, buonasera (bwoh-nah-SEH-rah) later on. Salve (SAHL-veh) is a polite hello for any time of day.' },
		{ q: 'Does ciao mean hello or goodbye?', a: 'Both. Ciao is the informal hello and the informal goodbye. With people you call «Lei» use buongiorno or buonasera to say hello and arrivederci to say goodbye.' },
		{ q: 'How do you say good morning in Italian?', a: 'Buongiorno (bwohn-JOHR-noh). It literally means «good day» and is used from the morning until lunch or early afternoon.' },
		{ q: 'How do you say goodnight in Italian?', a: 'Buonanotte (bwoh-nah-NOHT-teh), only when someone is going to bed. To children you can add «sogni d’oro», sweet dreams (lit. golden dreams).' },
		{ q: 'How do you say how are you in Italian?', a: 'Come stai? (KOH-meh STAH-ee) to a friend or a child, come sta? to an adult you call «Lei». The usual answer is «bene, grazie, e tu?», fine, thanks, and you?' },
		{ q: 'When does buongiorno become buonasera?', a: 'Usually after lunch, from about 4–5 pm, a bit earlier in the south and in winter. If unsure, salve works at any hour.' }
	];
	const all = S.flatMap((s) => s.list).filter((p) => !p.it.includes('/'));
	const SIT: { q: string; ok: string; bad: string[] }[] = [
		{ q: 'You walk into a shop at 10 am.', ok: 'Buongiorno!', bad: ['Buonanotte!', 'Ciao, ciao!', 'A domani!'] },
		{ q: 'You tuck your child into bed.', ok: 'Buonanotte, sogni d’oro!', bad: ['Buongiorno!', 'Piacere!', 'Salve!'] },
		{ q: 'You meet a friend in the park.', ok: 'Ciao!', bad: ['Buonanotte!', 'ArrivederLa!', 'Piacere!'] },
		{ q: 'You arrive at a restaurant at 8 pm.', ok: 'Buonasera!', bad: ['Buongiorno!', 'Buonanotte!', 'Ciao, ciao!'] },
		{ q: 'Someone tells you their name and shakes your hand.', ok: 'Piacere!', bad: ['Prego!', 'A dopo!', 'Buonanotte!'] },
		{ q: 'You leave Grandma’s house and will see her tomorrow.', ok: 'A domani!', bad: ['Piacere!', 'Buonasera!', 'Come sta?'] },
		{ q: 'You ask your friend’s child how they are.', ok: 'Come stai?', bad: ['Come si chiama?', 'Come sta?', 'Arrivederci!'] }
	];
	function make(): Q[] {
		return [
			...pickN(all, 4).map((p) => ({ q: 'What does it mean?', sub: 'Listen', say: () => sayIt(p.it), opts: [p.en, ...others(all.map((x) => x.en), p.en)], ok: p.en })),
			...pickN(all, 3).map((p) => ({ q: p.en.replace(/\s*\(.*\)/, ''), sub: 'How do you say it in Italian?', opts: [p.it, ...others(all.map((x) => x.it), p.it)], ok: p.it, optLang: 'it' })),
			...pickN(SIT, 3).map((s) => ({ q: s.q, sub: 'What do you say?', opts: [s.ok, ...s.bad], ok: s.ok, optLang: 'it' }))
		];
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/en-it/greetings" crumb={[{ name: 'Italian', path: '/en-it' }, 'Italian greetings']} {faq} lang="it" img="/img/parole/C-101.webp" />

<h1>Italian greetings: hello, good morning and goodnight</h1>
<p class="lead">The first words to say in Italian, with a picture, an <b>easy pronunciation guide</b> (the stressed syllable is in CAPITALS) and audio. Tap 🔊 to listen: the voice is your device’s Italian voice, and you can slow it down.</p>
<p class="speedrow"><Speed /></p>
<nav class="toc">{#each S as s (s.id)}<a href={`#${s.id}`}>{s.h.replace(/^How to say /, '').replace(/ in Italian$/, '')}</a>{/each}</nav>

{#each S as s (s.id)}
	<h2 id={s.id}>{s.h}</h2>
	<p>{s.intro}</p>
	<ItList list={s.list} />
{/each}

<h2>Tu or Lei? Informal and formal Italian</h2>
<p>Italian has two ways to say «you». Use <b>tu</b> with children, friends and family, and <b>Lei</b> (written with a capital L in letters) with adults you don’t know, shop staff, teachers and older people. Children use tu with each other from day one; adults switch to tu when someone says <i lang="it">«diamoci del tu»</i>, let’s use tu.</p>
<div class="tw"><table>
	<thead><tr><th></th><th>with tu (informal)</th><th>with Lei (formal)</th></tr></thead>
	<tbody>
		<tr><th>hello</th><td lang="it">Ciao!</td><td lang="it">Buongiorno! / Buonasera!</td></tr>
		<tr><th>goodbye</th><td lang="it">Ciao!</td><td lang="it">Arrivederci! / ArrivederLa!</td></tr>
		<tr><th>how are you?</th><td lang="it">Come stai?</td><td lang="it">Come sta?</td></tr>
		<tr><th>what’s your name?</th><td lang="it">Come ti chiami?</td><td lang="it">Come si chiama?</td></tr>
		<tr><th>sorry / excuse me</th><td lang="it">Scusa!</td><td lang="it">Mi scusi!</td></tr>
	</tbody>
</table></div>

<h2>Three tips to sound Italian</h2>
<ul class="tips">
	<li><b>Every vowel is clear.</b> Buongiorno has no lazy «uh»: bwohn-JOHR-noh. Say every o and every e fully.</li>
	<li><b>Double letters are longer.</b> In buona<b>tt</b>e and arrivederci the double consonant is held a little: noht-teh, not no-teh.</li>
	<li><b>Ci and ce sound like «ch».</b> Ciao, arrivederci, piacere: all with the «ch» of «church». The rules are on the free page <a href="/en-it/suoni">The sounds of Italian</a>.</li>
</ul>
<p>Between friends and family, greetings in Italy often come with a light kiss on each cheek (<i lang="it">un bacio</i>), and children greet the grown-ups they know the same way. With people you meet for the first time, a handshake and <i lang="it">piacere</i> are enough.</p>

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
</style>
