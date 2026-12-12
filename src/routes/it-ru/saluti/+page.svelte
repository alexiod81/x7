<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { ruWord, sayRu, others, pickN, type Q } from '#lib/seo/seo';

	const title = 'Saluti in russo: ciao, grazie, buongiorno, come stai, arrivederci (con audio)';
	const desc = 'Come si dice ciao in russo (привет e пока), grazie (спасибо), buongiorno, buonasera, buonanotte, come stai e arrivederci. Pronuncia scritta all’italiana, audio registrato da voci russe, quando usare il «tu» e il «lei» e un gioco.';
	type P = { ru: string; tr: string; it: string; c?: string; img?: string | null; note?: string };
	/** parola delle flashcard (con il suo audio registrato) */
	const w = (c: string, note = ''): P => ({ ...ruWord(c), c, note });
	const S: { id: string; h: string; intro: string; list: P[] }[] = [
		{
			id: 'ciao', h: 'Ciao in russo: привет e пока',
			intro: 'In russo «ciao» si dice con due parole diverse: una quando arrivi, una quando te ne vai. Sono informali: si usano con amici, famiglia e bambini.',
			list: [w('C-101', 'quando arrivi'), w('C-102', 'quando te ne vai'), { ru: 'Приве́т, как дела́?', tr: 'Priviét, kak dilá?', it: 'Ciao, come va?' }]
		},
		{
			id: 'buongiorno', h: 'Buongiorno, buonasera, buonanotte in russo',
			intro: 'Здра́вствуйте è il saluto educato che va bene a ogni ora (la prima «в» non si pronuncia). Poi ci sono i saluti legati al momento della giornata.',
			list: [w('C-236', 'a ogni ora, con gli adulti e chi dai del lei'), w('C-634', 'fino a mezzogiorno circa'), w('C-E161', 'di giorno'), w('C-E162', 'di sera'), w('C-705', 'quando si va a dormire')]
		},
		{
			id: 'grazie', h: 'Grazie in russo: спасибо',
			intro: 'Спаси́бо si legge «spasíba»: la «o» finale senza accento diventa quasi una «a». Пожа́луйста vuol dire sia «per favore» sia «prego».',
			list: [w('C-205'), { ru: 'Большо́е спаси́бо!', tr: 'Balshóie spasíba!', it: 'Grazie mille!' }, w('C-206', 'per chiedere e per rispondere a un grazie'), { ru: 'Не́ за что.', tr: 'Nié za shta.', it: 'Di niente.' }]
		},
		{
			id: 'come-stai', h: 'Come stai in russo: как дела?',
			intro: 'Как дела́? è il «come va?» di tutti i giorni. Ai russi piace rispondere sinceramente, anche con un «così così».',
			list: [w('C-539'), { ru: 'Как у вас дела́?', tr: 'Kak u vas dilá?', it: 'Come va? (formale)' }, { ru: 'Отли́чно!', tr: 'Atlíc’na!', it: 'Benissimo!' }, { ru: 'Норма́льно.', tr: 'Narmálna.', it: 'Normale, bene.' }, { ru: 'Так себе́.', tr: 'Tak sibié.', it: 'Così così.' }, { ru: 'А у тебя́?', tr: 'A u tibiá?', it: 'E tu?' }]
		},
		{
			id: 'presentarsi', h: 'Presentarsi: come ti chiami?',
			intro: 'Per presentarsi i russi dicono «mi chiamano…»: меня́ зову́т.',
			list: [w('C-343'), w('C-E159'), w('C-E158'), w('C-E160')]
		},
		{
			id: 'arrivederci', h: 'Arrivederci in russo: до свидания',
			intro: 'До свида́ния vuol dire «fino al rivederci» ed è educato; пока́ è il ciao tra amici.',
			list: [w('C-342'), w('C-102'), { ru: 'До встре́чи!', tr: 'Da fstriéci!', it: 'A presto! Alla prossima!' }, { ru: 'Всего́ хоро́шего!', tr: 'Fsivó kharósheva!', it: 'Tante belle cose!' }]
		},
		{
			id: 'scusa', h: 'Scusa, sì e no',
			intro: 'Anche per «scusa» c’è la forma con il tu e quella con il lei.',
			list: [w('C-237'), w('C-E163'), w('C-106'), w('C-107')]
		}
	];
	const faq = [
		{ q: 'Come si dice ciao in russo?', a: 'Привет (priviét) quando incontri qualcuno, пока (paká) quando lo saluti andando via. Sono informali; con gli adulti si usa здравствуйте (zdrástvuitie) e до свидания (da svidánia).' },
		{ q: 'Come si dice grazie in russo?', a: 'Спасибо, che si legge «spasíba». Grazie mille: большое спасибо (balshóie spasíba). Prego: пожалуйста (pazhálusta).' },
		{ q: 'Come si dice buongiorno in russo?', a: 'Доброе утро (dóbraie útra) di mattina, добрый день (dóbryi dien) di giorno; здравствуйте va bene a ogni ora.' },
		{ q: 'Come si dice come stai in russo?', a: 'Как дела? (kak dilá?). Si risponde хорошо (kharashó, bene), отлично (benissimo) o так себе (così così).' },
		{ q: 'Come si dice buonanotte in russo?', a: 'Спокойной ночи, che si legge «spakóinai nóci».' },
		{ q: 'Come si dice arrivederci in russo?', a: 'До свидания (da svidánia). Tra amici basta пока (paká).' }
	];
	const all = S.flatMap((s) => s.list);
	const SIT: { q: string; ok: string; bad: string[] }[] = [
		{ q: 'Arrivi a casa di un amico. Dici…', ok: 'Приве́т!', bad: ['Пока́!', 'Споко́йной но́чи!', 'До свида́ния!'] },
		{ q: 'Saluti la maestra di tuo figlio, la mattina.', ok: 'До́брое у́тро!', bad: ['Пока́!', 'Приве́т!', 'Споко́йной но́чи!'] },
		{ q: 'Esci dal negozio e saluti la commessa.', ok: 'До свида́ния!', bad: ['Приве́т!', 'Пока́!', 'До́брый ве́чер!'] },
		{ q: 'Metti a letto i bambini.', ok: 'Споко́йной но́чи!', bad: ['До́брое у́тро!', 'Здра́вствуйте!', 'До́брый день!'] },
		{ q: 'La nonna ti dà un regalo.', ok: 'Спаси́бо!', bad: ['Пожа́луйста!', 'Извини́!', 'Пока́!'] },
		{ q: 'Ti dicono «спасибо». Rispondi…', ok: 'Пожа́луйста!', bad: ['Спаси́бо!', 'Приве́т!', 'Нет!'] },
		{ q: 'Entri in un ufficio alle 15.', ok: 'Здра́вствуйте!', bad: ['Пока́!', 'Споко́йной но́чи!', 'Приве́т!'] }
	];
	function make(): Q[] {
		const rec = all.filter((p) => p.c);
		return [
			...pickN(rec, 4).map((p) => ({ q: 'Che cosa vuol dire?', sub: 'Ascolta', say: () => sayRu(p.c!, p.ru), opts: [p.it, ...others(rec.map((x) => x.it), p.it)], ok: p.it })),
			...pickN(rec, 3).map((p) => ({ q: p.it.replace(/\s*\(.*\)/, ''), sub: 'Come si dice in russo?', opts: [p.ru, ...others(rec.map((x) => x.ru), p.ru)], ok: p.ru, optLang: 'ru' })),
			...pickN(SIT, 3).map((s) => ({ q: s.q, sub: 'Che cosa dici?', opts: [s.ok, ...s.bad], ok: s.ok, optLang: 'ru' }))
		];
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-ru/saluti" crumb={[{ name: 'Russo', path: '/it-ru' }, 'Saluti in russo']} {faq} lang="ru" img="/img/parole/C-101.webp" />

<h1>I saluti in russo</h1>
<p class="lead">Ciao, grazie, buongiorno, come stai: le prime parole da dire in russo, con il disegno, la <b>pronuncia scritta all’italiana</b> (la lettera con l’accento è quella forte) e l’<b>audio registrato</b> dalle voci russe dei nostri personaggi.</p>
<p class="speedrow"><Speed /></p>
<nav class="toc">{#each S as s (s.id)}<a href={`#${s.id}`}>{s.h.split(':')[0]}</a>{/each}</nav>

{#each S as s (s.id)}
	<h2 id={s.id}>{s.h}</h2>
	<p>{s.intro}</p>
	<ul class="frasi">
		{#each s.list as p (p.ru)}
			<li>
				{#if p.img}<img src={p.img} alt="" width="48" height="48" loading="lazy" />{/if}
				<span class="t"><b lang="ru">{p.ru}</b><small><span class="tr">«{p.tr}»</span> · {p.it}{#if p.note} · <i>{p.note}</i>{/if}</small></span>
				<Ascolta text={p.ru} lang="ru" audio={p.c ? [p.c] : []} />
			</li>
		{/each}
	</ul>
{/each}

<h2>Tu o lei? Ты e вы</h2>
<p>Come in italiano, in russo si dà del <b>tu</b> (<span lang="ru">ты</span>) a bambini, amici e familiari, e del <b>voi</b> (<span lang="ru">вы</span>) a sconosciuti, adulti più grandi, insegnanti. Per questo molti saluti hanno due forme:</p>
<div class="tw"><table>
	<thead><tr><th></th><th>con il tu (ты)</th><th>con il lei (вы)</th></tr></thead>
	<tbody>
		<tr><th>ciao / buongiorno</th><td lang="ru">Приве́т!</td><td lang="ru">Здра́вствуйте!</td></tr>
		<tr><th>ciao / arrivederci</th><td lang="ru">Пока́!</td><td lang="ru">До свида́ния!</td></tr>
		<tr><th>scusa / mi scusi</th><td lang="ru">Извини́!</td><td lang="ru">Извини́те!</td></tr>
		<tr><th>come ti chiami?</th><td lang="ru">Как тебя́ зову́т?</td><td lang="ru">Как вас зову́т?</td></tr>
		<tr><th>come va?</th><td lang="ru">Как дела́?</td><td lang="ru">Как у вас дела́?</td></tr>
	</tbody>
</table></div>

<h2>Tre consigli di pronuncia</h2>
<ul class="tips">
	<li>La <b>o senza accento</b> si legge quasi «a»: <span lang="ru">пока́</span> «paká», <span lang="ru">спаси́бо</span> «spasíba», <span lang="ru">хорошо́</span> «kharashó».</li>
	<li>In <span lang="ru">здра́вствуйте</span> la prima <b>в</b> non si sente: «zdrástvuitie». Se è difficile, molti dicono semplicemente «zdrásti» tra amici.</li>
	<li><span lang="ru">Пожа́луйста</span> si legge «pazhálusta»: la <b>й</b> quasi sparisce.</li>
</ul>
<p>Vuoi leggere le parole da solo? Le 33 lettere, con audio ed esempi, sono nell’<a href="/it-ru/alfabeto">alfabeto russo</a>.</p>

<Quiz {make} title="Gioco: che cosa si dice?" />

<h2>Domande frequenti</h2>
<dl class="faq">
	{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
</dl>

<SeoFine lang="ru" />
</div>

<style>
	.toc { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.6rem 0; }
	.toc a { background: #fff; border: 2px solid var(--ink, #2a2438); border-radius: 999px; padding: 0.2rem 0.7rem; text-decoration: none; color: inherit; font-weight: 700; font-size: 0.9rem; }
	.frasi li img { width: 48px; height: 48px; object-fit: contain; flex: none; }
	.frasi .t { flex: 1; display: flex; flex-direction: column; }
	.frasi b { font-size: 1.15rem; }
	h2[id] { scroll-margin-top: 1rem; }
</style>
