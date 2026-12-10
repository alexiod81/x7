export const faqSchema = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
});
export const HOME_FAQ: [string, string][] = [
  ['Da che età si può iniziare?', 'Dai 2 anni, ascoltando e ripetendo il ritornello di ogni pagina. Verso i 5–6 anni i bambini leggono le battute dei personaggi. Gli adulti usano lo stesso libro leggendo le frasi complete con la pronuncia scritta.'],
  ['Serve sapere il russo per leggere i libri ai bambini?', 'No. Sotto ogni frase russa c’è la pronuncia scritta all’italiana, con l’accento segnato, e in fondo alla pagina c’è la traduzione. Con il QR ascolti la voce di madrelingua.'],
  ['Cosa è gratis e cosa è a pagamento?', 'Leggere le pagine dal QR è gratis e senza registrazione. Con un account gratuito hai le carte delle parole del tuo libro e l’alfabeto. Con l’abbonamento sblocchi tutte le carte del percorso, giochi, ripasso e i profili per tutta la famiglia o la classe: apre a gennaio 2027 per il russo e a febbraio 2027 per l’inglese.'],
  ['Funziona anche per un adulto che parte da zero?', 'Sì. Il percorso porta dal livello A0 all’A1: alfabeto, pronuncia, parole di tutti i giorni e frasi complete. Le storie sono semplici ma le frasi sono vere e naturali.'],
  ['Dove compro i libri?', 'Su Amazon, in copertina flessibile a colori e in formato Kindle. Ogni volume ha i QR stampati su ogni doppia pagina.'],
  ['Quali lingue ci sono?', 'Oggi il russo per chi parla italiano. L’inglese arriva a febbraio 2027; poi spagnolo, tedesco, olandese e francese.']
];
