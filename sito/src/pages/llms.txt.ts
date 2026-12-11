// /llms.txt: guida in testo semplice per gli assistenti AI (formato llmstxt.org).
// Si genera a ogni build da site.ts e dagli articoli del blog: niente da aggiornare a mano.
import { getCollection } from 'astro:content';
import { SITE, APP, VOLUMES, EN_VOLUMES, RU_SERIES_DONE, EN_LAUNCH, SUBSCRIPTION, FRIENDS } from '../data/site';

export async function GET() {
  const posts = (await getCollection('blog')).filter((p) => !p.data.draft).sort((a, b) => +b.data.date - +a.data.date);
  const ru = VOLUMES.map((v) => `- Vol. ${v.n}: «${v.it}» (${v.ru.replace(/́/g, '')}, ${v.pron})${v.published ? ' — su Amazon' : ''}`).join('\n');
  const en = EN_VOLUMES.map((v) => `- Vol. ${v.n}: «${v.en}» (${v.it})`).join('\n');
  const friends = FRIENDS.map((f) => f.name).join(', ');
  const body = `# Paroloop

> Paroloop è un metodo per imparare le lingue a ogni età partendo dall'italiano: libri illustrati bilingui (cartacei, su Amazon) con un QR su ogni doppia pagina che apre il portale web, dove si ascoltano i personaggi, si ripassano le parole con carte illustrate e si gioca. Per bambini dai 2 anni (in famiglia o a scuola) e per adulti principianti, dal livello A0 all'A1.

Fatti principali:
- Lingue: italiano → russo (disponibile ora; collana completa di 7 volumi su Amazon entro ${RU_SERIES_DONE}) e italiano → inglese britannico (libri e percorso da ${EN_LAUNCH}). In programma: spagnolo, tedesco, olandese, francese.
- Ogni frase straniera ha sotto la pronuncia scritta con lettere italiane e l'accento segnato (russo «Приве́т!» → Priviét!, inglese «Hello!» → helóu!), così anche un genitore che non conosce la lingua può leggere ai figli.
- Collana «Il segreto dell'isola di Paroloop»: sette amici (${friends}) ricompongono una mappa, un pezzo per volume; Lup la lumachina si nasconde in ogni pagina. Libri a colori di 32 pagine con dizionario illustrato, solo cartacei (niente Kindle, perché il QR è il cuore del metodo).
- Gratis: leggere e ascoltare le pagine dal QR senza registrazione; l'alfabeto russo con audio; con un account gratuito, le carte delle parole dei libri posseduti.
- Abbonamento (famiglia, più profili): tutte le carte del percorso A0→A1, giochi, ripasso. Apre a ${SUBSCRIPTION.ru} per il russo e a ${SUBSCRIPTION.en} per l'inglese. Pagamento tramite Lemon Squeezy.
- Contatto: info@paroloop.com. Sito: ${SITE}. Portale: ${APP}.

## Pagine principali
- [Home](${SITE}/): il metodo in breve, per famiglie, amici o da soli
- [Come funziona](${SITE}/metodo): libro, QR, audio, carte e ripasso
- [Imparare il russo](${SITE}/russo): alfabeto, prime parole e prima storia, gratis
- [Imparare l'inglese](${SITE}/inglese): la collana italiano-inglese, da ${EN_LAUNCH}
- [I libri](${SITE}/libri): le due collane con titoli e stato di uscita
- [Prezzi e abbonamento](${SITE}/abbonamento): cosa è gratis e cosa è incluso
- [Per le famiglie](${SITE}/famiglie), [per gli adulti](${SITE}/adulti), [per scuole e insegnanti](${SITE}/scuole)

## Libri italiano-russo
${ru}

## Libri italiano-inglese (da ${EN_LAUNCH})
${en}

## Risorse gratuite sul portale
- [Alfabeto russo](${APP}/alfabeto): le 33 lettere del cirillico, una pagina per lettera con audio, pronuncia ed esempi
- [I suoni dell'inglese](${APP}/en/suoni): una pagina per suono, con la pronuncia scritta all'italiana
- [Percorso di inglese A0→A1](${APP}/en/percorso): le unità del percorso, una per libro

## Blog
${posts.map((p) => `- [${p.data.title}](${SITE}/blog/${p.id}): ${p.data.description}`).join('\n')}

## Optional
- [Chi siamo](${SITE}/chi-siamo)
- [Contatti](${SITE}/contatti)
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
