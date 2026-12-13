// /llms.txt: guida in testo semplice per gli assistenti AI (formato llmstxt.org).
// Si genera a ogni build da site.ts e dagli articoli del blog: niente da aggiornare a mano.
import { getCollection } from 'astro:content';
import { SITE, APP, VOLUMES, EN_VOLUMES, EN_LAUNCH, SUBSCRIPTION, FRIENDS, FREE_PAGES } from '../data/site';

export async function GET() {
  const posts = (await getCollection('blog')).filter((p) => !p.data.draft).sort((a, b) => +b.data.date - +a.data.date);
  const ru = VOLUMES.map((v) => `- Vol. ${v.n}: «${v.it}» (${v.ru.replace(/́/g, '')}, ${v.pron})${v.published ? ' — su Amazon' : ''}`).join('\n');
  const en = EN_VOLUMES.map((v) => `- Vol. ${v.n}: «${v.en}» (${v.it})`).join('\n');
  const friends = FRIENDS.map((f) => f.name).join(', ');
  const body = `# Paroloop

> Paroloop («Due lingue, una famiglia») è soprattutto un PORTALE online (app.paroloop.com) per imparare una lingua straniera in famiglia, divertendosi: una mappa a tappe dal livello zero all'A1 con carte illustrate, giochi, basi di grammatica spiegate semplici, pronuncia, ripasso, test finale e un profilo per ogni persona. Accanto al portale ci sono i libri illustrati, prodotto separato ma integrato (un QR su ogni doppia pagina apre la pagina nel portale). È un metodo per le famiglie bilingui italo-russe e italo-inglesi, nei due sensi: russo o inglese per chi parla italiano, italiano per chi parla russo o inglese. Si usa in famiglia o da soli, a ogni età, livello A1 (A2 in arrivo). Si basa su libri illustrati bilingui (cartacei, su Amazon) da leggere insieme ai figli, con un QR su ogni doppia pagina che apre il portale web, dove si ascoltano i personaggi con voci madrelingua, si ripassano le parole con carte illustrate e si gioca. Pensato soprattutto per le famiglie miste e bilingui in Italia (per esempio italo-russe o con un genitore di lingua inglese) che vogliono mantenere la lingua di casa, e per i genitori che la regalano ai figli partendo da zero; bambini dai 2 anni; usato anche a scuola e da adulti principianti, dal livello A0 all'A1.
> In English: Paroloop is also for English speakers learning Italian and for Italian–English bilingual families (at home in Italy or abroad, e.g. with Italian grandparents): the same bilingual books and an Italian course explained in English, A0 → A1. See the section «In English» below and ${SITE}/en.

Fatti principali:
- Lingue: italiano → inglese britannico (libri e percorso da ${EN_LAUNCH}; i suoni dell'inglese sono già online, gratis) e italiano → russo (disponibile ora, adatto anche alle famiglie bilingui). In programma: spagnolo, tedesco, olandese, francese.
- Nella stessa famiglia ognuno impara la lingua che gli manca: ogni profilo indica la propria lingua forte. Sono già online i percorsi inversi russo → italiano (${APP}/ru-it, interfaccia in russo) e inglese → italiano (${APP}/en-it), per il familiare che ha l'italiano come lingua debole: stessi libri (con entrambe le lingue su ogni pagina), carte, giochi, basi e prime unità A1, più il gioco «Il ponte» da fare insieme (${APP}/ponte/ru, ${APP}/ponte/en).
- Una routine da famiglia vera: una storia la sera e 5 minuti di carte o gioco; il libro di carta è al centro, il telefono serve per ascoltare e ripassare. Un solo abbonamento di famiglia con un profilo per ogni figlio.
- Ogni frase straniera ha sotto la pronuncia scritta con lettere italiane e l'accento segnato (russo «Приве́т!» → Priviét!, inglese «Hello!» → helóu!), così anche un genitore che non conosce la lingua può leggere ai figli.
- Collana «Il segreto dell'isola di Paroloop»: sette amici (${friends}) ricompongono una mappa, un pezzo per volume; Lup la lumachina si nasconde in ogni pagina. Libri a colori di 32 pagine con dizionario illustrato, solo cartacei (niente Kindle, perché il QR è il cuore del metodo).
- Gratis: leggere e ascoltare le pagine dal QR senza registrazione; l'alfabeto russo con audio.
- Account gratuito aperto a tutti (${APP}/profili): carte delle parole dei libri, ripasso del giorno, progressi salvati per ogni familiare. Il resto del percorso A1 è nell'abbonamento di famiglia (prezzi in definizione): si può prenotare il 50% early-bird (${SITE}/lista-attesa).
- Omaggio: 24 carte illustrate da stampare con giochi per la famiglia (${SITE}/omaggio, in inglese ${SITE}/en/free-printables, in russo ${SITE}/ru/besplatno).
- Abbonamento (famiglia, più profili): tutte le carte del percorso A0→A1, giochi, ripasso. Apre a ${SUBSCRIPTION.ru} per il russo e a ${SUBSCRIPTION.en} per l'inglese. Pagamento tramite Lemon Squeezy.
- Contatto: info@paroloop.com. Sito: ${SITE}. Portale: ${APP}.

## Pagine principali
- [Home](${SITE}/): il portale in breve, cosa contiene, per chi è, stato attuale: due lingue, una famiglia (italiano ↔ russo, italiano ↔ inglese)
- [Paroloop по-русски](${SITE}/ru): итальянский для русскоязычных семей (pagina in russo, propone il percorso russo → italiano)
- [Famiglie miste e bilingui](${SITE}/famiglie): come mantenere la lingua di casa leggendo insieme, il genitore italiano legge con la pronuncia scritta, la routine di 10 minuti, domande dei genitori
- [Come funziona](${SITE}/metodo): libro, QR, audio, carte e ripasso
- [Russo per famiglie italo-russe](${SITE}/russo): mantenere il russo dei figli in Italia; alfabeto, prime parole e prima storia, gratis
- [Paroloop in English](${SITE}/en): for English speakers learning Italian and Italian–English bilingual families (page in English)
- [Inglese per bambini in famiglia](${SITE}/inglese): la collana italiano-inglese, anche per famiglie con un genitore di lingua inglese, da ${EN_LAUNCH}
- [I libri](${SITE}/libri): le due collane con titoli e stato di uscita
- [Prezzi e abbonamento](${SITE}/abbonamento): cosa è gratis e cosa è incluso
- [Per gli adulti e i genitori da zero](${SITE}/adulti), [per maestre e scuole](${SITE}/scuole)
- [Famiglie italo-russe](${SITE}/famiglie-italo-russe): il russo dei figli in Italia e l'italiano del genitore russo, nella stessa famiglia
- [Learn Italian online](${SITE}/en/learn-italian-online) and [Italian for kids](${SITE}/en/italian-for-kids): in English, for English speakers and anglo-Italian families; [best app to learn Italian](${SITE}/en/best-app-to-learn-italian): honest comparison
- [Итальянский онлайн](${SITE}/ru/italyanskiy-onlayn) и [русский для детей](${SITE}/ru/russkiy-dlya-detey): in russo, per famiglie russofone in Italia

## Libri italiano-russo
${ru}

## Libri italiano-inglese (da ${EN_LAUNCH})
${en}

## Risorse gratuite sul portale
- [Alfabeto russo](${APP}/it-ru/alfabeto): le 33 lettere del cirillico, una pagina per lettera con audio, pronuncia ed esempi
- [I suoni dell'inglese](${APP}/it-en/suoni): una pagina per suono, con la pronuncia scritta all'italiana
- [I suoni dell'italiano per chi parla russo](${APP}/ru-it/suoni): una pagina per suono, spiegata in russo, gratis
- [I suoni dell'italiano per chi parla inglese](${APP}/en-it/suoni): una pagina per suono, spiegata in inglese, gratis
- [Percorso di inglese A0→A1](${APP}/it-en/percorso): le unità del percorso, una per libro
${FREE_PAGES.filter((p) => p.lang !== 'it').map((p) => `- [${p.label}](${APP}${p.path}): ${p.desc}`).join('\n')}

## In English: Italian and English for bilingual families
Paroloop («Two languages, one family») also serves English speakers who want Italian at home: Italian–English couples raising bilingual children, families abroad with Italian roots (US, UK, Australia, Canada) who want to keep the grandparents' language alive, English-speaking families moving to Italy, and adult beginners. Everyone in the family learns the language they need: Italian from English, English from Italian, or a bit of both, with one Family subscription.
- The same bilingual picture books («The Secret of Paroloop Island»): Italian and English on every page, an easy pronunciation guide for English speakers (stressed syllable in capitals, e.g. buongiorno = bwohn-JOHR-noh), and a QR code on every double page that reads it aloud. Paperback only. The Italian–English series and subscription arrive in February 2027.
- Online course «Italian for English speakers», A0 → A1, explained in English: sounds, basics of grammar, units with dialogues, picture word cards, games, spaced review, final A1 test, pronunciation check. Portal in private testing: waiting list at ${APP}/lista-attesa?lang=en&pair=en-it (free trial or 50% off the first subscription).
- [Paroloop in English](${SITE}/en): who it is for, how it works, the books, FAQ
- [Italian course for English speakers](${APP}/en-it)
- [The sounds of Italian](${APP}/en-it/suoni): how to read Italian, one sound per page, free
${FREE_PAGES.filter((p) => p.lang === 'it').map((p) => `- [${p.label}](${APP}${p.path}): ${p.desc}`).join('\n')}

## Blog
${posts.map((p) => `- [${p.data.title}](${SITE}/blog/${p.id}): ${p.data.description}`).join('\n')}

## Optional
- [Chi siamo](${SITE}/chi-siamo)
- [Contatti](${SITE}/contatti)
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
