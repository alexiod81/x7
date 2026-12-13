/** Homepage del sito in tre lingue (alessio 13/12/2026): il sito promuove soprattutto il PORTALE e il sistema di apprendimento;
 *  i libri sono un prodotto separato ma integrato (QR su ogni pagina → portale).
 *  Ogni versione propone la lingua da imparare a chi legge: IT → russo e inglese; EN → italiano (en-it); RU → italiano (ru-it).
 *  Stato vero da rispettare (13/12/2026): account gratuito aperto, abbonamento non ancora in vendita (prenotazione early-bird -50%), prezzi non definiti, voci registrate non ancora pronte,
 *  IT→RU pronto, IT→EN in preparazione. I testi russi vanno fatti verificare a Olga (lancio/da_fare_prima_del_lancio.md). */
import { APP, LINKS, EN_LAUNCH } from './site';
import { ACCOUNT, EARLY } from './landings';

export type HomeLang = 'it' | 'en' | 'ru';
type Card = { icon: string; title: string; text: string };
type Shot = { src: string; alt: string };
type Pick = { hello: string; pron: string; title: string; text: string; href: string; cta: string; bg: string; state: string; lang?: string };

export type Home = {
  lang: HomeLang;
  title: string;
  description: string;
  kicker: string;
  h1a: string;
  h1b: string;
  h1sub: string;
  lead: string;
  cta: [string, string][];
  status: string;
  heroShots: [Shot, Shot];
  whoTitle: string;
  whoLead: string;
  who: Card[];
  insideTitle: string;
  insideLead: string;
  inside: Card[];
  shots: Shot[];
  shotsNote: string;
  pickTitle: string;
  pickLead: string;
  picks: Pick[];
  pickNote?: string;
  booksTitle: string;
  booksLead: string;
  portalCol: { title: string; items: string[] };
  booksCol: { title: string; items: string[] };
  booksCta: [string, string];
  stepsTitle: string;
  steps: Card[];
  honestTitle: string;
  honest: [string, string][];
  freeTitle: string;
  faqTitle: string;
  faq: [string, string][];
  finalTitle: string;
  finalText: string;
  finalCta: string;
  waitlist: string;
};

const img = (l: string, n: string) => `/img/portale/${l}-${n}.webp`;

export const HOME: Record<HomeLang, Home> = {
  it: {
    lang: 'it',
    title: 'Paroloop · Imparare russo e inglese in famiglia, giocando: il portale A1',
    description: 'Due lingue, una famiglia: il portale Paroloop per imparare il russo o l’inglese partendo dall’italiano, dal livello zero all’A1. Una mappa a tappe, carte con i disegni, giochi, pronuncia, un profilo per ognuno. Con libri illustrati collegati da un QR.',
    kicker: 'Il portale Paroloop · dal livello zero all’A1',
    h1a: 'Due lingue,',
    h1b: 'una famiglia',
    h1sub: 'Il portale per imparare una lingua straniera in famiglia, giocando',
    lead: 'Paroloop è un percorso online, su telefono e tablet, che porta dal livello zero all’A1: una mappa dell’isola da esplorare tappa dopo tappa, carte con i disegni, giochi, le regole spiegate semplici e la pronuncia scritta all’italiana. Ognuno in famiglia ha il suo profilo e la sua strada, bambini e adulti. Perfetto per le famiglie bilingui, ma anche per chi vuole imparare una lingua divertendosi, a ogni età.',
    cta: [[LINKS.prova, 'Crea l’account gratis'], ['/omaggio', '24 flashcard da stampare']],
    status: 'Gratis per iniziare, senza carta di credito · Russo pronto, inglese in preparazione · Un profilo per ognuno',
    heroShots: [{ src: img('it', 'mappa'), alt: 'La mappa dell’isola nel portale: tappa 0 con le basi e sette tappe fino al test A1' }, { src: img('it', 'oggi'), alt: 'La pagina Oggi del portale: il prossimo passo, giochi, Parla e Chiedi a Lup' }],
    whoTitle: 'Per chi è Paroloop',
    whoLead: 'Pensato per imparare insieme, va benissimo anche da soli. Nessuno resta fuori.',
    who: [
      { icon: '👨‍👩‍👧', title: 'Famiglie bilingui', text: 'Un genitore parla russo o inglese, l’altro italiano: i figli tengono viva la lingua di casa e chi la conosce meno la impara con loro.' },
      { icon: '🎈', title: 'Chi vuole imparare giocando', text: 'Bambini dai 2 anni con un genitore, ragazzi e grandi: una storia, un gioco, cinque minuti al giorno. Senza fatica, con i personaggi dell’isola.' },
      { icon: '🧑‍💻', title: 'Adulti da zero', text: 'Un percorso vero fino all’A1, con le basi spiegate in italiano semplice, dialoghi, esercizi e un test finale. Al tuo ritmo.' },
      { icon: '🏫', title: 'Insegnanti e scuole del sabato', text: 'Le stesse storie in classe, una parte per ogni bambino, e poi a casa si continua con la famiglia.' }
    ],
    insideTitle: 'Cosa trovi nel portale',
    insideLead: 'Tutto in un unico percorso, dalla prima lettera al test A1. Il sentiero è un consiglio: puoi aprire qualunque tappa quando vuoi.',
    inside: [
      { icon: '🗺️', title: 'La mappa dell’isola', text: 'Tappa 0 con le basi, poi sette tappe. Ogni tappa ha i suoi passi: libro, parole, gioco, regole, dialoghi, esercizi, ripasso e mini test. Corsia Bambini o Adulti.' },
      { icon: '🃏', title: 'Carte delle parole', text: 'Centinaia di parole con il loro disegno, la pronuncia, il genere, il plurale e le parole collegate: contrari, simili, della stessa famiglia.' },
      { icon: '🎮', title: 'Giochi', text: 'Acchiappa-lettere, leggi e scrivi sillaba per sillaba, costruisci la parola, ricalca le lettere col dito: si gioca con le parole che conosci già.' },
      { icon: '🐌', title: 'Le basi di Lup', text: 'Quello che i corsi danno per scontato, spiegato da zero con esempi: genere, pronomi, numeri, domande, i casi del russo come domande facili.' },
      { icon: '🎤', title: 'Parla', text: 'Dici la frase al microfono e Lup ti dice quali suoni vanno bene e quali curare, lettera per lettera.' },
      { icon: '💬', title: 'Chiedi a Lup', text: 'Un dubbio sul corso? Lo scrivi e Lup risponde, solo sulle cose del percorso e al livello giusto.' },
      { icon: '🔁', title: 'Ripasso del giorno', text: 'Cinque minuti con le parole che hai già visto, quando stanno per sfuggire. Prima quelle dei libri che leggete.' },
      { icon: '👪', title: 'Un profilo per ognuno', text: 'Ogni persona sceglie la lingua di casa e quella da imparare. Il genitore vede i progressi di tutta la famiglia.' },
      { icon: '🏁', title: 'Test finale A1', text: 'Alla fine dell’isola c’è il faro: un test con lettura, ascolto e scrittura per sapere a che punto sei.' }
    ],
    shots: [
      { src: img('it', 'tappa'), alt: 'Una tappa del percorso: i passi dal libro al mini test, con l’obiettivo «So fare»' },
      { src: img('it', 'pagina'), alt: 'Una pagina del libro aperta dal QR: il disegno, le frasi in russo con pronuncia e traduzione, il tasto Ascolta' },
      { src: img('it', 'mappa'), alt: 'La mappa con le sette tappe dell’isola e il faro del test A1' }
    ],
    shotsNote: 'Schermate vere del portale (corso italiano → russo).',
    pickTitle: 'Che lingua volete imparare?',
    pickLead: 'Si parte dall’italiano: menu e spiegazioni sono in italiano, la pronuncia è scritta con le lettere che già conosci.',
    picks: [
      { hello: 'Приве́т!', pron: 'Priviét!', title: 'Russo', text: 'Pronto dal livello zero all’A1: alfabeto, basi, sette tappe, test finale. Si comincia gratis con l’account.', href: '/russo', cta: 'Scopri il russo →', bg: 'var(--ice)', state: 'gratis per iniziare' },
      { hello: 'Hello!', pron: 'helóu!', title: 'Inglese', text: `Inglese britannico, stesso percorso e stessi personaggi. In preparazione: abbonamento e libri da ${EN_LAUNCH}. I suoni dell’inglese sono già online, gratis.`, href: '/inglese', cta: 'Scopri l’inglese →', bg: 'var(--mint)', state: 'in preparazione', lang: 'en' }
    ],
    pickNote: 'In famiglia c’è chi parla russo o inglese e deve imparare l’italiano? Il portale insegna anche l’italiano, con menu e spiegazioni nella sua lingua: <a href="/en" hreflang="en" lang="en">Italian for English speakers</a> · <a href="/ru" hreflang="ru" lang="ru">Итальянский для русскоязычных</a>.',
    booksTitle: 'Il portale e i libri: separati, ma fatti per stare insieme',
    booksLead: 'Il portale funziona da solo. I libri si leggono anche senza telefono. Insieme diventano un metodo: la storia della sera sul divano e cinque minuti di gioco il giorno dopo.',
    portalCol: { title: 'Il portale', items: ['Il percorso completo dal livello zero all’A1', 'Mappa, carte, giochi, basi, pronuncia, ripasso, test', 'Un profilo per ogni persona della famiglia', 'Su telefono, tablet e computer, senza app da installare'] },
    booksCol: { title: 'I libri', items: ['«Il segreto dell’isola di Paroloop»: sette storie illustrate, 32 pagine a colori', 'Le due lingue su ogni pagina, con la pronuncia sotto e un dizionario illustrato alla fine', 'Solo in carta, su Amazon: la nuova edizione arriva a breve', 'Un QR su ogni doppia pagina la apre nel portale, gratis e senza account'] },
    booksCta: ['/libri', 'Scopri i libri'],
    stepsTitle: 'Una giornata con Paroloop',
    steps: [
      { icon: '1', title: 'La sera: una storia', text: 'Leggete insieme una doppia pagina. Il bambino ripete il ritornello, il grande legge le frasi con la pronuncia scritta.' },
      { icon: '2', title: 'Un QR: la pagina si ascolta', text: 'Inquadrate il QR: la stessa pagina si apre nel portale e si ascolta, frase per frase, senza registrarsi.' },
      { icon: '3', title: 'Il giorno dopo: cinque minuti', text: 'Sulla mappa vi aspetta il passo successivo: le carte di quelle parole, un gioco, una regola, il ripasso.' }
    ],
    honestTitle: 'A che punto siamo, onestamente',
    honest: [
      ['Account gratuito', 'Aperto a tutti: carte parola dei libri, ripasso del giorno, progressi salvati e un profilo per ogni persona della famiglia.'],
      ['Abbonamento', 'Percorso A1 completo, basi, giochi e test. Apre a breve, i prezzi sono in definizione: chi lo prenota adesso ha il 50% di sconto sul primo.'],
      ['Ascolto', 'Ogni pagina e ogni parola si ascolta già con la voce del dispositivo. Le voci registrate dei personaggi sono in lavorazione.'],
      ['Lingue', `Russo pronto fino all’A1. Inglese in preparazione, da ${EN_LAUNCH}. L’italiano per chi parla russo o inglese è nel portale. A2 in preparazione.`]
    ],
    freeTitle: 'Gratis, subito, senza account',
    faqTitle: 'Domande frequenti',
    faq: [
      ['Che cos’è Paroloop?', 'Un portale per imparare una lingua straniera in famiglia, dal livello zero all’A1: una mappa a tappe con carte, giochi, regole spiegate semplici, pronuncia e ripasso. Accanto al portale ci sono i libri illustrati «Il segreto dell’isola di Paroloop», collegati al portale da un QR su ogni pagina.'],
      ['Servono i libri per usare il portale?', 'No. Il portale contiene tutto il percorso e si usa anche da solo. I libri rendono tutto più bello, soprattutto con i bambini: la storia della sera diventa il punto di partenza della tappa.'],
      ['È solo per famiglie bilingui?', 'No. È nato per le famiglie con due lingue, ma funziona per chiunque voglia imparare il russo (e presto l’inglese) partendo dall’italiano: bambini con un genitore, ragazzi, adulti da soli.'],
      ['Da che età si può iniziare?', 'Dai 2 anni, ascoltando e ripetendo insieme a un genitore. Verso i 5–6 anni i bambini giocano da soli con le carte e i giochi. Gli adulti seguono la corsia Adulti, con regole ed esercizi.'],
      ['Devo sapere la lingua per aiutare i miei figli?', 'No. Sotto ogni frase c’è la pronuncia scritta all’italiana con l’accento segnato, e ogni frase si può ascoltare. Il genitore impara con il bambino.'],
      ['Cosa è gratis e cosa è a pagamento?', 'Gratis, senza account: le pagine dei libri aperte dal QR, l’alfabeto, i suoni e le pagine utili. Gratis con l’account: le carte parola dei libri, il ripasso del giorno, i progressi e un profilo per ognuno. In abbonamento di famiglia (apre a breve, con il 50% di sconto per chi prenota ora): il percorso A1 completo, le basi, i giochi e il test.'],
      ['Quanto tempo serve ogni giorno?', 'Dieci minuti bastano: una storia o una tappa, e cinque minuti di ripasso. La costanza conta più della durata.'],
      ['Quali lingue ci sono?', `Per chi parla italiano: russo (pronto) e inglese britannico (da ${EN_LAUNCH}). Per chi parla russo o inglese: l’italiano. Poi spagnolo, tedesco, olandese e francese, con gli stessi personaggi.`]
    ],
    finalTitle: 'Iniziate stasera, gratis',
    finalText: 'Create l’account in un minuto: carte con i disegni, ripasso del giorno e un profilo per ognuno. Il percorso completo arriva con l’abbonamento: chi lo prenota adesso ha il 50% di sconto sul primo.',
    finalCta: 'Crea l’account gratis',
    waitlist: LINKS.prova
  },

  en: {
    lang: 'en',
    title: 'Paroloop · Learn Italian as a family: Italian for kids and parents',
    description: 'Two languages, one family: Paroloop is an online course for English speakers learning Italian together, from zero to A1. An island map to explore, picture word cards, games, a final A1 test and a profile for everyone. With bilingual books linked by a QR code.',
    kicker: 'The Paroloop portal · Italian from zero to A1',
    h1a: 'Two languages,',
    h1b: 'one family',
    h1sub: 'The online course to learn Italian together, while having fun',
    lead: 'Paroloop is a learning path for phone and tablet that takes you from zero to A1 in Italian: an island map to explore stop by stop, picture word cards, games, grammar explained in plain English and an easy pronunciation guide with the stress marked. Everyone in the family has their own profile and their own path, children and adults. Made for Italian–English families, and just as good for anyone who wants to learn Italian and enjoy it, at any age.',
    cta: [[ACCOUNT('en', 'en-it'), 'Create a free account'], ['/en/free-printables', '24 printable flashcards']],
    status: 'Free to start, no credit card · Italian for English speakers · a profile for everyone',
    heroShots: [{ src: img('en', 'mappa'), alt: 'The island map in the portal: stop 0 with the basics and seven stops up to the A1 test' }, { src: img('en', 'tappa'), alt: 'A stop on the path: steps from the book to a mini test' }],
    whoTitle: 'Who Paroloop is for',
    whoLead: 'Designed for learning together, just as good on your own. Nobody is left out.',
    who: [
      { icon: '💑', title: 'Italian–English families', text: 'One parent speaks Italian, the other English: the children keep both languages, and whoever knows less Italian learns it with them.' },
      { icon: '🌍', title: 'Families with Italian roots', text: 'In the UK, the US, Australia or Canada, with nonni in Italy or an Italian surname: keep the language alive, one stop at a time.' },
      { icon: '🏡', title: 'Moving to Italy', text: 'Italian for school, the doctor and the neighbours, for the whole family, with explanations in English.' },
      { icon: '🎈', title: 'Anyone who wants to have fun', text: 'Children from 2 with a parent, teenagers, adults from zero: a story, a game, five minutes a day.' }
    ],
    insideTitle: 'What’s inside the portal',
    insideLead: 'One path from the first sound to the A1 test. The trail is only a suggestion: open any stop whenever you like.',
    inside: [
      { icon: '🗺️', title: 'The island map', text: 'Stop 0 with the basics, then seven stops. Each one has its steps: book, words, game, rules, dialogues, exercises, review and a mini test. A Children lane and an Adults lane.' },
      { icon: '🃏', title: 'Word cards', text: 'Hundreds of Italian words with a drawing, pronunciation, gender, plural and related words: opposites, similar words, word families.' },
      { icon: '🎮', title: 'Games', text: 'Hear a word and find the picture, build it letter by letter, spell it: short games with the words you already know.' },
      { icon: '🐌', title: 'Lup’s basics', text: 'What courses take for granted, explained from zero with examples: masculine and feminine, il/la/lo, plurals, numbers, questions.' },
      { icon: '🔁', title: 'Daily review', text: 'Five minutes with the words you’ve already seen, just before you forget them.' },
      { icon: '👪', title: 'A profile for everyone', text: 'Each person picks their home language and the one to learn. Parents see the whole family’s progress.' },
      { icon: '🏁', title: 'Final A1 test', text: 'At the end of the island there is the lighthouse: a test with reading, listening and writing.' }
    ],
    shots: [
      { src: img('en', 'tappa'), alt: 'A stop on the path with its steps, from the book to the mini test' },
      { src: img('en', 'pagina'), alt: 'A book page opened from the QR code: picture, Italian lines with easy pronunciation and English, Listen button' },
      { src: img('en', 'mappa'), alt: 'The island map with seven stops and the A1 lighthouse' }
    ],
    shotsNote: 'Real screenshots of the portal (Italian for English speakers).',
    pickTitle: 'Learn Italian, explained in English',
    pickLead: 'Menus and explanations in English, pronunciation written the English way (CHAH-oh!), the same story and characters for everyone in the family.',
    picks: [
      { hello: 'Ciao!', pron: 'CHAH-oh!', title: 'Italian', text: 'From zero to A1: the sounds of Italian, the basics, seven stops, a final test. Free to start.', href: '/en/learn-italian-online', cta: 'See the Italian course →', bg: 'var(--mint)', state: 'free to start', lang: 'it' }
    ],
    pickNote: 'Italian speakers in the family? The same portal teaches them English: <a href="/" hreflang="it" lang="it">Paroloop in italiano</a>.',
    booksTitle: 'The portal and the books: separate, but made to go together',
    booksLead: 'The portal works on its own. The books can be read without a phone. Together they become a method: a bedtime story on the sofa and five minutes of play the next day.',
    portalCol: { title: 'The portal', items: ['The full path from zero to A1', 'Map, cards, games, basics, review, final test', 'A profile for each person in the family', 'Phone, tablet or computer, no app to install'] },
    booksCol: { title: 'The books', items: ['«The Secret of Paroloop Island»: seven illustrated stories, 32 colour pages each', 'Italian and English on every page, with easy pronunciation and a picture dictionary', `Paperback only, on Amazon from ${EN_LAUNCH.replace('febbraio', 'February')}`, 'A QR code on every double page opens it in the portal, free, no account'] },
    booksCta: ['#books', 'See the books'],
    stepsTitle: 'A day with Paroloop',
    steps: [
      { icon: '1', title: 'Bedtime: a story', text: 'Read a double page together. Little ones repeat the refrain, grown-ups read the lines with the pronunciation guide.' },
      { icon: '2', title: 'A QR code: listen to the page', text: 'Scan the QR code: the same page opens in the portal and you can listen line by line, no sign-up.' },
      { icon: '3', title: 'Next day: five minutes', text: 'The next step is waiting on the map: the cards for those words, a game, a rule, a quick review.' }
    ],
    honestTitle: 'Where we are, honestly',
    honest: [
      ['Free account', 'Open to everyone: picture word cards from the books, daily review, saved progress and a profile for each person in the family.'],
      ['Subscription', 'The full A1 path, basics, games and test. Opening soon, prices not set yet: book now for 50% off your first one.'],
      ['Audio', 'Every page and word can already be heard with your device’s voice. Recordings of the characters’ voices are in progress.'],
      ['Books', `The Italian–English series is in preparation, on Amazon from ${EN_LAUNCH.replace('febbraio', 'February')}. A2 is in preparation too.`]
    ],
    freeTitle: 'Free, right now, no account',
    faqTitle: 'Frequently asked questions',
    faq: [
      ['What is Paroloop?', 'An online portal to learn Italian as a family, from zero to A1: an island map with word cards, games, plain-English grammar and review. Alongside it there are the picture books «The Secret of Paroloop Island», linked to the portal by a QR code on every page.'],
      ['Do I need the books to use the portal?', 'No. The portal has the whole path and works on its own. The books make it more fun, especially with children: the bedtime story becomes the starting point of each stop.'],
      ['Is it only for bilingual families?', 'No. It was born for Italian–English families, but it works for anyone who wants to learn Italian from English: children with a parent, teenagers, adults on their own.'],
      ['I don’t speak Italian. Can I help my children?', 'Yes. Under every Italian line there is an easy pronunciation guide with the stressed syllable marked, and every line can be played aloud. You learn together.'],
      ['What age is it for?', 'From 2, listening and repeating with a parent. From about 5–6 children play with the cards and games on their own. Adults follow the Adults lane with rules and exercises.'],
      ['What is free and what is paid?', 'Free with no account: the book pages opened from the QR code, the sounds of Italian and the free pages. Free with an account: picture word cards from the books, daily review, progress and a profile for everyone. With the family subscription (opening soon, 50% off if you book now): the full A1 path, basics, games and the final test.'],
      ['Which Italian do you teach?', 'Standard, natural Italian as families speak it at home and as children hear it at school in Italy, never translated word for word.']
    ],
    finalTitle: 'Start tonight, for free',
    finalText: 'Create your account in a minute: picture word cards, a daily review and a profile for everyone. The full course comes with the subscription: book now for 50% off your first one.',
    finalCta: 'Create a free account',
    waitlist: ACCOUNT('en', 'en-it')
  },

  ru: {
    lang: 'ru',
    title: 'Paroloop · Итальянский всей семьёй: для детей и родителей',
    description: 'Два языка, одна семья: Paroloop — онлайн-курс итальянского для тех, кто говорит по-русски, с нуля до A1. Карта острова с этапами, карточки с картинками, игры, итоговый тест, профиль для каждого. И двуязычные книги, связанные с порталом QR-кодом.',
    kicker: 'Портал Paroloop · итальянский с нуля до A1',
    h1a: 'Два языка,',
    h1b: 'одна семья',
    h1sub: 'Онлайн-курс, чтобы учить итальянский всей семьёй — и с удовольствием',
    lead: 'Paroloop — это путь на телефоне и планшете от нуля до уровня A1: карта острова, которую проходят этап за этапом, карточки с картинками, игры, грамматика простыми словами по-русски и произношение, написанное русскими буквами с ударением. У каждого в семье свой профиль и свой путь — у детей и у взрослых. Создан для русско-итальянских семей, но подходит всем, кто хочет выучить итальянский и получать от этого удовольствие, в любом возрасте.',
    cta: [[ACCOUNT('ru', 'ru-it'), 'Создать бесплатный аккаунт'], ['/ru/besplatno', '24 карточки для печати']],
    status: 'Начать можно бесплатно, без карты · итальянский для русскоязычных · профиль для каждого',
    heroShots: [{ src: img('ru', 'mappa'), alt: 'Карта острова на портале: этап 0 с основами и семь этапов до теста A1' }, { src: img('ru', 'tappa'), alt: 'Этап курса: шаги от книги до мини-теста' }],
    whoTitle: 'Для кого Paroloop',
    whoLead: 'Задуман, чтобы учиться вместе, но отлично работает и в одиночку. Никто не остаётся в стороне.',
    who: [
      { icon: '👨‍👩‍👧', title: 'Русско-итальянские семьи', text: 'Дети ходят в итальянскую школу, а мама или папа учит итальянский — по тем же книгам, что читают дети.' },
      { icon: '🏡', title: 'Переезд в Италию', text: 'Итальянский для школы, врача и соседей — для всей семьи, с объяснениями на русском.' },
      { icon: '🧑‍💻', title: 'Взрослые с нуля', text: 'Настоящий курс до A1: основы простыми словами, диалоги, упражнения и итоговый тест. В своём темпе.' },
      { icon: '🎈', title: 'Все, кто хочет учиться играя', text: 'Дети с 2 лет вместе с родителем, подростки и взрослые: история, игра, пять минут в день.' }
    ],
    insideTitle: 'Что есть на портале',
    insideLead: 'Один путь от первого звука до теста A1. Тропинка — только подсказка: любой этап можно открыть когда угодно.',
    inside: [
      { icon: '🗺️', title: 'Карта острова', text: 'Этап 0 с основами, потом семь этапов. В каждом свои шаги: книга, слова, игра, правила, диалоги, упражнения, повторение и мини-тест. Дорожки «Дети» и «Взрослые».' },
      { icon: '🃏', title: 'Карточки слов', text: 'Сотни итальянских слов с картинкой, произношением, родом, множественным числом и связанными словами: антонимы, синонимы, однокоренные.' },
      { icon: '🎮', title: 'Игры', text: 'Услышь слово и найди картинку, собери его по буквам, напиши: короткие игры со словами, которые ты уже знаешь.' },
      { icon: '🐌', title: 'Основы от Лупа', text: 'То, что курсы считают очевидным, объяснено с нуля и с примерами: род, артикли il/la/lo, множественное число, числа, вопросы.' },
      { icon: '🔁', title: 'Повторение дня', text: 'Пять минут со словами, которые ты уже видел, — как раз перед тем, как они забудутся.' },
      { icon: '👪', title: 'Профиль для каждого', text: 'Каждый выбирает свой родной язык и язык, который учит. Родитель видит успехи всей семьи.' },
      { icon: '🏁', title: 'Итоговый тест A1', text: 'В конце острова — маяк: тест на чтение, аудирование и письмо.' }
    ],
    shots: [
      { src: img('ru', 'tappa'), alt: 'Этап курса и его шаги от книги до мини-теста' },
      { src: img('ru', 'pagina'), alt: 'Страница книги, открытая по QR-коду: картинка, фразы на итальянском с произношением и переводом, кнопка «Слушать»' },
      { src: img('ru', 'mappa'), alt: 'Карта острова с семью этапами и маяком теста A1' }
    ],
    shotsNote: 'Настоящие экраны портала (итальянский для русскоязычных).',
    pickTitle: 'Итальянский с объяснениями на русском',
    pickLead: 'Меню и объяснения на русском, произношение написано русскими буквами (Ча́о!), одна история и одни герои для всей семьи.',
    picks: [
      { hello: 'Ciao!', pron: 'Ча́о!', title: 'Итальянский', text: 'С нуля до A1: звуки итальянского, основы, семь этапов, итоговый тест. Начать можно бесплатно.', href: '/ru/italyanskiy-onlayn', cta: 'Курс итальянского →', bg: 'var(--lemon)', state: 'начать бесплатно', lang: 'it' }
    ],
    pickNote: 'В семье есть те, кто говорит по-итальянски? Тот же портал учит их русскому: <a href="/" hreflang="it" lang="it">Paroloop in italiano</a>.',
    booksTitle: 'Портал и книги: отдельно, но созданы друг для друга',
    booksLead: 'Портал работает сам по себе. Книги можно читать без телефона. Вместе они становятся методом: сказка на ночь на диване и пять минут игры на следующий день.',
    portalCol: { title: 'Портал', items: ['Полный путь от нуля до A1', 'Карта, карточки, игры, основы, повторение, итоговый тест', 'Профиль для каждого члена семьи', 'Телефон, планшет или компьютер, без установки приложения'] },
    booksCol: { title: 'Книги', items: ['«Тайна острова Паролуп»: семь иллюстрированных историй по 32 цветные страницы', 'Два языка на каждой странице, произношение и словарь в картинках', 'Только в бумаге, на Amazon: новое издание скоро', 'QR-код на каждом развороте открывает его на портале — бесплатно и без регистрации'] },
    booksCta: ['/libri', 'Книги (на итальянском)'],
    stepsTitle: 'Один день с Paroloop',
    steps: [
      { icon: '1', title: 'Вечером: история', text: 'Читаете вместе один разворот. Малыш повторяет припев, взрослый читает фразы по подсказке произношения.' },
      { icon: '2', title: 'QR-код: страницу можно послушать', text: 'Наведите камеру на QR-код: та же страница откроется на портале, её можно слушать фразу за фразой, без регистрации.' },
      { icon: '3', title: 'На следующий день: пять минут', text: 'На карте ждёт следующий шаг: карточки с этими словами, игра, правило, повторение.' }
    ],
    honestTitle: 'Где мы сейчас — честно',
    honest: [
      ['Бесплатный аккаунт', 'Открыт для всех: карточки слов из книг, повторение дня, сохранённый прогресс и профиль для каждого члена семьи.'],
      ['Подписка', 'Полный курс A1, основы, игры и тест. Скоро откроется, цены ещё определяются: забронируйте сейчас со скидкой 50% на первую.'],
      ['Звук', 'Каждую страницу и каждое слово уже можно послушать голосом устройства. Записи голосов героев в работе.'],
      ['Языки', 'Итальянский для русскоязычных — на портале. Уровень A2 в подготовке.']
    ],
    freeTitle: 'Бесплатно, сразу, без регистрации',
    faqTitle: 'Частые вопросы',
    faq: [
      ['Что такое Paroloop?', 'Онлайн-портал, чтобы учить итальянский всей семьёй с нуля до A1: карта острова с карточками, играми, грамматикой простыми словами и повторением. Рядом с порталом — книги «Тайна острова Паролуп», связанные с ним QR-кодом на каждой странице.'],
      ['Нужны ли книги, чтобы пользоваться порталом?', 'Нет. На портале весь курс, он работает сам по себе. С книгами интереснее, особенно с детьми: сказка на ночь становится началом каждого этапа.'],
      ['Это только для двуязычных семей?', 'Нет. Портал создан для русско-итальянских семей, но подходит всем, кто хочет учить итальянский с русского: детям с родителем, подросткам, взрослым самостоятельно.'],
      ['С какого возраста?', 'С 2 лет — слушать и повторять вместе с родителем. Примерно с 5–6 лет дети сами играют с карточками и играми. Взрослые идут по дорожке «Взрослые» с правилами и упражнениями.'],
      ['Что бесплатно, а что платно?', 'Без регистрации: страницы книг по QR-коду и звуки итальянского. С бесплатным аккаунтом: карточки слов из книг, повторение дня, прогресс и профиль для каждого. По семейной подписке (скоро, скидка 50% при бронировании сейчас): полный курс A1, основы, игры и итоговый тест.'],
      ['Какой итальянский вы учите?', 'Современный живой итальянский, на котором говорят дома и который дети слышат в итальянской школе. Фразы написаны так, как сказал бы носитель, а не переведены слово в слово.']
    ],
    finalTitle: 'Начните сегодня вечером — бесплатно',
    finalText: 'Аккаунт создаётся за минуту: карточки с картинками, повторение дня и профиль для каждого. Полный курс входит в подписку: забронируйте сейчас и получите скидку 50% на первую.',
    finalCta: 'Создать бесплатный аккаунт',
    waitlist: ACCOUNT('ru', 'ru-it')
  }
};
