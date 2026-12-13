/** Pagine d'ingresso per pubblico e parole chiave (alessio 13/12/2026: funnel senza budget, cattura da Google).
 *  Divisione dei ruoli: il SITO risponde alle ricerche commerciali e di marchio («imparare il russo online», «learn Italian online»,
 *  «итальянский онлайн») e porta all'account gratuito; il PORTALE ha le pagine utili gratuite (alfabeto, numeri, saluti…) che
 *  rimandano qui. Mai lo stesso argomento su tutti e due.
 *  Funnel: pagina → account gratuito (carte dei libri, ripasso, progressi) → prenotazione early-bird / libro su Amazon.
 *  Omaggio da stampare (24 carte) per chi non è pronto a creare l'account.
 *  Parole chiave (DataForSEO, 13/12/2026): IT «imparare il russo» 590/mese, «corso di russo online» 260, «app per imparare il russo» 140,
 *  «imparare l'inglese» 4.400 (difficile); US «learn italian online» 1.300, «italian course online» 1.300, «best app to learn italian» 1.600 (KD 3),
 *  «learn italian for beginners» 260. Le ricerche «famiglia/bambini» hanno volumi minimi ma convertono: stanno nei testi. */
import { APP, EN_LAUNCH } from './site';

export type L3 = 'it' | 'en' | 'ru';
export type Landing = {
  lang: L3;
  path: string;
  title: string;
  description: string;
  kicker: string;
  h1: string;
  lead: string;
  shot: string;
  shotAlt: string;
  pair: 'it-ru' | 'it-en' | 'en-it' | 'ru-it';
  benefits: [string, string, string][];
  freeTitle: string;
  free: string[];
  paidTitle: string;
  paid: string[];
  stepsTitle: string;
  steps: [string, string][];
  body: { h: string; p: string[] }[];
  tools?: [string, string][];
  toolsTitle?: string;
  faq: [string, string][];
  related: [string, string][];
};

export const ACCOUNT = (lang: L3, pair: string) => `${APP}/profili?lang=${lang}&pair=${pair}`;
export const EARLY = (lang: L3, pair: string) => `${APP}/lista-attesa?lang=${lang}&pair=${pair}&scelta=sconto`;
export const GIFT: Record<L3, string> = { it: '/omaggio', en: '/en/free-printables', ru: '/ru/besplatno' };

const UI = {
  it: { account: 'Crea l’account gratis', gift: 'Scarica 24 carte da stampare', early: 'Prenota lo sconto early-bird del 50%', freeNote: 'Gratis, senza carta di credito. Ti mandiamo un link via email, niente password.', faq: 'Domande frequenti', related: 'Ti può interessare anche', books: 'I libri', booksText: 'Sette storie illustrate con le due lingue su ogni pagina e un QR che apre la pagina nel portale. La nuova edizione arriva su Amazon a breve: lascia l’email e ti avvisiamo.', booksCta: 'Vedi i libri', finalTitle: 'Iniziate stasera, gratis', finalText: 'Create l’account in un minuto: carte con i disegni, ripasso del giorno e un profilo per ognuno. Il percorso completo arriva con l’abbonamento: chi prenota adesso ha il 50% di sconto sul primo.' },
  en: { account: 'Create a free account', gift: 'Get 24 printable cards', early: 'Book the 50% early-bird discount', freeNote: 'Free, no credit card. We email you a sign-in link, no password.', faq: 'Frequently asked questions', related: 'You may also like', books: 'The books', booksText: `Seven illustrated stories with Italian and English on every page and a QR code that opens each page in the portal. The Italian–English series comes to Amazon in ${EN_LAUNCH.replace('febbraio', 'February')}.`, booksCta: 'See the books', finalTitle: 'Start tonight, for free', finalText: 'Create your account in a minute: picture word cards, a daily review and a profile for everyone. The full course comes with the subscription: book now for 50% off your first one.' },
  ru: { account: 'Создать бесплатный аккаунт', gift: 'Скачать 24 карточки для печати', early: 'Забронировать скидку early-bird 50%', freeNote: 'Бесплатно, без банковской карты. Мы пришлём ссылку на почту, без пароля.', faq: 'Частые вопросы', related: 'Вам может быть интересно', books: 'Книги', booksText: 'Семь иллюстрированных историй, два языка на каждой странице и QR-код, который открывает страницу на портале. Новое издание скоро появится на Amazon.', booksCta: 'Книги', finalTitle: 'Начните сегодня вечером — бесплатно', finalText: 'Аккаунт создаётся за минуту: карточки с картинками, повторение дня и профиль для каждого. Полный курс входит в подписку: забронируйте сейчас и получите скидку 50% на первую.' }
};
export const LUI = UI;

const shot = (l: string, n: string) => `/img/portale/${l}-${n}.webp`;

export const LANDINGS: Landing[] = [
  // ---------- ITALIANO: russo ----------
  {
    lang: 'it', path: '/russo', pair: 'it-ru',
    title: 'Imparare il russo online: corso dal livello zero all’A1, anche in famiglia',
    description: 'Corso di russo online per italiani, dal livello zero all’A1: alfabeto, pronuncia scritta all’italiana, carte con i disegni, giochi e una mappa a tappe. Gratis per iniziare, perfetto per le famiglie italo-russe.',
    kicker: 'Corso di russo online · A0 → A1',
    h1: 'Imparare il russo online, dal livello zero all’A1',
    lead: 'Un percorso pensato per chi parla italiano: l’alfabeto cirillico lettera per lettera, la pronuncia scritta con le nostre lettere e l’accento segnato, carte con i disegni, giochi e una mappa dell’isola da esplorare tappa dopo tappa. Da soli o in famiglia, con un profilo per ogni persona.',
    shot: shot('it', 'mappa'), shotAlt: 'La mappa del corso di russo: tappa 0 con le basi e sette tappe fino al test A1',
    benefits: [
      ['🔤', 'Il cirillico senza paura', 'Le 33 lettere una alla volta, con audio ed esempi: quelle uguali all’italiano, i «falsi amici» e quelle nuove. In una settimana si legge.'],
      ['🗣️', 'Pronuncia scritta all’italiana', 'Sotto ogni parola russa c’è come si legge, con l’accento segnato: Приве́т → Priviét. Niente simboli fonetici da studiare.'],
      ['🧭', 'Un percorso, non un elenco', 'Tappa 0 con le basi, poi sette tappe con parole, regole spiegate semplici, dialoghi, esercizi e un mini test. Alla fine, il test A1.']
    ],
    freeTitle: 'Gratis, da subito', free: ['L’alfabeto russo con audio e il corsivo', 'Le carte parola dei libri pubblicati, con disegno e pronuncia', 'Il ripasso del giorno e i progressi salvati', 'Un profilo per ogni persona della famiglia', 'Le pagine dei libri aperte dal QR'],
    paidTitle: 'Con l’abbonamento (prenota il -50%)', paid: ['Il percorso A1 completo: 7 unità con dialoghi ed esercizi', 'Le basi di Lup: la grammatica spiegata da zero', 'Giochi di lettura e scrittura', 'Parla: Lup ascolta e corregge la pronuncia', 'Chiedi a Lup e il test finale A1'],
    stepsTitle: 'Come si impara il russo con Paroloop',
    steps: [['Leggere', 'Prima l’alfabeto, poi le prime parole: il cirillico diventa familiare in pochi giorni.'], ['Capire', 'Ogni tappa porta parole nuove, una regola spiegata semplice e un dialogo da ascoltare.'], ['Ricordare', 'Cinque minuti di ripasso al giorno: le parole tornano quando stanno per sfuggire.']],
    body: [
      { h: 'Un corso di russo per italiani, non una traduzione', p: ['Quasi tutti i corsi di russo sono pensati per chi parla inglese. Paroloop parte dall’italiano: le spiegazioni sono in italiano semplice, gli esempi usano parole che conosci e la pronuncia è scritta con le lettere italiane. Così sai subito come si legge una parola, anche prima di aver imparato tutto l’alfabeto.', 'Il percorso arriva al livello A1 del Quadro europeo: presentarsi, parlare della famiglia, della casa, del tempo libero, contare, chiedere e rispondere. I casi del russo arrivano come domande facili (chi? che cosa? dove?), un passo alla volta.'] },
      { h: 'Per le famiglie italo-russe', p: ['Se in casa si parlano russo e italiano, Paroloop serve a tutti: i bambini tengono viva la lingua di mamma o papà con storie e giochi, il genitore italiano impara con loro grazie alla pronuncia scritta. Ogni profilo ha la sua strada, il genitore vede i progressi di tutta la famiglia.', 'E se è il genitore russo a dover imparare l’italiano, c’è il percorso inverso, con menu e spiegazioni in russo.'] },
      { h: 'Gratis per iniziare, sul serio', p: ['L’account gratuito non scade: alfabeto, carte parola dei libri, ripasso e progressi restano tuoi. Quando vuoi il percorso completo c’è l’abbonamento di famiglia, che apre a breve: chi lo prenota adesso ha il 50% di sconto sul primo.'] }
    ],
    toolsTitle: 'Pagine utili gratuite', tools: [[`${APP}/it-ru/alfabeto`, 'Alfabeto russo con audio'], [`${APP}/it-ru/corsivo`, 'Corsivo russo'], [`${APP}/it-ru/saluti`, 'Saluti in russo'], [`${APP}/it-ru/frasi`, 'Frasi in russo'], [`${APP}/it-ru/numeri`, 'Numeri in russo'], [`${APP}/it-ru/tastiera`, 'Tastiera russa online']],
    faq: [
      ['Quanto tempo serve per arrivare all’A1 in russo?', 'Dipende da quanto pratichi. Con 15–20 minuti al giorno, un adulto completa il percorso in alcuni mesi. Il segreto è la costanza: meglio poco ogni giorno che tanto una volta alla settimana.'],
      ['Posso imparare il russo da solo, partendo da zero?', 'Sì. Il percorso parte dall’alfabeto e spiega tutto in italiano semplice. Ogni parola ha la pronuncia scritta, si ascolta e torna nel ripasso.'],
      ['È adatto anche ai bambini?', 'Sì: c’è una corsia Bambini con storie, carte e giochi. Dai 2 anni insieme a un genitore, verso i 6 anni anche da soli.'],
      ['Il corso di russo è gratis?', 'Per iniziare sì: alfabeto, carte parola dei libri, ripasso e progressi sono gratis con l’account. Il percorso completo A1 sarà in abbonamento di famiglia; prenotandolo ora hai il 50% di sconto sul primo.'],
      ['Serve un’app da installare?', 'No. Il portale funziona dal browser su telefono, tablet e computer. Si può aggiungere alla schermata iniziale come un’app.']
    ],
    related: [['/famiglie-italo-russe', 'Famiglie italo-russe'], ['/adulti', 'Russo da zero per adulti'], ['/inglese', 'Inglese per bambini e famiglie'], ['/omaggio', '24 carte da stampare, gratis']]
  },
  // ---------- ITALIANO: inglese ----------
  {
    lang: 'it', path: '/inglese', pair: 'it-en',
    title: 'Inglese per bambini e genitori: imparare l’inglese in famiglia, giocando',
    description: 'Inglese britannico per bambini dai 2 anni e per genitori che partono da zero: carte con i disegni, pronuncia scritta all’italiana, giochi, una mappa a tappe fino all’A1 e libri illustrati. Inizia gratis.',
    kicker: `Inglese in famiglia · percorso completo da ${EN_LAUNCH}`,
    h1: 'Inglese per bambini e genitori, da imparare insieme',
    lead: 'L’inglese entra in casa con una storia la sera e cinque minuti di gioco il giorno dopo. Carte con i disegni, la pronuncia scritta con le lettere italiane (Hello! → helóu!), giochi e una mappa a tappe fino all’A1. Anche se tu l’inglese non lo parli.',
    shot: shot('it', 'oggi'), shotAlt: 'La pagina Oggi del portale: il prossimo passo, giochi e libri',
    benefits: [
      ['👨‍👩‍👧', 'Si impara insieme', 'Il bambino gioca e ripete, il genitore legge con la pronuncia scritta e impara con lui. Un profilo per ognuno.'],
      ['🇬🇧', 'Inglese vero, britannico', 'Frasi come le direbbe un madrelingua, non traduzioni parola per parola. Le spiegazioni sono in italiano semplice.'],
      ['📵', 'Poco schermo', 'Il cuore è il libro di carta letto sul divano. Il telefono serve pochi minuti, per ascoltare e ripassare.']
    ],
    freeTitle: 'Gratis, da subito', free: ['I suoni dell’inglese, uno per pagina, con un gioco di lettura', 'Alfabeto, numeri, colori, giorni e mesi in inglese', 'Le carte parola e il ripasso del giorno con l’account', 'Un profilo per ogni persona della famiglia'],
    paidTitle: `Con l’abbonamento (da ${EN_LAUNCH}, prenota il -50%)`, paid: ['Il percorso A1 completo con dialoghi ed esercizi', 'Le basi di Lup: la grammatica inglese spiegata in italiano', 'Giochi, Parla (controllo della pronuncia) e Chiedi a Lup', 'Il test finale A1', 'Tutti i profili della famiglia'],
    stepsTitle: 'Come funziona',
    steps: [['La sera, una storia', 'Una doppia pagina letta insieme: il bambino ripete il ritornello, il grande legge le frasi.'], ['Un QR, la pagina si ascolta', 'Il telefono apre la stessa pagina nel portale e la legge frase per frase.'], ['Cinque minuti il giorno dopo', 'Carte, un gioco, il ripasso: le parole della storia restano.']],
    body: [
      { h: 'L’inglese per i bambini, dai 2 anni', p: ['I piccoli imparano ascoltando e ripetendo: per questo ogni pagina ha un ritornello facile e ogni parola ha il suo disegno. Verso i 5–6 anni i bambini giocano da soli con le carte e leggono le battute dei personaggi.', 'Il percorso usa l’inglese britannico standard, quello della scuola, con frasi naturali e mai tradotte parola per parola.'] },
      { h: 'E il genitore che non parla inglese?', p: ['Non serve saperlo. Sotto ogni frase c’è come si legge, scritto con le lettere italiane e con l’accento segnato. Il genitore impara insieme al bambino, e con il suo profilo può seguire la corsia Adulti, con le regole spiegate semplici.'] },
      { h: 'Famiglie italo-inglesi', p: ['Se in casa c’è un genitore di lingua inglese, i bambini tengono vive tutte e due le lingue con le stesse storie. E il genitore inglese può imparare l’italiano con il percorso inverso, in inglese.'] }
    ],
    toolsTitle: 'Pagine utili gratuite', tools: [[`${APP}/it-en/suoni`, 'I suoni dell’inglese'], [`${APP}/it-en/alfabeto`, 'Alfabeto inglese'], [`${APP}/it-en/numeri`, 'Numeri in inglese'], [`${APP}/it-en/colori`, 'Colori in inglese'], [`${APP}/it-en/giorni-della-settimana`, 'Giorni della settimana in inglese'], [`${APP}/it-en/mesi`, 'Mesi in inglese']],
    faq: [
      ['A che età si può iniziare l’inglese?', 'Dai 2 anni, ascoltando e ripetendo con un genitore. Prima si inizia, più naturale diventa la pronuncia.'],
      ['Non parlo inglese: posso aiutare mio figlio?', 'Sì: ogni frase ha la pronuncia scritta all’italiana e si può ascoltare. Imparate insieme.'],
      ['Quando apre il percorso completo di inglese?', `Il percorso A1 e i libri italiano-inglese arrivano a ${EN_LAUNCH}. Già oggi sono gratis i suoni, le pagine utili e, con l’account, le carte e il ripasso.`],
      ['Che inglese insegnate?', 'Inglese britannico standard, con frasi naturali come le direbbe un madrelingua.'],
      ['Quanto costa?', 'Iniziare è gratis. L’abbonamento di famiglia apre con il percorso completo; prenotandolo ora hai il 50% di sconto sul primo.']
    ],
    related: [['/famiglie', 'Imparare in famiglia'], ['/russo', 'Imparare il russo online'], ['/omaggio', '24 carte da stampare, gratis'], ['/libri', 'I libri']]
  },
  // ---------- ITALIANO: famiglie italo-russe ----------
  {
    lang: 'it', path: '/famiglie-italo-russe', pair: 'it-ru',
    title: 'Famiglie italo-russe: il russo per i figli, l’italiano per chi lo impara',
    description: 'Per le famiglie italo-russe in Italia: i figli tengono vivo il russo con storie, carte e giochi, il genitore italiano impara con loro, il genitore russo impara l’italiano con spiegazioni in russo. Un account per tutta la famiglia.',
    kicker: 'Famiglie italo-russe',
    h1: 'Famiglia italo-russa: due lingue, una famiglia',
    lead: 'A scuola i bambini parlano italiano e il russo di mamma o papà rischia di spegnersi. Paroloop lo tiene vivo con storie, carte e giochi; il genitore italiano impara con i figli grazie alla pronuncia scritta, e chi ha il russo come lingua di casa impara l’italiano con menu e spiegazioni in russo.',
    shot: shot('ru', 'mappa'), shotAlt: 'La mappa del corso di italiano in russo: stesse tappe, spiegazioni in russo',
    benefits: [
      ['🧒', 'Il russo dei figli resta vivo', 'Storie da leggere insieme, parole con i disegni e giochi: il russo diventa un momento bello, non un dovere.'],
      ['👨', 'Il papà (o la mamma) italiano capisce', 'Sotto ogni frase russa c’è la pronuncia all’italiana: legge ad alta voce fin dalla prima sera.'],
      ['👩', 'E chi deve imparare l’italiano', 'Lo stesso portale, in russo: l’italiano dal livello zero all’A1, per la scuola, il medico, il lavoro.']
    ],
    freeTitle: 'Gratis, da subito', free: ['Un profilo per ogni persona, ognuno con la sua lingua di casa', 'Carte parola dei libri e ripasso del giorno', 'Alfabeto russo, corsivo e suoni dell’italiano', 'I progressi di tutta la famiglia in una pagina'],
    paidTitle: 'Con l’abbonamento di famiglia (prenota il -50%)', paid: ['Percorso A1 russo per i figli e per il genitore italiano', 'Percorso A1 di italiano per chi parla russo', 'Basi, giochi, Parla e test finale', 'Un solo abbonamento per tutti'],
    stepsTitle: 'Una settimana tipo',
    steps: [['Sera: la storia', 'Il genitore russo legge in russo, quello italiano segue con la pronuncia scritta.'], ['Giorno: cinque minuti', 'Ognuno fa il suo passo sulla mappa: il bambino gioca, l’adulto ripassa.'], ['Weekend: i progressi', 'Nel pannello di famiglia vedete chi ha fatto cosa e cosa ripassare.']],
    body: [
      { h: 'Perché il russo dei bambini si spegne', p: ['Quando la scuola, gli amici e la televisione sono in italiano, il russo resta la lingua di un solo genitore. Molti bambini lo capiscono ma rispondono in italiano. Servono momenti in cui il russo è divertente e condiviso: una storia la sera, un gioco, parole nuove da usare con la nonna.', 'Paroloop costruisce proprio questi momenti, e coinvolge anche il genitore italiano, che di solito resta fuori.'] },
      { h: 'Le scuole russe del sabato', p: ['Se i bambini frequentano una scuola russa del sabato, Paroloop è il ripasso a casa: stesse storie lette in classe e continuate in famiglia. Per insegnanti c’è una pagina dedicata.'] }
    ],
    faq: [
      ['Mio figlio capisce il russo ma risponde in italiano: serve?', 'Sì: giochi e storie danno occasioni per usare il russo attivamente, e le carte aggiungono parole nuove da dire, non solo da capire.'],
      ['Il genitore italiano deve sapere il russo?', 'No. La pronuncia scritta all’italiana e l’ascolto gli permettono di leggere e imparare insieme ai figli.'],
      ['Mia moglie (o mio marito) deve imparare l’italiano: c’è anche questo?', 'Sì: il percorso di italiano per chi parla russo, con menu e spiegazioni in russo, è nello stesso portale e nello stesso abbonamento di famiglia.'],
      ['Quanto costa?', 'L’account è gratuito. L’abbonamento di famiglia copre tutti i profili; prenotandolo ora hai il 50% di sconto sul primo.']
    ],
    related: [['/russo', 'Imparare il russo online'], ['/ru', 'Итальянский для русскоязычных'], ['/scuole', 'Per le scuole del sabato'], ['/omaggio', '24 carte da stampare, gratis']]
  },

  // ---------- ENGLISH ----------
  {
    lang: 'en', path: '/en/learn-italian-online', pair: 'en-it',
    title: 'Learn Italian online from zero to A1: a course for families and beginners',
    description: 'Learn Italian online with an island map of short lessons: picture word cards, grammar explained in plain English, easy pronunciation, games and a final A1 test. Free to start, made for families and adult beginners.',
    kicker: 'Italian course online · A0 → A1',
    h1: 'Learn Italian online, from zero to A1',
    lead: 'A course built for English speakers: the sounds of Italian one at a time, pronunciation written the English way with the stress marked (ciao → CHAH-oh), picture word cards, grammar in plain English and an island map to explore stop by stop. On your own or with your children.',
    shot: shot('en', 'mappa'), shotAlt: 'The island map of the Italian course: stop 0 with the basics and seven stops up to the A1 test',
    benefits: [
      ['🗣️', 'Pronunciation you can read', 'Every Italian word comes with an easy guide and the stressed syllable in capitals. No phonetic symbols to learn.'],
      ['🧭', 'A path, not a pile of lessons', 'Stop 0 with the basics, then seven stops with words, rules, dialogues, exercises and a mini test. A final A1 test at the lighthouse.'],
      ['👪', 'Built for families', 'One account, a profile for everyone. Children play, grown-ups follow the Adults lane, everyone sees their progress.']
    ],
    freeTitle: 'Free, right now', free: ['The sounds of Italian with a reading game', 'Italian greetings, phrases, numbers, alphabet and family words', 'Picture word cards from the books and a daily review', 'Saved progress and a profile for everyone'],
    paidTitle: 'With the subscription (book 50% off)', paid: ['The full A1 path: seven units with dialogues and exercises', 'Lup’s basics: Italian grammar from zero, in plain English', 'Word games and the final A1 test', 'Every profile in the family'],
    stepsTitle: 'How you learn Italian with Paroloop',
    steps: [['Hear it', 'Start with the sounds: Italian is read the way it is written, once you know a few rules.'], ['Understand it', 'Each stop brings new words, one rule explained simply and a dialogue.'], ['Keep it', 'Five minutes of review a day brings words back just before you forget them.']],
    body: [
      { h: 'Italian explained in English, written for English speakers', p: ['Many courses translate the same lessons into every language. Paroloop starts from English: the explanations are written for English speakers, the pronunciation guide uses English spelling, and the pitfalls are the ones English speakers really meet, like double consonants and il / lo / la.', 'The course reaches A1 of the Common European Framework: introduce yourself, talk about family, home and free time, count, ask and answer simple questions.'] },
      { h: 'For Italian–English families', p: ['If one parent is Italian, the children can learn with the same stories and the English-speaking parent finally follows along. Families abroad with Italian roots use it to keep nonna’s language alive. Each profile has its home language, so the same family can learn in both directions.'] },
      { h: 'Free to start', p: ['The free account doesn’t expire: the sounds, picture cards from the books, daily review and progress stay yours. The full path comes with the family subscription, which opens soon: book it now for 50% off your first one.'] }
    ],
    toolsTitle: 'Free Italian pages', tools: [[`${APP}/en-it/greetings`, 'Italian greetings'], [`${APP}/en-it/phrases`, 'Common Italian phrases'], [`${APP}/en-it/numbers`, 'Italian numbers'], [`${APP}/en-it/alphabet`, 'The Italian alphabet'], [`${APP}/en-it/family`, 'Italian family words'], [`${APP}/en-it/suoni`, 'The sounds of Italian']],
    faq: [
      ['How long does it take to reach A1 in Italian?', 'With 15–20 minutes a day, most adult beginners complete the path in a few months. Consistency matters more than long sessions.'],
      ['Can I learn Italian on my own from zero?', 'Yes. The path starts with the sounds and explains everything in plain English, with a pronunciation guide under every word.'],
      ['Is it suitable for children?', 'Yes: there is a Children lane with stories, cards and games. From 2 with a parent, from about 6 on their own.'],
      ['Is the Italian course free?', 'To start, yes: sounds, free pages, picture cards from the books, review and progress. The full A1 path will be part of the family subscription; book now for 50% off.'],
      ['Do I need to install an app?', 'No. It runs in the browser on phone, tablet and computer, and can be added to the home screen like an app.']
    ],
    related: [['/en/italian-for-kids', 'Italian for kids'], ['/en/best-app-to-learn-italian', 'Choosing an app to learn Italian'], ['/en/free-printables', '24 free printable cards'], ['/en', 'Paroloop home']]
  },
  {
    lang: 'en', path: '/en/italian-for-kids', pair: 'en-it',
    title: 'Italian for kids: picture books, games and a course to learn together',
    description: 'Teach your children Italian at home, even if you don’t speak it: bilingual picture books, word cards with drawings, games and an online course from zero to A1 with easy pronunciation. Free to start.',
    kicker: 'Italian for kids · from age 2',
    h1: 'Italian for kids, learned together at home',
    lead: 'A bedtime story with Italian and English on the same page, five minutes of picture cards and games the next day, and an easy pronunciation guide under every Italian line, so parents can read aloud even if they don’t speak Italian yet.',
    shot: shot('en', 'tappa'), shotAlt: 'A stop on the path with its steps, from the book to a mini test',
    benefits: [
      ['📖', 'Stories first', 'Seven friends, one island, a map to put back together. Children want to know what happens next.'],
      ['🃏', 'Words with pictures', 'Every word has its drawing, so children link the word to the thing, not to a translation.'],
      ['👪', 'Parents learn too', 'The pronunciation guide (buongiorno → bwohn-JOHR-noh) lets you read aloud from the first night.']
    ],
    freeTitle: 'Free, right now', free: ['The sounds of Italian, one per page, with a game', 'Italian family words, greetings and numbers', 'Picture cards and daily review with a free account', 'A profile for each child'],
    paidTitle: 'With the subscription (book 50% off)', paid: ['The full A1 path with a Children lane', 'Word games', 'Basics explained for the grown-ups', 'Progress for the whole family'],
    stepsTitle: 'Ten minutes a day',
    steps: [['Bedtime', 'Read a double page together; little ones repeat the refrain.'], ['QR code', 'Scan it and the page is read aloud, line by line.'], ['Next day', 'Five minutes of cards or a game on the island map.']],
    body: [
      { h: 'Raising children with Italian', p: ['Whether nonna lives in Italy, one parent is Italian or you’re moving there, children pick up Italian best through play, stories and repetition. Paroloop gives you all three, with very little screen time: the paper book is the heart, the phone is only for listening and a short review.'] },
      { h: 'From age 2 to 8, and beyond', p: ['From 2, children listen and repeat with a parent. From 5–6 they play with the cards on their own and read the characters’ lines. Older children and adults follow the A1 path with rules and exercises.'] }
    ],
    toolsTitle: 'Free pages to try', tools: [[`${APP}/en-it/family`, 'Italian family words'], [`${APP}/en-it/greetings`, 'Italian greetings'], [`${APP}/en-it/numbers`, 'Italian numbers'], [`${APP}/en-it/suoni`, 'The sounds of Italian']],
    faq: [
      ['What age is Paroloop for?', 'From 2 with a parent. The same books and portal grow with the child up to A1, and adults use them too.'],
      ['I don’t speak Italian. Can I teach my child?', 'You don’t need to teach: you read and play together. The pronunciation guide and audio do the rest, and you learn too.'],
      ['How much screen time?', 'Very little: a few seconds to listen to a page and five minutes of cards or a game.'],
      ['When are the Italian–English books out?', `The series comes to Amazon in ${EN_LAUNCH.replace('febbraio', 'February')}, paperback only (the QR code is the heart of the method).`]
    ],
    related: [['/en/learn-italian-online', 'Learn Italian online'], ['/en/free-printables', '24 free printable cards'], ['/en/best-app-to-learn-italian', 'Choosing an app to learn Italian'], ['/en', 'Paroloop home']]
  },

  // ---------- RUSSKIY ----------
  {
    lang: 'ru', path: '/ru/italyanskiy-onlayn', pair: 'ru-it',
    title: 'Итальянский язык онлайн с нуля до A1: курс для семьи и для взрослых',
    description: 'Итальянский онлайн для тех, кто говорит по-русски: произношение русскими буквами с ударением, карточки с картинками, грамматика простыми словами, игры и карта этапов до уровня A1. Начать можно бесплатно.',
    kicker: 'Итальянский онлайн · A0 → A1',
    h1: 'Итальянский язык онлайн — с нуля до A1',
    lead: 'Курс, созданный для русскоязычных: звуки итальянского по одному, произношение русскими буквами с ударением (ciao → ча́о), карточки с картинками, грамматика простыми словами по-русски и карта острова, которую проходят этап за этапом. Самостоятельно или вместе с детьми.',
    shot: shot('ru', 'mappa'), shotAlt: 'Карта острова курса итальянского: этап 0 с основами и семь этапов до теста A1',
    benefits: [
      ['🗣️', 'Произношение русскими буквами', 'Под каждым итальянским словом написано, как его читать, с ударением. Никакой транскрипции учить не нужно.'],
      ['🧭', 'Путь, а не набор уроков', 'Этап 0 с основами, затем семь этапов: слова, правило, диалог, упражнения и мини-тест. В конце — тест A1.'],
      ['👪', 'Для всей семьи', 'Один аккаунт, профиль для каждого: дети учат русский, взрослые — итальянский, каждый на своём языке.']
    ],
    freeTitle: 'Бесплатно, сразу', free: ['Звуки итальянского с игрой на чтение', 'Карточки слов из книг и повторение дня', 'Сохранённый прогресс и профиль для каждого', 'Страницы книг по QR-коду'],
    paidTitle: 'По подписке (бронируйте скидку 50%)', paid: ['Полный курс A1: семь разделов с диалогами и упражнениями', 'Основы от Лупа: грамматика с нуля, по-русски', 'Игры и итоговый тест A1', 'Все профили семьи'],
    stepsTitle: 'Как учить итальянский с Paroloop',
    steps: [['Слышать', 'Начните со звуков: по-итальянски читают так, как пишут, если знать несколько правил.'], ['Понимать', 'Каждый этап — новые слова, одно простое правило и диалог.'], ['Запоминать', 'Пять минут повторения в день возвращают слова прямо перед тем, как они забудутся.']],
    body: [
      { h: 'Итальянский для жизни в Италии', p: ['Курс доводит до уровня A1: представиться, рассказать о семье и доме, поговорить в магазине, у врача и в школе, считать, задавать вопросы и отвечать. Объяснения написаны для русскоязычных: с типичными ошибками и подсказками, которые действительно нужны.'] },
      { h: 'Если в семье два языка', p: ['Дети ходят в итальянскую школу, а мама или папа учит итальянский — по тем же историям, что читают дети. А дети, наоборот, сохраняют русский: тот же портал, тот же аккаунт.'] },
      { h: 'Начать можно бесплатно', p: ['Бесплатный аккаунт не заканчивается: звуки, карточки из книг, повторение и прогресс остаются вашими. Полный курс входит в семейную подписку, которая скоро откроется: забронируйте её сейчас со скидкой 50% на первую.'] }
    ],
    toolsTitle: 'Бесплатно', tools: [[`${APP}/ru-it/suoni`, 'Звуки итальянского'], [`${APP}/ru-it/mappa`, 'Карта курса']],
    faq: [
      ['Сколько времени нужно, чтобы дойти до A1?', 'При 15–20 минутах в день взрослый проходит курс за несколько месяцев. Главное — регулярность.'],
      ['Можно учить итальянский самостоятельно с нуля?', 'Да. Курс начинается со звуков, всё объясняется по-русски, у каждого слова есть произношение и звук.'],
      ['Курс бесплатный?', 'Начать можно бесплатно. Полный курс A1 будет в семейной подписке; бронируя сейчас, вы получаете скидку 50% на первую.'],
      ['Нужно ли устанавливать приложение?', 'Нет. Портал работает в браузере на телефоне, планшете и компьютере.']
    ],
    related: [['/ru/russkiy-dlya-detey', 'Русский для детей в Италии'], ['/ru/besplatno', '24 карточки для печати'], ['/ru', 'Paroloop по-русски']]
  },
  {
    lang: 'ru', path: '/ru/russkiy-dlya-detey', pair: 'it-ru',
    title: 'Русский язык для детей в Италии: как сохранить русский в двуязычной семье',
    description: 'Дети ходят в итальянскую школу и начинают забывать русский? Истории для чтения вместе, карточки с картинками и игры помогают сохранить русский, а папа-итальянец читает вместе с вами благодаря произношению латиницей.',
    kicker: 'Русский для детей · для двуязычных семей',
    h1: 'Как сохранить русский у детей, которые растут в Италии',
    lead: 'В школе, с друзьями, в мультфильмах — всё по-итальянски, и русский остаётся языком одной мамы или одного папы. Paroloop делает русский общим и весёлым: история на ночь, карточки с картинками, игры. А папа или мама-итальянец читает вместе с вами по подсказке произношения латиницей.',
    shot: shot('it', 'pagina'), shotAlt: 'Страница книги на портале: фразы по-русски с произношением латиницей и переводом на итальянский',
    benefits: [
      ['📖', 'История на ночь — по-русски', 'Семь друзей, остров и карта, которую нужно собрать. Детям интересно, что будет дальше.'],
      ['🃏', 'Слова с картинками', 'Каждое слово со своим рисунком и звуком: ребёнок связывает слово с предметом, а не с переводом.'],
      ['👨', 'Родитель-итальянец не остаётся в стороне', 'Под каждой русской фразой — произношение итальянскими буквами: он тоже читает и учится.']
    ],
    freeTitle: 'Бесплатно, сразу', free: ['Русский алфавит со звуком и прописи', 'Карточки слов из книг и повторение дня', 'Профиль для каждого ребёнка и прогресс', 'Страницы книг по QR-коду'],
    paidTitle: 'По подписке (бронируйте скидку 50%)', paid: ['Полный курс A1 с дорожкой «Дети»', 'Игры на чтение и письмо', 'Основы для взрослых', 'Один аккаунт на всю семью'],
    stepsTitle: 'Десять минут в день',
    steps: [['Вечером', 'Читаете вместе один разворот: малыш повторяет припев.'], ['QR-код', 'Страница открывается на портале, её можно послушать.'], ['На следующий день', 'Пять минут карточек или игра на карте острова.']],
    body: [
      { h: 'Почему дети перестают говорить по-русски', p: ['Когда вокруг всё по-итальянски, русский становится «маминым языком»: ребёнок понимает, но отвечает по-итальянски. Помогают не уроки, а общие моменты, где русский нужен и интересен: история, игра, новые слова для разговора с бабушкой.', 'Интерфейс курса для детей — на итальянском, языке, на котором ребёнок уже думает, а всё русское — со звуком и картинками.'] },
      { h: 'Вместе с русской субботней школой', p: ['Если ребёнок ходит в русскую школу по субботам, Paroloop становится домашним повторением: те же истории, продолжение в семье.'] }
    ],
    faq: [
      ['С какого возраста?', 'С 2 лет вместе с родителем. Примерно с 5–6 лет ребёнок играет с карточками сам.'],
      ['Ребёнок понимает русский, но не говорит. Поможет?', 'Да: игры и истории дают поводы говорить, а карточки добавляют слова, которые можно использовать.'],
      ['Папа не говорит по-русски. Как ему участвовать?', 'Под каждой русской фразой написано, как её читать итальянскими буквами, и её можно послушать.'],
      ['Сколько это стоит?', 'Аккаунт бесплатный. Семейная подписка покрывает все профили; бронируя сейчас, вы получаете скидку 50% на первую.']
    ],
    related: [['/ru/italyanskiy-onlayn', 'Итальянский онлайн'], ['/ru/besplatno', '24 карточки для печати'], ['/famiglie-italo-russe', 'Famiglie italo-russe (по-итальянски)']]
  }
];

export const landing = (path: string) => LANDINGS.find((l) => l.path === path)!;
