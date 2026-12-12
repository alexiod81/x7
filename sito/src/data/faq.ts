export const faqSchema = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
});
export const HOME_FAQ: [string, string][] = [
  ['Da che età si può iniziare?', 'Dai 2 anni, ascoltando e ripetendo il ritornello di ogni pagina insieme a un genitore. Verso i 5–6 anni i bambini leggono le battute dei personaggi. Gli adulti usano lo stesso libro leggendo le frasi complete con la pronuncia scritta.'],
  ['Devo sapere l’inglese (o il russo) per leggere i libri ai miei figli?', 'No. Sotto ogni frase c’è la pronuncia scritta all’italiana, con l’accento segnato, e in fondo alla pagina c’è la traduzione. Con il QR ascoltate insieme la voce di madrelingua: il genitore impara con il bambino.'],
  ['Quanto tempo serve ogni giorno?', 'Una storia la sera e 5 minuti di carte o di gioco. La costanza conta più della durata: meglio dieci minuti tutti i giorni che un’ora la domenica.'],
  ['Cosa è gratis e cosa è a pagamento?', 'Leggere le pagine dal QR è gratis e senza registrazione. Anche l’alfabeto è libero. Il portale con carte, giochi e ripasso è in prova privata: iscriviti alla lista d’attesa per una prova omaggio o per il 50% di sconto sul primo abbonamento early-bird. Con l’abbonamento sblocchi tutte le carte del percorso, giochi, ripasso e i profili per tutta la famiglia o la classe: apre a gennaio 2027 per il russo e a febbraio 2027 per l’inglese.'],
  ['Funziona anche per il genitore che parte da zero?', 'Sì. Il percorso porta dal livello A0 all’A1: suoni, pronuncia, parole di tutti i giorni e frasi complete. Le storie sono semplici ma le frasi sono vere e naturali, e si possono studiare anche da soli.'],
  ['Dove compro i libri?', 'Su Amazon, in copertina flessibile a colori. Solo carta, niente Kindle: il libro si legge insieme e il QR stampato su ogni doppia pagina porta all’audio.'],
  ['Funziona anche per chi in famiglia deve imparare l’italiano?', 'Sì. Ogni libro ha già le due lingue su ogni pagina, e sul portale ci sono i percorsi dal russo all’italiano (con i menu in russo) e dall’inglese all’italiano: carte, giochi, basi e prime unità. Così ognuno in famiglia impara la lingua che gli manca con lo stesso abbonamento. I suoni dell’italiano sono gratis.'],
  ['Quali lingue ci sono?', 'L’inglese britannico arriva a febbraio 2027 (i suoni sono già online, gratis). Il russo è disponibile ora per chi parla italiano. Poi spagnolo, tedesco, olandese e francese, con gli stessi personaggi.']
];
