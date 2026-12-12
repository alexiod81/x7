<script lang="ts">
	import SeoHead from '../../../lib/seo/SeoHead.svelte';
	import SeoFine from '../../../lib/seo/SeoFine.svelte';
	import Ascolta from '../../../lib/seo/Ascolta.svelte';
	import Quiz from '../../../lib/seo/Quiz.svelte';
	import Speed from '../../../lib/Speed.svelte';
	import { ruWord, sayRu, others, pickN, type Q } from '#lib/seo/seo';

	const title = 'Frasi in russo utili (con pronuncia e audio): ti amo, mi manchi, auguri, non capisco';
	const desc = 'Le frasi in russo che servono davvero, con la pronuncia scritta all’italiana e l’audio: presentarsi, ti amo e mi manchi, le frasi per i bambini, gli auguri (buon compleanno, buon anno), non capisco, quanto costa. Con un gioco.';
	type P = { ru: string; tr: string; it: string; c?: string; img?: string | null; note?: string };
	const w = (c: string, note = ''): P => ({ ...ruWord(c), c, note });
	const S: { id: string; h: string; intro: string; list: P[] }[] = [
		{
			id: 'presentarsi', h: 'Presentarsi e fare conoscenza',
			intro: 'Le prime frasi di ogni conversazione. In russo non si dice «mi chiamo» ma «mi chiamano»: меня́ зову́т.',
			list: [w('C-E158'), w('C-343'), w('C-E160'), w('C-241'), { ru: 'Мне пять лет.', tr: 'Mnie piat liet.', it: 'Ho cinque anni.' }, { ru: 'Я из Ита́лии.', tr: 'Ia iz Itálii.', it: 'Sono italiano / italiana.' }]
		},
		{
			id: 'ti-amo', h: 'Ti amo in russo: я тебя люблю',
			intro: 'Я тебя́ люблю́ vuol dire sia «ti amo» sia «ti voglio bene»: la dicono gli innamorati, ma anche mamma e papà ai figli. È la frase che i bambini bilingui sentono più spesso.',
			list: [{ ru: 'Я тебя́ люблю́.', tr: 'Ia tibiá liubliú.', it: 'Ti amo. Ti voglio bene.' }, { ru: 'Я тебя́ то́же люблю́.', tr: 'Ia tibiá tózhe liubliú.', it: 'Anch’io ti amo / ti voglio bene.' }, { ru: 'Я скуча́ю по тебе́.', tr: 'Ia skuciáiu pa tibié.', it: 'Mi manchi.' }, { ru: 'Целу́ю!', tr: 'Tselúiu!', it: 'Ti bacio! (in fondo ai messaggi)' }, { ru: 'Обнима́ю!', tr: 'Abnimáiu!', it: 'Ti abbraccio!' }, w('C-702')]
		},
		{
			id: 'bambini', h: 'Frasi di tutti i giorni con i bambini',
			intro: 'Le frasi che si dicono cento volte al giorno: sono le prime che un bambino capisce, ed è da qui che conviene partire in famiglia.',
			list: [w('C-529', 'a un bambino o a una bambina'), { ru: 'Пора́ спать.', tr: 'Pará spat.', it: 'È ora di dormire.' }, w('C-705'), { ru: 'Сла́дких снов!', tr: 'Slátkikh snof!', it: 'Sogni d’oro!' }, { ru: 'Иди́ сюда́!', tr: 'Idí siudá!', it: 'Vieni qui!' }, w('C-138'), w('C-530'), { ru: 'Я хочу́ есть.', tr: 'Ia khaciú iest.', it: 'Ho fame (voglio mangiare).' }, { ru: 'Я хочу́ пить.', tr: 'Ia khaciú pit.', it: 'Ho sete (voglio bere).' }, w('C-235')]
		},
		{
			id: 'capire', h: 'Quando non capisci',
			intro: 'Cinque frasi che salvano ogni conversazione, anche al livello zero.',
			list: [w('C-E758'), w('C-E759'), w('C-E760'), w('C-E761'), w('C-E762'), { ru: 'Вы говори́те по-италья́нски?', tr: 'Vy gavarítie pa-italiánski?', it: 'Parla italiano?' }, { ru: 'Я немно́го говорю́ по-ру́сски.', tr: 'Ia nimnóga gavariú pa-rússki.', it: 'Parlo un po’ di russo.' }, w('C-639')]
		},
		{
			id: 'auguri', h: 'Auguri in russo',
			intro: 'Gli auguri cominciano quasi tutti con С… («con…»): «con il compleanno», «con l’anno nuovo». Il Natale ortodosso si festeggia il 7 gennaio, ma la festa più sentita è Capodanno.',
			list: [{ ru: 'С днём рожде́ния!', tr: 'Z dniom razhdiénia!', it: 'Buon compleanno!' }, { ru: 'С Но́вым го́дом!', tr: 'S Nóvym gódam!', it: 'Buon anno!' }, { ru: 'С Рождество́м!', tr: 'S Razhdistvóm!', it: 'Buon Natale!' }, w('C-441'), { ru: 'Уда́чи!', tr: 'Udáci!', it: 'Buona fortuna!' }, { ru: 'Будь здоро́в!', tr: 'Bud zdaróf!', it: 'Salute! (quando qualcuno starnutisce)' }]
		},
		{
			id: 'in-giro', h: 'In viaggio e nei negozi',
			intro: 'Per muoversi in una città russa o in un negozio russo sotto casa.',
			list: [{ ru: 'Где туале́т?', tr: 'Gdie tualiét?', it: 'Dov’è il bagno?' }, { ru: 'Ско́лько сто́ит?', tr: 'Skólka stóit?', it: 'Quanto costa?' }, w('C-206', 'per favore'), w('C-205'), { ru: 'Помоги́те!', tr: 'Pamaghítie!', it: 'Aiuto!' }, w('C-E164')]
		}
	];
	const faq = [
		{ q: 'Come si dice ti amo in russo?', a: 'Я тебя люблю, che si legge «ia tibiá liubliú». La stessa frase vuol dire anche «ti voglio bene», per esempio tra genitori e figli.' },
		{ q: 'Come si dice mi manchi in russo?', a: 'Я скучаю по тебе (ia skuciáiu pa tibié), letteralmente «mi annoio per te».' },
		{ q: 'Come si dice buon compleanno in russo?', a: 'С днём рождения! (z dniom razhdiénia). Buon anno: С Новым годом! (s nóvym gódam).' },
		{ q: 'Come si dice non capisco in russo?', a: 'Я не понимаю (ia nie panimáiu). Per chiedere di ripetere: Повторите, пожалуйста (paftarítie, pazhálusta).' },
		{ q: '«На здоровье» vuol dire «salute» quando si brinda?', a: 'No, è un errore comune. На здоровье vuol dire «di niente, buon pro ti faccia», per esempio quando qualcuno ti ringrazia per il pranzo. Per brindare i russi dicono за здоровье! (za zdaróvie, alla salute!) o fanno un piccolo discorso.' },
		{ q: 'Come si dice buona fortuna in russo?', a: 'Удачи! (udáci).' }
	];
	const all = S.flatMap((s) => s.list);
	const uniq = [...new Map(all.map((p) => [p.ru, p])).values()];
	function make(): Q[] {
		const rec = uniq.filter((p) => p.c);
		return [
			...pickN(rec, 4).map((p) => ({ q: 'Che cosa vuol dire?', sub: 'Ascolta', say: () => sayRu(p.c!, p.ru), opts: [p.it, ...others(uniq.map((x) => x.it), p.it)], ok: p.it })),
			...pickN(uniq, 6).map((p) => ({ q: p.it.replace(/\s*\(.*\)/, ''), sub: 'Come si dice in russo?', opts: [p.ru, ...others(uniq.map((x) => x.ru), p.ru)], ok: p.ru, optLang: 'ru' }))
		];
	}
</script>

<div class="seo">
<SeoHead {title} {desc} path="/it-ru/frasi" crumb={[{ name: 'Russo', path: '/it-ru' }, 'Frasi in russo']} {faq} lang="ru" img="/img/parole/C-702.webp" />

<h1>Frasi in russo per tutti i giorni</h1>
<p class="lead">Le frasi russe che servono davvero, a casa e fuori: con la <b>pronuncia scritta all’italiana</b> (la vocale con l’accento è quella forte) e l’audio. Dove vedi il disegno senti la voce registrata dei nostri personaggi; per le altre frasi usiamo la voce russa del tuo dispositivo.</p>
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

<h2>«На здоровье» non è un brindisi</h2>
<p>Molti italiani pensano che i russi brindino con <span lang="ru">на здоро́вье</span>. In realtà vuol dire «di niente, buon pro ti faccia» e si risponde così a chi ringrazia per il cibo. Per brindare si dice <span lang="ru">за здоро́вье!</span> («za zdaróvie», alla salute) o si fa un piccolo discorso.</p>

<p>Le frasi più semplici per salutare (ciao, grazie, buongiorno, come stai) sono nella pagina <a href="/it-ru/saluti">saluti in russo</a>; per leggerle da solo parti dall’<a href="/it-ru/alfabeto">alfabeto russo</a>.</p>

<Quiz {make} title="Gioco: frasi in russo" />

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
