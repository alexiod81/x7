/** Dati condivisi del sito promozionale paroloop.com (separato dal portale app.paroloop.com). */
export const SITE = 'https://paroloop.com';
export const APP = 'https://app.paroloop.com';
export const NAME = 'Paroloop';
export const SLOGAN = 'Due lingue, una famiglia';

/** Link del portale. Il portale è in prova privata (alessio 12/12/2026): le chiamate all'azione portano alla lista d'attesa del sito. */
export const LINKS = {
  /** Account gratuito riaperto (alessio 13/12/2026): «prova» = crea l'account gratis nel portale; «early» = prenotazione sconto 50%. */
  prova: `${APP}/profili?lang=it`,
  early: '/lista-attesa?scelta=sconto',
  omaggio: '/omaggio',
  accedi: `${APP}/profili`,
  abbonati: `${APP}/abbonamento`,
  alfabeto: `${APP}/it-ru/alfabeto`,
  parole: `${APP}/it-ru/parole`,
  inglese: `${APP}/it-en`,
  suoniEn: `${APP}/it-en/suoni`,
  percorsoEn: `${APP}/it-en/percorso`
};

/** Pagine gratuite del portale pensate per Google (12/12/2026): una per ricerca molto frequente. Stesso elenco di src/lib/seo/pagine.ts del portale. */
export const FREE_PAGES: { lang: 'en' | 'ru' | 'it'; path: string; label: string; emoji: string; desc: string }[] = [
  { lang: 'en', path: '/it-en/giorni-della-settimana', label: 'Giorni della settimana in inglese', emoji: '📅', desc: 'pronuncia, abbreviazioni e da dove vengono i nomi' },
  { lang: 'en', path: '/it-en/alfabeto', label: 'Alfabeto inglese', emoji: '🔤', desc: 'le 26 lettere con audio e lo spelling del tuo nome' },
  { lang: 'en', path: '/it-en/mesi', label: 'Mesi dell’anno in inglese', emoji: '🗓️', desc: 'stagioni, date e come dire il tuo compleanno' },
  { lang: 'en', path: '/it-en/numeri', label: 'Numeri in inglese', emoji: '🔢', desc: 'scrivi un numero e lo leggiamo; thirteen o thirty?' },
  { lang: 'en', path: '/it-en/colori', label: 'Colori in inglese', emoji: '🎨', desc: 'con i disegni, il gioco per mescolarli e le frasi' },
  { lang: 'ru', path: '/it-ru/saluti', label: 'Saluti in russo', emoji: '👋', desc: 'ciao, grazie, buongiorno, come stai, con audio' },
  { lang: 'ru', path: '/it-ru/frasi', label: 'Frasi in russo', emoji: '💬', desc: 'ti amo, mi manchi, auguri, non capisco' },
  { lang: 'ru', path: '/it-ru/corsivo', label: 'Corsivo russo', emoji: '✍️', desc: 'le lettere scritte a mano e il tuo nome in corsivo' },
  { lang: 'ru', path: '/it-ru/numeri', label: 'Numeri in russo', emoji: '🔢', desc: 'scrivi un numero e lo leggiamo; 2 года o 5 лет?' },
  { lang: 'ru', path: '/it-ru/tastiera', label: 'Tastiera russa online', emoji: '⌨️', desc: 'scrivi in cirillico dalla tastiera italiana' },
  // in inglese, per chi parla inglese e impara l'italiano (13/12/2026)
  { lang: 'it', path: '/en-it/greetings', label: 'Italian greetings', emoji: '👋', desc: 'hello, good morning, goodnight, how are you, with audio' },
  { lang: 'it', path: '/en-it/phrases', label: 'Common Italian phrases', emoji: '💬', desc: 'thank you, please, I love you, happy birthday' },
  { lang: 'it', path: '/en-it/numbers', label: 'Italian numbers', emoji: '🔢', desc: 'type a number and hear it in Italian; ventuno or ventiuno?' },
  { lang: 'it', path: '/en-it/alphabet', label: 'The Italian alphabet', emoji: '🔤', desc: '21 letters, their names and how to spell your name' },
  { lang: 'it', path: '/en-it/family', label: 'Italian family words', emoji: '👪', desc: 'nonna, nonno, mamma, papà, pet names for children' }
];

/** Lista d'attesa: stessa funzione del portale (db/007_lista_attesa.sql). Chiave pubblica: i dati sono protetti dalle regole del database.
 *  Il testo del consenso viene salvato com'è insieme alla data. */
export const WAITLIST = {
  url: 'https://jpoqblikdjoofueohepp.supabase.co',
  key: 'sb_publishable_88lQWS-ByXXo51K8xHwNYQ__5pMgWfz',
  consent: 'Acconsento a ricevere email da Paroloop (info@paroloop.com) sulla prova omaggio, sullo sconto early-bird e sull’apertura del portale. Posso cancellarmi quando voglio rispondendo a un’email o scrivendo a info@paroloop.com. I miei dati restano nell’Unione Europea e non vengono venduti né ceduti ad altri.'
};

/** Prezzi: da riempire quando i prodotti Lemon Squeezy sono pronti (vuoto = «prezzo in arrivo»). */
export const PRICES = { mese: '', anno: '' };
/** Abbonamento online (alessio 10/12/2026): italiano-russo da gennaio 2027, italiano-inglese da febbraio 2027. Finché OPEN è false la pagina prezzi invita alla lista d'attesa. */
export const SUBSCRIPTION = { open: false, ru: 'gennaio 2027', en: 'febbraio 2027' };

export type Friend = { id: string; name: string; kind: string; detail: string; color: string; ru: string; pron: string; it: string; tint: string; img: string; pose: string };
export const FRIENDS: Friend[] = [
  { id: 'dario', name: 'Dario', kind: 'il delfino', detail: 'Sempre in mare, non molla mai il suo frisbee.', color: '#7CC6F2', ru: 'голубо́й', pron: 'galubói', it: 'azzurro', tint: '#E4F4FD', img: 'dario_parla', pose: 'dario_esulta' },
  { id: 'kalyna', name: 'Kalyna', kind: 'la koala', detail: 'Corona di fiori rossi e un quaderno rosso sempre con sé.', color: '#F7D33C', ru: 'жёлтый', pron: 'zhóltyi', it: 'giallo', tint: '#FFF4C7', img: 'kalyna_parla', pose: 'kalyna_esulta' },
  { id: 'milo', name: 'Milo', kind: 'il mammut', detail: 'Grande, lento e gentile, con la sua lanterna.', color: '#8E5A33', ru: 'кори́чневый', pron: 'karícnivyi', it: 'marrone', tint: '#F3E6D8', img: 'milo_parla', pose: 'milo_esulta' },
  { id: 'fleur', name: 'Fleur', kind: 'la fenicottera', detail: 'Basco in testa, flauto in mano, su una zampa sola.', color: '#F48FA2', ru: 'ро́зовый', pron: 'rózavyi', it: 'rosa', tint: '#FFE1EC', img: 'fleur_parla', pose: 'fleur_esulta' },
  { id: 'tomas', name: 'Tomás', kind: 'il tigrotto', detail: 'Il più piccolo: fascia sulla fronte, cerotto e palla.', color: '#9A97A3', ru: 'се́рый', pron: 'siéryi', it: 'grigio', tint: '#EEEDF2', img: 'tomas_parla', pose: 'tomas_esulta' },
  { id: 'romy', name: 'Romy', kind: 'la robottina', detail: 'Una lanterna che cambia luce con l’umore. «Bip-bip, trovato!»', color: '#8E5BD8', ru: 'фиоле́товый', pron: 'fialiétavyi', it: 'viola', tint: '#E8E0FA', img: 'romy_parla', pose: 'romy_esulta' },
  { id: 'esmee', name: 'Esmee', kind: 'l’elfa', detail: 'Cappello verde con un tulipano e tanta voglia di cantare.', color: '#4DB04A', ru: 'зелёный', pron: 'ziliónyi', it: 'verde', tint: '#DFF3D2', img: 'esmee_parla', pose: 'esmee_esulta' }
];

export type Volume = { n: number; slug: string; it: string; ru: string; pron: string; hero: string; blurb: string; published: boolean; amazon: string };
/** published: true quando il libro è in vendita (allora compare il link Amazon). amazon: link alla scheda Amazon. */
export const VOLUMES: Volume[] = [
  { n: 1, slug: '1-il-pezzo-della-mappa', it: 'Il pezzo della mappa', ru: 'Кусо́к ка́рты', pron: 'Kusók kárty', hero: 'dario', blurb: 'Tra le onde Dario trova una bottiglia con dentro un pezzo di mappa. I sette amici partono in barca: pesci, meduse, una foca, una tempesta e una grotta piena di sorprese.', published: false, amazon: '' },
  { n: 2, slug: '2-la-festa-a-sorpresa', it: 'La festa a sorpresa', ru: 'Сюрпри́з для Кали́ны', pron: 'Siurprís dlia Kalíny', hero: 'kalyna', blurb: 'È il compleanno di Kalyna, ma lei crede che tutti l’abbiano dimenticato. Gli amici preparano una festa a sorpresa con la sua famiglia: torta, palloncini, un regalo… e un nuovo pezzo di mappa.', published: false, amazon: '' },
  { n: 3, slug: '3-il-grande-viaggio-di-milo', it: 'Il grande viaggio di Milo', ru: 'Ми́ло и ка́рта', pron: 'Mílo i kárta', hero: 'milo', blurb: 'Milo il mammut non ha mai visto la neve. Con la mappa e lo zaino parte con gli amici: il treno, la città, il parco, il villaggio, il fiume, il lago… Dove sarà la montagna bianca?', published: false, amazon: '' },
  { n: 4, slug: '4-il-giardino-dei-colori-di-fleur', it: 'Il giardino dei colori di Fleur', ru: 'Сад Флёр', pron: 'Sat Fliór', hero: 'fleur', blurb: 'Un pacchetto di semi è la sorpresa per Fleur. Con un pennello del loro colore preferito, gli amici preparano il giardino: rosso, giallo, verde, blu… Ma il fiore rosa è così piccolo! Crescerà?', published: false, amazon: '' },
  { n: 5, slug: '5-la-grande-gara-di-tomas', it: 'La grande gara di Tomás', ru: 'Ку́бок для кома́нды', pron: 'Kúbak dlia kamándy', hero: 'tomas', blurb: 'Una coppa per la squadra! Tomás e gli amici si allenano: corrono, saltano, nuotano, tirano la palla. Poi Tomás cade e si fa male a un dito… Riuscirà a prendere l’ultima palla?', published: false, amazon: '' },
  { n: 6, slug: '6-il-razzo-di-romy', it: 'Il razzo di Romy', ru: 'Раке́та Ро́ми', pron: 'Rakiéta Rómi', hero: 'romy', blurb: 'Un pacco con un codice: 5, 3, 1. Dentro c’è un piccolo razzo! Romy e gli amici contano fino a dieci, provano, sbagliano, riprovano. Domani è il giorno del lancio: dieci, nove, otto…', published: false, amazon: '' },
  { n: 7, slug: '7-il-concerto-dei-sette-amici', it: 'Il concerto dei sette amici', ru: 'Пе́сня Эсме́', pron: 'Piésnia Esmé', hero: 'esmee', blurb: 'Esmee trova un biglietto con le note: un concerto nel teatro all’aperto! Gli amici provano tamburo, pianoforte, chitarra e violino. Ma la sera Esmee ha paura di cantare… E dov’è il tesoro della mappa?', published: false, amazon: '' }
];
/** Volumi con una pagina propria sul sito (priorità alessio: 1 e 2 per primi). */

/** Collana italiano-inglese (stesse storie e disegni, inglese britannico). In uscita su Amazon a febbraio 2027. Copertine: /img/libri/island-N.webp */
export type EnVolume = { n: number; slug: string; en: string; pron: string; it: string; hero: string; blurb: string; published: boolean; amazon: string };
export const EN_VOLUMES: EnVolume[] = [
  { n: 1, slug: '1-a-piece-of-the-map', en: 'A Piece of the Map', pron: 'e píis ov dhe mèp', it: 'Il pezzo della mappa', hero: 'dario', blurb: 'Una bottiglia arriva dal mare. Dentro c’è un pezzo di mappa! Dario il delfino chiama i suoi amici e tutti partono in barca: il fondale, lo scoglio della foca, una tempesta, una grotta buia… Dove porta la mappa?', published: false, amazon: '' },
  { n: 2, slug: '2-kalynas-surprise-party', en: 'Kalyna’s Surprise Party', pron: 'Kalínaz sepráiz páati', it: 'La festa a sorpresa', hero: 'kalyna', blurb: 'Sul biglietto ci sono una torta e una koala: è il compleanno di Kalyna! Gli amici preparano una festa a sorpresa a casa sua, con la mamma, il papà, i nonni, il fratello, la sorella… e i gatti. Riusciranno a non svelare il segreto?', published: false, amazon: '' },
  { n: 3, slug: '3-milos-journey-to-the-snow', en: 'Milo’s Journey to the Snow', pron: 'Míloz g\'öni tu dhe snou', it: 'Il viaggio di Milo verso la neve', hero: 'milo', blurb: 'Milo il mammut non ha mai visto la neve. Con la mappa e lo zaino parte con gli amici: il treno, la città, il parco, il villaggio, il fiume, il lago… Dove sarà la montagna bianca?', published: false, amazon: '' },
  { n: 4, slug: '4-fleurs-garden-of-colours', en: 'Fleur’s Garden of Colours', pron: 'Flöz gáaden ov kález', it: 'Il giardino dei colori di Fleur', hero: 'fleur', blurb: 'Un pacchetto di semi è la sorpresa per Fleur. Con un pennello del loro colore preferito, gli amici preparano il giardino: rosso, giallo, verde, blu… Ma il fiore rosa è così piccolo! Crescerà?', published: false, amazon: '' },
  { n: 5, slug: '5-sports-day', en: 'Sports Day', pron: 'spoots dei', it: 'La festa dello sport di Tomás', hero: 'tomas', blurb: 'Una coppa per la squadra! Tomás e gli amici si allenano: corrono, saltano, nuotano, tirano la palla. Poi Tomás cade e si fa male a un dito… Riuscirà a prendere l’ultima palla?', published: false, amazon: '' },
  { n: 6, slug: '6-romys-rocket', en: 'Romy’s Rocket', pron: 'Rómiz rókit', it: 'Il razzo di Romy', hero: 'romy', blurb: 'Un pacco con un codice: 5, 3, 1. Dentro c’è un piccolo razzo! Romy e gli amici contano fino a dieci, provano, sbagliano, riprovano. Domani è il giorno del lancio: dieci, nove, otto…', published: false, amazon: '' },
  { n: 7, slug: '7-esmees-concert', en: 'Esmee’s Concert', pron: 'Esméz kónset', it: 'Il concerto di Esmee', hero: 'esmee', blurb: 'Esmee trova un biglietto con le note: un concerto nel teatro all’aperto! Gli amici provano tamburo, pianoforte, chitarra e violino. Ma la sera Esmee ha paura di cantare… E dov’è il tesoro della mappa?', published: false, amazon: '' }
];

export const SITE_VOLUMES = VOLUMES.filter((v) => v.n <= 2);

/** alessio 11/12/2026: dopo i volumi 1–2 il russo è in pausa (priorità all’inglese): RU_SERIES_DONE non più mostrato. IT→EN a febbraio 2027. */
export const RU_SERIES_DONE = 'gennaio 2027';
export const EN_LAUNCH = 'febbraio 2027';

export const LANGS: { name: string; native: string; state: string; label?: string }[] = [
  { name: 'Russo', native: 'Русский', state: 'disponibile' },
  { name: 'Inglese', native: 'English', state: 'in preparazione', label: 'da febbraio 2027' },
  { name: 'Spagnolo', native: 'Español', state: 'in programma' },
  { name: 'Tedesco', native: 'Deutsch', state: 'in programma' },
  { name: 'Olandese', native: 'Nederlands', state: 'in programma' },
  { name: 'Francese', native: 'Français', state: 'in programma' }
];
